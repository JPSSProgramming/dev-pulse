import type { SxProps, Theme } from '@mui/material/styles'

export const authStyles = {
  title: { fontWeight: 700, pb: 1 },
  content: { pt: 1 },
  description: { fontSize: 13, lineHeight: 1.5 },
  actions: { px: 3, py: 2 },
} satisfies Record<string, SxProps<Theme>>
