import type { SxProps, Theme } from '@mui/material/styles'
import { designTokens } from '../tokens'

export const promptBoxStyles = {
  root: {
    backgroundColor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    boxShadow: designTokens.shadows.raised,
    p: 1.5,
    width: '100%',
    transition: 'border-color 180ms ease, box-shadow 180ms ease',
    '&:focus-within': {
      borderColor: 'primary.main',
      boxShadow: '0 0 0 3px rgba(249, 115, 22, 0.12)',
    },
  },
  status: {
    alignItems: 'center', color: 'text.secondary', display: 'flex', gap: 1,
    mb: 1, transition: 'color 200ms ease',
  },
  statusDot: {
    animation: 'prompt-box-pulse 1s ease-in-out infinite',
    backgroundColor: 'primary.main', borderRadius: '50%', flex: 'none', height: 8, width: 8,
  },
  statusText: { color: 'text.secondary', fontSize: 12, fontWeight: 600 },
  inputRow: { alignItems: 'flex-end', display: 'flex', gap: 1.25 },
  textarea: {
    background: 'none', border: 0, color: 'text.primary', flex: 1,
    font: '400 14px/22px inherit', minHeight: 52, minWidth: 0, outline: 0, overflow: 'auto', p: 0.75,
    resize: 'vertical', userSelect: 'text',
    '&::placeholder': { color: 'text.secondary', opacity: 0.8 },
  },
  send: (busy: boolean, canSend: boolean): SxProps<Theme> => ({
    alignItems: 'center', appearance: 'none',
    backgroundColor: busy || canSend ? 'primary.main' : 'action.disabledBackground',
    border: 0, borderRadius: 2, color: busy || canSend ? 'primary.contrastText' : 'text.disabled',
    cursor: busy || canSend ? 'pointer' : 'default', display: 'flex',
    flex: 'none', height: 40, justifyContent: 'center', p: 0,
    transition: 'background-color 180ms ease, transform 180ms ease', width: 44,
    '&:hover': { backgroundColor: busy || canSend ? 'primary.dark' : 'action.disabledBackground', transform: busy || canSend ? 'translateY(-1px)' : 'none' },
    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 3 },
  }),
  stopIcon: { backgroundColor: 'currentColor', borderRadius: '2px', height: 11, width: 11 },
  hint: { color: 'text.disabled', fontSize: 10, mt: 0.75, px: 0.75 },
} as const
