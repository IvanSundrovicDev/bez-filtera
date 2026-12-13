-- ============================================================
--  BEZ FILTERA — baza i serverska logika igre
--  Pokreni ovu datoteku u Supabase SQL Editoru (ili kroz CLI).
-- ============================================================

create schema if not exists private;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

revoke all on schema private from public;

-- ------------------------------------------------------------
--  TABLICE
-- ------------------------------------------------------------

create table if not exists public.questions (
  id text primary key,
  text text not null check (char_length(text) between 10 and 240),
  pack text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.games (
  id text primary key check (id ~ '^[0-9]{5}$'),
  host_id uuid not null,
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'finished')),
  phase text not null default 'lobby' check (phase in ('lobby', 'answering', 'judging', 'results', 'finished')),
  round_number integer not null default 0 check (round_number >= 0),
  round_limit integer check (round_limit between 1 and 50),
  round_duration integer not null default 90 check (round_duration between 20 and 300),
  packs text[] not null default array['mix']::text[]
    check (cardinality(packs) > 0 and packs <@ array['mix','slavni','sport','film','muzika','internet','veze','balkan','hrana','zivot']::text[]),
  judge_id uuid,
  question_id text references public.questions(id) on delete set null,
  used_questions text[] not null default '{}'::text[],
  winner_player_id uuid,
  winner_answer_id bigint,
  phase_ends_at timestamptz,
  version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  game_id text not null references public.games(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  token_hash text not null,
  score integer not null default 0,
  is_host boolean not null default false,
  is_active boolean not null default true,
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create table if not exists public.answers (
  id bigint generated always as identity primary key,
  game_id text not null references public.games(id) on delete cascade,
  round_number integer not null,
  player_id uuid not null references public.players(id) on delete cascade,
  text text not null check (char_length(text) between 1 and 240),
  created_at timestamptz not null default now(),
  unique (game_id, round_number, player_id)
);

create index if not exists players_game_joined_idx
  on public.players (game_id, joined_at);

create unique index if not exists players_game_name_ci_idx
  on public.players (game_id, lower(name));

create unique index if not exists players_one_host_idx
  on public.players (game_id) where is_host;

create index if not exists answers_game_round_idx
  on public.answers (game_id, round_number);

create index if not exists games_updated_at_idx
  on public.games (updated_at);

-- ------------------------------------------------------------
--  TRIGGERI
-- ------------------------------------------------------------

create or replace function private.touch_game()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  if new.version = old.version then
    new.version := old.version + 1;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists games_touch on public.games;
create trigger games_touch
before update on public.games
for each row execute function private.touch_game();

-- ------------------------------------------------------------
--  POMOĆNE FUNKCIJE
-- ------------------------------------------------------------

create or replace function private.hash_token(p_token text)
returns text
language sql
immutable
set search_path = extensions, pg_catalog
as $$
  select encode(digest(coalesce(p_token, ''), 'sha256'), 'hex')
$$;

create or replace function private.require_code(p_code text)
returns text
language plpgsql
immutable
set search_path = pg_catalog
as $$
declare
  v_code text := btrim(coalesce(p_code, ''));
begin
  if v_code !~ '^[0-9]{5}$' then
    raise exception 'Kod sobe mora imati točno 5 znamenki.';
  end if;
  return v_code;
end;
$$;

create or replace function private.clean_name(p_name text)
returns text
language plpgsql
immutable
set search_path = pg_catalog
as $$
declare
  v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
begin
  if char_length(v_name) < 1 then
    raise exception 'Upiši svoje ime.';
  end if;
  if char_length(v_name) > 20 then
    raise exception 'Ime može imati najviše 20 znakova.';
  end if;
  return v_name;
end;
$$;

create or replace function private.normalize_packs(p_packs text[])
returns text[]
language sql
immutable
set search_path = pg_catalog
as $$
  select coalesce(array_agg(distinct value order by value), '{}'::text[])
  from unnest(coalesce(p_packs, '{}'::text[])) as value
  where value in ('mix','slavni','sport','film','muzika','internet','veze','balkan','hrana','zivot')
$$;

create or replace function private.validate_settings(
  p_round_limit integer,
  p_round_duration integer,
  p_packs text[]
)
returns text[]
language plpgsql
immutable
set search_path = pg_catalog
as $$
declare
  v_packs text[] := private.normalize_packs(p_packs);
begin
  if p_round_limit is not null and (p_round_limit < 1 or p_round_limit > 50) then
    raise exception 'Broj rundi mora biti između 1 i 50, ili bez ograničenja.';
  end if;
  if p_round_duration is null or p_round_duration < 20 or p_round_duration > 300 then
    raise exception 'Vrijeme runde mora biti između 20 i 300 sekundi.';
  end if;
  if coalesce(cardinality(v_packs), 0) = 0 then
    raise exception 'Odaberi barem jedan paket pitanja.';
  end if;
  return v_packs;
end;
$$;

create or replace function private.auth_player(p_code text, p_token text)
returns public.players
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_player public.players;
begin
  if p_token is null or char_length(p_token) < 16 then
    raise exception 'Nedostaje sesija. Uđi u sobu ponovno.';
  end if;

  select * into v_player
  from public.players
  where game_id = p_code
    and token_hash = private.hash_token(p_token);

  if not found then
    raise exception 'Ova soba te ne prepoznaje. Uđi ponovno.';
  end if;
  if not v_player.is_active then
    raise exception 'Više nisi aktivan u ovoj igri.';
  end if;

  update public.players
  set last_seen_at = now()
  where id = v_player.id
    and last_seen_at < now() - interval '20 seconds';

  return v_player;
end;
$$;

create or replace function private.pick_question(p_packs text[], p_used text[])
returns text
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_id text;
begin
  select q.id into v_id
  from public.questions q
  where q.pack = any(p_packs)
    and not (q.id = any(coalesce(p_used, '{}'::text[])))
  order by random()
  limit 1;

  if v_id is null then
    select q.id into v_id
    from public.questions q
    where q.pack = any(p_packs)
    order by random()
    limit 1;
  end if;

  return v_id;
end;
$$;

create or replace function private.next_judge(p_code text, p_current uuid)
returns uuid
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_players uuid[];
  v_index integer;
  v_next uuid;
begin
  select array_agg(id order by joined_at, id) into v_players
  from public.players
  where game_id = p_code and is_active;

  if coalesce(array_length(v_players, 1), 0) = 0 then
    return null;
  end if;

  v_index := coalesce(array_position(v_players, p_current), 0);
  v_next := v_players[(v_index % array_length(v_players, 1)) + 1];
  return v_next;
end;
$$;

create or replace function private.promote_host(p_code text, p_old_host uuid)
returns uuid
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_new uuid;
begin
  select id into v_new
  from public.players
  where game_id = p_code and is_active and id <> p_old_host
  order by joined_at
  limit 1;

  if v_new is null then
    return null;
  end if;

  update public.players set is_host = false where game_id = p_code and is_host;
  update public.players set is_host = true where id = v_new;
  update public.games set host_id = v_new where id = p_code;

  return v_new;
end;
$$;

create or replace function private.ping_game(p_code text)
returns void
language sql
security definer
set search_path = public, pg_catalog
as $$
  update public.games set updated_at = now() where id = p_code;
$$;

create or replace function private.finish_game(p_code text)
returns void
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
begin
  delete from public.answers where game_id = p_code;
  update public.games
  set status = 'finished',
      phase = 'finished',
      phase_ends_at = null,
      question_id = null,
      judge_id = null,
      winner_player_id = null,
      winner_answer_id = null
  where id = p_code;
end;
$$;

-- ------------------------------------------------------------
--  JAVNE RPC FUNKCIJE
-- ------------------------------------------------------------

create or replace function public.create_game(
  p_name text,
  p_round_limit integer default 10,
  p_round_duration integer default 90,
  p_packs text[] default array['mix']
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_name text := private.clean_name(p_name);
  v_packs text[] := private.validate_settings(p_round_limit, p_round_duration, p_packs);
  v_code text;
  v_player_id uuid := gen_random_uuid();
  v_token text := encode(gen_random_bytes(24), 'hex');
  v_attempt integer;
begin
  delete from public.games where updated_at < now() - interval '7 days';

  for v_attempt in 1..40 loop
    v_code := lpad((floor(random() * 100000))::integer::text, 5, '0');
    exit when not exists (select 1 from public.games where id = v_code);
  end loop;

  if v_code is null or exists (select 1 from public.games where id = v_code) then
    raise exception 'Trenutno ne možemo otvoriti novu sobu. Pokušaj ponovno.';
  end if;

  insert into public.games (
    id, host_id, status, phase, round_limit, round_duration, packs
  ) values (
    v_code, v_player_id, 'lobby', 'lobby', p_round_limit, p_round_duration, v_packs
  );

  insert into public.players (
    id, game_id, name, token_hash, is_host, last_seen_at
  ) values (
    v_player_id, v_code, v_name, private.hash_token(v_token), true, now()
  );

  return jsonb_build_object(
    'code', v_code,
    'playerId', v_player_id,
    'token', v_token,
    'name', v_name
  );
end;
$$;

create or replace function public.join_game(
  p_code text,
  p_name text,
  p_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_name text := private.clean_name(p_name);
  v_game public.games;
  v_player public.players;
  v_token text := encode(gen_random_bytes(24), 'hex');
  v_active integer;
begin
  select * into v_game from public.games where id = v_code for update;
  if not found then
    raise exception 'Soba s tim kodom ne postoji.';
  end if;

  -- Povratak u sobu s postojećom sesijom.
  if p_token is not null and char_length(p_token) >= 16 then
    select * into v_player
    from public.players
    where game_id = v_code
      and token_hash = private.hash_token(p_token);

    if found then
      update public.players
      set is_active = true, last_seen_at = now()
      where id = v_player.id;

      if not v_player.is_active then
        perform private.ping_game(v_code);
      end if;

      return jsonb_build_object(
        'code', v_code,
        'playerId', v_player.id,
        'token', p_token,
        'name', v_player.name
      );
    end if;
  end if;

  if v_game.status <> 'lobby' or v_game.phase <> 'lobby' then
    raise exception 'Igra je već počela. Pridruži se u novoj sobi.';
  end if;

  select count(*) into v_active
  from public.players
  where game_id = v_code and is_active;

  if v_active >= 12 then
    raise exception 'Soba je puna (najviše 12 igrača).';
  end if;

  if exists (
    select 1 from public.players
    where game_id = v_code and lower(name) = lower(v_name)
  ) then
    raise exception 'Netko u sobi već koristi to ime.';
  end if;

  begin
    insert into public.players (game_id, name, token_hash, last_seen_at)
    values (v_code, v_name, private.hash_token(v_token), now())
    returning * into v_player;
  exception
    when unique_violation then
      raise exception 'Netko u sobi već koristi to ime.';
  end;

  perform private.ping_game(v_code);

  return jsonb_build_object(
    'code', v_code,
    'playerId', v_player.id,
    'token', v_token,
    'name', v_player.name
  );
end;
$$;

create or replace function public.peek_game(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_code text := btrim(coalesce(p_code, ''));
  v_result jsonb;
begin
  if v_code !~ '^[0-9]{5}$' then
    return null;
  end if;

  select jsonb_build_object(
    'code', g.id,
    'status', g.status,
    'playerCount', (select count(*) from public.players p where p.game_id = g.id and p.is_active),
    'roundLimit', g.round_limit,
    'roundDuration', g.round_duration,
    'packs', g.packs,
    'hostName', (select p.name from public.players p where p.id = g.host_id)
  )
  into v_result
  from public.games g
  where g.id = v_code;

  return v_result;
end;
$$;

create or replace function public.get_game_state(p_code text, p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_me public.players;
  v_game public.games;
  v_question jsonb;
  v_players jsonb;
  v_answers jsonb := '[]'::jsonb;
  v_winner jsonb := null;
  v_submissions integer := 0;
  v_my_answer text;
begin
  v_me := private.auth_player(v_code, p_token);

  select * into v_game from public.games where id = v_code;
  if not found then
    raise exception 'Soba više ne postoji.';
  end if;

  -- Lijeno zatvaranje isteklih faza (fallback ako nijedan klijent nije pozvao sync_phase).
  if v_game.status = 'playing' and v_game.phase = 'answering'
     and v_game.phase_ends_at is not null and v_game.phase_ends_at <= now() then
    update public.games
    set phase = 'judging', phase_ends_at = now() + interval '90 seconds'
    where id = v_code and phase = 'answering' and phase_ends_at <= now();
  elsif v_game.status = 'playing' and v_game.phase = 'judging'
     and v_game.phase_ends_at is not null and v_game.phase_ends_at <= now() then
    update public.games
    set phase = 'results', phase_ends_at = null,
        winner_player_id = null, winner_answer_id = null
    where id = v_code and phase = 'judging' and phase_ends_at <= now();
  end if;

  select * into v_game from public.games where id = v_code;

  if v_game.question_id is not null then
    select jsonb_build_object('id', q.id, 'text', q.text)
    into v_question
    from public.questions q
    where q.id = v_game.question_id;
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', p.id,
      'name', p.name,
      'score', p.score,
      'isHost', p.id = v_game.host_id,
      'isJudge', p.id = v_game.judge_id,
      'isOnline', p.last_seen_at > now() - interval '50 seconds'
    ) order by p.joined_at, p.name
  ), '[]'::jsonb)
  into v_players
  from public.players p
  where p.game_id = v_code and p.is_active;

  select count(*) into v_submissions
  from public.answers a
  where a.game_id = v_code and a.round_number = v_game.round_number;

  select a.text into v_my_answer
  from public.answers a
  where a.game_id = v_code
    and a.round_number = v_game.round_number
    and a.player_id = v_me.id;

  if v_game.phase = 'judging' then
    if v_me.id = v_game.judge_id then
      select coalesce(jsonb_agg(
        jsonb_build_object('id', a.id, 'text', a.text)
        order by md5(a.id::text || v_code)
      ), '[]'::jsonb)
      into v_answers
      from public.answers a
      where a.game_id = v_code and a.round_number = v_game.round_number;
    end if;
  elsif v_game.phase = 'results' then
    select coalesce(jsonb_agg(
      jsonb_build_object(
        'id', a.id,
        'text', a.text,
        'playerId', a.player_id,
        'playerName', p.name,
        'isWinner', a.id = v_game.winner_answer_id
      ) order by (a.id = v_game.winner_answer_id) desc, a.created_at
    ), '[]'::jsonb)
    into v_answers
    from public.answers a
    join public.players p on p.id = a.player_id
    where a.game_id = v_code and a.round_number = v_game.round_number;

    if v_game.winner_answer_id is not null then
      select jsonb_build_object(
        'playerId', p.id,
        'playerName', p.name,
        'answerId', a.id,
        'answerText', a.text
      )
      into v_winner
      from public.answers a
      join public.players p on p.id = a.player_id
      where a.id = v_game.winner_answer_id;
    end if;
  end if;

  return jsonb_build_object(
    'game', jsonb_build_object(
      'code', v_game.id,
      'status', v_game.status,
      'phase', v_game.phase,
      'roundNumber', v_game.round_number,
      'roundLimit', v_game.round_limit,
      'roundDuration', v_game.round_duration,
      'packs', v_game.packs,
      'judgeId', v_game.judge_id,
      'phaseEndsAt', v_game.phase_ends_at,
      'createdAt', v_game.created_at
    ),
    'you', jsonb_build_object(
      'id', v_me.id,
      'name', v_me.name,
      'isHost', v_me.id = v_game.host_id,
      'isJudge', v_me.id = v_game.judge_id,
      'hasAnswered', v_my_answer is not null,
      'answerText', v_my_answer
    ),
    'question', v_question,
    'players', v_players,
    'answers', v_answers,
    'winner', v_winner,
    'submissionsCount', v_submissions,
    'serverNow', now()
  );
end;
$$;

create or replace function public.update_settings(
  p_code text,
  p_token text,
  p_round_limit integer,
  p_round_duration integer,
  p_packs text[]
)
returns void
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_game public.games;
  v_me public.players;
  v_packs text[];
begin
  v_me := private.auth_player(v_code, p_token);
  select * into v_game from public.games where id = v_code for update;
  if not found then
    raise exception 'Soba više ne postoji.';
  end if;
  if v_game.host_id <> v_me.id then
    raise exception 'Samo domaćin može mijenjati postavke.';
  end if;
  if v_game.status <> 'lobby' then
    raise exception 'Postavke se mogu mijenjati samo u lobiju.';
  end if;

  v_packs := private.validate_settings(p_round_limit, p_round_duration, p_packs);

  update public.games
  set round_limit = p_round_limit,
      round_duration = p_round_duration,
      packs = v_packs
  where id = v_code;
end;
$$;

create or replace function public.start_game(p_code text, p_token text)
returns void
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_me public.players;
  v_game public.games;
  v_active integer;
  v_judge uuid;
  v_question text;
  v_used text[];
begin
  v_me := private.auth_player(v_code, p_token);
  select * into v_game from public.games where id = v_code for update;
  if not found then
    raise exception 'Soba više ne postoji.';
  end if;
  if v_game.host_id <> v_me.id then
    raise exception 'Samo domaćin može započeti igru.';
  end if;
  if v_game.status <> 'lobby' then
    raise exception 'Igra je već počela.';
  end if;

  select count(*) into v_active
  from public.players
  where game_id = v_code and is_active;

  if v_active < 3 then
    raise exception 'Za igru su potrebna barem 3 igrača.';
  end if;

  select id into v_judge
  from public.players
  where game_id = v_code and is_active
  order by random()
  limit 1;

  v_question := private.pick_question(v_game.packs, v_game.used_questions);
  if v_question is null then
    raise exception 'Nema pitanja za odabrane pakete. Uvezi supabase/seed.sql.';
  end if;

  if v_question = any(v_game.used_questions) then
    v_used := array[v_question];
  else
    v_used := v_game.used_questions || v_question;
  end if;

  delete from public.answers where game_id = v_code;
  update public.players set score = 0 where game_id = v_code;

  update public.games
  set status = 'playing',
      phase = 'answering',
      round_number = 1,
      judge_id = v_judge,
      question_id = v_question,
      used_questions = v_used,
      winner_player_id = null,
      winner_answer_id = null,
      phase_ends_at = now() + make_interval(secs => v_game.round_duration)
  where id = v_code;
end;
$$;

create or replace function public.submit_answer(
  p_code text,
  p_token text,
  p_text text
)
returns void
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_me public.players;
  v_game public.games;
  v_text text := btrim(coalesce(p_text, ''));
  v_required integer;
  v_submitted integer;
  v_answer_id bigint;
begin
  v_me := private.auth_player(v_code, p_token);
  select * into v_game from public.games where id = v_code for update;
  if not found then
    raise exception 'Soba više ne postoji.';
  end if;
  if v_game.status <> 'playing' or v_game.phase <> 'answering' then
    raise exception 'Odgovori se trenutno ne prikupljaju.';
  end if;
  if v_game.judge_id = v_me.id then
    raise exception 'Sudac ove runde ne piše odgovor.';
  end if;
  if char_length(v_text) < 1 then
    raise exception 'Odgovor ne može biti prazan.';
  end if;
  if char_length(v_text) > 240 then
    raise exception 'Odgovor može imati najviše 240 znakova.';
  end if;

  insert into public.answers (game_id, round_number, player_id, text)
  values (v_code, v_game.round_number, v_me.id, v_text)
  on conflict (game_id, round_number, player_id) do nothing
  returning id into v_answer_id;

  if v_answer_id is null then
    raise exception 'Već si poslao odgovor za ovu rundu.';
  end if;

  select count(*) into v_required
  from public.players
  where game_id = v_code and is_active and id <> v_game.judge_id;

  select count(*) into v_submitted
  from public.answers
  where game_id = v_code and round_number = v_game.round_number;

  if v_required > 0 and v_submitted >= v_required then
    update public.games
    set phase = 'judging',
        phase_ends_at = now() + interval '90 seconds'
    where id = v_code;
  else
    perform private.ping_game(v_code);
  end if;
end;
$$;

create or replace function public.sync_phase(p_code text, p_token text)
returns void
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_me public.players;
  v_game public.games;
  v_required integer;
  v_submitted integer;
begin
  v_me := private.auth_player(v_code, p_token);
  select * into v_game from public.games where id = v_code for update;
  if not found then
    raise exception 'Soba više ne postoji.';
  end if;

  if v_game.status = 'playing' and v_game.phase = 'answering' then
    select count(*) into v_required
    from public.players
    where game_id = v_code and is_active and id <> v_game.judge_id;

    select count(*) into v_submitted
    from public.answers
    where game_id = v_code and round_number = v_game.round_number;

    if (v_game.phase_ends_at is not null and v_game.phase_ends_at <= now())
       or (v_required > 0 and v_submitted >= v_required) then
      update public.games
      set phase = 'judging',
          phase_ends_at = now() + interval '90 seconds'
      where id = v_code;
    end if;
  elsif v_game.status = 'playing' and v_game.phase = 'judging' then
    if v_game.phase_ends_at is not null and v_game.phase_ends_at <= now() then
      update public.games
      set phase = 'results',
          phase_ends_at = null,
          winner_player_id = null,
          winner_answer_id = null
      where id = v_code;
    end if;
  end if;
end;
$$;

create or replace function public.judge_vote(
  p_code text,
  p_token text,
  p_answer_id bigint
)
returns void
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_me public.players;
  v_game public.games;
  v_answer public.answers;
begin
  v_me := private.auth_player(v_code, p_token);
  select * into v_game from public.games where id = v_code for update;
  if not found then
    raise exception 'Soba više ne postoji.';
  end if;
  if v_game.phase <> 'judging' then
    raise exception 'Trenutno nije vrijeme za glasanje.';
  end if;
  if v_game.judge_id <> v_me.id then
    raise exception 'Samo sudac ove runde bira pobjednika.';
  end if;

  select * into v_answer
  from public.answers
  where id = p_answer_id
    and game_id = v_code
    and round_number = v_game.round_number;

  if not found then
    raise exception 'Taj odgovor nije iz trenutne runde.';
  end if;

  update public.games
  set phase = 'results',
      phase_ends_at = null,
      winner_player_id = v_answer.player_id,
      winner_answer_id = v_answer.id
  where id = v_code;

  update public.players
  set score = score + 1
  where id = v_answer.player_id;
end;
$$;

create or replace function public.next_round(p_code text, p_token text)
returns void
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_me public.players;
  v_game public.games;
  v_active integer;
  v_judge uuid;
  v_question text;
  v_used text[];
begin
  v_me := private.auth_player(v_code, p_token);
  select * into v_game from public.games where id = v_code for update;
  if not found then
    raise exception 'Soba više ne postoji.';
  end if;
  if v_game.host_id <> v_me.id then
    raise exception 'Samo domaćin može pokrenuti sljedeću rundu.';
  end if;
  if v_game.phase <> 'results' then
    raise exception 'Prvo završi trenutnu rundu.';
  end if;

  select count(*) into v_active
  from public.players
  where game_id = v_code and is_active;

  if (v_game.round_limit is not null and v_game.round_number >= v_game.round_limit)
     or v_active < 3 then
    perform private.finish_game(v_code);
    return;
  end if;

  v_judge := private.next_judge(v_code, v_game.judge_id);
  if v_judge is null then
    perform private.finish_game(v_code);
    return;
  end if;

  v_question := private.pick_question(v_game.packs, v_game.used_questions);
  if v_question is null then
    raise exception 'Nema više pitanja za odabrane pakete.';
  end if;

  if v_question = any(v_game.used_questions) then
    v_used := array[v_question];
  else
    v_used := v_game.used_questions || v_question;
  end if;

  delete from public.answers
  where game_id = v_code and round_number <= v_game.round_number;

  update public.games
  set phase = 'answering',
      round_number = v_game.round_number + 1,
      judge_id = v_judge,
      question_id = v_question,
      used_questions = v_used,
      winner_player_id = null,
      winner_answer_id = null,
      phase_ends_at = now() + make_interval(secs => v_game.round_duration)
  where id = v_code;
end;
$$;

create or replace function public.skip_round(p_code text, p_token text)
returns void
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_me public.players;
  v_game public.games;
begin
  v_me := private.auth_player(v_code, p_token);
  select * into v_game from public.games where id = v_code for update;
  if not found then
    raise exception 'Soba više ne postoji.';
  end if;
  if v_game.host_id <> v_me.id then
    raise exception 'Samo domaćin može preskočiti rundu.';
  end if;
  if v_game.phase not in ('answering', 'judging') then
    raise exception 'Ova runda se ne može preskočiti.';
  end if;

  update public.games
  set phase = 'results',
      phase_ends_at = null,
      winner_player_id = null,
      winner_answer_id = null
  where id = v_code;
end;
$$;

create or replace function public.rematch(p_code text, p_token text)
returns void
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_me public.players;
  v_game public.games;
begin
  v_me := private.auth_player(v_code, p_token);
  select * into v_game from public.games where id = v_code for update;
  if not found then
    raise exception 'Soba više ne postoji.';
  end if;
  if v_game.host_id <> v_me.id then
    raise exception 'Samo domaćin može pokrenuti novu igru.';
  end if;
  if v_game.status <> 'finished' then
    raise exception 'Igra još nije gotova.';
  end if;

  delete from public.answers where game_id = v_code;
  delete from public.players where game_id = v_code and not is_active;

  update public.players set score = 0 where game_id = v_code;

  update public.games
  set status = 'lobby',
      phase = 'lobby',
      round_number = 0,
      judge_id = null,
      question_id = null,
      used_questions = '{}'::text[],
      winner_player_id = null,
      winner_answer_id = null,
      phase_ends_at = null
  where id = v_code;
end;
$$;

create or replace function public.leave_game(p_code text, p_token text)
returns void
language plpgsql
security definer
set search_path = public, private, extensions, pg_temp
as $$
declare
  v_code text := private.require_code(p_code);
  v_me public.players;
  v_game public.games;
  v_remaining integer;
  v_required integer;
  v_submitted integer;
begin
  if p_token is null or char_length(p_token) < 16 then
    raise exception 'Nedostaje sesija.';
  end if;

  select * into v_me
  from public.players
  where game_id = v_code and token_hash = private.hash_token(p_token);

  if not found then
    raise exception 'Ova soba te ne prepoznaje.';
  end if;

  select * into v_game from public.games where id = v_code for update;
  if not found then
    return;
  end if;

  if v_game.status = 'lobby' then
    delete from public.players where id = v_me.id;

    select count(*) into v_remaining from public.players where game_id = v_code;
    if v_remaining = 0 then
      delete from public.games where id = v_code;
      return;
    end if;

    if v_game.host_id = v_me.id then
      perform private.promote_host(v_code, v_me.id);
    else
      perform private.ping_game(v_code);
    end if;
    return;
  end if;

  update public.players set is_active = false where id = v_me.id;

  if v_game.judge_id = v_me.id and v_game.phase in ('answering', 'judging') then
    update public.games
    set phase = 'results',
        phase_ends_at = null,
        winner_player_id = null,
        winner_answer_id = null
    where id = v_code;
  end if;

  select count(*) into v_remaining
  from public.players
  where game_id = v_code and is_active;

  if v_remaining = 0 then
    delete from public.games where id = v_code;
    return;
  end if;

  if v_game.host_id = v_me.id then
    perform private.promote_host(v_code, v_me.id);
  else
    perform private.ping_game(v_code);
  end if;

  -- Ako su svi preostali već odgovorili, sudac može odmah birati.
  select * into v_game from public.games where id = v_code;
  if v_game.phase = 'answering' and v_game.judge_id is not null then
    select count(*) into v_required
    from public.players
    where game_id = v_code and is_active and id <> v_game.judge_id;

    select count(*) into v_submitted
    from public.answers
    where game_id = v_code and round_number = v_game.round_number;

    if v_required > 0 and v_submitted >= v_required then
      update public.games
      set phase = 'judging',
          phase_ends_at = now() + interval '90 seconds'
      where id = v_code;
    end if;
  end if;
end;
$$;

-- ------------------------------------------------------------
--  SIGURNOST
-- ------------------------------------------------------------

alter table public.questions enable row level security;
alter table public.games enable row level security;
alter table public.players enable row level security;
alter table public.answers enable row level security;

revoke all on public.questions from anon, authenticated;
revoke all on public.games from anon, authenticated;
revoke all on public.players from anon, authenticated;
revoke all on public.answers from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

revoke execute on function public.create_game(text, integer, integer, text[]) from public;
revoke execute on function public.join_game(text, text, text) from public;
revoke execute on function public.peek_game(text) from public;
revoke execute on function public.get_game_state(text, text) from public;
revoke execute on function public.update_settings(text, text, integer, integer, text[]) from public;
revoke execute on function public.start_game(text, text) from public;
revoke execute on function public.submit_answer(text, text, text) from public;
revoke execute on function public.sync_phase(text, text) from public;
revoke execute on function public.judge_vote(text, text, bigint) from public;
revoke execute on function public.next_round(text, text) from public;
revoke execute on function public.skip_round(text, text) from public;
revoke execute on function public.rematch(text, text) from public;
revoke execute on function public.leave_game(text, text) from public;

grant execute on function public.create_game(text, integer, integer, text[]) to anon, authenticated;
grant execute on function public.join_game(text, text, text) to anon, authenticated;
grant execute on function public.peek_game(text) to anon, authenticated;
grant execute on function public.get_game_state(text, text) to anon, authenticated;
grant execute on function public.update_settings(text, text, integer, integer, text[]) to anon, authenticated;
grant execute on function public.start_game(text, text) to anon, authenticated;
grant execute on function public.submit_answer(text, text, text) to anon, authenticated;
grant execute on function public.sync_phase(text, text) to anon, authenticated;
grant execute on function public.judge_vote(text, text, bigint) to anon, authenticated;
grant execute on function public.next_round(text, text) to anon, authenticated;
grant execute on function public.skip_round(text, text) to anon, authenticated;
grant execute on function public.rematch(text, text) to anon, authenticated;
grant execute on function public.leave_game(text, text) to anon, authenticated;
