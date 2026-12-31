/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles'
import { darkTheme, lightTheme, type ThemeMode } from './themes.ts'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

type ThemeContextValue = {
  mode: ThemeMode
  resolvedMode: 'light' | 'dark'
  setMode: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
const THEME_STORAGE_KEY = 'devpulse-theme-mode'

function getStoredMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system'
  const storedMode = readStorageItem(THEME_STORAGE_KEY)
  return storedMode === 'light' || storedMode === 'dark' || storedMode === 'system' ? storedMode : 'system'
}

function resolveTheme(mode: ThemeMode, prefersDark: boolean) {
  if (mode === 'system') return prefersDark ? darkTheme : lightTheme
  return mode === 'dark' ? darkTheme : lightTheme
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(getStoredMode)
  const [prefersDark, setPrefersDark] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
  )
  const resolvedMode = mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode
  const activeTheme = resolveTheme(mode, prefersDark)

  useEffect(() => {
    writeStorageItem(THEME_STORAGE_KEY, mode)
  }, [mode])

  useEffect(() => {
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (themeColor) themeColor.content = activeTheme.palette.background.default
  }, [activeTheme])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const value = useMemo(() => ({ mode, resolvedMode, setMode }), [mode, resolvedMode])

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={activeTheme}>{children}</MuiThemeProvider>
    </ThemeContext.Provider>
  )
}

export function useAppTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useAppTheme must be used within AppThemeProvider')
  return context
}
