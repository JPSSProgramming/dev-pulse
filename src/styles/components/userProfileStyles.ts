import type { SxProps, Theme } from '@mui/material/styles'

export const userProfileStyles = {
  root: (collapsed: boolean): SxProps<Theme> => ({
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: 'action.hover',
    border: 0,
    borderRadius: 2,
    color: 'text.primary',
    cursor: 'pointer',
    display: 'flex',
    gap: collapsed ? 0 : 1,
    justifyContent: collapsed ? 'center' : 'flex-start',
    minHeight: 58,
    mt: 2,
    p: collapsed ? 0.75 : 1,
    textAlign: 'left',
    transition: 'background-color 160ms ease',
    '&:hover': { backgroundColor: 'action.selected' },
    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
  }),
  avatar: { backgroundColor: 'action.selected', color: 'text.primary', height: 36, width: 36 },
} satisfies Record<string, SxProps<Theme> | ((collapsed: boolean) => SxProps<Theme>)>
