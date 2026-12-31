import { createTheme } from '@mui/material/styles'
import { designTokens } from '../tokens'

export type ThemeMode = 'light' | 'dark' | 'system'

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#c2410c', light: designTokens.colors.accent, dark: '#9a3412' },
    background: { default: '#faf7f3', paper: '#ffffff' },
    text: { primary: '#241b16', secondary: '#6f6259' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': {
          '--tool-bg': '#faf7f3',
          '--tool-surface': '#ffffff',
          '--tool-surface-raised': '#f1ebe6',
          '--tool-border': '#e5ded8',
          '--tool-text': '#241b16',
          '--tool-muted': '#6f6259',
          '--tool-accent': '#c2410c',
          '--tool-accent-contrast': '#ffffff',
          '--tool-code-bg': '#ffffff',
        },
        body: {
          backgroundColor: '#faf7f3',
          color: '#241b16',
          colorScheme: 'light',
          transition: 'background-color 180ms ease, color 180ms ease',
        },
      },
    },
  },
})

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: designTokens.colors.accentLight, light: '#fed7aa', dark: '#fb923c' },
    background: { default: '#14110f', paper: '#201a16' },
    text: { primary: '#f4ede7', secondary: '#b8aaa1' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': {
          '--tool-bg': '#14110f',
          '--tool-surface': '#201a16',
          '--tool-surface-raised': '#2a211b',
          '--tool-border': '#3a2f28',
          '--tool-text': '#f4ede7',
          '--tool-muted': '#b8aaa1',
          '--tool-accent': '#fdba74',
          '--tool-accent-contrast': '#241b16',
          '--tool-code-bg': '#14110f',
        },
        body: {
          backgroundColor: '#14110f',
          color: '#f4ede7',
          colorScheme: 'dark',
          transition: 'background-color 180ms ease, color 180ms ease',
        },
      },
    },
  },
})
