import type { CSSObject } from '@emotion/react'

export const toolWorkbenchStyles: CSSObject = {
  ".dev-tool-page": {
    "background": "var(--tool-bg)",
    "color": "var(--tool-text)",
    "height": "100%",
    "minHeight": "100vh",
    "overflow": "hidden",
    "padding": "0 !important",
    "width": "100%"
  },
  ".dev-tool-frame": {
    "display": "flex",
    "flexDirection": "column",
    "height": "100%",
    "margin": "0 !important",
    "maxWidth": "none !important",
    "minHeight": "0",
    "overflow": "hidden",
    "width": "100%"
  },
  ".dev-tool-header": {
    "alignItems": "center !important",
    "background": "var(--tool-surface)",
    "borderBottom": "1px solid var(--tool-border)",
    "display": "flex !important",
    "flex": "0 0 56px",
    "gap": "16px !important",
    "margin": "0 !important",
    "minHeight": "56px",
    "padding": "0 18px"
  },
  ".dev-tool-header h1,\n.dev-tool-header .MuiTypography-h1,\n.dev-tool-header > div > .MuiTypography-root:first-child": {
    "color": "var(--tool-text)",
    "fontSize": "20px !important",
    "fontWeight": "750 !important",
    "letterSpacing": "-.025em",
    "lineHeight": "1.2"
  },
  ".dev-tool-header p,\n.dev-tool-header .MuiTypography-body1": {
    "color": "var(--tool-muted)",
    "fontSize": "12px !important",
    "marginTop": "3px !important"
  },
  ".dev-tool-page .MuiCard-root": {
    "background": "var(--tool-surface)",
    "borderColor": "var(--tool-border)",
    "borderRadius": "6px",
    "boxShadow": "none",
    "color": "var(--tool-text)",
    "minWidth": "0"
  },
  ".dev-tool-page .MuiCardContent-root": {
    "padding": "12px"
  },
  ".dev-tool-page .MuiCardContent-root:last-child": {
    "paddingBottom": "12px"
  },
  ".dev-tool-page .MuiTypography-root": {
    "color": "inherit"
  },
  ".dev-tool-page .MuiTypography-colorTextSecondary,\n.dev-tool-page .MuiFormHelperText-root": {
    "color": "var(--tool-muted)"
  },
  ".dev-tool-page .MuiButton-root": {
    "fontSize": "12px",
    "minHeight": "34px",
    "textTransform": "none"
  },
  ".dev-tool-page .MuiOutlinedInput-root": {
    "background": "var(--tool-bg)",
    "color": "var(--tool-text)",
    "fontSize": "13px"
  },
  ".dev-tool-page .MuiOutlinedInput-notchedOutline": {
    "borderColor": "var(--tool-border)"
  },
  ".dev-tool-page .MuiInputLabel-root,\n.dev-tool-page .MuiSelect-icon": {
    "color": "var(--tool-muted)",
    "fontSize": "11px"
  },
  ".dev-tool-page .MuiTab-root": {
    "color": "var(--tool-muted)",
    "fontSize": "13px",
    "minHeight": "46px",
    "minWidth": "88px",
    "paddingLeft": "16px",
    "paddingRight": "16px",
    "textTransform": "none"
  },
  ".dev-tool-page .MuiTab-root.Mui-selected": {
    "color": "var(--tool-text)"
  },
  ".dev-tool-page .MuiTabs-indicator": {
    "background": "var(--tool-accent)",
    "height": "2px"
  },
  ".dev-tool-page .MuiAlert-root": {
    "borderRadius": "4px",
    "fontSize": "12px"
  },
  ".dev-tool-page .MuiChip-root": {
    "fontSize": "11px"
  },
  ".dev-tool-grid": {
    "display": "grid",
    "flex": "1",
    "gap": "12px",
    "gridTemplateColumns": "minmax(0, 1fr) minmax(320px, .9fr) !important",
    "minHeight": "0",
    "overflow": "auto"
  },
  ".dev-tool-grid > *": {
    "minHeight": "0",
    "overflow": "auto"
  },
  ".dev-tool-card-title": {
    "alignItems": "center",
    "borderBottom": "1px solid var(--tool-border)",
    "display": "flex",
    "fontSize": "13px !important",
    "fontWeight": "750 !important",
    "justifyContent": "space-between",
    "margin": "-12px -12px 10px !important",
    "minHeight": "40px",
    "padding": "0 16px"
  },
  ".dev-tool-statusbar": {
    "alignItems": "center",
    "background": "var(--tool-accent)",
    "color": "var(--tool-accent-contrast)",
    "display": "flex",
    "flex": "0 0 28px",
    "fontSize": "10px",
    "gap": "16px",
    "justifyContent": "space-between",
    "padding": "0 14px"
  },
  ".dev-tool-statusbar > div": {
    "display": "flex",
    "gap": "14px"
  },
  ".workbench-code-editor": {
    "border": "1px solid var(--tool-border)",
    "minWidth": "0",
    "overflow": "hidden"
  },
  ".workbench-code-editor-header": {
    "alignItems": "center",
    "background": "var(--tool-surface-raised)",
    "borderBottom": "1px solid var(--tool-border)",
    "color": "var(--tool-text)",
    "display": "flex",
    "fontSize": "12px",
    "fontWeight": "650",
    "justifyContent": "space-between",
    "minHeight": "36px",
    "padding": "0 12px"
  },
  ".workbench-code-editor-header span:last-child": {
    "color": "var(--tool-muted)",
    "fontFamily": "ui-monospace, SFMono-Regular, Menlo, monospace",
    "fontSize": "10px",
    "fontWeight": "400"
  },
  ".workbench-code-editor-view": {
    "minHeight": "180px",
    "overflow": "hidden"
  },
  ".workbench-code-editor-view .mini-ide-codemirror": {
    "height": "100%"
  },
  ".workbench-code-editor-view .cm-editor": {
    "background": "var(--tool-code-bg)"
  },
  ".workbench-code-editor-view .cm-content": {
    "color": "var(--tool-text)"
  },
  ".ai-review-page .dev-tool-grid": {
    "gridTemplateColumns": "minmax(0, 1.05fr) minmax(340px, .95fr) !important"
  },
  ".ai-review-page .review-input-column,\n.ai-review-page .review-report-column": {
    "display": "flex",
    "flexDirection": "column",
    "gap": "1px",
    "minHeight": "0"
  },
  ".ai-review-page .review-input-panel": {
    "flex": "1",
    "minHeight": "0",
    "overflow": "auto"
  },
  ".ai-review-page .review-history-panel": {
    "flex": "0 0 auto",
    "maxHeight": "190px",
    "overflow": "auto"
  },
  ".ai-review-page .review-report-panel": {
    "flex": "1",
    "minHeight": "0",
    "overflow": "auto"
  },
  ".ai-review-page .review-report-panel .MuiCardContent-root": {
    "height": "100%"
  },
  ".api-tester-page .api-tester-workspace": {
    "gridTemplateColumns": "minmax(0, 1.05fr) minmax(340px, .95fr) !important"
  },
  ".api-tester-page .api-request-column,\n.api-tester-page .api-response-column": {
    "display": "flex",
    "flexDirection": "column",
    "gap": "1px",
    "minHeight": "0"
  },
  ".api-tester-page .api-request-builder,\n.api-tester-page .api-response-panel": {
    "flex": "1",
    "minHeight": "0",
    "overflow": "auto"
  },
  ".api-tester-page .api-collection-panel,\n.api-tester-page .api-history-panel": {
    "flex": "0 0 auto",
    "maxHeight": "200px",
    "overflow": "auto"
  },
  ".api-tester-page .api-response-panel pre": {
    "border": "1px solid var(--tool-border)",
    "borderRadius": "3px !important",
    "fontSize": "10px !important"
  },
  ".formatter-page .formatter-workspace": {
    "display": "flex",
    "flex": "1",
    "flexDirection": "column",
    "minHeight": "0",
    "overflow": "hidden"
  },
  ".formatter-page .formatter-workspace > .MuiCardContent-root": {
    "display": "flex",
    "flex": "1",
    "flexDirection": "column",
    "minHeight": "0",
    "overflow": "hidden"
  },
  ".formatter-page .formatter-editor-grid": {
    "flex": "1",
    "gridTemplateColumns": "minmax(0, 1fr) 32px minmax(0, 1fr) !important",
    "minHeight": "0"
  },
  ".formatter-page .formatter-editor-grid > *": {
    "display": "flex",
    "flexDirection": "column",
    "minHeight": "0"
  },
  ".formatter-page .formatter-editor-grid .workbench-code-editor": {
    "display": "flex",
    "flex": "1",
    "flexDirection": "column",
    "minHeight": "0"
  },
  ".formatter-page .formatter-editor-grid .workbench-code-editor-view": {
    "flex": "1 1 0",
    "height": "auto !important",
    "minHeight": "280px"
  },
  ".formatter-page .formatter-tool-row": {
    "borderBottom": "1px solid var(--tool-border)",
    "marginBottom": "8px",
    "paddingBottom": "6px"
  },
  ".upgrade-page .upgrade-source-workspace": {
    "flex": "0 0 auto",
    "maxHeight": "47%",
    "minHeight": "260px",
    "overflow": "auto"
  },
  ".upgrade-page .upgrade-tool-tabs": {
    "borderBottom": "1px solid var(--tool-border)",
    "marginTop": "0 !important"
  },
  ".upgrade-page .upgrade-tool-content": {
    "flex": "1",
    "minHeight": "0",
    "overflow": "auto"
  },
  ".upgrade-page .upgrade-tool-content .MuiCard-root": {
    "height": "100%"
  },
  ".upgrade-page .upgrade-project-layout": {
    "flex": "1",
    "gridTemplateColumns": "minmax(185px, .28fr) minmax(0, 1fr) !important",
    "minHeight": "0"
  },
  ".upgrade-page .upgrade-file-editor": {
    "minHeight": "250px"
  },
  ".upgrade-page .upgrade-source-workspace .MuiCardContent-root": {
    "display": "flex",
    "flexDirection": "column",
    "minHeight": "0"
  },
  ".upgrade-page .upgrade-project-layout .MuiStack-root": {
    "minHeight": "0"
  },
  ".upgrade-page .upgrade-project-layout .workbench-code-editor": {
    "display": "flex",
    "flex": "1",
    "flexDirection": "column",
    "minHeight": "0"
  },
  ".upgrade-page .upgrade-project-layout .workbench-code-editor-view": {
    "flex": "1",
    "height": "auto !important",
    "minHeight": "250px"
  },
  ".upgrade-page .upgrade-project-layout .MuiOutlinedInput-root": {
    "background": "var(--tool-bg)"
  },
  ".upgrade-page .upgrade-source-workspace .MuiAlert-root": {
    "display": "none"
  },
  ".upgrade-page .app-upgrade-notices": {
    "display": "flex",
    "flex": "0 0 auto",
    "gap": "5px",
    "maxHeight": "80px",
    "overflow": "auto",
    "padding": "4px 10px"
  },
  "@media (max-width: 960px)": {
    ".dev-tool-page": {
      "minHeight": "100vh",
      "overflow": "auto !important"
    },
    ".dev-tool-frame": {
      "minHeight": "0"
    },
    ".dev-tool-header": {
      "flexWrap": "wrap",
      "height": "auto",
      "minHeight": "56px",
      "padding": "8px 12px"
    },
    ".dev-tool-grid": {
      "gridTemplateColumns": "minmax(0, 1fr) !important",
      "overflow": "auto"
    },
    ".dev-tool-grid > *": {
      "overflow": "visible"
    },
    ".ai-review-page .review-report-column": {
      "minHeight": "500px"
    },
    ".api-tester-page .api-response-column": {
      "minHeight": "500px"
    },
    ".formatter-page .formatter-workspace": {
      "overflow": "visible"
    },
    ".formatter-page .formatter-workspace > .MuiCardContent-root": {
      "overflow": "visible"
    },
    ".formatter-page .formatter-editor-grid": {
      "gridTemplateColumns": "minmax(0, 1fr) !important"
    },
    ".upgrade-page .upgrade-source-workspace": {
      "maxHeight": "none"
    },
    ".upgrade-page .upgrade-tool-content": {
      "overflow": "visible"
    },
    ".upgrade-page .upgrade-tool-content .MuiCard-root": {
      "height": "auto"
    }
  },
  "@media (max-width: 560px)": {
    ".dev-tool-header": {
      "alignItems": "flex-start !important",
      "flexDirection": "column",
      "gap": "5px !important",
      "paddingBottom": "9px",
      "paddingTop": "9px"
    },
    ".dev-tool-header > div:last-child": {
      "alignSelf": "stretch"
    },
    ".dev-tool-statusbar": {
      "fontSize": "9px"
    },
    ".dev-tool-statusbar > div": {
      "gap": "7px"
    }
  }
}
