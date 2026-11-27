import { Box, Typography } from '@mui/material'
import { promptBoxStyles } from '../../styles/components/promptStyles'

type PromptBoxProps = {
  value: string
  placeholder: string
  inputLabel: string
  hint: string
  sendLabel: string
  stopLabel: string
  busy: boolean
  onChange: (value: string) => void
  onSubmit: () => void
  onStop: () => void
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
      <path d="M12 19V5m-6 6 6-6 6 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" />
    </svg>
  )
}

export default function PromptBox({
  value,
  placeholder,
  inputLabel,
  hint,
  sendLabel,
  stopLabel,
  busy,
  onChange,
  onSubmit,
  onStop,
}: PromptBoxProps) {
  const canSend = Boolean(value.trim())

  return (
    <Box
      component="form"
      onSubmit={(event) => {
        event.preventDefault()
        if (!busy) onSubmit()
      }}
      sx={promptBoxStyles.root}
    >
      {busy && (
        <Box aria-live="polite" sx={promptBoxStyles.status}>
          <Box sx={promptBoxStyles.statusDot} />
          <Typography component="span" sx={promptBoxStyles.statusText}>{stopLabel}</Typography>
        </Box>
      )}
      <Box sx={promptBoxStyles.inputRow}>
        <Box
          aria-label={inputLabel}
          component="textarea"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              if (!busy) onSubmit()
            }
          }}
          placeholder={placeholder}
          rows={2}
          sx={promptBoxStyles.textarea}
          value={value}
        />
        <Box
          aria-label={busy ? stopLabel : sendLabel}
          component="button"
          disabled={!busy && !canSend}
          onClick={busy ? onStop : undefined}
          sx={promptBoxStyles.send(busy, canSend)}
          type={busy ? 'button' : 'submit'}
        >
          {busy ? <Box sx={promptBoxStyles.stopIcon} /> : <ArrowIcon />}
        </Box>
      </Box>
      <Typography sx={promptBoxStyles.hint}>
        {hint}
      </Typography>
    </Box>
  )
}
