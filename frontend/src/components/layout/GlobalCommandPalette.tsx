import { useEffect, useState } from 'react'
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  InputBase,
  List,
  ListItemButton,
  Typography,
} from '@mui/material'
import { useTranslation } from '../../translation/TranslationProvider'
import { readStorageItem } from '../../utils/browserStorage'
import { apiRequest } from '../../utils/apiClient'

type Props = {
  open: boolean
  onClose: () => void
  onNavigate: (page: string) => void
}

type PaletteItem = {
  id: string
  title: string
  detail: string
  page: string
  kind: 'navigation' | 'goal' | 'document' | 'code' | 'chat' | 'review' | 'snippet'
}

const navigationPages = [
  'dashboard',
  'dailyGoals',
  'developerKnowledgeBase',
  'onlineCode',
  'aiCodeReview',
  'focusMode',
  'apiTester',
  'codeDataFormatter',
  'snippets',
  'ai',
  'appUpgrade',
]

function readRecords(key: string, field: string): Record<string, unknown>[] {
  const raw = readStorageItem(key)
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.filter(isRecord)
    if (!isRecord(parsed)) return []
    const value = parsed[field]
    return Array.isArray(value) ? value.filter(isRecord) : []
  } catch (error) {
    console.error(`Could not search saved data from "${key}".`, error)
    return []
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function readSearchableItems(t: (key: string) => string): PaletteItem[] {
  const navigation = navigationPages.map((page) => ({
    id: `page:${page}`,
    title: t(`navigation.${page}`),
    detail: t('commandPalette.navigationGroup'),
    page,
    kind: 'navigation' as const,
  }))
  const collect = (
    key: string,
    field: string,
    kind: PaletteItem['kind'],
    page: string,
    getTitle: (record: Record<string, unknown>) => string,
  ) => readRecords(key, field)
    .map((record, index) => {
      const title = getTitle(record).trim()
      return title ? {
        id: `${kind}:${text(record.id) || index}`,
        title,
        detail: t(`commandPalette.${kind}`),
        page,
        kind,
      } : null
    })
    .filter((item): item is PaletteItem => item !== null)
    .slice(0, 20)

  return [
    ...navigation,
    ...collect('devpulse-daily-goals', 'goals', 'goal', 'dailyGoals', (item) => text(item.title)),
    ...collect('devpulse-developer-workspace', 'documents', 'document', 'developerKnowledgeBase', (item) => text(item.title)),
    ...collect('devpulse-code-workspace', 'sessions', 'code', 'onlineCode', (item) => text(item.name)),
    ...collect('devpulse-ai-chat-history', 'chats', 'chat', 'ai', (item) => text(item.title)),
    ...collect('devpulse-ai-code-reviews', 'reports', 'review', 'aiCodeReview', (item) => text(item.name)),
  ]
}

export default function GlobalCommandPalette({ open, onClose, onNavigate }: Props) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [snippets, setSnippets] = useState<PaletteItem[]>([])
  useEffect(() => {
    if (!open) return
    let active = true
    apiRequest<Array<{ id: string; title: string; language: string }>>('/api/snippets')
      .then((saved) => {
        if (active) {
          setSnippets(saved.map((snippet) => ({
            id: `snippet:${snippet.id}`,
            title: snippet.title,
            detail: `${t('commandPalette.snippet')} · ${snippet.language}`,
            page: 'snippets',
            kind: 'snippet',
          })))
        }
      })
      .catch((error: unknown) => {
        console.error('Could not search backend snippets from the command palette.', error)
      })
    return () => {
      active = false
    }
  }, [open, t])

  const items = [...readSearchableItems(t), ...snippets]
  const normalized = query.trim().toLocaleLowerCase()
  const filtered = items
    .filter((item) => !normalized ||
      item.title.toLocaleLowerCase().includes(normalized) ||
      item.detail.toLocaleLowerCase().includes(normalized))
    .slice(0, 40)

  const close = () => {
    setQuery('')
    onClose()
  }

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      onClose={close}
      open={open}
      slotProps={{ paper: { sx: { borderRadius: 3, overflow: 'hidden' } } }}
    >
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ alignItems: 'center', borderBottom: 1, borderColor: 'divider', display: 'flex', gap: 1.5, px: 2, py: 1.5 }}>
          <Typography aria-hidden sx={{ color: 'text.secondary', fontSize: 22 }}>⌕</Typography>
          <InputBase
            autoFocus
            fullWidth
            inputProps={{ 'aria-label': t('commandPalette.search') }}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('commandPalette.placeholder')}
            value={query}
          />
          <Chip label="ESC" size="small" variant="outlined" />
        </Box>
        {filtered.length ? (
          <List dense sx={{ maxHeight: 'min(60vh, 480px)', overflowY: 'auto', p: 1 }}>
            {filtered.map((item) => (
              <ListItemButton
                key={item.id}
                onClick={() => {
                  onNavigate(item.page)
                  close()
                }}
                sx={{ borderRadius: 1.5, gap: 1, py: 1 }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ fontSize: 14, fontWeight: 600 }}>{item.title}</Typography>
                  <Typography color="text.secondary" sx={{ fontSize: 11 }}>{item.detail}</Typography>
                </Box>
                <Typography aria-hidden color="text.disabled" sx={{ fontSize: 16 }}>↵</Typography>
              </ListItemButton>
            ))}
          </List>
        ) : (
          <Typography color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>
            {t('commandPalette.noResults')}
          </Typography>
        )}
        <Box sx={{ borderTop: 1, borderColor: 'divider', px: 2, py: 1 }}>
          <Typography color="text.secondary" sx={{ fontSize: 11 }}>
            {t('commandPalette.shortcut')}
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  )
}
