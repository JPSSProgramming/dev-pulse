import type { SxProps, Theme } from '@mui/material/styles'

export const dynamicStyles = {
  hiddenControl: { display: 'none' } satisfies SxProps<Theme>,
  height: (height: number): SxProps<Theme> => ({ height }),
  fontSize: (fontSize: number): SxProps<Theme> => ({ fontSize }),
  width: (width: number): SxProps<Theme> => ({ width }),
  position: (left: number, top: number): SxProps<Theme> => ({ left, top }),
  treeIndent: (depth: number): SxProps<Theme> => ({ pl: `${9 + depth * 14}px` }),
  minimapLine: (length: number): SxProps<Theme> => ({
    width: `${Math.min(100, Math.max(8, length * 3))}%`,
  }),
}
