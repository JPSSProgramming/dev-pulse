export type GoalStatus = 'pending' | 'inProgress' | 'completed'
export type GoalPriority = 'low' | 'medium' | 'high'
export type GoalCategory = 'code' | 'study' | 'personal' | 'other' | string

export type DailyGoal = {
  id: string
  title: string
  titleKey?: string
  description: string
  dueDate: string
  deadline: string
  priority: GoalPriority
  category: GoalCategory
  status: GoalStatus
  target: number
  currentProgress: number
  archived: boolean
  createdAt: string
  updatedAt: string
  completedAt: string | null
  statusHistory: Array<{ status: GoalStatus; changedAt: string }>
}

export type DailyGoalsData = {
  goals: DailyGoal[]
  customCategories: string[]
}
