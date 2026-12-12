import { useEffect, useState } from 'react'
import type { ApiTesterData } from './types'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

const STORAGE_KEY = 'devpulse-api-tester-data'

function isRequestDraft(value: unknown) {
  if (typeof value !== 'object' || value === null) return false
  const request = value as Record<string, unknown>
  return ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(String(request.method)) &&
    typeof request.url === 'string' &&
    typeof request.query === 'string' &&
    typeof request.headers === 'string' &&
    typeof request.body === 'string' &&
    ['json', 'text', 'form'].includes(String(request.bodyType))
}

function isSavedRequest(value: unknown) {
  if (typeof value !== 'object' || value === null) return false
  const request = value as Record<string, unknown>
  return typeof request.id === 'string' &&
    typeof request.name === 'string' &&
    isRequestDraft(request.request) &&
    typeof request.createdAt === 'string'
}

function isHistoryEntry(value: unknown) {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Record<string, unknown>
  return typeof entry.id === 'string' &&
    ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(String(entry.method)) &&
    typeof entry.url === 'string' &&
    (typeof entry.status === 'number' || entry.status === null) &&
    typeof entry.durationMs === 'number' &&
    typeof entry.createdAt === 'string'
}

function isApiTesterData(value: unknown): value is ApiTesterData {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Record<string, unknown>
  return Array.isArray(data.savedRequests) && data.savedRequests.every(isSavedRequest) &&
    Array.isArray(data.history) && data.history.every(isHistoryEntry)
}

function readData(): ApiTesterData {
  if (typeof window === 'undefined') return { savedRequests: [], history: [] }
  const stored = readStorageItem(STORAGE_KEY)
  if (!stored) return { savedRequests: [], history: [] }
  try {
    const parsed: unknown = JSON.parse(stored)
    return isApiTesterData(parsed) ? parsed : { savedRequests: [], history: [] }
  } catch {
    return { savedRequests: [], history: [] }
  }
}

export function useApiTesterData() {
  const [data, setData] = useState<ApiTesterData>(readData)

  useEffect(() => {
    writeStorageItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  return [data, setData] as const
}
