import { createTheme } from '@mui/material/styles'

export type ThemeMode = 'light' | 'dark' | 'system'

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#7656ef' },
    background: { default: '#f7f7fb', paper: '#ffffff' },
  },
})

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#9b7bff' },
    background: { default: '#11101d', paper: '#1d1a2e' },
  },
})
