import { createTheme } from '@mui/material/styles'
import { designTokens } from '../tokens'

export type ThemeMode = 'light' | 'dark' | 'system'

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: designTokens.colors.primary },
    background: { default: designTokens.colors.page, paper: '#ffffff' },
    text: { primary: '#291d16', secondary: '#7a685e' },
  },
  shape: { borderRadius: 12 },
})

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: designTokens.colors.accentLight },
    background: { default: '#17120f', paper: '#261c16' },
    text: { primary: '#f7f5ff', secondary: '#b8b2c9' },
  },
  shape: { borderRadius: 12 },
})
