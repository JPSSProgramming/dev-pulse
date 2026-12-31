import { useRef, useState } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  GlobalStyles,
  Stack,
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
import { toolWorkbenchStyles } from '../../styles/pages/toolWorkbenchStyles'
import { dynamicStyles } from '../../styles/components/dynamicStyles'
import ApiTesterResponseColumn from '../../components/apiTester/ApiTesterResponseColumn'
import ApiTesterRequestColumn from '../../components/apiTester/ApiTesterRequestColumn'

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
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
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
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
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
    <Box className="dev-tool-page api-tester-page" sx={styles.root}>
      <GlobalStyles styles={toolWorkbenchStyles} />
      <Box className="dev-tool-frame" sx={styles.container}>
        <Box className="dev-tool-header" sx={styles.header}>
          <Box>
            <Typography sx={styles.title}>{t('apiTester.title')}</Typography>
            <Typography color="text.secondary" sx={styles.description}>{t('apiTester.description')}</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button onClick={() => importRef.current?.click()} size="small" variant="outlined">{t('apiTester.import')}</Button>
            <Button disabled={!data.savedRequests.length} onClick={() => downloadJson('devpulse-api-requests.json', data.savedRequests)} size="small" variant="outlined">{t('apiTester.export')}</Button>
            <Box component="input"
              accept="application/json,.json"
              onChange={(event) => void importRequests(event.target.files?.[0])}
              ref={importRef}
              sx={dynamicStyles.hiddenControl}
              type="file"
            />
          </Stack>
        </Box>

        <Box className="dev-tool-grid api-tester-workspace" sx={styles.workspace}>
          <ApiTesterRequestColumn
            activeTab={activeTab}
            apiKeyLocation={apiKeyLocation}
            apiKeyName={apiKeyName}
            apiKeyValue={apiKeyValue}
            authType={authType}
            bearerToken={bearerToken}
            error={error}
            importError={importError}
            loading={loading}
            onActiveTabChange={setActiveTab}
            onApiKeyLocationChange={setApiKeyLocation}
            onApiKeyNameChange={setApiKeyName}
            onApiKeyValueChange={setApiKeyValue}
            onAuthTypeChange={setAuthType}
            onBearerTokenChange={setBearerToken}
            onCancelRequest={stopRequest}
            onClear={() => { setRequest(initialRequest); setAuthType('none'); setError(''); setResponse(null) }}
            onDeleteSaved={(id) => setData((current) => ({ ...current, savedRequests: current.savedRequests.filter((item) => item.id !== id) }))}
            onLoadSaved={loadSaved}
            onPasswordChange={setPassword}
            onRequestChange={updateRequest}
            onSaveRequest={() => { setSaveName(''); setSaveOpen(true) }}
            onSend={() => void executeRequest()}
            onUsernameChange={setUsername}
            password={password}
            request={request}
            savedRequests={data.savedRequests}
            t={t}
            username={username}
          />

          <ApiTesterResponseColumn
            history={data.history}
            loading={loading}
            locale={language === 'uk' ? 'uk-UA' : 'en-US'}
            onClearHistory={() => setData((current) => ({ ...current, history: [] }))}
            onCopyResponse={() => void copyResponse()}
            onDownloadResponse={() => response && downloadText('api-response.txt', response.body)}
            onLoadHistory={loadHistory}
            onPrettyChange={setPretty}
            pretty={pretty}
            response={response}
            t={t}
          />
        </Box>
        <Box className="dev-tool-statusbar"><div><span>◉ {t('apiTester.localOnly')}</span><span>{t('apiTester.savedRequestsCount', { count: data.savedRequests.length })}</span></div><div><span>{response ? `${response.status} · ${response.durationMs} ms` : loading ? t('apiTester.waiting') : t('apiTester.ready')}</span></div></Box>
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
