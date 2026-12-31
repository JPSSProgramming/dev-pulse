import type { CSSObject } from '@emotion/react'

export const miniIdeOverlayStyles: CSSObject = {
  ".mini-ide-context-backdrop": {
    "inset": "0",
    "position": "fixed",
    "zIndex": "25"
  },
  ".mini-ide-context-menu": {
    "background": "var(--ide-panel)",
    "border": "1px solid var(--ide-border)",
    "borderRadius": "5px",
    "boxShadow": "var(--ide-menu-shadow)",
    "minWidth": "170px",
    "padding": "4px",
    "position": "fixed",
    "zIndex": "26"
  },
  ".mini-ide-context-menu button": {
    "background": "transparent",
    "border": "0",
    "borderRadius": "3px",
    "color": "var(--ide-text)",
    "cursor": "pointer",
    "display": "flex",
    "fontSize": "10px",
    "justifyContent": "space-between",
    "padding": "6px 8px",
    "textAlign": "left",
    "width": "100%"
  },
  ".mini-ide-context-menu button:hover": {
    "background": "var(--ide-menu-hover)"
  },
  ".mini-ide-context-menu > div": {
    "borderTop": "1px solid var(--ide-border)",
    "margin": "3px 4px"
  },
  ".mini-ide-context-menu kbd": {
    "color": "var(--ide-muted)",
    "font": "inherit"
  },
  ".mini-ide-modal-scrim": {
    "alignItems": "flex-start",
    "background": "var(--ide-scrim)",
    "display": "flex",
    "inset": "0",
    "justifyContent": "center",
    "paddingTop": "14vh",
    "position": "fixed",
    "zIndex": "50"
  },
  ".mini-ide-command-palette,.mini-ide-quick-open": {
    "background": "var(--ide-panel)",
    "border": "1px solid var(--ide-border)",
    "borderRadius": "7px",
    "boxShadow": "var(--ide-menu-shadow)",
    "color": "var(--ide-text)",
    "maxHeight": "65vh",
    "overflow": "hidden",
    "width": "min(600px, calc(100vw - 30px))"
  },
  ".mini-ide-palette-input": {
    "alignItems": "center",
    "borderBottom": "1px solid var(--ide-border)",
    "color": "var(--ide-accent)",
    "display": "flex",
    "fontSize": "18px",
    "gap": "10px",
    "padding": "10px 13px"
  },
  ".mini-ide-palette-input input,.mini-ide-quick-open > input": {
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-text)",
    "flex": "1",
    "fontSize": "12px",
    "outline": "0"
  },
  ".mini-ide-command-list,.mini-ide-quick-open": {
    "overflow": "auto"
  },
  ".mini-ide-command-list button,.mini-ide-quick-open > button": {
    "alignItems": "center",
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "display": "flex",
    "fontSize": "10px",
    "justifyContent": "space-between",
    "padding": "8px 13px",
    "textAlign": "left",
    "width": "100%"
  },
  ".mini-ide-command-list button:hover,.mini-ide-command-list button.selected,.mini-ide-quick-open > button:hover": {
    "background": "var(--ide-menu-hover)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-command-list kbd": {
    "color": "var(--ide-muted)",
    "font": "inherit"
  },
  ".mini-ide-quick-open > input": {
    "borderBottom": "1px solid var(--ide-border)",
    "boxSizing": "border-box",
    "display": "block",
    "padding": "12px",
    "width": "100%"
  },
  ".mini-ide-quick-open > button": {
    "display": "block"
  },
  ".mini-ide-quick-open > button span,.mini-ide-quick-open > button small": {
    "display": "block"
  },
  ".mini-ide-quick-open > button small": {
    "color": "var(--ide-muted)",
    "marginTop": "2px"
  },
  ".mini-ide-settings-grid": {
    "display": "grid",
    "gridTemplateColumns": "repeat(2, minmax(0,1fr))"
  },
  ".mini-ide-settings-grid .MuiFormControlLabel-label": {
    "fontSize": "11px"
  },
  ".mini-ide-settings-grid .MuiSwitch-root": {
    "marginLeft": "0"
  },
}
