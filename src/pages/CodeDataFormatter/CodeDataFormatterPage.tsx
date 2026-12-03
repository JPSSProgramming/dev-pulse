import { useEffect, useRef, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import CodeEditor from '../../components/codeDataFormatter/CodeEditor'
import { codeDataFormatterStyles as styles } from '../../styles/pages/codeDataFormatterStyles'
import { formatSource, type FormatterError, type FormatterMode } from '../../components/codeDataFormatter/formatters'
import { useTranslation } from '../../translation/TranslationProvider'
import { neonButtonStyles } from '../../styles/components/commonStyles'

const STORAGE_KEY = 'devpulse-code-data-formatter'
const initialJson = '{\n  "project": "DevPulse",\n  "features": ["Focus Mode", "API Tester"],\n  "active": true\n}'

type SavedFormatterDraft = { mode: FormatterMode; source: string; output: string; indentSize: number }

function readDraft(): SavedFormatterDraft {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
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
  URL.revokeObjectURL(link.href)
}

export default function CodeDataFormatterPage() {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<SavedFormatterDraft>(readDraft)
  const [compact, setCompact] = useState(false)
  const [error, setError] = useState<FormatterError | null>(null)
  const [notice, setNotice] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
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
    <Box sx={styles.root}>
      <Box sx={styles.container}>
        <Box sx={styles.header}>
          <Box>
            <Typography sx={styles.title}>{t('codeDataFormatter.title')}</Typography>
            <Typography color="text.secondary" sx={styles.description}>{t('codeDataFormatter.description')}</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button onClick={() => fileInputRef.current?.click()} size="small" variant="outlined">{t('codeDataFormatter.import')}</Button>
            <Button disabled={!draft.output} onClick={() => downloadText(`formatted.${extension}`, draft.output)} size="small" variant="outlined">{t('codeDataFormatter.export')}</Button>
            <input
              accept=".json,.sql,.txt,application/json,text/plain"
              onChange={(event) => void loadFile(event.target.files?.[0])}
              ref={fileInputRef}
              style={{ display: 'none' }}
              type="file"
            />
          </Stack>
        </Box>

        <Card variant="outlined" sx={styles.card}>
          <CardContent sx={styles.cardContent}>
            <Box sx={styles.toolRow}>
              <Tabs
                onChange={(_, index: number) => changeDraft({ mode: index === 0 ? 'json' : 'sql' })}
                sx={{ minHeight: 36, '& .MuiTab-root': { fontSize: 11, minHeight: 36, textTransform: 'none' } }}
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

            <Box sx={styles.editorGrid}>
              <Box sx={styles.editorPanel}>
                <CodeEditor
                  errorLine={error?.line}
                  label={t('codeDataFormatter.input')}
                  onChange={(source) => changeDraft({ source })}
                  placeholder={draft.mode === 'json' ? '{ "name": "value" }' : 'SELECT id, name FROM users WHERE active = true;'}
                  value={draft.source}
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
                <CodeEditor
                  label={t('codeDataFormatter.output')}
                  onChange={(output) => changeDraft({ output })}
                  placeholder={t('codeDataFormatter.outputPlaceholder')}
                  value={draft.output}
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
      </Box>
    </Box>
  )
}
