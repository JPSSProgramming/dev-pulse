import { useCallback, useEffect, useMemo, useState } from 'react'
import type { DailyGoal, GoalStatus } from '../dailyGoals/types'
import type { FocusData, FocusSession } from '../focusMode/types'
import type { WorkspaceDocument } from '../developerWorkspace/types'
import type { CodeSession } from '../workspaceMode/types'
import type { DashboardData, DashboardPreviews, DashboardSummary, ProductivityDay } from './types'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

const storageKeys = {
  goals: 'devpulse-daily-goals',
  focus: 'devpulse-focus-data',
  workspace: 'devpulse-developer-workspace',
  code: 'devpulse-code-workspace',
  reviews: 'devpulse-ai-code-reviews',
  apiTester: 'devpulse-api-tester-data',
  aiChats: 'devpulse-ai-chat-history',
  appUpgrade: 'devpulse-app-upgrade',
} as const

const emptyFocusData: FocusData = {
  tasks: [],
  sessions: [],
  activeSession: null,
  dailyGoalMinutes: 120,
}

const emptyDashboardPreviews: DashboardPreviews = {
  latestReview: null,
  latestApiRequest: null,
  savedApiRequestCount: 0,
  aiChatCount: 0,
  latestAiChatTitle: null,
  latestUpgradeAnalysis: null,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readJson(key: string): unknown {
  const stored = readStorageItem(key)
  if (!stored) return null
  try {
    return JSON.parse(stored) as unknown
  } catch (error) {
    console.error(`Could not read saved dashboard data from "${key}".`, error)
    return null
  }
}

function isDailyGoal(value: unknown): value is DailyGoal {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.dueDate === 'string' &&
    (value.status === 'pending' || value.status === 'inProgress' || value.status === 'completed') &&
    typeof value.archived === 'boolean'
}

function isFocusSession(value: unknown): value is FocusSession {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.startedAt === 'string' &&
    typeof value.endedAt === 'string' &&
    typeof value.durationMs === 'number'
}

function readGoals(value: unknown): DailyGoal[] {
  if (Array.isArray(value)) return value.filter(isDailyGoal)
  if (isRecord(value) && Array.isArray(value.goals)) return value.goals.filter(isDailyGoal)
  return []
}

function readFocus(value: unknown): FocusData {
  if (!isRecord(value)) return emptyFocusData
  const sessions = Array.isArray(value.sessions) ? value.sessions.filter(isFocusSession) : []
  const active = value.activeSession
  const activeSession = isRecord(active) &&
    typeof active.startedAt === 'string' &&
    typeof active.accumulatedMs === 'number' &&
    typeof active.paused === 'boolean'
    ? {
      taskId: typeof active.taskId === 'string' ? active.taskId : null,
      taskTitle: typeof active.taskTitle === 'string' ? active.taskTitle : '',
      startedAt: active.startedAt,
      accumulatedMs: active.accumulatedMs,
      paused: active.paused,
    }
    : null
  return {
    tasks: [],
    sessions,
    activeSession,
    dailyGoalMinutes: typeof value.dailyGoalMinutes === 'number' && value.dailyGoalMinutes > 0
      ? value.dailyGoalMinutes
      : emptyFocusData.dailyGoalMinutes,
  }
}

function isWorkspaceDocument(value: unknown): value is WorkspaceDocument {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.updatedAt === 'string' &&
    value.archived !== true &&
    value.deleted !== true
}

function readDocuments(value: unknown): WorkspaceDocument[] {
  if (!isRecord(value) || !Array.isArray(value.documents)) return []
  return value.documents.filter(isWorkspaceDocument)
}

function isCodeSession(value: unknown): value is CodeSession {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.language === 'string' &&
    typeof value.updatedAt === 'string' &&
    typeof value.source === 'string'
}

function readCodeSessions(value: unknown): CodeSession[] {
  if (!isRecord(value) || !Array.isArray(value.sessions)) return []
  return value.sessions.filter(isCodeSession)
}

function readDashboardPreviews(): DashboardPreviews {
  if (typeof window === 'undefined') return emptyDashboardPreviews

  const reviewData = readJson(storageKeys.reviews)
  const reports = isRecord(reviewData) && Array.isArray(reviewData.reports)
    ? reviewData.reports.filter((report): report is Record<string, unknown> =>
      isRecord(report) &&
      typeof report.name === 'string' &&
      (typeof report.score === 'number' || report.score === null) &&
      typeof report.createdAt === 'string' &&
      Array.isArray(report.findings))
    : []
  reports.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  const latestReport = reports[0]
  const reportFindings = latestReport && Array.isArray(latestReport.findings)
    ? latestReport.findings.filter(isRecord)
    : []

  const apiData = readJson(storageKeys.apiTester)
  const apiHistory = isRecord(apiData) && Array.isArray(apiData.history)
    ? apiData.history.filter((entry): entry is Record<string, unknown> =>
      isRecord(entry) &&
      typeof entry.method === 'string' &&
      typeof entry.url === 'string' &&
      (typeof entry.status === 'number' || entry.status === null) &&
      typeof entry.durationMs === 'number' &&
      typeof entry.createdAt === 'string')
    : []
  apiHistory.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  const savedRequests = isRecord(apiData) && Array.isArray(apiData.savedRequests)
    ? apiData.savedRequests.filter((request): request is Record<string, unknown> =>
      isRecord(request) && typeof request.name === 'string')
    : []

  const aiData = readJson(storageKeys.aiChats)
  const chats = isRecord(aiData) && Array.isArray(aiData.chats)
    ? aiData.chats.filter((chat): chat is Record<string, unknown> =>
      isRecord(chat) &&
      typeof chat.title === 'string' &&
      typeof chat.updatedAt === 'string' &&
      Array.isArray(chat.messages))
    : []
  chats.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))

  const upgradeData = readJson(storageKeys.appUpgrade)
  const latestAnalysis = isRecord(upgradeData) && isRecord(upgradeData.latestAnalysis)
    ? upgradeData.latestAnalysis
    : null
  const performanceFindings = latestAnalysis && Array.isArray(latestAnalysis.performanceFindings)
    ? latestAnalysis.performanceFindings
    : []
  const architectureFindings = latestAnalysis && Array.isArray(latestAnalysis.architectureFindings)
    ? latestAnalysis.architectureFindings
    : []
  const projectName = isRecord(upgradeData) && typeof upgradeData.projectName === 'string'
    ? upgradeData.projectName
    : null

  return {
    latestReview: latestReport
      ? {
        name: String(latestReport.name),
        score: typeof latestReport.score === 'number' ? latestReport.score : null,
        findingCount: reportFindings.length,
        highFindingCount: reportFindings.filter((finding) => finding.severity === 'high').length,
      }
      : null,
    latestApiRequest: apiHistory[0]
      ? {
        method: String(apiHistory[0].method),
        url: String(apiHistory[0].url),
        status: typeof apiHistory[0].status === 'number' ? apiHistory[0].status : null,
        durationMs: Number(apiHistory[0].durationMs),
      }
      : null,
    savedApiRequestCount: savedRequests.length,
    aiChatCount: chats.length,
    latestAiChatTitle: chats[0] ? String(chats[0].title) : null,
    latestUpgradeAnalysis: latestAnalysis && projectName !== null &&
      typeof latestAnalysis.fileCount === 'number' &&
      typeof latestAnalysis.dependencyCount === 'number'
      ? {
        projectName,
        fileCount: latestAnalysis.fileCount,
        dependencyCount: latestAnalysis.dependencyCount,
        findingCount: performanceFindings.length + architectureFindings.length,
      }
      : null,
  }
}

