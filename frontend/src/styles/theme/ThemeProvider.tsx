/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles'
import { createPaletteTheme, getPaletteColorsAt, type ThemeMode } from './themes.ts'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

type ThemeContextValue = {
  mode: ThemeMode
  resolvedMode: 'light' | 'dark'
  palettePosition: number
  previewPalettePosition: (position: number) => void
  setPalettePosition: (position: number) => void
  setMode: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
const THEME_STORAGE_KEY = 'devpulse-theme-position'

function getStoredPosition(prefersDark: boolean): number {
  if (typeof window === 'undefined') return 100
  const savedPosition = readStorageItem(THEME_STORAGE_KEY)
  if (savedPosition !== null) {
    const parsed = Number(savedPosition)
    if (Number.isFinite(parsed)) return Math.min(100, Math.max(0, parsed))
  }
  const legacyMode = readStorageItem('devpulse-theme-mode')
  if (legacyMode === 'dark') return 0
  if (legacyMode === 'light') return 100
  return prefersDark ? 0 : 100
}

function applyPalettePosition(position: number) {
  const colors = getPaletteColorsAt(position)
  const root = document.documentElement
  root.style.setProperty('--devpulse-bg', colors.background)
  root.style.setProperty('--devpulse-paper', colors.paper)
  root.style.setProperty('--devpulse-raised', colors.raised)
  root.style.setProperty('--devpulse-border', colors.border)
  root.style.setProperty('--devpulse-primary', colors.primary)
  root.style.setProperty('--devpulse-code-bg', colors.codeBackground)
  root.style.setProperty('--devpulse-text', colors.textPrimary)
  root.style.setProperty('--devpulse-text-secondary', colors.textSecondary)
  root.style.setProperty('--devpulse-primary-contrast', colors.primaryContrast)
  root.style.setProperty('--mui-palette-primary-main', colors.primary)
  root.style.setProperty('--mui-palette-primary-light', colors.primary)
  root.style.setProperty('--mui-palette-primary-dark', colors.primary)
  root.style.setProperty('--mui-palette-primary-contrastText', colors.primaryContrast)
  root.style.setProperty('--mui-palette-background-default', colors.background)
  root.style.setProperty('--mui-palette-background-paper', colors.paper)
  root.style.setProperty('--mui-palette-text-primary', colors.textPrimary)
  root.style.setProperty('--mui-palette-text-secondary', colors.textSecondary)
  root.style.setProperty('--mui-palette-divider', colors.border)
  root.style.colorScheme = colors.isLight ? 'light' : 'dark'
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeColor) themeColor.content = colors.background
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [prefersDark, setPrefersDark] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
  )
  const [palettePosition, setPalettePositionState] = useState(() => getStoredPosition(prefersDark))
  const [isLight, setIsLight] = useState(() => getPaletteColorsAt(getStoredPosition(prefersDark)).isLight)
  const previewFrame = useRef<number | null>(null)
  const pendingPosition = useRef(palettePosition)

  const previewPalettePosition = useCallback((position: number) => {
    if (!Number.isFinite(position)) return
    pendingPosition.current = Math.min(100, Math.max(0, position))
    if (previewFrame.current !== null) return
    previewFrame.current = window.requestAnimationFrame(() => {
      previewFrame.current = null
      applyPalettePosition(pendingPosition.current)
    })
  }, [])

  const setPalettePosition = useCallback((position: number) => {
    if (!Number.isFinite(position)) return
    const boundedPosition = Math.min(100, Math.max(0, position))
    pendingPosition.current = boundedPosition
    if (previewFrame.current !== null) {
      window.cancelAnimationFrame(previewFrame.current)
      previewFrame.current = null
    }
    applyPalettePosition(boundedPosition)
    setPalettePositionState(boundedPosition)
    setIsLight(getPaletteColorsAt(boundedPosition).isLight)
  }, [])

  const setMode = useCallback((mode: ThemeMode) => {
    setPalettePosition(mode === 'dark' ? 0 : mode === 'light' ? 100 : (prefersDark ? 0 : 100))
  }, [prefersDark, setPalettePosition])
  const resolvedMode: 'light' | 'dark' = isLight ? 'light' : 'dark'
  const mode: ThemeMode = resolvedMode
  const activeTheme = useMemo(
    () => createPaletteTheme(isLight, palettePosition),
    [isLight, palettePosition],
  )

  useEffect(() => {
    writeStorageItem(THEME_STORAGE_KEY, String(palettePosition))
  }, [palettePosition])

  useLayoutEffect(() => {
    applyPalettePosition(palettePosition)
    return () => {
      if (previewFrame.current !== null) window.cancelAnimationFrame(previewFrame.current)
    }
  }, [palettePosition])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersDark(event.matches)
      if (readStorageItem(THEME_STORAGE_KEY) !== null) return
      setPalettePosition(event.matches ? 0 : 100)
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [setPalettePosition])

  const value = useMemo(() => ({
    mode,
    resolvedMode,
    palettePosition,
    previewPalettePosition,
    setPalettePosition,
    setMode,
  }), [mode, resolvedMode, palettePosition, previewPalettePosition, setPalettePosition, setMode])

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
