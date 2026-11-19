import type { SxProps, Theme } from '@mui/material/styles'

export const aiToolsStyles = {
  root: { maxWidth: 760, mx: 'auto', p: { md: 6, xs: 3 } },
  title: { fontSize: { md: 34, xs: 28 }, fontWeight: 700, letterSpacing: '-0.03em' },
  promptArea: { alignItems: 'center', minHeight: 300, pt: 7 },
} satisfies Record<string, SxProps<Theme>>

export const comingSoonStyles = {
  root: { alignItems: 'center', display: 'flex', justifyContent: 'center', minHeight: '100vh', p: 4 },
  stack: { alignItems: 'center', maxWidth: 440, textAlign: 'center' },
  iconBox: { alignItems: 'center', backgroundColor: 'action.hover', borderRadius: '50%', color: 'primary.main', display: 'flex', height: 72, justifyContent: 'center', width: 72 },
  icon: { fontSize: 36 },
  title: { color: 'text.primary', fontSize: { sm: 32, xs: 28 }, fontWeight: 700 },
} satisfies Record<string, SxProps<Theme>>

export const workspaceStyles = {
  root: { maxWidth: 760, mx: 'auto', p: { md: 6, xs: 3 } },
  title: { fontSize: { md: 34, xs: 28 }, fontWeight: 700, letterSpacing: '-0.03em' },
  card: { borderColor: 'divider', borderRadius: 3 },
  cardContent: { p: { sm: 3, xs: 2 } },
} satisfies Record<string, SxProps<Theme>>

export const dailyGoalsStyles = {
  root: { minHeight: '100vh', px: { xs: 2.5, sm: 4, md: 6 }, py: { xs: 3, md: 6 } },
  container: { maxWidth: 1040, mx: 'auto' },
  title: { fontSize: { xs: 28, md: 34 }, fontWeight: 700, letterSpacing: '-0.03em', mb: 1 },
  description: { mb: { xs: 3, md: 4 } },
  grid: { display: 'grid', gap: 2.5, gridTemplateColumns: { md: 'minmax(0, 1fr) 300px' } },
  card: { borderColor: 'divider', borderRadius: 3 },
  cardContent: { p: { xs: 2, sm: 3 } },
  headerRow: { alignItems: 'center', display: 'flex', justifyContent: 'space-between', gap: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 700 },
  sectionDescription: { fontSize: 13, mt: 0.5 },
  count: { fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap' },
  addForm: { display: 'flex', gap: 1 },
  empty: { py: 3, textAlign: 'center' },
  progressTitle: { fontSize: 16, fontWeight: 700 },
  progressValue: { fontSize: 20, fontWeight: 700 },
  progressBar: { borderRadius: 4, height: 8 },
  progressDescription: { fontSize: 13 },
  focusTitle: { fontSize: 16, fontWeight: 700, mb: 0.5 },
  focusDescription: { fontSize: 13 },
  statusLabel: { fontSize: 12, fontWeight: 700, mb: 0.75 },
} satisfies Record<string, SxProps<Theme>>
