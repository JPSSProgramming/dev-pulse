import { Box, useTheme } from '@mui/material'
import MiniIdeEditor from '../workspaceMode/MiniIdeEditor'
import { dynamicStyles } from '../../styles/components/dynamicStyles'
import { useTranslation } from '../../translation/TranslationProvider'

type Props = {
  label: string
  path: string
  value: string
  onChange: (value: string) => void
  height?: number
  readOnly?: boolean
  onCursor?: (line: number, column: number) => void
}

export default function WorkbenchCodeEditor({
  label, path, value, onChange, height = 360, readOnly = false, onCursor,
}: Props) {
  const { t } = useTranslation()
  const theme = useTheme()
  return (
    <section className="workbench-code-editor">
      <header className="workbench-code-editor-header">
        <span>{label}</span>
        <span>{path.split('.').at(-1)?.toUpperCase() ?? 'TEXT'} · {t('workspace.lineCount', { count: value.split('\n').length })}</span>
      </header>
      <Box className="workbench-code-editor-view" sx={dynamicStyles.height(height)}>
        <MiniIdeEditor
          active={!readOnly}
          autoCloseBrackets={!readOnly}
          autoIndent={!readOnly}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
          fontSize={12}
          lineNumbers
          onChange={onChange}
          onCursor={onCursor ?? (() => undefined)}
          path={path}
          readOnly={readOnly}
          tabSize={2}
          theme={theme.palette.mode}
          value={value}
          wordWrap
        />
      </Box>
    </section>
  )
}
