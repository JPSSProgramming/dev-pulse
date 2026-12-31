import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useTranslation } from '../../translation/TranslationProvider'
import { apiRequest } from '../../utils/apiClient'

type CodeSnippet = {
  id: string
  title: string
  language: string
  description: string
  code: string
  createdAt: string
  updatedAt: string
}

type SnippetDraft = Pick<CodeSnippet, 'title' | 'language' | 'description' | 'code'>

const emptyDraft: SnippetDraft = {
  title: '',
  language: 'typescript',
  description: '',
  code: '',
}

export default function SnippetsPage() {
  const { t } = useTranslation()
  const [snippets, setSnippets] = useState<CodeSnippet[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState<SnippetDraft>(emptyDraft)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    apiRequest<CodeSnippet[]>('/api/snippets')
      .then((items) => {
        if (!active) return
        setSnippets(items)
        if (items[0]) {
          setSelectedId(items[0].id)
          setDraft({
            title: items[0].title,
            language: items[0].language,
            description: items[0].description,
            code: items[0].code,
          })
        }
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(cause instanceof Error ? cause.message : t('snippets.loadError'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [t])

  const filteredSnippets = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    return snippets.filter((snippet) =>
      !term ||
      snippet.title.toLocaleLowerCase().includes(term) ||
      snippet.language.toLocaleLowerCase().includes(term) ||
      snippet.description.toLocaleLowerCase().includes(term) ||
      snippet.code.toLocaleLowerCase().includes(term),
    )
  }, [query, snippets])

  const startNew = () => {
    setSelectedId(null)
    setDraft(emptyDraft)
    setError('')
    setNotice('')
  }

  const selectSnippet = (snippet: CodeSnippet) => {
    setSelectedId(snippet.id)
    setDraft({
      title: snippet.title,
      language: snippet.language,
      description: snippet.description,
      code: snippet.code,
    })
    setError('')
    setNotice('')
  }

  const save = async () => {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const saved = await apiRequest<CodeSnippet>(
        selectedId ? `/api/snippets/${encodeURIComponent(selectedId)}` : '/api/snippets',
        {
          method: selectedId ? 'PUT' : 'POST',
          body: JSON.stringify(draft),
        },
      )
      setSnippets((current) => [
        saved,
        ...current.filter((item) => item.id !== saved.id),
      ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))
      setSelectedId(saved.id)
      setDraft({
        title: saved.title,
        language: saved.language,
        description: saved.description,
        code: saved.code,
      })
      setNotice(t('snippets.saved'))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('snippets.saveError'))
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!selectedId) return
    setError('')
    setNotice('')
    try {
      await apiRequest<void>(`/api/snippets/${encodeURIComponent(selectedId)}`, { method: 'DELETE' })
      setSnippets((current) => current.filter((item) => item.id !== selectedId))
      startNew()
      setNotice(t('snippets.deleted'))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('snippets.deleteError'))
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft.code)
      setNotice(t('snippets.copied'))
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('snippets.copyError'))
    }
  }

  return (
    <Box sx={{ mx: 'auto', maxWidth: 1400, p: { xs: 2, md: 4 } }}>
      <Stack spacing={0.75} sx={{ mb: 3 }}>
        <Typography color="primary" sx={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.4, textTransform: 'uppercase' }}>
          {t('snippets.eyebrow')}
        </Typography>
        <Typography component="h1" sx={{ fontSize: { xs: 24, md: 32 }, fontWeight: 800 }}>
          {t('snippets.title')}
        </Typography>
        <Typography color="text.secondary">{t('snippets.description')}</Typography>
      </Stack>

      {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="success" onClose={() => setNotice('')} sx={{ mb: 2 }}>{notice}</Alert>}

      <Box sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: '1fr', md: 'minmax(240px, 0.8fr) minmax(0, 2fr)' },
        minHeight: 560,
      }}>
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 2 }}>
            <Stack spacing={1.5}>
              <Button onClick={startNew} variant="contained">{t('snippets.new')}</Button>
              <TextField
                fullWidth
                label={t('snippets.search')}
                onChange={(event) => setQuery(event.target.value)}
                size="small"
                value={query}
              />
              <Divider />
              {loading ? (
                <Typography color="text.secondary">{t('snippets.loading')}</Typography>
              ) : filteredSnippets.length ? filteredSnippets.map((snippet) => (
                <Card
                  key={snippet.id}
                  variant="outlined"
                  sx={{
                    borderColor: selectedId === snippet.id ? 'primary.main' : 'divider',
                    borderRadius: 2,
                  }}
                >
                  <CardActionArea onClick={() => selectSnippet(snippet)}>
                    <CardContent sx={{ p: 1.5 }}>
                      <Typography noWrap sx={{ fontSize: 13, fontWeight: 750 }}>{snippet.title}</Typography>
                      <Typography color="primary" sx={{ fontSize: 10, mt: 0.4 }}>{snippet.language}</Typography>
                      <Typography color="text.secondary" noWrap sx={{ fontSize: 11, mt: 0.5 }}>
                        {snippet.description || snippet.code.split('\n')[0]}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              )) : (
                <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                  {t(loading ? 'snippets.loading' : 'snippets.empty')}
                </Typography>
              )}
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Stack spacing={1.5}>
              <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                <Typography sx={{ fontSize: 16, fontWeight: 750 }}>
                  {selectedId ? t('snippets.edit') : t('snippets.new')}
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Button disabled={!draft.code.trim()} onClick={() => void copy()} size="small" variant="outlined">
                    {t('snippets.copy')}
                  </Button>
                  {selectedId && (
                    <Button color="error" onClick={() => setConfirmDeleteOpen(true)} size="small" variant="outlined">
                      {t('snippets.delete')}
                    </Button>
                  )}
                  <Button
                    disabled={saving || !draft.title.trim() || !draft.code.trim()}
                    onClick={() => void save()}
                    size="small"
                    variant="contained"
                  >
                    {saving ? t('snippets.saving') : t('snippets.save')}
                  </Button>
                </Stack>
              </Box>
              <TextField
                fullWidth
                label={t('snippets.name')}
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                value={draft.title}
              />
              <TextField
                fullWidth
                label={t('snippets.language')}
                onChange={(event) => setDraft((current) => ({ ...current, language: event.target.value }))}
                value={draft.language}
              />
              <TextField
                fullWidth
                label={t('snippets.notes')}
                onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
                value={draft.description}
              />
              <TextField
                fullWidth
                label={t('snippets.code')}
                minRows={16}
                multiline
                onChange={(event) => setDraft((current) => ({ ...current, code: event.target.value }))}
                slotProps={{ htmlInput: { spellCheck: false } }}
                sx={{
                  '& textarea': {
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                    fontSize: 13,
                    lineHeight: 1.6,
                  },
                }}
                value={draft.code}
              />
              <Typography color="text.secondary" sx={{ fontSize: 11 }}>
                {t('snippets.privacyNotice')}
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Box>
      <Dialog onClose={() => setConfirmDeleteOpen(false)} open={confirmDeleteOpen}>
        <DialogTitle>{t('snippets.confirmDeleteTitle')}</DialogTitle>
        <DialogContent>{t('snippets.confirmDeleteDescription')}</DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmDeleteOpen(false)}>{t('snippets.cancel')}</Button>
          <Button
            color="error"
            onClick={() => {
              setConfirmDeleteOpen(false)
              void remove()
            }}
            variant="contained"
          >
            {t('snippets.delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
