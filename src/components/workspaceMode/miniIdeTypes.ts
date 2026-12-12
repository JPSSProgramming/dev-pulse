export type IdeSettings = {
  fontSize: number
  fontFamily: string
  tabSize: number
  wordWrap: boolean
  minimap: boolean
  lineNumbers: boolean
  autoSave: boolean
  autoCloseBrackets: boolean
  autoIndent: boolean
  terminalFontSize: number
  sidebarWidth: number
  panelHeight: number
  sidebarVisible: boolean
  panelPosition: 'bottom' | 'right'
}

export type IdeDiagnostic = {
  file: string
  line: number
  column: number
  severity: 'error' | 'warning'
  message: string
}

export type IdeCommit = {
  id: string
  message: string
  createdAt: string
  files: string[]
}

export type IdeSnippet = {
  id: string
  title: string
  language: string
  body: string
}

export const defaultIdeSettings: IdeSettings = {
  fontSize: 13,
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  tabSize: 2,
  wordWrap: false,
  minimap: true,
  lineNumbers: true,
  autoSave: true,
  autoCloseBrackets: true,
  autoIndent: true,
  terminalFontSize: 12,
  sidebarWidth: 250,
  panelHeight: 220,
  sidebarVisible: true,
  panelPosition: 'bottom',
}

export const defaultSnippets: IdeSnippet[] = [
  { id: 'react-component', title: 'React component', language: 'tsx', body: `type Props = {
  title: string
}

export function Component({ title }: Props) {
  return <section>{title}</section>
}` },
  { id: 'async-function', title: 'Async function', language: 'typescript', body: `async function loadData() {
  const response = await fetch('/api/data')
  return response.json()
}` },
  { id: 'css-flex', title: 'Flex row', language: 'css', body: `display: flex;
align-items: center;
gap: 1rem;` },
]
