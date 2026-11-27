import type { SxProps, Theme } from '@mui/material/styles'

export const settingsStyles = {
  title: { pb: 1.5, fontWeight: 700 },
  content: { pt: 1 },
  section: { display: 'flex', flexDirection: 'column', gap: 1.5 },
  sectionTitle: { fontSize: 15, fontWeight: 700 },
  sectionDescription: { color: 'text.secondary', fontSize: 13, lineHeight: 1.5 },
  themeGrid: { display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } },
  themeOption: (selected: boolean): SxProps<Theme> => ({
    alignItems: 'stretch', backgroundColor: 'background.paper', border: '1px solid',
    borderColor: selected ? 'primary.main' : 'divider', borderRadius: 2, color: 'text.primary',
    cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 1, p: 1.25,
    textAlign: 'left', transition: 'border-color 160ms ease, box-shadow 160ms ease',
    '&:hover': { borderColor: 'primary.main' },
    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
    ...(selected ? { boxShadow: '0 0 0 1px', outlineColor: 'primary.main' } : {}),
  }),
  themePreview: (color: string): SxProps<Theme> => ({ background: color, border: '1px solid', borderColor: 'divider', borderRadius: 1.5, height: 52 }),
  themeLabel: { color: 'text.primary', fontSize: 13, fontWeight: 700 },
  languageTitle: { fontSize: 15, fontWeight: 700 },
  languageGroup: { backgroundColor: 'action.hover', borderRadius: 2, gap: 0.5, p: 0.5 },
  languageButton: (selected: boolean): SxProps<Theme> => ({
    borderRadius: 1.5, color: selected ? 'primary.contrastText' : 'text.secondary', flex: 1,
    fontSize: 13, fontWeight: 700, minHeight: 40, textTransform: 'none',
    backgroundColor: selected ? 'primary.main' : 'transparent',
    '&:hover': { backgroundColor: selected ? 'primary.dark' : 'action.selected' },
  }),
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
} as const
