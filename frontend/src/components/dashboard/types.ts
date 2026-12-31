import type { DailyGoal } from '../dailyGoals/types'
import type { FocusData } from '../focusMode/types'
import type { WorkspaceDocument } from '../developerWorkspace/types'
import type { CodeSession } from '../workspaceMode/types'

export type ProductivityDay = {
  date: string
  completion: number
  focusMinutes: number
  productivity: number
}

export type DashboardData = {
  goals: DailyGoal[]
  focus: FocusData
  documents: WorkspaceDocument[]
  codeSessions: CodeSession[]
  previews: DashboardPreviews
}

export type DashboardPreviews = {
  latestReview: {
    name: string
    score: number | null
    findingCount: number
    highFindingCount: number
  } | null
  latestApiRequest: {
    method: string
    url: string
    status: number | null
    durationMs: number
  } | null
  savedApiRequestCount: number
  aiChatCount: number
  latestAiChatTitle: string | null
  latestUpgradeAnalysis: {
    projectName: string
    fileCount: number
    dependencyCount: number
    findingCount: number
  } | null
}

export type DashboardSummary = {
  todayGoals: DailyGoal[]
  completedGoals: number
  focusMinutes: number
  productivity: number
  productivityDays: ProductivityDay[]
  recentDocuments: WorkspaceDocument[]
  latestCodeSession: CodeSession | null
  documentCount: number
  codeSessionCount: number
  hasActiveFocusSession: boolean
  focusSessionPaused: boolean
  focusTaskTitle: string
  focusDailyGoalMinutes: number
  previews: DashboardPreviews
}
