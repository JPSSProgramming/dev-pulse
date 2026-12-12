import { useEffect, useState } from 'react'
import type { ReviewHistoryData, ReviewReport } from '../workspaceMode/types'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

const STORAGE_KEY = 'devpulse-ai-code-reviews'

function isReviewReport(value: unknown): value is ReviewReport {
  if (typeof value !== 'object' || value === null) return false
  const report = value as Record<string, unknown>
  return typeof report.id === 'string' &&
    typeof report.name === 'string' &&
    (typeof report.score === 'number' || report.score === null) &&
    Array.isArray(report.requirements) && report.requirements.every((item) =>
      typeof item === 'object' && item !== null &&
      'text' in item && typeof item.text === 'string' &&
      'status' in item && (item.status === 'covered' || item.status === 'partial' || item.status === 'missing')) &&
    Array.isArray(report.findings) && report.findings.every((item) =>
      typeof item === 'object' && item !== null &&
      'id' in item && typeof item.id === 'string' &&
      'severity' in item && (item.severity === 'high' || item.severity === 'medium' || item.severity === 'low' || item.severity === 'info') &&
      'title' in item && typeof item.title === 'string' &&
      'detail' in item && typeof item.detail === 'string') &&
    typeof report.createdAt === 'string'
}

function readHistory(): ReviewHistoryData {
  if (typeof window === 'undefined') return { reports: [] }
  const saved = readStorageItem(STORAGE_KEY)
  if (!saved) return { reports: [] }
  try {
    const parsed: unknown = JSON.parse(saved)
    if (typeof parsed !== 'object' || parsed === null) return { reports: [] }
    const reports = (parsed as { reports?: unknown }).reports
    return { reports: Array.isArray(reports) ? reports.filter(isReviewReport) : [] }
  } catch {
    return { reports: [] }
  }
}

export function useReviewHistory() {
  const [history, setHistory] = useState<ReviewHistoryData>(readHistory)

  useEffect(() => {
    writeStorageItem(STORAGE_KEY, JSON.stringify(history))
  }, [history])

  return [history, setHistory] as const
}
