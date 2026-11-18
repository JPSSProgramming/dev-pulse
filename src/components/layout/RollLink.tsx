import { useEffect, useRef, useState } from 'react'
import { Box, Typography } from '@mui/material'

type Spring = { x: number; v: number; target: number }

function createSpring(): Spring {
  return { x: 0, v: 0, target: 0 }
}

function stepSpring(spring: Spring, dt: number) {
  const stiffness = 380
  const damping = 24
  const acceleration = -stiffness * (spring.x - spring.target) - damping * spring.v
  spring.v += acceleration * dt
  spring.x += spring.v * dt
}

export default function RollLink({
  label,
  active,
  dimmed,
  number,
  onClick,
  hidden = false,
}: {
  label: string
  active: boolean
  dimmed: boolean
  number: string
  onClick: () => void
  hidden?: boolean
}) {
  const letters = Array.from(label)
  const springs = useRef(letters.map(createSpring))
  const timers = useRef<number[]>([])
  const [positions, setPositions] = useState(letters.map(() => 0))
  const frame = useRef(0)

  const startAnimation = () => {
    window.cancelAnimationFrame(frame.current)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const animate = () => {
      springs.current.forEach((spring) => {
        if (reducedMotion) {
          spring.x = spring.target
          spring.v = 0
        } else {
          stepSpring(spring, 1 / 60)
        }
      })
      setPositions(springs.current.map((spring) => spring.x))
      const settling = springs.current.some((spring) =>
        Math.abs(spring.x - spring.target) > 0.001 || Math.abs(spring.v) > 0.001,
      )
      frame.current = settling ? window.requestAnimationFrame(animate) : 0
    }
    frame.current = window.requestAnimationFrame(animate)
  }

  useEffect(() => () => {
    window.cancelAnimationFrame(frame.current)
    timers.current.forEach(window.clearTimeout)
  }, [])

  const setLetterTargets = (target: number) => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []

    springs.current.forEach((spring, index) => {
      const timer = window.setTimeout(() => {
        spring.target = target
        startAnimation()
      }, index * 30)
      timers.current.push(timer)
    })
  }

  const handleEnter = () => {
    setLetterTargets(1)
  }

  const handleLeave = () => {
    setLetterTargets(active ? 1 : 0)
  }

  return (
    <Box
      component="button"
      type="button"
      className="roll-link"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      sx={{
        alignItems: 'center',
        appearance: 'none',
        background: active ? 'rgba(124, 92, 255, 0.16)' : 'transparent',
        border: 0,
        borderRadius: '12px',
        color: dimmed ? 'rgba(255, 255, 255, 0.38)' : '#fff',
        cursor: 'pointer',
        gap: 0.75,
        height: 44,
        px: 1.25,
        textAlign: 'left',
        transition: 'color 220ms ease, background-color 220ms ease',
        display: hidden ? 'none' : 'flex',
        width: '100%',
        '&:focus-visible': { outline: '2px solid #9b7bff', outlineOffset: 2 },
      }}
    >
      <Box className="roll-text" sx={{ display: 'flex', alignItems: 'center', position: 'relative' }} aria-hidden>
        {letters.map((letter, index) => (
          <Box
            key={`${letter}-${index}`}
            sx={{
              display: 'inline-block',
              height: '1.12em',
              lineHeight: '1.12',
              overflow: 'hidden',
              whiteSpace: 'pre',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                transform: `translateY(${-positions[index] * 50}%)`,
                willChange: 'transform',
              }}
            >
              <Typography component="span" sx={{ fontSize: 14, fontWeight: active ? 700 : 600, height: '1.12em', lineHeight: '1.12' }}>
                {letter}
              </Typography>
              <Typography component="span" sx={{ fontSize: 14, fontWeight: active ? 700 : 600, height: '1.12em', lineHeight: '1.12' }}>
                {letter}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
      <Typography
        component="span"
        className="roll-number"
        sx={{
          color: 'rgba(255, 255, 255, 0.38)',
          fontSize: 10,
          fontVariantNumeric: 'tabular-nums',
          ml: 'auto',
        }}
        aria-hidden
      >
        {number}
      </Typography>
    </Box>
  )
}
