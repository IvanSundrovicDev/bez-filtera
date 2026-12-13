import { useMemo } from 'react'

const COLORS = ['#d9ff43', '#ff6a4d', '#b9a0ff', '#8ee8ff', '#f6f1e7']

function random(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

export function Confetti({ pieces = 54 }: { pieces?: number }) {
  const particles = useMemo(
    () =>
      Array.from({ length: pieces }, (_, index) => ({
        id: index,
        left: `${random(index + 1) * 100}%`,
        delay: `${random(index + 11) * 0.8}s`,
        duration: `${2.8 + random(index + 21) * 2.8}s`,
        drift: `${-90 + random(index + 31) * 180}px`,
        color: COLORS[index % COLORS.length],
        size: 6 + random(index + 41) * 8,
        round: random(index + 51) > 0.55,
      })),
    [pieces],
  )

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden>
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="absolute top-0 block"
          style={{
            left: particle.left,
            width: particle.size,
            height: particle.round ? particle.size : particle.size * 2.2,
            background: particle.color,
            borderRadius: particle.round ? '999px' : '2px',
            animation: `confetti-fall ${particle.duration} ${particle.delay} cubic-bezier(0.2, 0.6, 0.3, 1) forwards`,
            ['--drift' as string]: particle.drift,
          }}
        />
      ))}
    </div>
  )
}
