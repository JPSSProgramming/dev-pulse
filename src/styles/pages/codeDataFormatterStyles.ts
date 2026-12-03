import type { SxProps, Theme } from '@mui/material/styles'

export const codeDataFormatterStyles = {
  root: { minHeight: '100%', px: { xs: 2, md: 4 }, py: { xs: 2.5, md: 4 }, bgcolor: 'background.default' },
  container: { maxWidth: 1400, mx: 'auto' },
  header: { alignItems: { sm: 'center' }, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, justifyContent: 'space-between', mb: 3 },
  title: { fontSize: { xs: 27, md: 34 }, fontWeight: 800, letterSpacing: '-0.04em' },
  description: { fontSize: 13, mt: 0.5 },
  card: { borderColor: 'divider', borderRadius: 3, minWidth: 0 },
  cardContent: { p: { xs: 1.5, sm: 2 } },
  editorGrid: { display: 'grid', gap: 1.5, gridTemplateColumns: { lg: 'minmax(0,1fr) 56px minmax(0,1fr)' } },
  toolRow: { alignItems: { sm: 'center' }, display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'space-between', mb: 1.5 },
  controls: { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 0.75 },
  editorPanel: { minWidth: 0 },
  error: { fontSize: 11 },
  errorPosition: { color: 'text.secondary', fontSize: 10, fontWeight: 700 },
  tip: { fontSize: 10, lineHeight: 1.5 },
} satisfies Record<string, SxProps<Theme>>
