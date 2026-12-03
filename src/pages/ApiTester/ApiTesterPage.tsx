import { useRef, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { apiTesterStyles as styles } from '../../styles/pages/apiTesterStyles'
import { useApiTesterData } from '../../components/apiTester/useApiTesterData'
import type {
  ApiAuthType,
  ApiRequestDraft,
  ApiRequestHistoryEntry,
  ApiResponseData,
  HttpMethod,
  RequestBodyType,
  SavedApiRequest,
} from '../../components/apiTester/types'
import { useTranslation } from '../../translation/TranslationProvider'
import { neonButtonStyles } from '../../styles/components/commonStyles'

const initialRequest: ApiRequestDraft = {
  method: 'GET',
  url: '',
  query: '',
  headers: '',
  body: '',
  bodyType: 'json',
}
const sensitiveHeader = /authorization|token|secret|api[-_]?key|password/i

function parseLines(value: string) {
  return value.split('\n').map((line) => {
    const separator = line.indexOf('=')
    if (separator <= 0) return null
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()] as const
  }).filter((entry): entry is readonly [string, string] => entry !== null && Boolean(entry[0]))
}

function downloadText(filename: string, value: string) {
  const file = new Blob([value], { type: 'text/plain;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

function parseHeaders(value: string) {
  return value.split('\n').map((line) => {
    const separator = line.indexOf(':')
    if (separator <= 0) return null
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()] as const
  }).filter((entry): entry is readonly [string, string] => entry !== null && Boolean(entry[0]))
}

function sanitizeHeaders(value: string) {
  return parseHeaders(value)
    .filter(([name]) => !sensitiveHeader.test(name))
    .map(([name, content]) => `${name}: ${content}`)
    .join('\n')
}

function sanitizeParams(value: string) {
  return parseLines(value)
    .map(([name, content]) => `${name}=${sensitiveHeader.test(name) ? '[redacted]' : content}`)
    .join('\n')
}

function redactUrl(value: string) {
  try {
    const url = new URL(value)
    url.username = ''
    url.password = ''
    for (const key of url.searchParams.keys()) {
      if (sensitiveHeader.test(key)) url.searchParams.set(key, '[redacted]')
    }
    return url.toString()
  } catch {
    return value
  }
}

function formatResponseBody(body: string) {
  try {
    return JSON.stringify(JSON.parse(body) as unknown, null, 2)
  } catch {
    return body
  }
}

function encodeBasicCredentials(username: string, password: string) {
  const bytes = new TextEncoder().encode(`${username}:${password}`)
  let binary = ''
  bytes.forEach((byte) => { binary += String.fromCharCode(byte) })
  return btoa(binary)
}

function downloadJson(filename: string, value: unknown) {
  const file = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

export default function ApiTesterPage() {
  const { t, language } = useTranslation()
  const [data, setData] = useApiTesterData()
  const [request, setRequest] = useState<ApiRequestDraft>(initialRequest)
  const [authType, setAuthType] = useState<ApiAuthType>('none')
  const [bearerToken, setBearerToken] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [apiKeyName, setApiKeyName] = useState('')
  const [apiKeyValue, setApiKeyValue] = useState('')
  const [apiKeyLocation, setApiKeyLocation] = useState<'header' | 'query'>('header')
  const [activeTab, setActiveTab] = useState(0)
  const [response, setResponse] = useState<ApiResponseData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pretty, setPretty] = useState(true)
  const [saveOpen, setSaveOpen] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [importError, setImportError] = useState('')
  const abortRef = useRef<AbortController | null>(null)
  const importRef = useRef<HTMLInputElement>(null)

  const updateRequest = (updates: Partial<ApiRequestDraft>) => setRequest((current) => ({ ...current, ...updates }))

  const executeRequest = async () => {
    setError('')
    setResponse(null)
    if (!request.url.trim()) {
      setError(t('apiTester.errors.missingUrl'))
      return
    }

    let url: URL
    try {
      url = new URL(request.url.trim())
      if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('Unsupported protocol')
    } catch {
      setError(t('apiTester.errors.invalidUrl'))
      return
    }

    for (const [key, value] of parseLines(request.query)) url.searchParams.append(key, value)
    if (apiKeyLocation === 'query' && authType === 'apiKey' && apiKeyName && apiKeyValue) {
      url.searchParams.set(apiKeyName, apiKeyValue)
    }

    const headers = new Headers()
    let started: number | null = null
    const rememberRequest = (status: number | null, durationMs: number) => {
      const entry: ApiRequestHistoryEntry = {
        id: crypto.randomUUID(),
        method: request.method,
        url: redactUrl(url.toString()),
        status,
        durationMs,
        createdAt: new Date().toISOString(),
      }
      setData((current) => ({ ...current, history: [entry, ...current.history].slice(0, 50) }))
    }

    try {
      parseHeaders(request.headers).forEach(([key, value]) => headers.set(key, value))
      if (authType === 'bearer' && bearerToken) headers.set('Authorization', `Bearer ${bearerToken}`)
      if (authType === 'basic') headers.set('Authorization', `Basic ${encodeBasicCredentials(username, password)}`)
      if (authType === 'apiKey' && apiKeyLocation === 'header' && apiKeyName && apiKeyValue) {
        headers.set(apiKeyName, apiKeyValue)
      }

      const options: RequestInit = { method: request.method, headers }
      if (['POST', 'PUT', 'PATCH'].includes(request.method) && request.body.trim()) {
        if (request.bodyType === 'json') {
          JSON.parse(request.body)
          headers.set('Content-Type', 'application/json')
          options.body = request.body
        } else if (request.bodyType === 'form') {
          const form = new FormData()
          parseLines(request.body).forEach(([key, value]) => form.append(key, value))
          options.body = form
        } else {
          headers.set('Content-Type', 'text/plain;charset=UTF-8')
          options.body = request.body
        }
      }

      const controller = new AbortController()
      abortRef.current = controller
      options.signal = controller.signal
      setLoading(true)
      started = performance.now()
      const timeout = window.setTimeout(() => controller.abort(), 15000)
      try {
        const result = await fetch(url, options)
        const body = await result.text()
        const durationMs = Math.round(performance.now() - started)
        setResponse({
          status: result.status,
          statusText: result.statusText,
          durationMs,
          size: new Blob([body]).size,
          body,
          headers: Array.from(result.headers.entries()),
        })
        rememberRequest(result.status, durationMs)
      } finally {
        window.clearTimeout(timeout)
        abortRef.current = null
      }
    } catch (reason) {
      if (started !== null) rememberRequest(null, Math.round(performance.now() - started))
      if (reason instanceof SyntaxError) setError(t('apiTester.errors.invalidJson'))
      else if (reason instanceof DOMException && reason.name === 'AbortError') setError(t('apiTester.errors.timeout'))
      else setError(t('apiTester.errors.network'))
    } finally {
      setLoading(false)
    }
  }

  const stopRequest = () => abortRef.current?.abort()

  const saveRequest = () => {
    if (!saveName.trim()) return
    const saved: SavedApiRequest = {
      id: crypto.randomUUID(),
      name: saveName.trim(),
      request: {
        ...request,
        url: redactUrl(request.url),
        query: sanitizeParams(request.query),
        headers: sanitizeHeaders(request.headers),
      },
      createdAt: new Date().toISOString(),
    }
    setData((current) => ({ ...current, savedRequests: [saved, ...current.savedRequests] }))
    setSaveName('')
    setSaveOpen(false)
  }

  const loadSaved = (saved: SavedApiRequest) => {
    setRequest(saved.request)
    setResponse(null)
    setError('')
    setAuthType('none')
    setActiveTab(0)
  }

  const loadHistory = (entry: ApiRequestHistoryEntry) => {
    setRequest((current) => ({ ...current, method: entry.method, url: entry.url, query: '' }))
    setResponse(null)
    setError('')
    setActiveTab(0)
  }

  const importRequests = async (file?: File) => {
    if (!file) return
    setImportError('')
    try {
      const parsed: unknown = JSON.parse(await file.text())
      if (!Array.isArray(parsed) || parsed.some((item) =>
        typeof item !== 'object' || item === null ||
        typeof item.name !== 'string' || typeof item.request !== 'object' || item.request === null)) {
        throw new Error('Invalid collection')
      }
      const imported = parsed.map((item) => {
        const entry = item as Partial<SavedApiRequest>
        const savedRequest = entry.request as Partial<ApiRequestDraft>
        const method = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(String(savedRequest.method))
          ? savedRequest.method as HttpMethod
          : 'GET'
        const bodyType = ['json', 'text', 'form'].includes(String(savedRequest.bodyType))
          ? savedRequest.bodyType as RequestBodyType
          : 'json'
        return {
          id: crypto.randomUUID(),
          name: entry.name ?? t('apiTester.importedRequest'),
          createdAt: new Date().toISOString(),
          request: {
            ...initialRequest,
            ...savedRequest,
            method,
            bodyType,
            url: typeof savedRequest.url === 'string' ? redactUrl(savedRequest.url) : '',
            query: typeof savedRequest.query === 'string' ? sanitizeParams(savedRequest.query) : '',
            headers: typeof savedRequest.headers === 'string' ? sanitizeHeaders(savedRequest.headers) : '',
            body: typeof savedRequest.body === 'string' ? savedRequest.body : '',
          },
        } satisfies SavedApiRequest
      })
      setData((current) => ({ ...current, savedRequests: [...imported, ...current.savedRequests] }))
    } catch {
      setImportError(t('apiTester.errors.invalidImport'))
    } finally {
      if (importRef.current) importRef.current.value = ''
    }
  }

  const copyResponse = async () => {
    if (!response) return
    try {
      await navigator.clipboard.writeText(response.body)
    } catch {
      setError(t('apiTester.errors.copyFailed'))
    }
  }

  return (
    <Box sx={styles.root}>
      <Box sx={styles.container}>
        <Box sx={styles.header}>
          <Box>
            <Typography sx={styles.title}>{t('apiTester.title')}</Typography>
            <Typography color="text.secondary" sx={styles.description}>{t('apiTester.description')}</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button onClick={() => importRef.current?.click()} size="small" variant="outlined">{t('apiTester.import')}</Button>
            <Button disabled={!data.savedRequests.length} onClick={() => downloadJson('devpulse-api-requests.json', data.savedRequests)} size="small" variant="outlined">{t('apiTester.export')}</Button>
            <input
              accept="application/json,.json"
              onChange={(event) => void importRequests(event.target.files?.[0])}
              ref={importRef}
              style={{ display: 'none' }}
              type="file"
            />
          </Stack>
        </Box>

        <Box sx={styles.workspace}>
          <Stack spacing={2}>
            <Card variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1.75}>
                  <Box>
                    <Typography sx={styles.sectionTitle}>{t('apiTester.requestBuilder')}</Typography>
                    <Typography color="text.secondary" sx={styles.sectionDescription}>{t('apiTester.requestDescription')}</Typography>
                  </Box>
                  <Box sx={styles.urlRow}>
                    <TextField onChange={(event) => updateRequest({ method: event.target.value as HttpMethod })} select size="small" value={request.method}>
                      {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as HttpMethod[]).map((method) => <MenuItem key={method} value={method}>{method}</MenuItem>)}
                    </TextField>
                    <TextField fullWidth onChange={(event) => updateRequest({ url: event.target.value })} placeholder="https://api.example.com/v1/items" size="small" sx={styles.field} value={request.url} />
                  </Box>

                  <Tabs onChange={(_, value: number) => setActiveTab(value)} sx={styles.tabs} value={activeTab}>
                    <Tab label={`${t('apiTester.queryParams')}`} />
                    <Tab label={`${t('apiTester.headers')}`} />
                    <Tab label={`${t('apiTester.body')}`} />
                    <Tab label={`${t('apiTester.authorization')}`} />
                  </Tabs>
                  {activeTab === 0 && (
                    <TextField
                      fullWidth
                      helperText={t('apiTester.keyValueHint')}
                      minRows={3}
                      multiline
                      onChange={(event) => updateRequest({ query: event.target.value })}
                      placeholder={'page=1\nlimit=20'}
                      sx={styles.editor}
                      value={request.query}
                    />
                  )}
                  {activeTab === 1 && (
                    <TextField
                      fullWidth
                      helperText={t('apiTester.headerHint')}
                      minRows={4}
                      multiline
                      onChange={(event) => updateRequest({ headers: event.target.value })}
                      placeholder={'Accept: application/json\nX-Client: DevPulse'}
                      sx={styles.editor}
                      value={request.headers}
                    />
                  )}
                  {activeTab === 2 && (
                    <Stack spacing={1}>
                      <TextField onChange={(event) => updateRequest({ bodyType: event.target.value as RequestBodyType })} select size="small" value={request.bodyType}>
                        <MenuItem value="json">JSON</MenuItem>
                        <MenuItem value="text">{t('apiTester.text')}</MenuItem>
                        <MenuItem value="form">{t('apiTester.formData')}</MenuItem>
                      </TextField>
                      <TextField
                        disabled={request.method === 'GET' || request.method === 'DELETE'}
                        fullWidth
                        minRows={7}
                        multiline
                        onChange={(event) => updateRequest({ body: event.target.value })}
                        placeholder={request.bodyType === 'json' ? '{\n  "name": "DevPulse"\n}' : 'key=value'}
                        sx={styles.editor}
                        value={request.body}
                      />
                    </Stack>
                  )}
                  {activeTab === 3 && (
                    <Stack spacing={1}>
                      <TextField onChange={(event) => setAuthType(event.target.value as ApiAuthType)} select size="small" value={authType}>
                        <MenuItem value="none">{t('apiTester.authNone')}</MenuItem>
                        <MenuItem value="bearer">{t('apiTester.authBearer')}</MenuItem>
                        <MenuItem value="basic">{t('apiTester.authBasic')}</MenuItem>
                        <MenuItem value="apiKey">{t('apiTester.authApiKey')}</MenuItem>
                      </TextField>
                      {authType === 'bearer' && <TextField fullWidth label={t('apiTester.authBearer')} onChange={(event) => setBearerToken(event.target.value)} type="password" value={bearerToken} />}
                      {authType === 'basic' && (
                        <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { sm: '1fr 1fr' } }}>
                          <TextField label={t('apiTester.username')} onChange={(event) => setUsername(event.target.value)} value={username} />
                          <TextField label={t('apiTester.password')} onChange={(event) => setPassword(event.target.value)} type="password" value={password} />
                        </Box>
                      )}
                      {authType === 'apiKey' && (
                        <Stack spacing={1}>
                          <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: '1fr 1fr' }}>
                            <TextField label={t('apiTester.keyName')} onChange={(event) => setApiKeyName(event.target.value)} value={apiKeyName} />
                            <TextField label={t('apiTester.keyValue')} onChange={(event) => setApiKeyValue(event.target.value)} type="password" value={apiKeyValue} />
                          </Box>
                          <TextField onChange={(event) => setApiKeyLocation(event.target.value as 'header' | 'query')} select size="small" value={apiKeyLocation}>
                            <MenuItem value="header">{t('apiTester.sendInHeader')}</MenuItem>
                            <MenuItem value="query">{t('apiTester.sendInQuery')}</MenuItem>
                          </TextField>
                        </Stack>
                      )}
                      <Alert severity="info" sx={{ fontSize: 10, py: 0 }}>{t('apiTester.authPrivacy')}</Alert>
                    </Stack>
                  )}

                  <Box sx={styles.requestActions}>
                    {loading ? (
                      <Button color="error" onClick={stopRequest} variant="outlined">{t('apiTester.cancelRequest')}</Button>
                    ) : (
                      <Button onClick={() => void executeRequest()} sx={neonButtonStyles} variant="contained">{t('apiTester.send')}</Button>
                    )}
                    <Button disabled={!request.url.trim()} onClick={() => { setSaveName(''); setSaveOpen(true) }} variant="outlined">{t('apiTester.saveRequest')}</Button>
                    <Button onClick={() => { setRequest(initialRequest); setAuthType('none'); setError(''); setResponse(null) }} variant="text">{t('apiTester.clear')}</Button>
                  </Box>
                  {error && <Alert severity="error" sx={{ fontSize: 10, py: 0 }}>{error}</Alert>}
                  {importError && <Alert severity="error" sx={{ fontSize: 10, py: 0 }}>{importError}</Alert>}
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1}>
                  <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
                    <Typography sx={styles.sectionTitle}>{t('apiTester.collections')}</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 9 }}>{t('apiTester.localOnly')}</Typography>
                  </Box>
                  {data.savedRequests.length === 0 ? <Typography sx={styles.empty}>{t('apiTester.noSaved')}</Typography> : (
                    data.savedRequests.map((saved) => (
                      <Box key={saved.id} sx={styles.savedRow}>
                        <Button onClick={() => loadSaved(saved)} sx={{ color: 'text.primary', justifyContent: 'flex-start', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', textTransform: 'none', whiteSpace: 'nowrap' }}>
                          <Typography component="span" sx={{ fontSize: 10, fontWeight: 700 }}>{saved.name}</Typography>
                        </Button>
                        <IconButton aria-label={t('apiTester.delete')} onClick={() => setData((current) => ({ ...current, savedRequests: current.savedRequests.filter((item) => item.id !== saved.id) }))} size="small">×</IconButton>
                      </Box>
                    ))
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>

          <Stack spacing={2}>
            <Card variant="outlined" sx={styles.card}>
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
                        <Button onClick={() => setPretty(true)} size="small" variant={pretty ? 'contained' : 'text'}>{t('apiTester.pretty')}</Button>
                        <Button onClick={() => setPretty(false)} size="small" variant={!pretty ? 'contained' : 'text'}>{t('apiTester.raw')}</Button>
                        <Button onClick={() => void copyResponse()} size="small">{t('apiTester.copy')}</Button>
                        <Button onClick={() => downloadText('api-response.txt', response.body)} size="small">{t('apiTester.download')}</Button>
                      </Box>
                      <Box component="pre" sx={styles.responseBody}>{pretty ? formatResponseBody(response.body) : response.body || t('apiTester.emptyResponse')}</Box>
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

            <Card variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1}>
                  <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
                    <Typography sx={styles.sectionTitle}>{t('apiTester.history')}</Typography>
                    <Button disabled={!data.history.length} onClick={() => setData((current) => ({ ...current, history: [] }))} size="small">{t('apiTester.clearHistory')}</Button>
                  </Box>
                  {data.history.length === 0 ? <Typography sx={styles.empty}>{t('apiTester.noHistory')}</Typography> : (
                    <Box sx={styles.history}>
                      {data.history.map((entry) => (
                        <Box key={entry.id} onClick={() => loadHistory(entry)} sx={styles.historyItem} tabIndex={0} role="button" onKeyDown={(event) => { if (event.key === 'Enter') loadHistory(entry) }}>
                          <Typography sx={styles.historyMethod}>{entry.method}</Typography>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={styles.historyUrl}>{entry.url}</Typography>
                            <Typography sx={styles.historyMeta}>{new Date(entry.createdAt).toLocaleString(language === 'uk' ? 'uk-UA' : 'en-US')}</Typography>
                          </Box>
                          <Typography sx={styles.historyMeta}>{entry.status ?? '—'} · {entry.durationMs} ms</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Box>
      </Box>

      <Dialog fullWidth maxWidth="xs" onClose={() => setSaveOpen(false)} open={saveOpen}>
        <DialogTitle>{t('apiTester.saveRequest')}</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth label={t('apiTester.requestName')} onChange={(event) => setSaveName(event.target.value)} sx={{ mt: 1 }} value={saveName} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setSaveOpen(false)}>{t('apiTester.cancel')}</Button>
          <Button disabled={!saveName.trim()} onClick={saveRequest} sx={neonButtonStyles} variant="contained">{t('apiTester.save')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
