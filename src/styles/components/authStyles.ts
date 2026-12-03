import type { SxProps, Theme } from '@mui/material/styles'

export const authStyles = {
  title: { fontWeight: 700, pb: 1 },
  content: { pt: 1 },
  description: { fontSize: 13, lineHeight: 1.5 },
  providerButton: {
    borderColor: 'divider', borderRadius: 2, color: 'text.primary', fontWeight: 650,
    minHeight: 44, textTransform: 'none',
    '&.Mui-disabled': { borderColor: 'divider', color: 'text.primary', opacity: 0.78 },
    '& .MuiSvgIcon-root': { fontSize: 19 },
  },
  providerDivider: { color: 'text.secondary', fontSize: 11 },
  actions: { px: 3, py: 2 },
  secondaryButton: {
    borderRadius: '13px',
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: 15,
    fontWeight: 500,
    minHeight: 45,
    px: 1.75,
    textTransform: 'none',
  },
} satisfies Record<string, SxProps<Theme>>