function readDashboardData(): DashboardData {
  if (typeof window === 'undefined') {
    return { goals: [], focus: emptyFocusData, documents: [], codeSessions: [], previews: readDashboardPreviews() }
  }
  const goalsData = readJson(storageKeys.goals)
  const focusData = readJson(storageKeys.focus)
  const workspaceData = readJson(storageKeys.workspace)
  const codeData = readJson(storageKeys.code)
  return {
    goals: readGoals(goalsData),
    focus: readFocus(focusData),
    documents: readDocuments(workspaceData),
    codeSessions: readCodeSessions(codeData),
    previews: readDashboardPreviews(),
  }
}

function localDateKey(date: Date): string {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

function minutesForDate(sessions: FocusSession[], date: string, activeMilliseconds = 0): number {
  const completedMilliseconds = sessions.reduce((total, session) => {
    if (localDateKey(new Date(session.startedAt)) !== date) return total
    return total + Math.max(0, session.durationMs)
  }, 0)
  return Math.round((completedMilliseconds + activeMilliseconds) / 60_000)
}

function activeSessionMilliseconds(focus: FocusData, now: number): number {
  const active = focus.activeSession
  if (!active) return 0
  const runningMilliseconds = active.paused ? 0 : Math.max(0, now - new Date(active.startedAt).getTime())
  return Math.max(0, active.accumulatedMs) + runningMilliseconds
}

function calculateProductivity(goals: DailyGoal[], focusMinutes: number, dailyFocusGoalMinutes: number): number {
  const completed = goals.filter((goal) => goal.status === 'completed').length
  const goalCompletion = goals.length ? completed / goals.length * 100 : null
  const focusCompletion = Math.min(100, focusMinutes / dailyFocusGoalMinutes * 100)
  const measures = goalCompletion === null ? [focusCompletion] : [goalCompletion, focusCompletion]
  return Math.round(measures.reduce((sum, value) => sum + value, 0) / measures.length)
}

function buildSummary(data: DashboardData, now: Date): DashboardSummary {
  const today = localDateKey(now)
  const todayGoals = data.goals.filter((goal) => goal.dueDate === today && !goal.archived)
  const activeMilliseconds = activeSessionMilliseconds(data.focus, now.getTime())
  const focusMinutes = minutesForDate(data.focus.sessions, today, activeMilliseconds)
  const productivityDays: ProductivityDay[] = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now)
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (6 - index))
    const dateKey = localDateKey(date)
    const goals = data.goals.filter((goal) => goal.dueDate === dateKey && !goal.archived)
    const dayFocusMinutes = minutesForDate(
      data.focus.sessions,
      dateKey,
      dateKey === today ? activeMilliseconds : 0,
    )
    const completion = goals.length
      ? Math.round(goals.filter((goal) => goal.status === 'completed').length / goals.length * 100)
      : 0
    return {
      date: dateKey,
      completion,
      focusMinutes: dayFocusMinutes,
      productivity: calculateProductivity(goals, dayFocusMinutes, data.focus.dailyGoalMinutes),
    }
  })
  const sortedDocuments = [...data.documents].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const sortedCodeSessions = [...data.codeSessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return {
    todayGoals,
    completedGoals: todayGoals.filter((goal) => goal.status === 'completed').length,
    focusMinutes,
    productivity: productivityDays.at(-1)?.productivity ?? 0,
    productivityDays,
    recentDocuments: sortedDocuments.slice(0, 3),
    latestCodeSession: sortedCodeSessions[0] ?? null,
    documentCount: data.documents.length,
    codeSessionCount: data.codeSessions.length,
    hasActiveFocusSession: data.focus.activeSession !== null,
    focusSessionPaused: data.focus.activeSession?.paused ?? false,
    focusTaskTitle: data.focus.activeSession?.taskTitle ?? '',
    focusDailyGoalMinutes: data.focus.dailyGoalMinutes,
    previews: data.previews,
  }
}

