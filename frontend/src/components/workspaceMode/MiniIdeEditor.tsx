import CodeMirror from '@uiw/react-codemirror'
import { autocompletion, type CompletionContext } from '@codemirror/autocomplete'
import { redo, undo } from '@codemirror/commands'
import { EditorView } from '@codemirror/view'
import type { ViewUpdate } from '@codemirror/view'
import type { Extension } from '@codemirror/state'
import { useEffect, useMemo, useRef, useState } from 'react'
import { loadLanguageExtension } from './languageExtensions'

type Props = {
  path: string
  value: string
  onChange: (value: string) => void
  onCursor: (line: number, column: number) => void
  fontSize: number
  fontFamily: string
  tabSize: number
  wordWrap: boolean
  lineNumbers: boolean
  theme: 'dark' | 'light'
  autoCloseBrackets: boolean
  autoIndent: boolean
  goToLine?: number
  goToToken?: number
  readOnly?: boolean
  active?: boolean
}

const completions = [
  ...['const', 'let', 'function', 'return', 'import', 'export', 'async', 'await', 'interface', 'type', 'class', 'if', 'else', 'map', 'filter'].map((label) => ({ label, type: 'keyword' })),
  { label: 'console.log', type: 'function', apply: 'console.log()' },
  { label: 'useState', type: 'function', apply: 'useState()' },
  { label: 'useEffect', type: 'function', apply: 'useEffect(() => {}, [])' },
]

function localCompletion(context: CompletionContext, path: string) {
  const word = context.matchBefore(/[\w$.-]*/)
  if (!word || (word.from === word.to && !context.explicit)) return null
  const sourceSymbols = context.state.doc.toString().matchAll(/(?:function|const|let|var|class|interface|type)\s+([A-Za-z_$][\w$]*)/g)
  const names = [...new Set([...sourceSymbols].map((match) => match[1]).filter((name): name is string => Boolean(name)))]
  const extension = path.split('.').at(-1)?.toLowerCase()
  const tags = ['main', 'section', 'header', 'footer', 'article', 'button', 'input', 'nav', 'div', 'span'].map((label) => ({ label, type: 'tag' }))
  const languageCompletions = ['html', 'htm'].includes(extension ?? '')
    ? tags
    : ['css', 'scss'].includes(extension ?? '')
      ? ['display', 'flex', 'grid', 'color', 'background', 'margin', 'padding', 'border', 'font-size', 'align-items', 'justify-content'].map((label) => ({ label, type: 'property' }))
      : ['jsx', 'tsx'].includes(extension ?? '') ? [...completions, ...tags] : completions
  return {
    from: word.from,
    options: [
      ...languageCompletions,
      ...names.map((label) => ({ label, type: 'variable' })),
    ],
  }
}

export default function MiniIdeEditor({
  path, value, onChange, onCursor, fontSize, fontFamily, tabSize, wordWrap, lineNumbers, theme,
  autoCloseBrackets, autoIndent, goToLine, goToToken, readOnly = false, active = true,
}: Props) {
  const viewRef = useRef<EditorView | null>(null)
  const [languageExtension, setLanguageExtension] = useState<Extension>([])
  useEffect(() => {
    let active = true
    void loadLanguageExtension(path).then((extension) => {
      if (active) setLanguageExtension(extension)
    }).catch((error: unknown) => {
      console.error(`Could not load syntax support for "${path}".`, error)
    })
    return () => { active = false }
  }, [path])
  const extensions = useMemo(() => [
    languageExtension,
    autocompletion({ override: [(context) => localCompletion(context, path)] }),
    EditorView.theme({
      '&': { height: '100%', fontSize: `${fontSize}px`, fontFamily },
      '.cm-scroller': { overflow: 'auto', fontFamily, lineHeight: '1.65' },
      '.cm-content': { padding: '10px 0', caretColor: 'var(--ide-text, var(--tool-text))' },
      '.cm-gutters': { backgroundColor: 'var(--ide-bg, var(--tool-code-bg))', color: 'var(--ide-muted, var(--tool-muted))', border: 'none' },
      '.cm-activeLine': { backgroundColor: 'var(--ide-hover, var(--tool-surface-raised))' },
      '.cm-activeLineGutter': { color: 'var(--ide-accent, var(--tool-accent))' },
      '.cm-tooltip': { border: '1px solid var(--ide-border, var(--tool-border))', backgroundColor: 'var(--ide-panel, var(--tool-surface))', color: 'var(--ide-text, var(--tool-text))' },
      '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--ide-accent, var(--tool-accent))', color: 'var(--ide-accent-contrast, var(--tool-accent-contrast))' },
    }, { dark: theme === 'dark' }),
    ...(wordWrap ? [EditorView.lineWrapping] : []),
  ], [fontFamily, fontSize, languageExtension, path, theme, wordWrap])
  const basicSetup = useMemo(() => ({
    lineNumbers,
    foldGutter: true,
    highlightActiveLine: true,
    highlightActiveLineGutter: true,
    bracketMatching: true,
    closeBrackets: autoCloseBrackets,
    autocompletion: true,
    multipleCursors: true,
    indentOnInput: autoIndent,
    tabSize,
    drawSelection: true,
    rectangularSelection: true,
    crosshairCursor: true,
    highlightSelectionMatches: true,
  }), [autoCloseBrackets, autoIndent, lineNumbers, tabSize])
  const handleUpdate = (update: ViewUpdate) => {
    if (!active || !update.selectionSet) return
    const position = update.state.selection.main.head
    const line = update.state.doc.lineAt(position)
    onCursor(line.number, position - line.from + 1)
  }
  useEffect(() => {
    if (!viewRef.current || !goToLine) return
    const lineNumber = Math.min(Math.max(goToLine, 1), viewRef.current.state.doc.lines)
    const line = viewRef.current.state.doc.line(lineNumber)
    viewRef.current.dispatch({ selection: { anchor: line.from }, effects: EditorView.scrollIntoView(line.from, { y: 'center' }) })
    viewRef.current.focus()
  }, [goToLine, goToToken, path])
  useEffect(() => {
    const handleUndo = () => { if (active && viewRef.current) undo(viewRef.current) }
    const handleRedo = () => { if (active && viewRef.current) redo(viewRef.current) }
    window.addEventListener('mini-ide-undo', handleUndo)
    window.addEventListener('mini-ide-redo', handleRedo)
    return () => {
      window.removeEventListener('mini-ide-undo', handleUndo)
      window.removeEventListener('mini-ide-redo', handleRedo)
    }
  }, [active])

  return (
    <CodeMirror
      basicSetup={basicSetup}
      className={`mini-ide-codemirror ${theme}`}
      height="100%"
      onChange={onChange}
      onCreateEditor={(view) => { viewRef.current = view }}
      onUpdate={handleUpdate}
      readOnly={readOnly}
      editable={!readOnly}
      theme={theme}
      value={value}
      extensions={extensions}
    />
  )
}
