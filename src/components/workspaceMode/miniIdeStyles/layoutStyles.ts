import type { CSSObject } from '@emotion/react'

export const miniIdeLayoutStyles: CSSObject = {
  ".mini-ide-root": {
    "--ide-bg": "#14110f",
    "--ide-panel": "#201a16",
    "--ide-panel-raised": "#2a211b",
    "--ide-border": "#3a2f28",
    "--ide-text": "#f4ede7",
    "--ide-muted": "#b8aaa1",
    "--ide-accent": "#fdba74",
    "--ide-accent-contrast": "#241b16",
    "--ide-accent-subtle": "#f9731617",
    "--ide-menu-hover": "#ffffff12",
    "--ide-menu-shadow": "0 10px 30px #0008",
    "--ide-scrim": "#0008",
    "--ide-success": "#86efac",
    "--ide-success-bg": "#22c55e18",
    "--ide-warning": "#facc15",
    "--ide-danger": "#fca5a5",
    "--ide-danger-bg": "#ef444418",
    "--ide-danger-solid": "#f87171",
    "--ide-info": "#93c5fd",
    "--ide-file": "#60a5fa",
    "--ide-folder": "#e5a944",
    "--ide-hover": "#ffffff0d",
    "background": "var(--ide-bg)",
    "color": "var(--ide-text)",
    "display": "flex",
    "flexDirection": "column",
    "fontFamily": "Inter, ui-sans-serif, system-ui, sans-serif",
    "height": "100%",
    "minHeight": "520px",
    "minWidth": "0",
    "overflow": "hidden",
    "position": "relative",
    "transition": "background-color 180ms ease, color 180ms ease",
    "width": "100%"
  },
  ".mini-ide-root.maximized": {
    "height": "100dvh",
    "inset": "0",
    "position": "fixed",
    "width": "100vw",
    "zIndex": "1400"
  },
  ".mini-ide-root.light": {
    "--ide-bg": "#faf7f3",
    "--ide-panel": "#ffffff",
    "--ide-panel-raised": "#f1ebe6",
    "--ide-border": "#e5ded8",
    "--ide-text": "#241b16",
    "--ide-muted": "#6f6259",
    "--ide-accent": "#c2410c",
    "--ide-accent-contrast": "#ffffff",
    "--ide-accent-subtle": "#c2410c12",
    "--ide-menu-hover": "#f1ebe6",
    "--ide-menu-shadow": "0 10px 30px #241b1630",
    "--ide-scrim": "#241b1680",
    "--ide-success": "#166534",
    "--ide-success-bg": "#dcfce7",
    "--ide-warning": "#854d0e",
    "--ide-danger": "#b91c1c",
    "--ide-danger-bg": "#fee2e2",
    "--ide-danger-solid": "#dc2626",
    "--ide-info": "#1d4ed8",
    "--ide-file": "#2563eb",
    "--ide-folder": "#a16207",
    "--ide-hover": "#1118270a"
  },
  ".mini-ide-root button,\n.mini-ide-root input,\n.mini-ide-root select,\n.mini-ide-root textarea": {
    "font": "inherit"
  },
  ".mini-ide-root button": {
    "color": "inherit"
  },
  ".mini-ide-titlebar": {
    "alignItems": "center",
    "background": "var(--ide-panel)",
    "borderBottom": "1px solid var(--ide-border)",
    "display": "flex",
    "flex": "0 0 43px",
    "gap": "20px",
    "minWidth": "0",
    "padding": "0 12px"
  },
  ".mini-ide-title-brand": {
    "color": "var(--ide-muted)",
    "flex": "0 0 auto",
    "fontSize": "12px",
    "gap": "7px"
  },
  ".mini-ide-title-brand strong": {
    "color": "var(--ide-text)",
    "fontSize": "13px"
  },
  ".mini-ide-title-divider": {
    "color": "var(--ide-border)"
  },
  ".mini-ide-project-select": {
    "gap": "3px",
    "minWidth": "0"
  },
  ".mini-ide-project-select .MuiInputBase-root": {
    "color": "var(--ide-text)",
    "fontSize": "11px",
    "height": "30px",
    "minWidth": "125px"
  },
  ".mini-ide-project-select .MuiOutlinedInput-notchedOutline": {
    "borderColor": "var(--ide-border)"
  },
  ".mini-ide-project-select .MuiSvgIcon-root": {
    "color": "var(--ide-muted)"
  },
  ".mini-ide-project-select > button": {
    "background": "transparent",
    "border": "0",
    "borderRadius": "4px",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "height": "28px",
    "width": "27px"
  },
  ".mini-ide-project-select > button:hover": {
    "background": "var(--ide-hover)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-project-select > button:disabled": {
    "opacity": ".4"
  },
  ".mini-ide-toolbar-actions": {
    "gap": "3px",
    "marginLeft": "auto",
    "whiteSpace": "nowrap"
  },
  ".mini-ide-toolbar-actions button,\n.mini-ide-menubar button": {
    "background": "transparent",
    "border": "1px solid transparent",
    "borderRadius": "5px",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "10px",
    "height": "27px",
    "padding": "0 7px"
  },
  ".mini-ide-toolbar-actions button:hover,\n.mini-ide-menubar button:hover,\n.mini-ide-menubar button.active": {
    "background": "var(--ide-hover)",
    "borderColor": "var(--ide-border)",
    "color": "var(--ide-text)"
  },
  ".mini-ide-toolbar-actions button:disabled": {
    "cursor": "default",
    "opacity": ".4"
  },
  ".mini-ide-run-icon": {
    "color": "var(--ide-success)",
    "marginRight": "3px"
  },
  ".mini-ide-menubar": {
    "background": "var(--ide-bg)",
    "borderBottom": "1px solid var(--ide-border)",
    "color": "var(--ide-muted)",
    "flex": "0 0 34px",
    "fontSize": "10px",
    "gap": "14px",
    "minWidth": "0",
    "padding": "0 13px"
  },
  ".mini-ide-menubar > span:first-child": {
    "color": "var(--ide-text)",
    "fontWeight": "650"
  },
  ".mini-ide-menubar-path": {
    "overflow": "hidden",
    "textOverflow": "ellipsis",
    "whiteSpace": "nowrap"
  },
  ".mini-ide-menubar > div": {
    "gap": "2px",
    "marginLeft": "auto"
  },
  ".mini-ide-menubar button": {
    "height": "24px",
    "padding": "0 6px"
  },
  ".mini-ide-workspace": {
    "display": "flex",
    "flex": "1",
    "minHeight": "0",
    "minWidth": "0",
    "overflow": "hidden"
  },
  ".mini-ide-activity-bar": {
    "alignItems": "center",
    "background": "var(--ide-panel)",
    "borderRight": "1px solid var(--ide-border)",
    "display": "flex",
    "flex": "0 0 44px",
    "flexDirection": "column",
    "padding": "7px 0",
    "zIndex": "3"
  },
  ".mini-ide-activity-bar > button": {
    "background": "transparent",
    "border": "0",
    "borderLeft": "2px solid transparent",
    "color": "var(--ide-muted)",
    "cursor": "pointer",
    "fontSize": "20px",
    "height": "43px",
    "position": "relative",
    "width": "42px"
  },
  ".mini-ide-activity-bar > button:hover,\n.mini-ide-activity-bar > button.selected": {
    "color": "var(--ide-text)"
  },
  ".mini-ide-activity-bar > button.selected": {
    "borderLeftColor": "var(--ide-accent)"
  },
  ".mini-ide-activity-spacer": {
    "flex": "1"
  },
  ".mini-ide-activity-badge": {
    "alignItems": "center",
    "background": "var(--ide-accent)",
    "borderRadius": "8px",
    "color": "white",
    "display": "flex",
    "fontSize": "8px",
    "height": "15px",
    "justifyContent": "center",
    "position": "absolute",
    "right": "3px",
    "top": "3px",
    "width": "15px"
  },
  ".mini-ide-sidebar": {
    "background": "var(--ide-panel)",
    "borderRight": "1px solid var(--ide-border)",
    "display": "flex",
    "flex": "0 0 auto",
    "flexDirection": "column",
    "minWidth": "175px",
    "overflow": "auto",
    "resize": "horizontal"
  },
  ".mini-ide-project-root": {
    "flex": "1",
    "minHeight": "0",
    "overflow": "auto"
  },
  ".mini-ide-root-label": {
    "background": "transparent",
    "border": "0",
    "color": "var(--ide-text)",
    "cursor": "pointer",
    "fontSize": "10px",
    "fontWeight": "750",
    "letterSpacing": ".04em",
    "padding": "6px 11px",
    "textAlign": "left",
    "width": "100%"
  },
  ".mini-ide-root-label span": {
    "color": "var(--ide-muted)",
    "marginRight": "5px"
  },
  "@media (max-width: 1100px)": {
    ".mini-ide-titlebar": {
      "gap": "9px"
    },
    ".mini-ide-toolbar-actions button": {
      "padding": "0 5px"
    },
    ".mini-ide-toolbar-actions button:nth-child(5)": {
      "display": "none"
    },
    ".mini-ide-right-panel": {
      "flexBasis": "195px"
    }
  },
  "@media (max-width: 780px)": {
    ".mini-ide-root": {
      "minHeight": "480px"
    },
    ".mini-ide-title-brand > span:not(.mini-ide-brand-mark)": {
      "display": "none"
    },
    ".mini-ide-toolbar-actions button:nth-child(2),\n  .mini-ide-toolbar-actions button:nth-child(3),\n  .mini-ide-toolbar-actions button:nth-child(4),\n  .mini-ide-toolbar-actions button:nth-child(6)": {
      "display": "none"
    },
    ".mini-ide-project-select .MuiInputBase-root": {
      "minWidth": "92px"
    },
    ".mini-ide-sidebar": {
      "maxWidth": "220px",
      "minWidth": "165px"
    },
    ".mini-ide-right-panel": {
      "display": "none"
    },
    ".mini-ide-statusbar > div:last-child > span:first-child": {
      "display": "none"
    }
  },
}
