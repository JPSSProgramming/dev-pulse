export type FocusTask = {
  id: string
  title: string
  plannedMinutes: number
  createdAt: string
}

export type FocusSession = {
  id: string
  taskId: string | null
  taskTitle: string
  startedAt: string
  endedAt: string
  durationMs: number
}

export type ActiveFocusSession = {
  taskId: string | null
  taskTitle: string
  startedAt: string
  accumulatedMs: number
  paused: boolean
}

export type FocusData = {
  tasks: FocusTask[]
  sessions: FocusSession[]
  activeSession: ActiveFocusSession | null
  dailyGoalMinutes: number
}
