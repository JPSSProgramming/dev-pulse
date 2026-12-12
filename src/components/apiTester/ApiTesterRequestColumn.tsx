import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import WorkbenchCodeEditor from '../workbench/WorkbenchCodeEditor'
import type { ApiAuthType, ApiKeyLocation, ApiRequestDraft, HttpMethod, RequestBodyType, SavedApiRequest } from './types'
import { apiTesterStyles as styles } from '../../styles/pages/apiTesterStyles'
import { neonButtonStyles } from '../../styles/components/commonStyles'

type Props = {
  request: ApiRequestDraft
  authType: ApiAuthType
  bearerToken: string
  username: string
  password: string
  apiKeyName: string
  apiKeyValue: string
  apiKeyLocation: ApiKeyLocation
  activeTab: number
  loading: boolean
  error: string
  importError: string
  savedRequests: SavedApiRequest[]
  onRequestChange: (updates: Partial<ApiRequestDraft>) => void
  onAuthTypeChange: (type: ApiAuthType) => void
  onBearerTokenChange: (value: string) => void
  onUsernameChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onApiKeyNameChange: (value: string) => void
  onApiKeyValueChange: (value: string) => void
  onApiKeyLocationChange: (location: ApiKeyLocation) => void
  onActiveTabChange: (tab: number) => void
  onSend: () => void
  onCancelRequest: () => void
  onSaveRequest: () => void
  onClear: () => void
  onLoadSaved: (saved: SavedApiRequest) => void
  onDeleteSaved: (id: string) => void
  t: (key: string) => string
}

