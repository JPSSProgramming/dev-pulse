import type { SxProps, Theme } from '@mui/material/styles'
import { designTokens } from '../tokens'

export const mainLayoutStyles = {
  root: {
    backgroundColor: 'background.default',
    display: 'flex',
    minHeight: '100vh',
  },
  content: { flex: 1 },
} satisfies Record<string, SxProps<Theme>>

export const sidebarStyles = {
  aside: {
    background: `linear-gradient(180deg, ${designTokens.colors.sidebarTop} 0%, ${designTokens.colors.sidebarBottom} 100%)`,
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    minHeight: '100vh',
    overflow: 'hidden',
    p: 2,
  },
  header: { alignItems: 'center', height: 44, position: 'relative', px: 1, py: 1.5 },
  logo: {
    alignItems: 'center',
    background: 'linear-gradient(135deg, #9b7bff, #6544e8)',
    border: 0,
    borderRadius: 2,
    display: 'flex',
    height: 38,
    justifyContent: 'center',
    p: 0,
    width: 38,
  },
  logoIcon: { color: '#fff' },
  brand: { fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', whiteSpace: 'nowrap' },
  collapseButton: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: 'rgba(255,255,255,0.09)',
    border: 0,
    borderRadius: '12px',
    color: '#fff',
    cursor: 'pointer',
    display: 'flex',
    height: 36,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    top: 4,
    width: 36,
    willChange: 'transform',
  },
  collapseIcon: { height: 18, width: 18 },
  divider: { borderColor: 'rgba(255, 255, 255, 0.1)', my: 2 },
  navigationItem: { alignItems: 'center', display: 'flex', gap: 0.75 },
  navigationIconButton: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: 'transparent',
    border: 0,
    borderRadius: '12px',
    color: '#fff',
    cursor: 'pointer',
    display: 'flex',
    flexShrink: 0,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  groupLabel: {
    color: 'rgba(255, 255, 255, 0.45)',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.12em',
    px: 2,
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  },
} satisfies Record<string, SxProps<Theme>>

export const rollLinkStyles = {
  root: (active: boolean, dimmed: boolean, hidden: boolean): SxProps<Theme> => ({
    alignItems: 'center', appearance: 'none', background: active ? 'rgba(124, 92, 255, 0.16)' : 'transparent',
    border: 0, borderRadius: '12px', color: dimmed ? 'rgba(255, 255, 255, 0.38)' : '#fff',
    cursor: 'pointer', gap: 0.75, height: 44, px: 1.25, textAlign: 'left',
    transition: 'color 220ms ease, background-color 220ms ease', display: hidden ? 'none' : 'flex', width: '100%',
    '&:focus-visible': { outline: '2px solid #9b7bff', outlineOffset: 2 },
  }),
  text: { display: 'flex', alignItems: 'center', position: 'relative' },
  letter: { display: 'inline-block', height: '1.12em', lineHeight: '1.12', overflow: 'hidden', whiteSpace: 'pre' },
  letterTrack: (position: number): SxProps<Theme> => ({
    display: 'flex', flexDirection: 'column', transform: `translateY(${-position * 50}%)`, willChange: 'transform',
  }),
  letterText: (active: boolean): SxProps<Theme> => ({
    fontSize: 14, fontWeight: active ? 700 : 600, height: '1.12em', lineHeight: '1.12',
  }),
  number: { color: 'rgba(255, 255, 255, 0.38)', fontSize: 10, fontVariantNumeric: 'tabular-nums', ml: 'auto' },
} as const
