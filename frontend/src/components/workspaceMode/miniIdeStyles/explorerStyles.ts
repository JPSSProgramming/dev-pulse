import type { CSSObject } from '@emotion/react'

export const miniIdeExplorerStyles: CSSObject = {
  ".mini-ide-explorer": {
    "display": "flex",
    "flex": "1",
    "flexDirection": "column",
    "minHeight": "0",
    "overflow": "auto"
  },
  ".mini-ide-explorer-heading > div": {
    "display": "flex"
  },
  ".mini-ide-explorer-search": {
    "alignItems": "center",
    "background": "var(--ide-bg)",
    "border": "1px solid var(--ide-border)",
    "borderRadius": "4px",
    "color": "var(--ide-muted)",
    "display": "flex",
    "flex": "0 0 27px",
    "fontSize": "15px",
    "gap": "6px",
    "margin": "0 9px 9px",
    "padding": "0 7px"
  },
  ".mini-ide-explorer-search input": {
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-text)",
    "fontSize": "10px",
    "minWidth": "0",
    "outline": "0",
    "width": "100%"
  },
  ".mini-ide-explorer-search button": {
    "background": "none",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer"
  },
  ".mini-ide-tree-row": {
    "alignItems": "center",
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "display": "flex",
    "fontSize": "10px",
    "gap": "6px",
    "height": "24px",
    "minWidth": "100%",
    "paddingRight": "9px",
    "textAlign": "left",
    "whiteSpace": "nowrap"
  },
  ".mini-ide-tree-row:hover,\n.mini-ide-tree-row.drop-target": {
    "background": "var(--ide-hover)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-tree-row.active": {
    "background": "var(--ide-accent-subtle)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-tree-caret": {
    "color": "var(--ide-muted)",
    "flex": "0 0 8px",
    "fontSize": "12px"
  },
  ".mini-ide-file-icon": {
    "color": "var(--ide-file)",
    "flex": "0 0 22px",
    "fontSize": "9px",
    "fontWeight": "800",
    "textAlign": "center"
  },
  ".mini-ide-file-icon.folder": {
    "color": "var(--ide-folder)",
    "fontSize": "13px"
  },
  ".mini-ide-tree-name": {
    "overflow": "hidden",
    "textOverflow": "ellipsis"
  },
  ".mini-ide-tree-dot": {
    "background": "var(--ide-accent)",
    "borderRadius": "50%",
    "height": "5px",
    "marginLeft": "auto",
    "width": "5px"
  },
  ".mini-ide-explorer-footer": {
    "borderTop": "1px solid var(--ide-border)",
    "display": "grid",
    "gap": "1px",
    "padding": "5px"
  },
  ".mini-ide-explorer-footer button": {
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "9px",
    "padding": "6px",
    "textAlign": "left"
  },
  ".mini-ide-explorer-footer button:hover": {
    "background": "var(--ide-hover)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-muted": {
    "color": "var(--ide-muted)"
  },
  ".mini-ide-empty,\n.mini-ide-panel-empty": {
    "fontSize": "10px",
    "padding": "18px 12px",
    "textAlign": "center"
  },
  ".mini-ide-side-view": {
    "display": "flex",
    "flex": "1",
    "flexDirection": "column",
    "minHeight": "0",
    "overflow": "auto"
  },
  ".mini-ide-side-view .mini-ide-view-title": {
    "flexBasis": "38px"
  },
  ".mini-ide-side-view .MuiTextField-root": {
    "margin": "0 9px 7px",
    "width": "calc(100% - 18px)"
  },
  ".mini-ide-side-view .MuiInputBase-root": {
    "background": "var(--ide-bg)",
    "color": "var(--ide-text)",
    "fontSize": "10px"
  },
  ".mini-ide-side-view .MuiOutlinedInput-notchedOutline": {
    "borderColor": "var(--ide-border)"
  },
  ".mini-ide-side-view .MuiInputLabel-root": {
    "color": "var(--ide-muted)",
    "fontSize": "10px"
  },
  ".mini-ide-search-controls": {
    "display": "grid",
    "gap": "2px"
  },
  ".mini-ide-search-controls .MuiButton-root": {
    "color": "var(--ide-text)",
    "fontSize": "9px",
    "justifySelf": "end",
    "margin": "0 9px 8px"
  },
  ".mini-ide-search-results": {
    "minHeight": "0",
    "overflow": "auto"
  },
  ".mini-ide-search-results > button": {
    "background": "transparent",
    "border": "0",
    "borderTop": "1px solid var(--ide-border)",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "display": "block",
    "fontSize": "9px",
    "overflow": "hidden",
    "padding": "7px 10px",
    "textAlign": "left",
    "width": "100%"
  },
  ".mini-ide-search-results > button:hover": {
    "background": "var(--ide-hover)"
  },
  ".mini-ide-search-results strong": {
    "color": "var(--ide-text)",
    "display": "block",
    "fontSize": "9px",
    "fontWeight": "600",
    "overflow": "hidden",
    "textOverflow": "ellipsis",
    "whiteSpace": "nowrap"
  },
  ".mini-ide-search-results small": {
    "color": "var(--ide-muted)",
    "fontWeight": "400"
  },
  ".mini-ide-search-results span": {
    "display": "block",
    "marginTop": "3px",
    "overflow": "hidden",
    "textOverflow": "ellipsis",
    "whiteSpace": "nowrap"
  },
  ".mini-ide-section-caption": {
    "alignItems": "center",
    "borderTop": "1px solid var(--ide-border)",
    "color": "var(--ide-muted)",
    "display": "flex",
    "fontSize": "9px",
    "fontWeight": "750",
    "justifyContent": "space-between",
    "letterSpacing": ".04em",
    "marginTop": "10px",
    "padding": "9px 10px 6px"
  },
  ".mini-ide-section-caption button": {
    "background": "none",
    "border": "0",
    "color": "var(--ide-accent)",
    "cursor": "pointer",
    "fontSize": "9px"
  },
  ".mini-ide-commit-box": {
    "display": "grid",
    "gap": "5px",
    "padding": "0 9px 8px"
  },
  ".mini-ide-commit-box .MuiTextField-root": {
    "margin": "0",
    "width": "100%"
  },
  ".mini-ide-commit-box .MuiButton-root": {
    "background": "var(--ide-accent)",
    "color": "var(--ide-accent-contrast)",
    "fontSize": "10px"
  },
  ".mini-ide-git-row,\n.mini-ide-debug-row": {
    "alignItems": "center",
    "color": "var(--ide-muted)",
    "display": "flex",
    "fontSize": "9px",
    "minHeight": "24px",
    "padding": "0 8px"
  },
  ".mini-ide-git-row > button:first-child": {
    "alignItems": "center",
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-text)",
    "cursor": "pointer",
    "display": "flex",
    "flex": "1",
    "fontFamily": "ui-monospace, monospace",
    "fontSize": "9px",
    "gap": "7px",
    "minWidth": "0",
    "overflow": "hidden",
    "textAlign": "left",
    "textOverflow": "ellipsis"
  },
  ".mini-ide-git-row > button:not(:first-child)": {
    "background": "none",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "14px"
  },
  ".git-status": {
    "fontWeight": "800"
  },
  ".status-M": {
    "color": "var(--ide-warning)"
  },
  ".status-A": {
    "color": "var(--ide-success)"
  },
  ".status-D": {
    "color": "var(--ide-danger-solid)"
  },
  ".mini-ide-commit-row": {
    "background": "transparent",
    "border": "0",
    "borderTop": "1px solid var(--ide-border)",
    "color": "var(--ide-text)",
    "cursor": "pointer",
    "display": "block",
    "fontSize": "9px",
    "padding": "8px 10px",
    "textAlign": "left",
    "width": "100%"
  },
  ".mini-ide-commit-row small": {
    "color": "var(--ide-muted)",
    "display": "block",
    "marginTop": "3px"
  },
  ".mini-ide-debug-actions": {
    "display": "flex",
    "flexWrap": "wrap",
    "gap": "3px",
    "padding": "0 8px 8px"
  },
  ".mini-ide-debug-actions button,\n.mini-ide-outline-item": {
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "9px",
    "padding": "6px"
  },
  ".mini-ide-debug-actions button:hover,\n.mini-ide-outline-item:hover": {
    "background": "var(--ide-hover)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-debug-row": {
    "gap": "8px",
    "justifyContent": "space-between"
  },
  ".mini-ide-debug-row > span:last-child": {
    "cursor": "pointer"
  },
  ".mini-ide-breakpoint": {
    "background": "var(--ide-danger-solid)",
    "borderRadius": "50%",
    "height": "8px",
    "width": "8px"
  },
  ".mini-ide-outline-item": {
    "alignItems": "center",
    "display": "flex",
    "gap": "8px",
    "textAlign": "left",
    "width": "100%"
  },
  ".mini-ide-outline-item small": {
    "color": "var(--ide-muted)",
    "marginLeft": "auto"
  },
  ".mini-ide-snippet": {
    "alignItems": "flex-start",
    "borderBottom": "1px solid var(--ide-border)",
    "display": "flex",
    "padding": "6px"
  },
  ".mini-ide-snippet > button:first-child": {
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-text)",
    "cursor": "pointer",
    "flex": "1",
    "minWidth": "0",
    "textAlign": "left"
  },
  ".mini-ide-snippet strong,.mini-ide-snippet small,.mini-ide-snippet code": {
    "display": "block",
    "fontSize": "9px"
  },
  ".mini-ide-snippet small": {
    "color": "var(--ide-accent)",
    "margin": "2px 0"
  },
  ".mini-ide-snippet code": {
    "color": "var(--ide-muted)",
    "maxHeight": "40px",
    "overflow": "hidden",
    "whiteSpace": "pre-wrap"
  },
  ".mini-ide-snippet > button:not(:first-child)": {
    "background": "none",
    "border": "0",
    "color": "var(--ide-muted)",
    "cursor": "pointer"
  },
}