function RequestBuilder({
  request, authType, bearerToken, username, password, apiKeyName, apiKeyValue, apiKeyLocation,
  activeTab, loading, error, importError, onRequestChange, onAuthTypeChange, onBearerTokenChange,
  onUsernameChange, onPasswordChange, onApiKeyNameChange, onApiKeyValueChange, onApiKeyLocationChange,
  onActiveTabChange, onSend, onCancelRequest, onSaveRequest, onClear, t,
}: Props) {
  return (
    <Card className="api-request-builder" variant="outlined" sx={styles.card}>
      <CardContent sx={styles.cardContent}>
        <Stack spacing={1.75}>
          <Box>
            <Typography className="dev-tool-card-title" sx={styles.sectionTitle}>{t('apiTester.requestBuilder')}</Typography>
            <Typography color="text.secondary" sx={styles.sectionDescription}>{t('apiTester.requestDescription')}</Typography>
          </Box>
          <Box sx={styles.urlRow}>
            <TextField onChange={(event) => onRequestChange({ method: event.target.value as HttpMethod })} select size="small" value={request.method}>
              {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as HttpMethod[]).map((method) => <MenuItem key={method} value={method}>{method}</MenuItem>)}
            </TextField>
            <TextField fullWidth onChange={(event) => onRequestChange({ url: event.target.value })} placeholder="https://api.example.com/v1/items" size="small" sx={styles.field} value={request.url} />
          </Box>
          <Tabs onChange={(_, value: number) => onActiveTabChange(value)} sx={styles.tabs} value={activeTab}>
            <Tab label={t('apiTester.queryParams')} />
            <Tab label={t('apiTester.headers')} />
            <Tab label={t('apiTester.body')} />
            <Tab label={t('apiTester.authorization')} />
          </Tabs>
          {activeTab === 0 && (
            <TextField
              fullWidth
              helperText={t('apiTester.keyValueHint')}
              minRows={3}
              multiline
              onChange={(event) => onRequestChange({ query: event.target.value })}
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
              onChange={(event) => onRequestChange({ headers: event.target.value })}
              placeholder={'Accept: application/json\nX-Client: DevPulse'}
              sx={styles.editor}
              value={request.headers}
            />
          )}
          {activeTab === 2 && (
            <Stack spacing={1}>
              <TextField onChange={(event) => onRequestChange({ bodyType: event.target.value as RequestBodyType })} select size="small" value={request.bodyType}>
                <MenuItem value="json">JSON</MenuItem>
                <MenuItem value="text">{t('apiTester.text')}</MenuItem>
                <MenuItem value="form">{t('apiTester.formData')}</MenuItem>
              </TextField>
              {request.bodyType === 'json'
                ? <WorkbenchCodeEditor
                  label={t('apiTester.body')}
                  path="request.json"
                  height={220}
                  onChange={(body) => onRequestChange({ body })}
                  readOnly={request.method === 'GET' || request.method === 'DELETE'}
                  value={request.body}
                />
                : <TextField
                  disabled={request.method === 'GET' || request.method === 'DELETE'}
                  fullWidth
                  minRows={7}
                  multiline
                  onChange={(event) => onRequestChange({ body: event.target.value })}
                  placeholder="key=value"
                  sx={styles.editor}
                  value={request.body}
                />}
            </Stack>
          )}
          {activeTab === 3 && (
            <Stack spacing={1}>
              <TextField onChange={(event) => onAuthTypeChange(event.target.value as ApiAuthType)} select size="small" value={authType}>
                <MenuItem value="none">{t('apiTester.authNone')}</MenuItem>
                <MenuItem value="bearer">{t('apiTester.authBearer')}</MenuItem>
                <MenuItem value="basic">{t('apiTester.authBasic')}</MenuItem>
                <MenuItem value="apiKey">{t('apiTester.authApiKey')}</MenuItem>
              </TextField>
              {authType === 'bearer' && <TextField fullWidth label={t('apiTester.authBearer')} onChange={(event) => onBearerTokenChange(event.target.value)} type="password" value={bearerToken} />}
              {authType === 'basic' && (
                <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { sm: '1fr 1fr' } }}>
                  <TextField label={t('apiTester.username')} onChange={(event) => onUsernameChange(event.target.value)} value={username} />
                  <TextField label={t('apiTester.password')} onChange={(event) => onPasswordChange(event.target.value)} type="password" value={password} />
                </Box>
              )}
              {authType === 'apiKey' && (
                <Stack spacing={1}>
                  <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: '1fr 1fr' }}>
                    <TextField label={t('apiTester.keyName')} onChange={(event) => onApiKeyNameChange(event.target.value)} value={apiKeyName} />
                    <TextField label={t('apiTester.keyValue')} onChange={(event) => onApiKeyValueChange(event.target.value)} type="password" value={apiKeyValue} />
                  </Box>
                  <TextField onChange={(event) => onApiKeyLocationChange(event.target.value as ApiKeyLocation)} select size="small" value={apiKeyLocation}>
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
              <Button color="error" onClick={onCancelRequest} variant="outlined">{t('apiTester.cancelRequest')}</Button>
            ) : (
              <Button onClick={onSend} sx={neonButtonStyles} variant="contained">{t('apiTester.send')}</Button>
            )}
            <Button disabled={!request.url.trim()} onClick={onSaveRequest} variant="outlined">{t('apiTester.saveRequest')}</Button>
            <Button onClick={onClear} variant="text">{t('apiTester.clear')}</Button>
          </Box>
          {error && <Alert severity="error" sx={{ fontSize: 10, py: 0 }}>{error}</Alert>}
          {importError && <Alert severity="error" sx={{ fontSize: 10, py: 0 }}>{importError}</Alert>}
        </Stack>
      </CardContent>
    </Card>
  )
}

function SavedRequestsPanel({ savedRequests, onLoadSaved, onDeleteSaved, t }: Props) {
  return (
    <Card className="api-collection-panel" variant="outlined" sx={styles.card}>
      <CardContent sx={styles.cardContent}>
        <Stack spacing={1}>
          <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
            <Typography sx={styles.sectionTitle}>{t('apiTester.collections')}</Typography>
            <Typography color="text.secondary" sx={{ fontSize: 9 }}>{t('apiTester.localOnly')}</Typography>
          </Box>
          {savedRequests.length === 0 ? <Typography sx={styles.empty}>{t('apiTester.noSaved')}</Typography> : (
            savedRequests.map((saved) => (
              <Box key={saved.id} sx={styles.savedRow}>
                <Button onClick={() => onLoadSaved(saved)} sx={{ color: 'text.primary', justifyContent: 'flex-start', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', textTransform: 'none', whiteSpace: 'nowrap' }}>
                  <Typography component="span" sx={{ fontSize: 10, fontWeight: 700 }}>{saved.name}</Typography>
                </Button>
                <IconButton aria-label={t('apiTester.delete')} onClick={() => onDeleteSaved(saved.id)} size="small">×</IconButton>
              </Box>
            ))
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

export default function ApiTesterRequestColumn(props: Props) {
  return (
    <Stack className="api-request-column" spacing={2}>
      <RequestBuilder {...props} />
      <SavedRequestsPanel {...props} />
    </Stack>
  )
}
