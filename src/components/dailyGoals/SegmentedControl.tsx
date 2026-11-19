import { useEffect, useRef } from 'react'
import { Box, ButtonBase } from '@mui/material'
import { segmentedControlStyles } from '../../styles/components/dailyGoalsStyles'

type Spring = {
  x: number
  v: number
  target: number
}

type SegmentedControlProps = {
  options: string[]
  selectedIndex: number
  onChange: (index: number) => void
  ariaLabel: string
}

function stepSpring(spring: Spring, dt: number) {
  const acceleration = -300 * (spring.x - spring.target) - 20 * spring.v
  spring.v += acceleration * dt
  spring.x += spring.v * dt
}

export default function SegmentedControl({
  options,
  selectedIndex,
  onChange,
  ariaLabel,
}: SegmentedControlProps) {
  const controlRef = useRef<HTMLDivElement>(null)
  const highlightRef = useRef<HTMLSpanElement>(null)
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])
  const positionRef = useRef<Spring>({ x: 0, v: 0, target: 0 })

  useEffect(() => {
    const control = controlRef.current
    const highlight = highlightRef.current
    if (!control || !highlight) return

    let frame = 0
    let last = performance.now()
    let first = true

    const render = () => {
      const selectedButton = buttonRefs.current[selectedIndex]
      if (!selectedButton) return

      positionRef.current.target = selectedButton.offsetLeft
      const speed = Math.min(Math.abs(positionRef.current.v) / 1400, 0.22)
      highlight.style.width = `${selectedButton.offsetWidth}px`
      highlight.style.transform = `translateX(${positionRef.current.x.toFixed(2)}px) scale(${(1 + speed).toFixed(4)},${(1 - speed * 0.5).toFixed(4)})`
    }

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      const selectedButton = buttonRefs.current[selectedIndex]

      if (selectedButton && first) {
        positionRef.current.x = selectedButton.offsetLeft
        positionRef.current.target = selectedButton.offsetLeft
        first = false
      }

      stepSpring(positionRef.current, dt)
      render()
      frame = window.requestAnimationFrame(animate)
    }

    const resizeObserver = new ResizeObserver(render)
    resizeObserver.observe(control)
    frame = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
    }
  }, [selectedIndex, options.length])

  return (
    <Box
      ref={controlRef}
      role="tablist"
      aria-label={ariaLabel}
      sx={segmentedControlStyles.root}
    >
      <Box
        ref={highlightRef}
        aria-hidden="true"
        sx={segmentedControlStyles.highlight}
      />
      {options.map((option, index) => (
        <ButtonBase
          key={option}
          ref={(element) => {
            buttonRefs.current[index] = element
          }}
          aria-selected={selectedIndex === index}
          onClick={() => onChange(index)}
          role="tab"
          sx={segmentedControlStyles.button(selectedIndex === index)}
        >
          {option}
        </ButtonBase>
      ))}
    </Box>
  )
}
