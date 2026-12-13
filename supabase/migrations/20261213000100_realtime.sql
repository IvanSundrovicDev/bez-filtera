-- ============================================================
--  REALTIME — svaki update sobe šalje sićušni signal klijentima.
--  Klijenti zatim povuku svježe stanje preko get_game_state RPC-a.
-- ============================================================

create or replace function private.broadcast_game_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send(
    payload => jsonb_build_object('version', new.version, 'phase', new.phase),
    event => 'update',
    topic => 'game:' || new.id,
    private => false
  );
  return null;
exception
  when others then
    -- Realtime ne smije nikada blokirati samu igru.
    raise warning 'Bez Filtera realtime broadcast nije uspio: %', sqlerrm;
    return null;
end;
$$;

drop trigger if exists games_broadcast on public.games;
create trigger games_broadcast
after update on public.games
for each row execute function private.broadcast_game_update();
