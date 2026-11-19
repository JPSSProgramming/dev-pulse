import type { SxProps, Theme } from '@mui/material/styles'
import { designTokens } from '../tokens'

export const promptBoxStyles = {
  root: {
    backgroundColor: 'background.paper',
    borderRadius: 3,
    boxShadow: designTokens.shadows.raised,
    p: '10px 10px 10px 18px',
    width: 'min(100%, 520px)',
  },
  status: {
    alignItems: 'center', color: 'text.secondary', display: 'flex', gap: 1,
    height: 0, overflow: 'hidden', opacity: 0, transition: 'color 200ms ease',
  },
  statusDot: {
    backgroundColor: 'text.primary', borderRadius: '50%', flex: 'none', height: 8, width: 8,
    '[data-state="thinking"] &': { animation: 'prompt-box-pulse 1s ease-in-out infinite' },
    '[data-state="done"] &': { backgroundColor: designTokens.colors.success },
  },
  statusText: { fontSize: 13, fontWeight: 500 },
  inputRow: { alignItems: 'flex-end', display: 'flex', gap: 1 },
  textarea: {
    background: 'none', border: 0, color: 'text.primary', flex: 1,
    font: '400 15px/22px inherit', minWidth: 0, outline: 0, overflow: 'hidden', p: 0,
    resize: 'none', userSelect: 'text',
    '&::placeholder': { color: 'text.secondary', opacity: 0.8 },
  },
  send: {
    alignItems: 'center', appearance: 'none', backgroundColor: 'action.hover', border: 0,
    borderRadius: '50%', color: 'text.secondary', cursor: 'pointer', display: 'flex',
    flex: 'none', height: 32, justifyContent: 'center', overflow: 'hidden', p: 0,
    position: 'relative', transition: 'background-color 200ms ease, color 200ms ease', width: 32,
    '&:hover': { backgroundColor: 'action.selected' },
    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
    '&.prompt-box-ready': { backgroundColor: 'primary.main', color: 'primary.contrastText' },
  },
  arrow: { display: 'grid', inset: 0, placeItems: 'center', position: 'absolute' },
  stopIcon: { backgroundColor: 'currentColor', borderRadius: '3px', height: 10, position: 'absolute', transform: 'scale(0)', width: 10 },
} satisfies Record<string, SxProps<Theme>>
