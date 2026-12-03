import { useRef, type KeyboardEvent } from 'react'
import { Box } from '@mui/material'
import { workspaceModeStyles as styles } from '../../styles/pages/workspaceModeStyles'

type Props = {
  label: string
  value: string
  onChange: (value: string) => void
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void
  onRunCheck: () => void
  readOnly?: boolean
}

export default function CodeWorkspaceEditor({ label, value, onChange, onKeyDown, onRunCheck, readOnly }: Props) {
  const lineNumbersRef = useRef<HTMLDivElement>(null)
  const lineCount = Math.max(26, value.split('\n').length)
  const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}', "'": "'", '"': '"', '`': '`' }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const target = event.currentTarget
    const start = target.selectionStart
    const end = target.selectionEnd
    if (start !== end) return

    const closing = pairs[event.key]
    if (closing) {
      event.preventDefault()
      const next = `${value.slice(0, start)}${event.key}${closing}${value.slice(end)}`
      onChange(next)
      requestAnimationFrame(() => target.setSelectionRange(start + 1, start + 1))
      return
    }

    if (Object.values(pairs).includes(event.key) && value[start] === event.key) {
      event.preventDefault()
      requestAnimationFrame(() => target.setSelectionRange(start + 1, start + 1))
    }
  }

  return (
    <Box sx={styles.editorGrid}>
      <Box aria-hidden ref={lineNumbersRef} sx={styles.lineNumbers}>
        {Array.from({ length: lineCount }, (_, index) => (
          <Box key={index + 1} sx={styles.lineNumber(false)}>{index + 1}</Box>
        ))}
      </Box>
      <Box
        aria-label={label}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        component="textarea"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        onScroll={(event) => {
          if (lineNumbersRef.current) lineNumbersRef.current.scrollTop = event.currentTarget.scrollTop
        }}
        onKeyUp={(event) => {
          if (event.ctrlKey && event.key === 'Enter') onRunCheck()
        }}
        readOnly={readOnly}
        spellCheck={false}
        sx={styles.editor}
        value={value}
      />
    </Box>
  )
}