export function useDashboardData() {
  const [data, setData] = useState<DashboardData>(readDashboardData)
  const [now, setNow] = useState(() => new Date())

  const refresh = useCallback(() => {
    setData(readDashboardData())
    setNow(new Date())
  }, [])

  useEffect(() => {
    const interval = window.setInterval(refresh, 30_000)
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  const summary = useMemo(() => buildSummary(data, now), [data, now])

  const setGoalStatus = useCallback((id: string, status: GoalStatus) => {
    const stored = readJson(storageKeys.goals)
    const goals = readGoals(stored)
    const updatedGoals = goals.map((goal) => {
      if (goal.id !== id || goal.status === status) return goal
      const changedAt = new Date().toISOString()
      return {
        ...goal,
        status,
        currentProgress: status === 'completed' ? goal.target : 0,
        completedAt: status === 'completed' ? changedAt : null,
        updatedAt: changedAt,
        statusHistory: [...(goal.statusHistory ?? []), { status, changedAt }],
      }
    })
    const value = isRecord(stored) && Array.isArray(stored.goals)
      ? { ...stored, goals: updatedGoals }
      : updatedGoals
    writeStorageItem(storageKeys.goals, JSON.stringify(value))
    setData((current) => ({ ...current, goals: updatedGoals }))
  }, [])

  return { summary, setGoalStatus, refresh }
}
