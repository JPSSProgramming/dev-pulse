import { useEffect, useRef, useState } from 'react'
import { Box, ButtonBase, SvgIcon, Typography } from '@mui/material'
import { useTranslation } from '../../translation/TranslationProvider'
import { springDropdownStyles } from '../../styles/components/dailyGoalsStyles'

type Spring = { x: number; v: number; target: number; stiffness: number; damping: number }

function createSpring(x: number, stiffness: number, damping: number): Spring {
  return { x, v: 0, target: x, stiffness, damping }
}

function stepSpring(spring: Spring, dt: number) {
  const acceleration = -spring.stiffness * (spring.x - spring.target) - spring.damping * spring.v
  spring.v += acceleration * dt
  spring.x += spring.v * dt
}

export default function SpringDropdown() {
  const { t } = useTranslation()
  const statuses = [
    { key: 'backlog', label: t('dailyGoals.statuses.backlog'), color: '#8f8f8f' },
    { key: 'inProgress', label: t('dailyGoals.statuses.inProgress'), color: '#7656ef' },
    { key: 'inReview', label: t('dailyGoals.statuses.inReview'), color: '#7b8cff' },
    { key: 'done', label: t('dailyGoals.statuses.done'), color: '#34d17a' },
  ]

  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(1)
  const [frame, setFrame] = useState({ height: 0, chevron: 0, opacity: 0, highlightTop: 6, highlightBottom: 50, rowPositions: [0, 0, 0, 0] })
  const rowSprings = useRef(statuses.map(() => createSpring(0, 400, 34)))
  const heightSpring = useRef(createSpring(0, 360, 24))
  const chevronSpring = useRef(createSpring(0, 300, 18))
  const opacitySpring = useRef(createSpring(0, 400, 34))
  const highlightTopSpring = useRef(createSpring(6, 620, 36))
  const highlightBottomSpring = useRef(createSpring(50, 620, 36))

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let animationFrame = 0
    const menuHeight = 188

    heightSpring.current.target = open ? menuHeight : 0
    chevronSpring.current.target = open ? 1 : 0
    opacitySpring.current.target = open ? 1 : 0

    rowSprings.current.forEach((spring, index) => {
      window.setTimeout(() => {
        spring.target = open ? 1 : 0
        if (reducedMotion) spring.x = spring.target
      }, open ? 50 + index * 45 : (statuses.length - 1 - index) * 20)
    })

    const animate = () => {
      const dt = 1 / 60
      ;[heightSpring.current, chevronSpring.current, opacitySpring.current, highlightTopSpring.current, highlightBottomSpring.current, ...rowSprings.current].forEach((spring) => {
        if (reducedMotion) {
          spring.x = spring.target
          spring.v = 0
        } else {
          stepSpring(spring, dt)
        }
      })

      setFrame({
        height: Math.max(0, heightSpring.current.x),
        chevron: chevronSpring.current.x,
        opacity: opacitySpring.current.x,
        highlightTop: highlightTopSpring.current.x,
        highlightBottom: highlightBottomSpring.current.x,
        rowPositions: rowSprings.current.map((spring) => spring.x),
      })
      animationFrame = window.requestAnimationFrame(animate)
    }

    animationFrame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(animationFrame)
  }, [open, statuses.length])

  const setHighlight = (index: number) => {
    const top = 6 + index * 44
    highlightTopSpring.current.target = top
    highlightBottomSpring.current.target = top + 44
  }

  const selectStatus = (index: number) => {
    setSelected(index)
    setOpen(false)
  }

  return (
    <Box sx={springDropdownStyles.root}>
      <ButtonBase
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((value) => !value)}
        sx={springDropdownStyles.trigger}
      >
        <Box sx={springDropdownStyles.selectedRow}>
          <Box sx={springDropdownStyles.dot(statuses[selected].color)} />
          <Typography sx={springDropdownStyles.selectedLabel}>{statuses[selected].label}</Typography>
        </Box>
        <SvgIcon sx={springDropdownStyles.chevron(frame.chevron * 180)}>
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </SvgIcon>
      </ButtonBase>

      <Box
        role="listbox"
        aria-label={t('dailyGoals.statusLabel')}
        sx={springDropdownStyles.menu(frame.height, frame.opacity)}
      >
        <Box
          sx={springDropdownStyles.highlight(frame.highlightTop, frame.highlightBottom - frame.highlightTop)}
        />
        {statuses.map((status, index) => {
          const rowPosition = frame.rowPositions[index] ?? 0
          return (
            <ButtonBase
              key={status.key}
              role="option"
              aria-selected={selected === index}
              onPointerEnter={() => setHighlight(index)}
              onClick={() => selectStatus(index)}
              sx={springDropdownStyles.row(rowPosition)}
            >
              <Box sx={springDropdownStyles.dot(status.color)} />
              <Typography sx={springDropdownStyles.rowLabel}>{status.label}</Typography>
              {selected === index && (
                <SvgIcon sx={springDropdownStyles.checkIcon}>
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </SvgIcon>
              )}
            </ButtonBase>
          )
        })}
      </Box>
    </Box>
  )
}
