import type { SxProps, Theme } from '@mui/material/styles'

export const userProfileStyles = {
  root: (collapsed: boolean): SxProps<Theme> => ({
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    border: 0,
    borderRadius: 2,
    color: '#fff',
    cursor: 'pointer',
    display: 'flex',
    gap: collapsed ? 0 : 1,
    justifyContent: collapsed ? 'center' : 'flex-start',
    minHeight: 58,
    mt: 2,
    p: collapsed ? 0.75 : 1,
    textAlign: 'left',
    transition: 'background-color 160ms ease',
    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.11)' },
    '&:focus-visible': { outline: '2px solid #fb923c', outlineOffset: 2 },
  }),
  avatar: { backgroundColor: 'rgba(255, 255, 255, 0.12)', height: 36, width: 36 },
} satisfies Record<string, SxProps<Theme> | ((collapsed: boolean) => SxProps<Theme>)>
