import { createTheme } from '@mui/material/styles'

export type ThemeMode = 'light' | 'dark' | 'system'

export type ThemePaletteStop = {
  position: number
  key: string
  background: string
  paper: string
  raised: string
  border: string
  primary: string
  codeBackground: string
}

export const themePaletteStops: ThemePaletteStop[] = [
  {
    position: 0,
    key: 'midnight',
    background: '#101624',
    paper: '#182236',
    raised: '#222e45',
    border: '#35415a',
    primary: '#9aaeff',
    codeBackground: '#0b111d',
  },
  {
    position: 20,
    key: 'ocean',
    background: '#172b3b',
    paper: '#203a4b',
    raised: '#2b4a5a',
    border: '#426173',
    primary: '#69ced4',
    codeBackground: '#102331',
  },
  {
    position: 40,
    key: 'forest',
    background: '#1e3932',
    paper: '#294b40',
    raised: '#355c4e',
    border: '#4d7464',
    primary: '#9bd7a6',
    codeBackground: '#172e29',
  },
  {
    position: 60,
    key: 'copper',
    background: '#555047',
    paper: '#686154',
    raised: '#7c7465',
    border: '#938a79',
    primary: '#ffd08a',
    codeBackground: '#474239',
  },
  {
    position: 80,
    key: 'lavender',
    background: '#b9b2c4',
    paper: '#d0cad9',
    raised: '#e0dbe7',
    border: '#a29bad',
    primary: '#7252a3',
    codeBackground: '#c4bdcf',
  },
  {
    position: 100,
    key: 'daylight',
    background: '#faf7f3',
    paper: '#ffffff',
    raised: '#f1ebe6',
    border: '#e5ded8',
    primary: '#c2410c',
    codeBackground: '#ffffff',
  },
]

function interpolateColor(start: string, end: string, amount: number): string {
  const channel = (color: string, index: number) => Number.parseInt(color.slice(index, index + 2), 16)
  const mix = (index: number) => Math.round(
    channel(start, index) + (channel(end, index) - channel(start, index)) * amount,
  )
  return `#${[1, 3, 5].map((index) => mix(index).toString(16).padStart(2, '0')).join('')}`
}

function relativeLuminance(color: string): number {
  const channels = [1, 3, 5].map((index) => Number.parseInt(color.slice(index, index + 2), 16) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

function contrastRatio(foreground: string, background: string): number {
  const luminance = relativeLuminance(foreground)
  const backgroundLuminance = relativeLuminance(background)
  return (Math.max(luminance, backgroundLuminance) + 0.05) /
    (Math.min(luminance, backgroundLuminance) + 0.05)
}

export function paletteNameAt(position: number): string {
  const nearest = themePaletteStops.reduce((best, stop) =>
    Math.abs(stop.position - position) < Math.abs(best.position - position) ? stop : best,
  )
  return nearest.key
}

export type PaletteColors = {
  background: string
  paper: string
  raised: string
  border: string
  primary: string
  codeBackground: string
  textPrimary: string
  textSecondary: string
  primaryContrast: string
  isLight: boolean
}

export function getPaletteColorsAt(position: number): PaletteColors {
  const bounded = Math.min(100, Math.max(0, position))
  let leftIndex = themePaletteStops.length - 1
  for (let index = 0; index < themePaletteStops.length - 1; index += 1) {
    if (bounded <= themePaletteStops[index + 1].position) {
      leftIndex = index
      break
    }
  }
  const start = themePaletteStops[leftIndex]
  const end = themePaletteStops[Math.min(themePaletteStops.length - 1, leftIndex + 1)]
  const amount = start === end ? 0 : (bounded - start.position) / (end.position - start.position)
  const color = (key: keyof Omit<ThemePaletteStop, 'position' | 'key'>) =>
    interpolateColor(start[key], end[key], amount)

  const background = color('background')
  const paper = color('paper')
  const raised = color('raised')
  const border = color('border')
  const primary = color('primary')
  const codeBackground = color('codeBackground')
  const isLight = relativeLuminance(background) > 0.179
  const textPrimary = isLight ? '#25242b' : '#f5f4fa'
  const secondaryCandidate = isLight ? '#55525e' : '#c2c3d1'
  const textSecondary = contrastRatio(secondaryCandidate, background) >= 4.5
    ? secondaryCandidate
    : textPrimary
  const primaryContrast = relativeLuminance(primary) > 0.36 ? '#171923' : '#ffffff'

  return {
    background,
    paper,
    raised,
    border,
    primary,
    codeBackground,
    textPrimary,
    textSecondary,
    primaryContrast,
    isLight,
  }
}

export function createPaletteTheme(isLight: boolean, position: number) {
  const colors = getPaletteColorsAt(position)

  return createTheme({
    cssVariables: true,
    palette: {
      mode: isLight ? 'light' : 'dark',
      primary: {
        main: colors.primary,
        light: colors.primary,
        dark: colors.primary,
        contrastText: colors.primaryContrast,
      },
      background: { default: colors.background, paper: colors.paper },
      text: { primary: colors.textPrimary, secondary: colors.textSecondary },
      divider: colors.border,
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': {
            '--tool-bg': 'var(--devpulse-bg)',
            '--tool-surface': 'var(--devpulse-paper)',
            '--tool-surface-raised': 'var(--devpulse-raised)',
            '--tool-border': 'var(--devpulse-border)',
            '--tool-text': 'var(--devpulse-text)',
            '--tool-muted': 'var(--devpulse-text-secondary)',
            '--tool-accent': 'var(--devpulse-primary)',
            '--tool-accent-contrast': 'var(--devpulse-primary-contrast)',
            '--tool-code-bg': 'var(--devpulse-code-bg)',
          },
          body: {
            backgroundColor: 'var(--devpulse-bg)',
            color: 'var(--devpulse-text)',
          },
        },
      },
    },
  })
}
