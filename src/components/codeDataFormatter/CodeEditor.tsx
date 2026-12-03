import { useRef } from 'react'
import { Box, Typography } from '@mui/material'
import { codeEditorStyles } from '../../styles/components/codeEditorStyles'

type Props = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  readOnly?: boolean
  errorLine?: number
  minRows?: number
}

export default function CodeEditor({
  label,
  value,
  onChange,
  placeholder,
  readOnly = false,
  errorLine,
  minRows = 18,
}: Props) {
  const lineNumbersRef = useRef<HTMLDivElement>(null)
  const lines = Math.max(minRows, value.split('\n').length)
  return (
    <Box sx={codeEditorStyles.root}>
      <Typography sx={codeEditorStyles.label}>{label}</Typography>
      <Box sx={codeEditorStyles.editorFrame}>
        <Box aria-hidden ref={lineNumbersRef} sx={codeEditorStyles.lineNumbers}>
          {Array.from({ length: lines }, (_, index) => (
            <Box key={index + 1} sx={codeEditorStyles.lineNumber(index + 1 === errorLine)}>
              {index + 1}
            </Box>
          ))}
        </Box>
        <Box
          aria-label={label}
          component="textarea"
          onChange={(event) => onChange(event.target.value)}
          onScroll={(event) => {
            if (lineNumbersRef.current) lineNumbersRef.current.scrollTop = event.currentTarget.scrollTop
          }}
          placeholder={placeholder}
          readOnly={readOnly}
          spellCheck={false}
          sx={codeEditorStyles.textarea}
          value={value}
        />
      </Box>
    </Box>
  )
}
