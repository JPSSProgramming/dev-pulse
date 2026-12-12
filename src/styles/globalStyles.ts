import type { CSSObject } from '@emotion/react'

export const appGlobalStyles: CSSObject = {
  '*': {
    boxSizing: 'border-box',
  },
  '*::before': {
    boxSizing: 'border-box',
  },
  '*::after': {
    boxSizing: 'border-box',
  },
  html: {
    margin: 0,
    width: '100%',
    minHeight: '100vh',
  },
  body: {
    margin: 0,
    width: '100%',
    minHeight: '100vh',
  },
  '#root': {
    margin: 0,
    width: '100%',
    minHeight: '100vh',
  },
  '@media (prefers-reduced-motion: reduce)': {
    '*': {
      scrollBehavior: 'auto',
    },
    '*::before': {
      scrollBehavior: 'auto',
    },
    '*::after': {
      scrollBehavior: 'auto',
    },
  },
  '@keyframes prompt-box-pulse': {
    '50%': {
      opacity: 0.5,
      transform: 'scale(0.55)',
    },
  },
}
