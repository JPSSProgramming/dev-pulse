import type { CSSObject } from '@emotion/react'

export const miniIdePanelStyles: CSSObject = {
  ".mini-ide-title-brand,\n.mini-ide-project-select,\n.mini-ide-toolbar-actions,\n.mini-ide-menubar,\n.mini-ide-menubar > div,\n.mini-ide-statusbar,\n.mini-ide-statusbar > div": {
    "alignItems": "center",
    "display": "flex"
  },
  ".mini-ide-status-dot,.mini-ide-port-dot": {
    "background": "var(--ide-success)",
    "borderRadius": "50%",
    "display": "inline-block",
    "height": "6px",
    "marginRight": "5px",
    "width": "6px"
  },
  ".mini-ide-bottom": {
    "borderTop": "1px solid var(--ide-border)",
    "display": "flex",
    "flex": "0 0 auto",
    "flexDirection": "column",
    "minHeight": "125px",
    "overflow": "hidden",
    "resize": "vertical"
  },
  ".mini-ide-bottom-tabs": {
    "alignItems": "center",
    "background": "var(--ide-panel)",
    "display": "flex",
    "flex": "0 0 38px",
    "justifyContent": "space-between"
  },
  ".mini-ide-bottom-tab-list": {
    "alignItems": "stretch",
    "display": "flex",
    "height": "100%"
  },
  ".mini-ide-bottom-tab-list button": {
    "background": "transparent",
    "border": "0",
    "borderBottom": "1px solid transparent",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "12px",
    "padding": "0 14px",
    "transition": "color 160ms ease, border-color 160ms ease"
  },
  ".mini-ide-bottom-tab-list button:hover": {
    "color": "var(--ide-text)"
  },
  ".mini-ide-bottom-tab-list button.selected": {
    "borderBottomColor": "var(--ide-accent)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-count": {
    "background": "var(--ide-panel-raised)",
    "borderRadius": "8px",
    "fontSize": "8px",
    "marginLeft": "5px",
    "padding": "2px 5px"
  },
  ".mini-ide-close-button": {
    "background": "none",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "17px",
    "marginRight": "6px"
  },
  ".mini-ide-bottom-content": {
    "background": "var(--ide-bg)",
    "flex": "1",
    "minHeight": "0",
    "overflow": "auto"
  },
  ".mini-ide-terminal,.mini-ide-log-list": {
    "color": "var(--ide-text)",
    "fontFamily": "ui-monospace, SFMono-Regular, Menlo, monospace",
    "minHeight": "100%",
    "padding": "8px 12px",
    "whiteSpace": "pre-wrap"
  },
  ".mini-ide-terminal-line,.mini-ide-log-line": {
    "lineHeight": "1.65",
    "overflowWrap": "anywhere"
  },
  ".mini-ide-terminal-line.error,.mini-ide-log-line.error": {
    "color": "var(--ide-danger)"
  },
  ".mini-ide-terminal-line.success,.mini-ide-log-line.success": {
    "color": "var(--ide-success)"
  },
  ".mini-ide-terminal-line.muted,.mini-ide-log-line.muted": {
    "color": "var(--ide-muted)"
  },
  ".mini-ide-terminal-prompt": {
    "color": "var(--ide-success)",
    "marginRight": "8px"
  },
  ".mini-ide-terminal-form": {
    "alignItems": "center",
    "display": "flex"
  },
  ".mini-ide-terminal-form input": {
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-text)",
    "flex": "1",
    "fontFamily": "inherit",
    "fontSize": "inherit",
    "outline": "0"
  },
  ".mini-ide-problems-list": {
    "fontSize": "9px",
    "minWidth": "580px"
  },
  ".mini-ide-problem-head,.mini-ide-problem-row": {
    "display": "grid",
    "gap": "10px",
    "gridTemplateColumns": "90px minmax(160px,1fr) minmax(120px, .7fr) 65px",
    "padding": "6px 12px"
  },
  ".mini-ide-problem-head": {
    "color": "var(--ide-muted)",
    "fontSize": "8px"
  },
  ".mini-ide-problem-row": {
    "background": "transparent",
    "border": "0",
    "borderTop": "1px solid var(--ide-border)",
    "color": "var(--ide-text)",
    "cursor": "pointer",
    "textAlign": "left",
    "width": "100%"
  },
  ".mini-ide-problem-row:hover": {
    "background": "var(--ide-hover)"
  },
  ".mini-ide-problem-row .error": {
    "color": "var(--ide-danger-solid)"
  },
  ".mini-ide-problem-row .warning": {
    "color": "var(--ide-warning)"
  },
  ".mini-ide-ports": {
    "fontSize": "9px"
  },
  ".mini-ide-port-row": {
    "alignItems": "center",
    "borderBottom": "1px solid var(--ide-border)",
    "display": "flex",
    "gap": "11px",
    "padding": "9px 13px"
  },
  ".mini-ide-port-row strong": {
    "color": "var(--ide-text)"
  },
  ".mini-ide-port-row .mini-ide-muted": {
    "marginLeft": "auto"
  },
  ".mini-ide-port-dot.inactive": {
    "background": "var(--ide-muted)"
  },
  ".mini-ide-statusbar": {
    "background": "var(--ide-accent)",
    "color": "var(--ide-accent-contrast)",
    "flex": "0 0 23px",
    "fontSize": "9px",
    "justifyContent": "space-between",
    "padding": "0 9px"
  },
  ".mini-ide-statusbar > div": {
    "gap": "13px"
  },
  ".mini-ide-statusbar button": {
    "background": "transparent",
    "border": "0",
    "color": "white",
    "cursor": "pointer",
    "fontSize": "9px",
    "padding": "0"
  },
  ".mini-ide-statusbar button:hover": {
    "textDecoration": "underline"
  },
  ".mini-ide-root.panel-right .mini-ide-bottom": {
    "borderLeft": "1px solid var(--ide-border)",
    "borderTop": "0",
    "flexDirection": "row",
    "gridColumn": "2",
    "gridRow": "2 / 4",
    "height": "auto !important",
    "minHeight": "0",
    "resize": "horizontal"
  },
  ".mini-ide-root.panel-right .mini-ide-bottom-tabs": {
    "flex": "0 0 136px",
    "flexDirection": "column",
    "justifyContent": "flex-start"
  },
  ".mini-ide-root.panel-right .mini-ide-bottom-tab-list": {
    "alignItems": "stretch",
    "flexDirection": "column",
    "height": "auto",
    "width": "100%"
  },
  ".mini-ide-root.panel-right .mini-ide-bottom-tab-list button": {
    "borderBottom": "0",
    "borderLeft": "1px solid transparent",
    "minHeight": "34px",
    "textAlign": "left"
  },
  ".mini-ide-root.panel-right .mini-ide-bottom-tab-list button.selected": {
    "borderLeftColor": "var(--ide-accent)"
  },
  ".mini-ide-root.panel-right .mini-ide-close-button": {
    "alignSelf": "flex-end",
    "marginTop": "auto"
  },
}
