import { useEffect, useState } from 'react'
import type { FocusData } from './types'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

const STORAGE_KEY = 'devpulse-focus-data'

const initialFocusData: FocusData = {
  tasks: [],
  sessions: [],
  activeSession: null,
  dailyGoalMinutes: 120,
}

function isFocusTask(value: unknown) {
  if (typeof value !== 'object' || value === null) return false
  const task = value as Record<string, unknown>
  return typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.plannedMinutes === 'number' &&
    typeof task.createdAt === 'string'
}

function isFocusSession(value: unknown) {
  if (typeof value !== 'object' || value === null) return false
  const session = value as Record<string, unknown>
  return typeof session.id === 'string' &&
    (session.taskId === null || typeof session.taskId === 'string') &&
    typeof session.taskTitle === 'string' &&
    typeof session.startedAt === 'string' &&
    typeof session.endedAt === 'string' &&
    typeof session.durationMs === 'number'
}

function isActiveSession(value: unknown) {
  if (typeof value !== 'object' || value === null) return false
  const session = value as Record<string, unknown>
  return (session.taskId === null || typeof session.taskId === 'string') &&
    typeof session.taskTitle === 'string' &&
    typeof session.startedAt === 'string' &&
    typeof session.accumulatedMs === 'number' &&
    typeof session.paused === 'boolean'
}

function isFocusData(value: unknown): value is FocusData {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Record<string, unknown>
  return Array.isArray(data.tasks) && data.tasks.every(isFocusTask) &&
    Array.isArray(data.sessions) && data.sessions.every(isFocusSession) &&
    (data.activeSession === null || isActiveSession(data.activeSession)) &&
    typeof data.dailyGoalMinutes === 'number' && data.dailyGoalMinutes > 0
}

function readFocusData(): FocusData {
  if (typeof window === 'undefined') return initialFocusData
  const stored = readStorageItem(STORAGE_KEY)
  if (!stored) return initialFocusData

  try {
    const parsed: unknown = JSON.parse(stored)
    return isFocusData(parsed) ? parsed : initialFocusData
  } catch {
    return initialFocusData
  }
}

export function useFocusData() {
  const [data, setData] = useState<FocusData>(readFocusData)

  useEffect(() => {
    writeStorageItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  return [data, setData] as const
}
