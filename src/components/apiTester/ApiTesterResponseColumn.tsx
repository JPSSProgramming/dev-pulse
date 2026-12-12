import { Box, Button, Card, CardContent, Divider, Stack, Typography } from '@mui/material'
import WorkbenchCodeEditor from '../workbench/WorkbenchCodeEditor'
import type { ApiRequestHistoryEntry, ApiResponseData } from './types'
import { apiTesterStyles as styles } from '../../styles/pages/apiTesterStyles'

type Props = {
  history: ApiRequestHistoryEntry[]
  response: ApiResponseData | null
  loading: boolean
  pretty: boolean
  locale: string
  onPrettyChange: (pretty: boolean) => void
  onCopyResponse: () => void
  onDownloadResponse: () => void
  onClearHistory: () => void
  onLoadHistory: (entry: ApiRequestHistoryEntry) => void
  t: (key: string) => string
}

function formatResponseBody(body: string) {
  try {
    return JSON.stringify(JSON.parse(body) as unknown, null, 2)
  } catch {
    return body
  }
}

function ResponsePanel({ response, loading, pretty, onPrettyChange, onCopyResponse, onDownloadResponse, t }: Props) {
  return (
    <Card className="api-response-panel" variant="outlined" sx={styles.card}>
      <CardContent sx={styles.cardContent}>
        <Stack spacing={1.5}>
          <Box sx={styles.responseTop}>
            <Typography sx={styles.sectionTitle}>{t('apiTester.response')}</Typography>
            {response && (
              <Box sx={styles.responseMeta}>
                <Typography sx={styles.statusPill(response.status >= 200 && response.status < 400)}>
                  {response.status} {response.statusText}
                </Typography>
                <Typography color="text.secondary" sx={{ fontSize: 10 }}>{response.durationMs} ms</Typography>
                <Typography color="text.secondary" sx={{ fontSize: 10 }}>{response.size} B</Typography>
              </Box>
            )}
          </Box>
          {response ? (
            <>
              <Box sx={{ display: 'flex', gap: 0.75 }}>
                <Button onClick={() => onPrettyChange(true)} size="small" variant={pretty ? 'contained' : 'text'}>{t('apiTester.pretty')}</Button>
                <Button onClick={() => onPrettyChange(false)} size="small" variant={!pretty ? 'contained' : 'text'}>{t('apiTester.raw')}</Button>
                <Button onClick={onCopyResponse} size="small">{t('apiTester.copy')}</Button>
                <Button onClick={onDownloadResponse} size="small">{t('apiTester.download')}</Button>
              </Box>
              <WorkbenchCodeEditor
                label={t('apiTester.response')}
                path={response.headers.find(([key]) => key.toLowerCase() === 'content-type')?.[1].includes('json') ? 'response.json' : 'response.txt'}
                height={310}
                onChange={() => undefined}
                readOnly
                value={pretty ? formatResponseBody(response.body) : response.body || t('apiTester.emptyResponse')}
              />
              <Divider />
              <Typography sx={styles.sectionTitle}>{t('apiTester.responseHeaders')}</Typography>
              <Box component="pre" sx={{ ...styles.responseBody, maxHeight: 140, minHeight: 0 }}>
                {response.headers.map(([key, value]) => `${key}: ${value}`).join('\n') || t('apiTester.noHeaders')}
              </Box>
            </>
          ) : (
            <Box sx={[styles.responseBody, { alignItems: 'center', color: 'text.secondary', display: 'flex', justifyContent: 'center' }]}>
              {loading ? t('apiTester.waiting') : t('apiTester.responsePlaceholder')}
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

function HistoryPanel({ history, locale, onClearHistory, onLoadHistory, t }: Props) {
  return (
    <Card className="api-history-panel" variant="outlined" sx={styles.card}>
      <CardContent sx={styles.cardContent}>
        <Stack spacing={1}>
          <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
            <Typography sx={styles.sectionTitle}>{t('apiTester.history')}</Typography>
            <Button disabled={!history.length} onClick={onClearHistory} size="small">{t('apiTester.clearHistory')}</Button>
          </Box>
          {history.length === 0 ? <Typography sx={styles.empty}>{t('apiTester.noHistory')}</Typography> : (
            <Box sx={styles.history}>
              {history.map((entry) => (
                <Box
                  key={entry.id}
                  onClick={() => onLoadHistory(entry)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onLoadHistory(entry)
                    }
                  }}
                  role="button"
                  sx={styles.historyItem}
                  tabIndex={0}
                >
                  <Typography sx={styles.historyMethod}>{entry.method}</Typography>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={styles.historyUrl}>{entry.url}</Typography>
                    <Typography sx={styles.historyMeta}>{new Date(entry.createdAt).toLocaleString(locale)}</Typography>
                  </Box>
                  <Typography sx={styles.historyMeta}>{entry.status ?? '—'} · {entry.durationMs} ms</Typography>
                </Box>
              ))}
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

export default function ApiTesterResponseColumn(props: Props) {
  return (
    <Stack className="api-response-column" spacing={2}>
      <ResponsePanel {...props} />
      <HistoryPanel {...props} />
    </Stack>
  )
}
