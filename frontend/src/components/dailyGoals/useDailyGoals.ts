import { useEffect, useState } from 'react'
import type { DailyGoal, DailyGoalsData, GoalPriority, GoalStatus } from './types'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

const STORAGE_KEY = 'devpulse-daily-goals'
const categoryDefaults = ['code', 'study', 'personal', 'other']

function todayKey() {
  const date = new Date()
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

function normalizeGoal(value: unknown): DailyGoal | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as Record<string, unknown>
  const title = typeof raw.title === 'string'
    ? raw.title
    : typeof raw.titleKey === 'string'
      ? raw.titleKey.split('.').at(-1)?.replace(/([A-Z])/g, ' $1') ?? ''
      : ''
  if (!title) return null
  const completed = raw.completed === true
  const status: GoalStatus = raw.status === 'inProgress' || raw.status === 'completed' || raw.status === 'pending'
    ? raw.status
    : completed ? 'completed' : 'pending'
  const now = new Date().toISOString()
  const id = typeof raw.id === 'string' || typeof raw.id === 'number' ? String(raw.id) : crypto.randomUUID()
  return {
    id,
    title,
    titleKey: typeof raw.titleKey === 'string' ? raw.titleKey : undefined,
    description: typeof raw.description === 'string' ? raw.description : '',
    dueDate: typeof raw.dueDate === 'string' ? raw.dueDate : todayKey(),
    deadline: typeof raw.deadline === 'string' ? raw.deadline : '',
    priority: raw.priority === 'low' || raw.priority === 'high' ? raw.priority : 'medium',
    category: typeof raw.category === 'string' ? raw.category : 'other',
    status,
    target: typeof raw.target === 'number' && raw.target > 0 ? raw.target : 1,
    currentProgress: typeof raw.currentProgress === 'number' && raw.currentProgress >= 0
      ? raw.currentProgress
      : completed ? 1 : 0,
    archived: raw.archived === true,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
    completedAt: typeof raw.completedAt === 'string'
      ? raw.completedAt
      : status === 'completed' ? now : null,
    statusHistory: Array.isArray(raw.statusHistory)
      ? raw.statusHistory.filter((entry): entry is { status: GoalStatus; changedAt: string } =>
        typeof entry === 'object' && entry !== null &&
        'status' in entry && (entry.status === 'pending' || entry.status === 'inProgress' || entry.status === 'completed') &&
        'changedAt' in entry && typeof entry.changedAt === 'string')
      : [{ status, changedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now }],
  }
}

function readData(): DailyGoalsData {
  if (typeof window === 'undefined') return { goals: [], customCategories: [] }
  const stored = readStorageItem(STORAGE_KEY)
  if (!stored) return { goals: [], customCategories: [] }
  try {
    const parsed: unknown = JSON.parse(stored)
    if (Array.isArray(parsed)) {
      return {
        goals: parsed.map(normalizeGoal).filter((goal): goal is DailyGoal => goal !== null),
        customCategories: [],
      }
    }
    if (typeof parsed !== 'object' || parsed === null) return { goals: [], customCategories: [] }
    const state = parsed as { goals?: unknown; customCategories?: unknown }
    return {
      goals: Array.isArray(state.goals)
        ? state.goals.map(normalizeGoal).filter((goal): goal is DailyGoal => goal !== null)
        : [],
      customCategories: Array.isArray(state.customCategories)
        ? state.customCategories.filter((category): category is string => typeof category === 'string')
        : [],
    }
  } catch {
    return { goals: [], customCategories: [] }
  }
}

export function useDailyGoals() {
  const [data, setData] = useState<DailyGoalsData>(readData)

  useEffect(() => {
    writeStorageItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const setStatus = (id: string, status: GoalStatus) => {
    setData((current) => ({
      ...current,
      goals: current.goals.map((goal) => goal.id === id
        ? {
          ...goal,
          status,
          completedAt: status === 'completed' ? new Date().toISOString() : null,
          updatedAt: new Date().toISOString(),
          statusHistory: goal.status === status ? goal.statusHistory : [...goal.statusHistory, { status, changedAt: new Date().toISOString() }],
        }
        : goal),
    }))
  }

  const updateProgress = (id: string, currentProgress: number) => {
    setData((current) => ({
      ...current,
      goals: current.goals.map((goal) => {
        if (goal.id !== id) return goal
        const status: GoalStatus = currentProgress >= goal.target ? 'completed' : 'inProgress'
        return {
          ...goal,
          currentProgress,
          status,
          completedAt: status === 'completed' ? new Date().toISOString() : null,
          updatedAt: new Date().toISOString(),
          statusHistory: goal.status === status ? goal.statusHistory : [...goal.statusHistory, { status, changedAt: new Date().toISOString() }],
        }
      }),
    }))
  }

  const updatePriority = (id: string, priority: GoalPriority) => {
    setData((current) => ({
      ...current,
      goals: current.goals.map((goal) => goal.id === id ? { ...goal, priority, updatedAt: new Date().toISOString() } : goal),
    }))
  }

  return { data, setData, setStatus, updateProgress, updatePriority }
}

export { categoryDefaults, todayKey }
