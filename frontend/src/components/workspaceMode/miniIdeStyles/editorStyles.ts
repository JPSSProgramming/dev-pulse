import type { CSSObject } from '@emotion/react'

export const miniIdeEditorStyles: CSSObject = {
  ".mini-ide-brand-mark,\n.mini-ide-welcome-mark": {
    "alignItems": "center",
    "background": "linear-gradient(140deg, #fb923c, #ea580c)",
    "borderRadius": "6px",
    "color": "#fff",
    "display": "inline-flex",
    "fontSize": "9px",
    "fontWeight": "850",
    "height": "24px",
    "justifyContent": "center",
    "width": "24px"
  },
  ".mini-ide-explorer-heading,\n.mini-ide-view-title,\n.mini-ide-right-header": {
    "alignItems": "center",
    "color": "var(--ide-muted)",
    "display": "flex",
    "flex": "0 0 36px",
    "fontSize": "10px",
    "fontWeight": "750",
    "justifyContent": "space-between",
    "letterSpacing": ".07em",
    "padding": "0 11px"
  },
  ".mini-ide-explorer-heading button,\n.mini-ide-view-title button,\n.mini-ide-right-header button": {
    "background": "transparent",
    "border": "0",
    "borderRadius": "4px",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "14px",
    "height": "25px",
    "minWidth": "25px"
  },
  ".mini-ide-explorer-heading button:hover,\n.mini-ide-view-title button:hover,\n.mini-ide-right-header button:hover": {
    "background": "var(--ide-hover)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-editor-column": {
    "background": "var(--ide-bg)",
    "display": "flex",
    "flex": "1",
    "flexDirection": "column",
    "minHeight": "0",
    "minWidth": "0",
    "overflow": "hidden",
    "position": "relative"
  },
  ".mini-ide-tabs": {
    "alignItems": "stretch",
    "background": "var(--ide-panel)",
    "borderBottom": "1px solid var(--ide-border)",
    "display": "flex",
    "flex": "0 0 40px",
    "minWidth": "0",
    "overflow": "auto hidden"
  },
  ".mini-ide-tab": {
    "alignItems": "center",
    "background": "var(--ide-panel)",
    "border": "0",
    "borderRight": "1px solid var(--ide-border)",
    "borderTop": "1px solid transparent",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "display": "flex",
    "flex": "0 0 auto",
    "fontSize": "12px",
    "gap": "8px",
    "maxWidth": "240px",
    "minWidth": "120px",
    "padding": "0 12px",
    "transition": "background-color 160ms ease, color 160ms ease, border-color 160ms ease"
  },
  ".mini-ide-tab.active": {
    "background": "var(--ide-bg)",
    "borderTopColor": "var(--ide-accent)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-tab-icon": {
    "color": "var(--ide-accent)",
    "fontFamily": "ui-monospace, monospace",
    "fontSize": "10px",
    "fontWeight": "800"
  },
  ".mini-ide-tab > span:nth-child(2)": {
    "overflow": "hidden",
    "textOverflow": "ellipsis",
    "whiteSpace": "nowrap"
  },
  ".mini-ide-tab-close": {
    "appearance": "none",
    "background": "transparent",
    "border": "0",
    "borderRadius": "4px",
    "color": "inherit",
    "cursor": "pointer",
    "fontSize": "14px",
    "marginLeft": "auto",
    "opacity": "0",
    "padding": "0 3px"
  },
  ".mini-ide-tab:hover .mini-ide-tab-close,.mini-ide-tab.active .mini-ide-tab-close": {
    "opacity": "1"
  },
  ".mini-ide-tab-close:hover": {
    "background": "var(--ide-hover)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-tab:focus-visible": {
    "outline": "2px solid var(--ide-accent)",
    "outlineOffset": "-2px"
  },
  ".mini-ide-add-tab": {
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "16px",
    "padding": "0 11px"
  },
  ".mini-ide-add-tab:hover": {
    "color": "var(--ide-text)"
  },
  ".mini-ide-editor-panes": {
    "display": "flex",
    "flex": "1",
    "minHeight": "0",
    "minWidth": "0",
    "overflow": "hidden"
  },
  ".mini-ide-editor-pane": {
    "display": "flex",
    "flex": "1",
    "flexDirection": "column",
    "minHeight": "0",
    "minWidth": "0",
    "overflow": "hidden"
  },
  ".mini-ide-editor-pane + .mini-ide-editor-pane": {
    "borderLeft": "1px solid var(--ide-border)"
  },
  ".mini-ide-breadcrumb": {
    "alignItems": "center",
    "color": "var(--ide-muted)",
    "display": "flex",
    "flex": "0 0 27px",
    "fontFamily": "ui-monospace, monospace",
    "fontSize": "9px",
    "overflow": "hidden",
    "padding": "0 12px",
    "whiteSpace": "nowrap"
  },
  ".mini-ide-breadcrumb button": {
    "background": "none",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "marginRight": "7px"
  },
  ".mini-ide-code-area": {
    "display": "flex",
    "flex": "1",
    "minHeight": "0",
    "minWidth": "0",
    "overflow": "hidden"
  },
  ".mini-ide-codemirror": {
    "flex": "1",
    "minHeight": "0",
    "minWidth": "0",
    "overflow": "hidden"
  },
  ".mini-ide-codemirror .cm-editor": {
    "height": "100%"
  },
  ".mini-ide-codemirror .cm-scroller": {
    "overflow": "auto !important"
  },
  ".mini-ide-codemirror .cm-gutters": {
    "userSelect": "none"
  },
  ".mini-ide-minimap": {
    "borderLeft": "1px solid var(--ide-border)",
    "display": "flex",
    "flex": "0 0 48px",
    "flexDirection": "column",
    "gap": "2px",
    "opacity": ".6",
    "overflow": "hidden",
    "padding": "8px 5px"
  },
  ".mini-ide-minimap span": {
    "background": "var(--ide-muted)",
    "borderRadius": "2px",
    "height": "2px",
    "opacity": ".5"
  },
  ".mini-ide-split-select": {
    "alignItems": "center",
    "borderBottom": "1px solid var(--ide-border)",
    "display": "flex",
    "flex": "0 0 32px",
    "justifyContent": "space-between",
    "padding": "0 7px"
  },
  ".mini-ide-split-select .MuiInputBase-root": {
    "color": "var(--ide-text)",
    "fontSize": "9px"
  },
  ".mini-ide-split-select .MuiOutlinedInput-notchedOutline": {
    "borderColor": "var(--ide-border)"
  },
  ".mini-ide-split-select button": {
    "background": "none",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer"
  },
  ".mini-ide-editor-footer": {
    "alignItems": "center",
    "background": "var(--ide-panel)",
    "borderTop": "1px solid var(--ide-border)",
    "color": "var(--ide-muted)",
    "display": "flex",
    "flex": "0 0 25px",
    "fontSize": "9px",
    "justifyContent": "space-between",
    "padding": "0 9px"
  },
  ".mini-ide-editor-footer > span,.mini-ide-editor-footer > div": {
    "alignItems": "center",
    "display": "flex",
    "gap": "11px"
  },
  ".mini-ide-editor-footer button": {
    "background": "none",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "9px",
    "padding": "0"
  },
  ".mini-ide-toast": {
    "background": "var(--ide-panel)",
    "border": "1px solid var(--ide-border)",
    "borderRadius": "5px",
    "bottom": "36px",
    "color": "var(--ide-text)",
    "fontSize": "10px",
    "maxWidth": "80%",
    "padding": "7px 11px",
    "position": "absolute",
    "right": "12px",
    "zIndex": "6"
  },
  ".mini-ide-right-panel": {
    "background": "var(--ide-panel)",
    "borderLeft": "1px solid var(--ide-border)",
    "flex": "0 0 240px",
    "minWidth": "190px",
    "overflow": "auto"
  },
  ".mini-ide-right-header": {
    "borderBottom": "1px solid var(--ide-border)"
  },
  ".mini-ide-right-header button": {
    "marginLeft": "auto"
  },
  ".mini-ide-diff": {
    "fontFamily": "ui-monospace, monospace",
    "fontSize": "9px",
    "overflow": "auto",
    "padding": "8px",
    "whiteSpace": "pre-wrap"
  },
  ".mini-ide-diff strong": {
    "display": "block",
    "marginBottom": "8px",
    "overflowWrap": "anywhere"
  },
  ".mini-ide-diff .removed": {
    "background": "var(--ide-danger-bg)",
    "color": "var(--ide-danger)"
  },
  ".mini-ide-diff .added": {
    "background": "var(--ide-success-bg)",
    "color": "var(--ide-success)"
  },
  ".mini-ide-welcome": {
    "alignItems": "center",
    "display": "flex",
    "flex": "1",
    "flexDirection": "column",
    "justifyContent": "center",
    "minHeight": "0",
    "padding": "24px",
    "textAlign": "center"
  },
  ".mini-ide-welcome-mark": {
    "borderRadius": "12px",
    "fontSize": "16px",
    "height": "52px",
    "width": "52px"
  },
  ".mini-ide-welcome h1": {
    "fontSize": "25px",
    "letterSpacing": "-.04em",
    "margin": "15px 0 4px"
  },
  ".mini-ide-welcome p": {
    "color": "var(--ide-muted)",
    "fontSize": "12px"
  },
  ".mini-ide-welcome > div": {
    "display": "flex",
    "flexWrap": "wrap",
    "gap": "8px",
    "justifyContent": "center",
    "margin": "15px 0"
  },
  ".mini-ide-welcome > div button": {
    "background": "var(--ide-panel-raised)",
    "border": "1px solid var(--ide-border)",
    "borderRadius": "5px",
    "color": "var(--ide-text)",
    "cursor": "pointer",
    "fontSize": "10px",
    "padding": "9px 12px"
  },
  ".mini-ide-welcome > div button:first-child": {
    "background": "var(--ide-accent)",
    "borderColor": "var(--ide-accent)",
    "color": "white"
  },
  ".mini-ide-welcome small": {
    "color": "var(--ide-muted)",
    "fontSize": "9px",
    "maxWidth": "430px"
  },
  ".mini-ide-root.panel-right .mini-ide-editor-column": {
    "display": "grid",
    "gridTemplateColumns": "minmax(0, 1fr) 300px",
    "gridTemplateRows": "35px minmax(0, 1fr) 25px"
  },
  ".mini-ide-root.panel-right .mini-ide-tabs": {
    "gridColumn": "1 / -1",
    "gridRow": "1"
  },
  ".mini-ide-root.panel-right .mini-ide-editor-panes": {
    "gridColumn": "1",
    "gridRow": "2"
  },
  ".mini-ide-root.panel-right .mini-ide-editor-footer": {
    "gridColumn": "1",
    "gridRow": "3"
  },
  ".mini-ide-root.panel-right .mini-ide-right-panel": {
    "display": "none"
  },
}
