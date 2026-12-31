import type { SxProps, Theme } from '@mui/material/styles'
import { designTokens } from '../tokens'

export const neonButtonStyles = {
  appearance: 'none',
  backgroundColor: 'primary.main',
  border: '1px solid transparent',
  borderRadius: '13px',
  boxShadow: 'none',
  boxSizing: 'border-box',
  color: 'primary.contrastText',
  cursor: 'pointer',
  display: 'inline-flex',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 15,
  fontWeight: 500,
  lineHeight: 1,
  minHeight: 45,
  px: 1.75,
  py: 1.25,
  textTransform: 'none',
  transition: 'background-color 180ms ease, border-color 180ms ease, color 180ms ease, box-shadow 180ms ease',
  '&:hover': {
    backgroundColor: 'background.paper',
    borderColor: 'rgba(249,115,22,0.5)',
    color: 'primary.main',
    boxShadow: 'inset 0 0 10px 2px rgba(249,115,22,0.5)',
  },
  '&:focus-visible': {
    backgroundColor: 'background.paper',
    borderColor: 'rgba(249,115,22,0.5)',
    color: 'primary.main',
    outline: '2px solid',
    outlineColor: 'primary.main',
    outlineOffset: 5,
    boxShadow: 'inset 0 0 10px 2px rgba(249,115,22,0.5)',
  },
  '&.Mui-disabled': {
    backgroundColor: 'action.disabledBackground',
    borderColor: 'transparent',
    boxShadow: 'none',
    color: 'text.disabled',
  },
} satisfies SxProps<Theme>

export const checkboxStyles = {
  card: { backgroundColor: 'background.paper', borderRadius: 3, p: { sm: 2, xs: 1.5 } },
  header: { alignItems: 'baseline', display: 'flex', justifyContent: 'space-between', mb: 0.5 },
  title: { fontSize: 16, fontWeight: 700 },
  count: { alignItems: 'baseline', color: 'text.secondary', display: 'inline-flex', fontSize: 12, gap: 0.5 },
  countValue: { color: 'text.primary', fontSize: 13, fontVariantNumeric: 'tabular-nums', fontWeight: 700, height: 16, overflow: 'hidden' },
  countTrack: { height: 16, lineHeight: '16px' },
  countItem: { display: 'block', height: 16 },
  list: { listStyle: 'none', m: 0, p: 0 },
  item: { alignItems: 'center', display: 'flex', gap: 1.5, height: 48 },
  checkbox: {
    alignItems: 'center', appearance: 'none', backgroundColor: 'action.hover', border: 0,
    borderRadius: 1, color: '#102d1f', cursor: 'pointer', display: 'grid', flex: 'none',
    height: 24, justifyContent: 'center', p: 0, width: 24,
    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
  },
  labelWrap: { minWidth: 0, position: 'relative', flex: 1 },
  label: (checked: boolean): SxProps<Theme> => ({
    color: checked ? 'text.secondary' : 'text.primary', fontSize: 14, overflow: 'hidden',
    textOverflow: 'ellipsis', transition: 'color 300ms ease', whiteSpace: 'nowrap',
  }),
  strike: { backgroundColor: 'text.secondary', borderRadius: 1, height: 1.5, left: 0, position: 'absolute', top: '50%', width: 0 },
  removeIcon: { fontSize: 18 },
} satisfies Record<string, SxProps<Theme> | ((value: never) => SxProps<Theme>)>

export const holdToPublishStyles = {
  root: { alignItems: 'center', display: 'flex', justifyContent: 'center', minHeight: 180, width: '100%' },
  button: {
    alignItems: 'center', appearance: 'none', backgroundColor: 'background.paper', border: 0,
    borderRadius: '28px', boxShadow: '0 10px 24px rgba(35, 25, 84, 0.12)', color: 'text.primary',
    cursor: 'pointer', display: 'flex', height: 56, justifyContent: 'center', overflow: 'hidden',
    padding: 0, position: 'relative', touchAction: 'none', transition: 'background-color 120ms ease',
    willChange: 'width, transform',
    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 3 },
    '&.hold-to-publish-done': { backgroundColor: designTokens.colors.success, color: '#102d1f' },
    '&.hold-to-publish-done .hold-to-publish-label': { filter: 'blur(4px)', opacity: 0 },
    '&.hold-to-publish-done .hold-to-publish-check': { opacity: 1 },
    '&.hold-to-publish-done .hold-to-publish-check path': { strokeDashoffset: 0 },
  },
  fill: { backgroundColor: 'primary.main', borderRadius: 'inherit', bottom: 0, left: 0, position: 'absolute', top: 0, width: 0 },
  label: { alignItems: 'center', display: 'flex', gap: 1, inset: 0, justifyContent: 'center', position: 'absolute', transition: 'opacity 200ms, filter 200ms', whiteSpace: 'nowrap' },
  topLabel: { alignItems: 'center', color: 'primary.contrastText', display: 'flex', gap: 1, inset: 0, justifyContent: 'center', position: 'absolute', whiteSpace: 'nowrap' },
  check: { left: '50%', opacity: 0, position: 'absolute', top: '50%', transform: 'translate(-50%, -50%)', transition: 'opacity 100ms 120ms', '& path': { strokeDasharray: 24, strokeDashoffset: 24, transition: 'stroke-dashoffset 450ms cubic-bezier(.65,0,.35,1) 160ms' } },
} satisfies Record<string, SxProps<Theme>>
