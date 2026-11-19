import { useEffect, useRef } from 'react'
import { Box } from '@mui/material'
import { holdToPublishStyles } from '../../styles/components/commonStyles'

type HoldToPublishProps = {
  label: string
  completedLabel: string
  onComplete?: () => void
}

type Spring = {
  x: number
  v: number
  target: number
  stiffness: number
  damping: number
}

const FULL_WIDTH = 220
const DOT_SIZE = 56
const HOLD_MS = 1200
const DONE_MS = 1700

function stepSpring(spring: Spring, dt: number) {
  const acceleration = -spring.stiffness * (spring.x - spring.target) - spring.damping * spring.v
  spring.v += acceleration * dt
  spring.x += spring.v * dt
}

function Icon({ completed }: { completed?: boolean }) {
  return completed ? (
    <svg aria-hidden="true" fill="none" height="24" viewBox="0 0 24 24" width="24">
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.6" />
    </svg>
  ) : (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path d="M12 15V4m-4.5 4.5L12 4l4.5 4.5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  )
}

export default function HoldToPublish({ label, completedLabel, onComplete }: HoldToPublishProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const topLabelRef = useRef<HTMLSpanElement>(null)
  const holdingRef = useRef(false)
  const modeRef = useRef<'idle' | 'holding' | 'done'>('idle')

  useEffect(() => {
    const button = buttonRef.current
    const fill = fillRef.current
    const topLabel = topLabelRef.current
    if (!button || !fill || !topLabel) return

    const progress: Spring = { x: 0, v: 0, target: 0, stiffness: 260, damping: 14 }
    const width: Spring = { x: FULL_WIDTH, v: 0, target: FULL_WIDTH, stiffness: 320, damping: 20 }
    const scale: Spring = { x: 1, v: 0, target: 1, stiffness: 520, damping: 20 }
    const shake: Spring = { x: 0, v: 0, target: 0, stiffness: 700, damping: 9 }
    let doneTimer: number | undefined
    let last = performance.now()
    let frame = 0

    const reset = () => {
      button.classList.remove('hold-to-publish-done')
      button.setAttribute('aria-label', label)
      modeRef.current = 'idle'
      progress.x = 0
      progress.v = 0
      width.target = FULL_WIDTH
    }

    const complete = () => {
      if (modeRef.current !== 'holding') return
      holdingRef.current = false
      modeRef.current = 'done'
      button.classList.add('hold-to-publish-done')
      button.setAttribute('aria-label', completedLabel)
      width.target = DOT_SIZE
      scale.target = 1
      onComplete?.()
      doneTimer = window.setTimeout(reset, DONE_MS)
    }

    const start = () => {
      if (modeRef.current !== 'idle') return
      holdingRef.current = true
      modeRef.current = 'holding'
      scale.target = 0.96
    }

    const stop = () => {
      if (modeRef.current !== 'holding') return
      holdingRef.current = false
      modeRef.current = 'idle'
      scale.target = 1
      if (progress.x < 1) {
        progress.target = 0
        shake.v += 260 * Math.min(1, progress.x * 2 + 0.3)
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      start()
      try {
        button.setPointerCapture(event.pointerId)
      } catch {
        // Pointer capture is unavailable in some embedded browsers.
      }
    }
    const onPointerUp = () => stop()
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
        event.preventDefault()
        start()
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') stop()
    }
    const onContextMenu = (event: MouseEvent) => event.preventDefault()

    button.addEventListener('pointerdown', onPointerDown)
    button.addEventListener('pointerup', onPointerUp)
    button.addEventListener('pointercancel', onPointerUp)
    button.addEventListener('lostpointercapture', onPointerUp)
    button.addEventListener('keydown', onKeyDown)
    button.addEventListener('keyup', onKeyUp)
    button.addEventListener('contextmenu', onContextMenu)

    const render = () => {
      const currentWidth = width.x
      const currentFill = Math.max(0, progress.x) * currentWidth
      button.style.width = `${currentWidth}px`
      button.style.transform = `translateX(${shake.x}px) scale(${scale.x})`
      fill.style.width = `${currentFill}px`
      topLabel.style.clipPath = `inset(0 ${Math.max(0, currentWidth - currentFill)}px 0 0)`
    }

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now

      if (holdingRef.current) {
        progress.x = Math.min(1, progress.x + (dt * 1000) / HOLD_MS)
        progress.v = 0
        progress.target = progress.x
        if (progress.x >= 1) complete()
      } else {
        stepSpring(progress, dt)
      }
      stepSpring(width, dt)
      stepSpring(scale, dt)
      stepSpring(shake, dt)
      render()
      frame = window.requestAnimationFrame(animate)
    }

    frame = window.requestAnimationFrame(animate)
    return () => {
      window.cancelAnimationFrame(frame)
      if (doneTimer) window.clearTimeout(doneTimer)
      button.removeEventListener('pointerdown', onPointerDown)
      button.removeEventListener('pointerup', onPointerUp)
      button.removeEventListener('pointercancel', onPointerUp)
      button.removeEventListener('lostpointercapture', onPointerUp)
      button.removeEventListener('keydown', onKeyDown)
      button.removeEventListener('keyup', onKeyUp)
      button.removeEventListener('contextmenu', onContextMenu)
    }
  }, [completedLabel, label, onComplete])

  return (
    <Box sx={holdToPublishStyles.root}>
      <Box
        ref={buttonRef}
        aria-label={label}
        component="button"
        role="button"
        tabIndex={0}
        type="button"
        sx={[holdToPublishStyles.button, { height: 56, width: FULL_WIDTH }]}
      >
        <Box className="hold-to-publish-fill" ref={fillRef} sx={holdToPublishStyles.fill} />
        <Box className="hold-to-publish-label" sx={holdToPublishStyles.label}>
          <Icon />
          {label}
        </Box>
        <Box className="hold-to-publish-label" ref={topLabelRef} sx={holdToPublishStyles.topLabel}>
          <Icon />
          {label}
        </Box>
        <Box className="hold-to-publish-check" sx={holdToPublishStyles.check}>
          <Icon completed />
        </Box>
      </Box>
    </Box>
  )
}
