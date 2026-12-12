import { useEffect, useRef, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  FormControlLabel,
  GlobalStyles,
  MenuItem,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import WorkbenchCodeEditor from '../../components/workbench/WorkbenchCodeEditor'
import { codeDataFormatterStyles as styles } from '../../styles/pages/codeDataFormatterStyles'
import { formatSource, type FormatterError, type FormatterMode } from '../../components/codeDataFormatter/formatters'
import { useTranslation } from '../../translation/TranslationProvider'
import { neonButtonStyles } from '../../styles/components/commonStyles'
import { toolWorkbenchStyles } from '../../styles/pages/toolWorkbenchStyles'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'
import { dynamicStyles } from '../../styles/components/dynamicStyles'

const STORAGE_KEY = 'devpulse-code-data-formatter'
const initialJson = '{\n  "project": "DevPulse",\n  "features": ["Focus Mode", "API Tester"],\n  "active": true\n}'

type SavedFormatterDraft = { mode: FormatterMode; source: string; output: string; indentSize: number }

function readDraft(): SavedFormatterDraft {
  try {
    const saved = readStorageItem(STORAGE_KEY)
    if (!saved) return { mode: 'json', source: initialJson, output: '', indentSize: 2 }
    const parsed: unknown = JSON.parse(saved)
    if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid formatter draft')
    const draft = parsed as Partial<SavedFormatterDraft>
    return {
      mode: draft.mode === 'sql' ? 'sql' : 'json',
      source: typeof draft.source === 'string' ? draft.source : initialJson,
      output: typeof draft.output === 'string' ? draft.output : '',
      indentSize: draft.indentSize === 4 ? 4 : 2,
    }
  } catch {
    return { mode: 'json', source: initialJson, output: '', indentSize: 2 }
  }
}

function downloadText(filename: string, value: string) {
  const file = new Blob([value], { type: 'text/plain;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export default function CodeDataFormatterPage() {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<SavedFormatterDraft>(readDraft)
  const [compact, setCompact] = useState(false)
  const [error, setError] = useState<FormatterError | null>(null)
  const [notice, setNotice] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    writeStorageItem(STORAGE_KEY, JSON.stringify(draft))
  }, [draft])

  const changeDraft = (updates: Partial<SavedFormatterDraft>) => {
    setDraft((current) => ({ ...current, ...updates }))
    setError(null)
    setNotice('')
  }

  const runFormat = () => {
    const result = formatSource(draft.source, draft.mode, draft.indentSize, compact)
    setError(result.error)
    if (!result.error) {
      setDraft((current) => ({ ...current, output: result.output }))
      setNotice(t('codeDataFormatter.formatted'))
    } else {
      setDraft((current) => ({ ...current, output: '' }))
      setNotice('')
    }
  }

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(draft.output)
      setNotice(t('codeDataFormatter.copied'))
    } catch {
      setNotice(t('codeDataFormatter.copyFailed'))
    }
  }

  const loadFile = async (file?: File) => {
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setNotice(t('codeDataFormatter.fileTooLarge'))
    } else {
      changeDraft({ source: await file.text() })
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const extension = draft.mode === 'json' ? 'json' : 'sql'

  return (
    <Box className="dev-tool-page formatter-page" sx={styles.root}>
      <GlobalStyles styles={toolWorkbenchStyles} />
      <Box className="dev-tool-frame" sx={styles.container}>
        <Box className="dev-tool-header" sx={styles.header}>
          <Box>
            <Typography sx={styles.title}>{t('codeDataFormatter.title')}</Typography>
            <Typography color="text.secondary" sx={styles.description}>{t('codeDataFormatter.description')}</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button onClick={() => fileInputRef.current?.click()} size="small" variant="outlined">{t('codeDataFormatter.import')}</Button>
            <Button disabled={!draft.output} onClick={() => downloadText(`formatted.${extension}`, draft.output)} size="small" variant="outlined">{t('codeDataFormatter.export')}</Button>
            <Box component="input"
              accept=".json,.sql,.txt,application/json,text/plain"
              onChange={(event) => void loadFile(event.target.files?.[0])}
              ref={fileInputRef}
              sx={dynamicStyles.hiddenControl}
              type="file"
            />
          </Stack>
        </Box>

        <Card className="formatter-workspace" variant="outlined" sx={styles.card}>
          <CardContent sx={styles.cardContent}>
            <Box className="formatter-tool-row" sx={styles.toolRow}>
              <Tabs
                onChange={(_, index: number) => changeDraft({ mode: index === 0 ? 'json' : 'sql' })}
                sx={{ minHeight: 46, '& .MuiTab-root': { fontSize: 13, minHeight: 46, minWidth: 88, px: 2, textTransform: 'none' } }}
                value={draft.mode === 'json' ? 0 : 1}
              >
                <Tab label="JSON" />
                <Tab label="SQL" />
              </Tabs>
              <Box sx={styles.controls}>
                <TextField
                  label={t('codeDataFormatter.indent')}
                  onChange={(event) => changeDraft({ indentSize: Number(event.target.value) })}
                  select
                  size="small"
                  sx={{ minWidth: 105 }}
                  value={draft.indentSize}
                >
                  <MenuItem value={2}>2 {t('codeDataFormatter.spaces')}</MenuItem>
                  <MenuItem value={4}>4 {t('codeDataFormatter.spaces')}</MenuItem>
                </TextField>
                <FormControlLabel
                  control={<Switch checked={compact} onChange={(event) => setCompact(event.target.checked)} size="small" />}
                  label={<Typography sx={{ fontSize: 10 }}>{t('codeDataFormatter.compact')}</Typography>}
                />
                <Button onClick={runFormat} sx={neonButtonStyles} variant="contained">{t('codeDataFormatter.format')}</Button>
                <Button onClick={() => { changeDraft({ source: '', output: '' }); setError(null) }} variant="outlined">{t('codeDataFormatter.clear')}</Button>
              </Box>
            </Box>

            <Box className="formatter-editor-grid" sx={styles.editorGrid}>
              <Box sx={styles.editorPanel}>
                <WorkbenchCodeEditor
                  label={t('codeDataFormatter.input')}
                  path={`input.${extension}`}
                  onChange={(source) => changeDraft({ source })}
                  value={draft.source}
                  height={420}
                />
                {error && (
                  <Alert severity="error" sx={styles.error}>
                    <Typography component="span">{error.message}</Typography>
                    <Typography component="span" sx={styles.errorPosition}>
                      {' '}{t('codeDataFormatter.line')} {error.line}, {t('codeDataFormatter.column')} {error.column}
                    </Typography>
                  </Alert>
                )}
              </Box>

              <Box sx={{ alignItems: 'center', display: { xs: 'none', lg: 'flex' }, justifyContent: 'center' }} aria-hidden>
                <Typography color="primary" sx={{ fontSize: 23 }}>→</Typography>
              </Box>

              <Box sx={styles.editorPanel}>
                <WorkbenchCodeEditor
                  label={t('codeDataFormatter.output')}
                  path={`formatted.${extension}`}
                  onChange={(output) => changeDraft({ output })}
                  readOnly
                  value={draft.output}
                  height={420}
                />
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                  <Button disabled={!draft.output} onClick={() => void copyOutput()} size="small" variant="outlined">{t('codeDataFormatter.copy')}</Button>
                  <Button disabled={!draft.output} onClick={() => { changeDraft({ output: '' }); setNotice('') }} size="small" variant="text">{t('codeDataFormatter.clearOutput')}</Button>
                </Box>
              </Box>
            </Box>

            {notice && <Alert severity={notice === t('codeDataFormatter.copyFailed') || notice === t('codeDataFormatter.fileTooLarge') ? 'warning' : 'success'} sx={{ mt: 1.5, py: 0 }}>{notice}</Alert>}
            <Alert severity="info" sx={{ mt: 1.5, py: 0 }}>
              <Typography sx={styles.tip}>
                {draft.mode === 'sql' ? t('codeDataFormatter.sqlValidationNote') : t('codeDataFormatter.jsonValidationNote')}
              </Typography>
            </Alert>
          </CardContent>
        </Card>
        <Box className="dev-tool-statusbar"><div><span>◉ {t('codeDataFormatter.title')}</span><span>{draft.mode.toUpperCase()}</span></div><div><span>{t('codeDataFormatter.inputLines', { count: draft.source.split('\n').length })}</span><span>{draft.output ? t('codeDataFormatter.outputLines', { count: draft.output.split('\n').length }) : t('codeDataFormatter.outputPlaceholder')}</span></div></Box>
      </Box>
    </Box>
  )
}
