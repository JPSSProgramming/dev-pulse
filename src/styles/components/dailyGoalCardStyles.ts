import type { SxProps, Theme } from '@mui/material/styles'

export const dailyGoalCardStyles = {
  card: { borderColor: 'divider', borderRadius: 2.5, transition: 'border-color 160ms ease, box-shadow 160ms ease', '&:hover': { borderColor: 'rgba(249,115,22,.35)', boxShadow: '0 6px 20px rgba(30,20,10,.05)' } },
  content: { p: { xs: 1.5, sm: 1.75 }, '&:last-child': { pb: { xs: 1.5, sm: 1.75 } } },
  main: { minWidth: 0 },
  heading: { alignItems: 'flex-start', display: 'flex', gap: 1 },
  title: { fontSize: 13, fontWeight: 750, lineHeight: 1.4, overflowWrap: 'anywhere' },
  description: { color: 'text.secondary', fontSize: 10, lineHeight: 1.55, mt: 0.35, whiteSpace: 'pre-wrap' },
  metadata: { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 0.6, mt: 0.9 },
  chip: { borderRadius: 1, fontSize: 9, height: 22, fontWeight: 750 },
  priority: (priority: string): SxProps<Theme> => ({
    bgcolor: priority === 'high' ? 'rgba(239,68,68,.12)' : priority === 'medium' ? 'rgba(249,115,22,.12)' : 'action.hover',
    color: priority === 'high' ? 'error.main' : priority === 'medium' ? 'primary.main' : 'text.secondary',
    borderRadius: 1, fontSize: 9, height: 22, fontWeight: 750,
  }),
  metaText: { color: 'text.secondary', fontSize: 9 },
  progressRow: { alignItems: 'center', display: 'flex', gap: 0.8, mt: 1.1 },
  progressBar: { borderRadius: 4, flex: 1, height: 5 },
  progressText: { fontSize: 10, fontVariantNumeric: 'tabular-nums', fontWeight: 800, minWidth: 32, textAlign: 'right' },
  progressInput: { width: 65, '& .MuiInputBase-root': { fontSize: 10, height: 28 } },
  footer: { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1 },
  statusSelect: { minWidth: { xs: 110, sm: 125 }, '& .MuiInputBase-root': { fontSize: 10, height: 36 } },
  prioritySelect: { minWidth: { xs: 100, sm: 112 }, '& .MuiInputBase-root': { fontSize: 10, height: 36 } },
  dateSelect: { maxWidth: 150, '& .MuiInputBase-root': { fontSize: 10, height: 30 } },
} satisfies Record<string, SxProps<Theme> | ((priority: string) => SxProps<Theme>)>
