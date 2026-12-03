import type { SxProps, Theme } from '@mui/material/styles'

export const codeEditorStyles = {
  root: { border: '1px solid', borderColor: 'divider', borderRadius: 2, minWidth: 0, overflow: 'hidden' },
  label: { bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider', color: 'text.secondary', fontSize: 10, fontWeight: 800, px: 1.25, py: 0.9 },
  editorFrame: { display: 'grid', gridTemplateColumns: '38px minmax(0,1fr)', height: { xs: 280, sm: 360 }, overflow: 'hidden' },
  lineNumbers: { bgcolor: 'action.hover', borderRight: '1px solid', borderColor: 'divider', color: 'text.disabled', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 11, height: { xs: 280, sm: 360 }, lineHeight: '1.65', overflow: 'hidden', pt: 1.25, textAlign: 'right', userSelect: 'none' },
  lineNumber: (error: boolean): SxProps<Theme> => ({ bgcolor: error ? 'error.main' : 'transparent', color: error ? 'error.contrastText' : 'text.disabled', height: '1.65em', pr: 0.75 }),
  textarea: {
    bgcolor: 'background.paper',
    border: 0,
    color: 'text.primary',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    lineHeight: 1.65,
    boxSizing: 'border-box',
    height: { xs: 280, sm: 360 },
    outline: 0,
    overflow: 'auto',
    p: 1.25,
    resize: 'none',
    whiteSpace: 'pre',
    '&::placeholder': { color: 'text.disabled', opacity: 1 },
    '&:focus-visible': { boxShadow: 'inset 0 0 0 1px #f97316' },
  },
} satisfies Record<string, SxProps<Theme> | ((error: boolean) => SxProps<Theme>)>
