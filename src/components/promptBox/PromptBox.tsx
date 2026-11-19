import { useEffect, useRef } from 'react'
import { Box, Typography } from '@mui/material'
import { promptBoxStyles } from '../../styles/components/promptStyles'

type Spring = {
  x: number
  v: number
  target: number
  stiffness: number
  damping: number
}

type PromptBoxProps = {
  placeholder: string
  thinkingLabel: string
  readyLabel: string
  stoppedLabel: string
}

function stepSpring(spring: Spring, dt: number) {
  const acceleration = -spring.stiffness * (spring.x - spring.target) - spring.damping * spring.v
  spring.v += acceleration * dt
  spring.x += spring.v * dt
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
      <path d="M12 19V5m-6 6 6-6 6 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" />
    </svg>
  )
}

export default function PromptBox({ placeholder, thinkingLabel, readyLabel, stoppedLabel }: PromptBoxProps) {
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const sendRef = useRef<HTMLButtonElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  const statusTextRef = useRef<HTMLSpanElement>(null)
  const arrowRef = useRef<HTMLSpanElement>(null)
  const stopIconRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const field = fieldRef.current
    const send = sendRef.current
    const status = statusRef.current
    const statusText = statusTextRef.current
    const arrow = arrowRef.current
    const stopIcon = stopIconRef.current
    if (!field || !send || !status || !statusText || !arrow || !stopIcon) return

    const height: Spring = { x: 22, v: 0, target: 22, stiffness: 420, damping: 34 }
    const statusHeight: Spring = { x: 0, v: 0, target: 0, stiffness: 380, damping: 30 }
    const morph: Spring = { x: 0, v: 0, target: 0, stiffness: 520, damping: 30 }
    let busy = false
    let frame = 0
    let finishTimer: number | undefined
    let closeTimer: number | undefined

    const fit = () => {
      field.style.height = 'auto'
      height.target = Math.min(field.scrollHeight, 88)
      send.classList.toggle('prompt-box-ready', busy || Boolean(field.value.trim()))
    }

    const setStatus = (kind: 'thinking' | 'done' | 'stopped', text: string) => {
      status.dataset.state = kind
      statusText.textContent = text
    }

    const clearTimers = () => {
      if (finishTimer) window.clearTimeout(finishTimer)
      if (closeTimer) window.clearTimeout(closeTimer)
      finishTimer = undefined
      closeTimer = undefined
    }

    const finish = (text: string) => {
      busy = false
      morph.target = 0
      setStatus(text === stoppedLabel ? 'stopped' : 'done', text)
      fit()
      closeTimer = window.setTimeout(() => {
        statusHeight.target = 0
      }, 1600)
    }

    const submit = () => {
      if (busy || !field.value.trim()) return
      busy = true
      morph.target = 1
      statusHeight.target = 1
      setStatus('thinking', thinkingLabel)
      send.setAttribute('aria-label', stoppedLabel)
      window.setTimeout(() => {
        field.value = ''
        fit()
      }, 300)
      finishTimer = window.setTimeout(() => finish(readyLabel), 2300)
    }

    const cancelRequest = () => {
      if (!busy) return
      clearTimers()
      finish(stoppedLabel)
    }

    const onInput = () => fit()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        submit()
      }
    }
    const onSend = () => {
      if (busy) cancelRequest()
      else submit()
    }

    field.addEventListener('input', onInput)
    field.addEventListener('keydown', onKeyDown)
    send.addEventListener('click', onSend)
    fit()

    const animate = (now: number) => {
      const previous = (animate as typeof animate & { last?: number }).last ?? now
      const dt = Math.min((now - previous) / 1000, 1 / 30)
      ;(animate as typeof animate & { last?: number }).last = now
      stepSpring(height, dt)
      stepSpring(statusHeight, dt)
      stepSpring(morph, dt)

      field.style.height = `${height.x.toFixed(2)}px`
      const statusOpen = Math.max(0, Math.min(1, statusHeight.x))
      status.style.height = `${Math.max(0, statusHeight.x * 30).toFixed(2)}px`
      status.style.opacity = statusOpen.toFixed(3)
      const morphValue = Math.max(0, Math.min(1.2, morph.x))
      arrow.style.transform = `scale(${Math.max(0, 1 - morphValue)}) rotate(${morphValue * 90}deg)`
      stopIcon.style.transform = `scale(${Math.max(0, morphValue)})`
      frame = window.requestAnimationFrame(animate)
    }

    frame = window.requestAnimationFrame(animate)
    return () => {
      window.cancelAnimationFrame(frame)
      clearTimers()
      field.removeEventListener('input', onInput)
      field.removeEventListener('keydown', onKeyDown)
      send.removeEventListener('click', onSend)
    }
  }, [readyLabel, stoppedLabel, thinkingLabel])

  return (
    <Box sx={promptBoxStyles.root}>
      <Box
        ref={statusRef}
        aria-live="polite"
        sx={promptBoxStyles.status}
      >
        <Box
          sx={promptBoxStyles.statusDot}
        />
        <Typography ref={statusTextRef} component="span" sx={promptBoxStyles.statusText} />
      </Box>
      <Box sx={promptBoxStyles.inputRow}>
        <Box
          ref={fieldRef}
          aria-label={placeholder}
          component="textarea"
          onKeyDown={(event) => {
            if (event.key === 'Tab') event.stopPropagation()
          }}
          placeholder={placeholder}
          rows={1}
          sx={promptBoxStyles.textarea}
        />
        <Box
          ref={sendRef}
          aria-label="Send"
          component="button"
          sx={promptBoxStyles.send}
        >
          <Box ref={arrowRef} sx={promptBoxStyles.arrow}><ArrowIcon /></Box>
          <Box ref={stopIconRef} sx={promptBoxStyles.stopIcon} />
        </Box>
      </Box>
    </Box>
  )
}
