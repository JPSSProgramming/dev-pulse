import type { SxProps, Theme } from '@mui/material/styles'

export const segmentedControlStyles = {
  root: {
    backgroundColor: 'action.hover',
    borderRadius: 2,
    display: 'flex',
    gap: 0.25,
    maxWidth: '100%',
    p: 0.5,
    position: 'relative',
    width: 'fit-content',
  },
  highlight: {
    backgroundColor: 'background.paper',
    borderRadius: 1.5,
    height: 36,
    left: 0,
    position: 'absolute',
    top: 4,
    willChange: 'transform, width',
  },
  button: (selected: boolean): SxProps<Theme> => ({
    color: selected ? 'text.primary' : 'text.secondary',
    flex: '0 1 auto',
    fontSize: 13,
    fontWeight: 600,
    height: 36,
    minWidth: 72,
    px: 1.5,
    position: 'relative',
    transition: 'color 250ms ease',
    zIndex: 1,
    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
  }),
} as const

export const springDropdownStyles = {
  root: { position: 'relative', width: '100%' },
  menu: (height: number, opacity: number): SxProps<Theme> => ({
    height, opacity: Math.max(0, Math.min(1, opacity)),
    visibility: height < 1 ? 'hidden' : 'visible',
    position: 'relative', left: 0, top: 8, width: '100%', p: '6px',
    borderRadius: '18px', overflow: 'hidden', backgroundColor: 'background.paper',
    border: '1px solid', borderColor: 'divider',
    transform: `scaleX(${0.9 + 0.1 * Math.min(height / 188, 1.06)})`,
    transformOrigin: '50% 0',
  }),
  trigger: {
    width: '100%', height: 52, px: 2, borderRadius: '16px',
    backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider',
    justifyContent: 'space-between', color: 'text.primary',
    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
  },
  selectedRow: { display: 'flex', alignItems: 'center', gap: 1.25 },
  selectedLabel: { fontSize: 15, fontWeight: 600 },
  dot: (color: string): SxProps<Theme> => ({ width: 10, height: 10, borderRadius: '50%', backgroundColor: color }),
  chevron: (rotation: number): SxProps<Theme> => ({
    width: 20, height: 20, transform: `rotate(${rotation}deg)`, color: 'text.secondary',
  }),
  highlight: (top: number, height: number): SxProps<Theme> => ({
    position: 'absolute', left: 6, right: 6, top, height: Math.max(16, height),
    borderRadius: '12px', backgroundColor: 'action.hover', pointerEvents: 'none',
  }),
  row: (position: number): SxProps<Theme> => ({
    position: 'relative', zIndex: 1, display: 'flex', width: '100%', height: 44,
    px: 1.5, gap: 1.25, borderRadius: '12px', justifyContent: 'flex-start',
    opacity: position, transform: `translateY(${(position - 1) * 14}px)`,
  }),
  rowLabel: { flex: 1, textAlign: 'left', fontSize: 15, fontWeight: 600 },
  checkIcon: { width: 18, height: 18 },
} as const
