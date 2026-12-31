export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type ApiAuthType = 'none' | 'bearer' | 'basic' | 'apiKey'
export type ApiKeyLocation = 'header' | 'query'
export type RequestBodyType = 'json' | 'text' | 'form'

export type ApiRequestDraft = {
  method: HttpMethod
  url: string
  query: string
  headers: string
  body: string
  bodyType: RequestBodyType
}

export type SavedApiRequest = {
  id: string
  name: string
  request: ApiRequestDraft
  createdAt: string
}

export type ApiRequestHistoryEntry = {
  id: string
  method: HttpMethod
  url: string
  status: number | null
  durationMs: number
  createdAt: string
}

export type ApiTesterData = {
  savedRequests: SavedApiRequest[]
  history: ApiRequestHistoryEntry[]
}

export type ApiResponseData = {
  status: number
  statusText: string
  durationMs: number
  size: number
  body: string
  headers: Array<[string, string]>
}
