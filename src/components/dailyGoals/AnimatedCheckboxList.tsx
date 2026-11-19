import { useEffect, useRef } from 'react'
import { Box, IconButton, SvgIcon, Typography } from '@mui/material'
import { checkboxStyles } from '../../styles/components/commonStyles'

export type CheckboxListItem = {
  id: number
  label: string
  checked: boolean
}

type Spring = {
  x: number
  v: number
  target: number
  stiffness: number
  damping: number
}

type AnimatedCheckboxListProps = {
  items: CheckboxListItem[]
  countLabel: string
  removeLabel: string
  onToggle: (id: number) => void
  onRemove: (id: number) => void
}

const createSpring = (x: number, stiffness: number, damping: number): Spring => ({
  x,
  v: 0,
  target: x,
  stiffness,
  damping,
})

function stepSpring(spring: Spring, dt: number) {
  const acceleration = -spring.stiffness * (spring.x - spring.target) - spring.damping * spring.v
  spring.v += acceleration * dt
  spring.x += spring.v * dt
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
      <path d="m6 12.5 4 4L18 8" />
    </svg>
  )
}

export default function AnimatedCheckboxList({
  items,
  countLabel,
  removeLabel,
  onToggle,
  onRemove,
}: AnimatedCheckboxListProps) {
  const itemRefs = useRef(new Map<number, {
    button: HTMLButtonElement
    check: SVGPathElement
    strike: HTMLSpanElement
  }>())
  const springsRef = useRef(new Map<number, {
    fill: Spring
    pop: Spring
    check: Spring
    strike: Spring
  }>())
  const countRef = useRef<HTMLSpanElement>(null)
  const countSpring = useRef(createSpring(items.filter((item) => item.checked).length, 260, 22))
  const previousItemsRef = useRef(items)

  useEffect(() => {
    const previousItems = previousItemsRef.current
    previousItemsRef.current = items

    items.forEach((item) => {
      let springs = springsRef.current.get(item.id)
      if (!springs) {
        springs = {
          fill: createSpring(item.checked ? 1 : 0, 300, 24),
          pop: createSpring(1, 520, 13),
          check: createSpring(item.checked ? 1 : 0, 160, 20),
          strike: createSpring(item.checked ? 1 : 0, 140, 22),
        }
        springsRef.current.set(item.id, springs)
      }

      const previous = previousItems.find((previousItem) => previousItem.id === item.id)
      if (previous?.checked !== item.checked) {
        springs.fill.target = item.checked ? 1 : 0
        springs.pop.x = item.checked ? 0.7 : 0.85
        springs.pop.v = 5
        springs.check.target = item.checked ? 1 : 0
        springs.strike.target = item.checked ? 1 : 0
      }
    })

    countSpring.current.target = items.filter((item) => item.checked).length
  }, [items])

  useEffect(() => {
    let frame = 0
    let last = performance.now()

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      stepSpring(countSpring.current, dt)
      springsRef.current.forEach((springs) => {
        stepSpring(springs.fill, dt)
        stepSpring(springs.pop, dt)
        stepSpring(springs.check, dt)
        stepSpring(springs.strike, dt)
      })

      if (countRef.current) {
        countRef.current.style.transform = `translateY(${-16 * countSpring.current.x}px)`
      }
      itemRefs.current.forEach((elements, id) => {
        const item = items.find((entry) => entry.id === id)
        const springs = springsRef.current.get(id)
        if (!item || !springs) return
        const fill = Math.max(0, Math.min(1, springs.fill.x))
        elements.button.style.backgroundColor = fill > 0.01
          ? `color-mix(in srgb, #34b879 ${(fill * 100).toFixed(1)}%, rgba(0, 0, 0, 0.12))`
          : ''
        elements.button.style.transform = `scale(${springs.pop.x.toFixed(4)})`
        elements.check.style.strokeDashoffset = `${(18 * (1 - Math.max(0, Math.min(1, springs.check.x)))).toFixed(2)}`
        elements.strike.style.width = `${(Math.max(0, Math.min(1, springs.strike.x)) * 100).toFixed(2)}%`
        elements.button.setAttribute('aria-checked', String(item.checked))
      })

      frame = window.requestAnimationFrame(animate)
    }

    frame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frame)
  }, [items])

  return (
    <Box sx={checkboxStyles.card}>
      <Box sx={checkboxStyles.header}>
        <Typography sx={checkboxStyles.title}>{countLabel.split('|')[0]}</Typography>
        <Box sx={checkboxStyles.count}>
          <Box sx={checkboxStyles.countValue}>
            <Box ref={countRef} sx={checkboxStyles.countTrack}>
              {Array.from({ length: Math.max(items.length + 1, 5) }, (_, index) => (
                <Box component="span" key={index} sx={checkboxStyles.countItem}>{index}</Box>
              ))}
            </Box>
          </Box>
          <Box component="span">{countLabel.split('|')[1]}</Box>
        </Box>
      </Box>
      <Box component="ul" sx={checkboxStyles.list}>
        {items.map((item) => (
          <Box
            component="li"
            key={item.id}
            sx={checkboxStyles.item}
          >
            <Box
              ref={(element: HTMLButtonElement | null) => {
                if (!element) return
                const check = element.querySelector('path')
                const strike = element.parentElement?.querySelector<HTMLSpanElement>('.animated-checkbox-strike')
                if (check && strike) {
                  itemRefs.current.set(item.id, { button: element, check, strike })
                }
              }}
              aria-checked={item.checked}
              aria-label={item.label}
              component="button"
              onClick={() => onToggle(item.id)}
              role="checkbox"
              sx={checkboxStyles.checkbox}
            >
              <CheckIcon />
            </Box>
            <Box sx={checkboxStyles.labelWrap}>
              <Typography
                sx={checkboxStyles.label(item.checked)}
              >
                {item.label}
              </Typography>
              <Box className="animated-checkbox-strike" sx={checkboxStyles.strike} />
            </Box>
            <IconButton aria-label={removeLabel} onClick={() => onRemove(item.id)} size="small">
              <SvgIcon sx={checkboxStyles.removeIcon}>
                <path d="M7 21a2 2 0 0 1-2-2V7h14v12a2 2 0 0 1-2 2H7ZM8 9v9h2V9H8Zm6 0v9h2V9h-2ZM18 4h-3l-1-1h-4L9 4H6v2h12V4Z" />
              </SvgIcon>
            </IconButton>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
