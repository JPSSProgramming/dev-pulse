import { useEffect, useState } from 'react'
import type { CodeSession, CodeWorkspaceData } from './types'
import { createReactStarterProject } from './projectTemplates'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

const STORAGE_KEY = 'devpulse-code-workspace'
const supportedLanguages = ['javascript', 'typescript', 'python', 'java', 'sql', 'html', 'css']

function isSession(value: unknown): value is CodeSession {
  if (typeof value !== 'object' || value === null) return false
  const session = value as Record<string, unknown>
  return typeof session.id === 'string' &&
    typeof session.name === 'string' &&
    supportedLanguages.includes(String(session.language)) &&
    typeof session.source === 'string' &&
    typeof session.createdAt === 'string' &&
    typeof session.updatedAt === 'string' &&
    (session.projectFiles === undefined || (Array.isArray(session.projectFiles) && session.projectFiles.every((file) =>
      typeof file === 'object' && file !== null &&
      typeof (file as Record<string, unknown>).path === 'string' &&
      typeof (file as Record<string, unknown>).content === 'string'))) &&
    (session.activeFilePath === undefined || typeof session.activeFilePath === 'string')
}

function isCheckResult(value: unknown): value is CodeWorkspaceData['results'][number] {
  if (typeof value !== 'object' || value === null) return false
  const result = value as Record<string, unknown>
  return typeof result.id === 'string' &&
    typeof result.sessionId === 'string' &&
    supportedLanguages.includes(String(result.language)) &&
    (result.status === 'passed' || result.status === 'issues') &&
    typeof result.message === 'string' &&
    (typeof result.line === 'number' || result.line === null) &&
    typeof result.createdAt === 'string'
}

function readData(): CodeWorkspaceData {
  if (typeof window === 'undefined') return { sessions: [], results: [] }
  const stored = readStorageItem(STORAGE_KEY)
  if (!stored) {
    const now = new Date().toISOString()
    const projectFiles = createReactStarterProject()
    const activeFilePath = 'src/main.tsx'
    return {
      sessions: [{
        id: 'starter-code',
        name: 'Northstar',
        language: 'typescript',
        source: projectFiles.find((file) => file.path === activeFilePath)?.content ?? '',
        projectFiles,
        activeFilePath,
        createdAt: now,
        updatedAt: now,
      }],
      results: [],
    }
  }
  try {
    const parsed: unknown = JSON.parse(stored)
    if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid code workspace')
    const data = parsed as { sessions?: unknown; results?: unknown }
    return {
      sessions: Array.isArray(data.sessions) ? data.sessions.filter(isSession) : [],
      results: Array.isArray(data.results)
        ? data.results.filter(isCheckResult).map((result) => ({
          ...result,
          diagnostics: Array.isArray(result.diagnostics)
            ? result.diagnostics
            : result.line
              ? [{ message: result.message, line: result.line, severity: 'error' as const }]
              : [],
        }))
        : [],
    }
  } catch {
    return { sessions: [], results: [] }
  }
}

export function useCodeWorkspace() {
  const [data, setData] = useState<CodeWorkspaceData>(readData)

  useEffect(() => {
    writeStorageItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  return [data, setData] as const
}
