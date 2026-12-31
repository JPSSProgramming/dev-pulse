import type { CSSObject } from '@emotion/react'
import { miniIdeLayoutStyles } from './miniIdeStyles/layoutStyles'
import { miniIdeExplorerStyles } from './miniIdeStyles/explorerStyles'
import { miniIdeEditorStyles } from './miniIdeStyles/editorStyles'
import { miniIdePanelStyles } from './miniIdeStyles/panelStyles'
import { miniIdeOverlayStyles } from './miniIdeStyles/overlayStyles'

export const miniIdeStyles: CSSObject = {
  ...miniIdeExplorerStyles,
  ...miniIdeEditorStyles,
  ...miniIdePanelStyles,
  ...miniIdeOverlayStyles,
  ...miniIdeLayoutStyles,
}
