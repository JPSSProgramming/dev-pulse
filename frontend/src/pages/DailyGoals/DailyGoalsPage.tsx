import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import GoalCard from '../../components/dailyGoals/GoalCard'
import GoalDialog, { type GoalDraft } from '../../components/dailyGoals/GoalDialog'
import { categoryDefaults, todayKey, useDailyGoals } from '../../components/dailyGoals/useDailyGoals'
import type { DailyGoal, GoalPriority, GoalStatus } from '../../components/dailyGoals/types'
import { useTranslation } from '../../translation/TranslationProvider'
import { dailyGoalsPageStyles as styles } from '../../styles/pages/dailyGoalsStyles'
import { neonButtonStyles } from '../../styles/components/commonStyles'

type StatusFilter = 'all' | GoalStatus

function createGoal(draft: GoalDraft): DailyGoal {
  const now = new Date().toISOString()
  return {
    ...draft,
    id: crypto.randomUUID(),
    archived: false,
    createdAt: now,
    updatedAt: now,
    completedAt: draft.status === 'completed' ? now : null,
    statusHistory: [{ status: draft.status, changedAt: now }],
  }
}

function shiftDate(value: string, days: number) {
  const date = new Date(`${value}T12:00:00`)
  date.setDate(date.getDate() + days)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export default function DailyGoalsPage() {
  const { t } = useTranslation()
  const { data, setData, setStatus, updateProgress, updatePriority } = useDailyGoals()
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('priority')
  const [showArchived, setShowArchived] = useState(false)
  const [dialogGoal, setDialogGoal] = useState<DailyGoal | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [now, setNow] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0)
    const interval = window.setInterval(() => setNow(Date.now()), 60000)
    return () => {
      window.clearTimeout(timer)
      window.clearInterval(interval)
    }
  }, [])

  const categories = [...new Set([...categoryDefaults, ...data.customCategories])]
  const dateGoals = data.goals.filter((goal) => goal.dueDate === selectedDate)
  const visibleGoals = useMemo(() => {
    return dateGoals
      .filter((goal) => showArchived ? goal.archived : !goal.archived)
      .filter((goal) => statusFilter === 'all' || goal.status === statusFilter)
      .filter((goal) => categoryFilter === 'all' || goal.category === categoryFilter)
      .sort((a, b) => {
        if (sortBy === 'deadline') return (a.deadline || '9999').localeCompare(b.deadline || '9999')
        if (sortBy === 'status') return a.status.localeCompare(b.status)
        const rank: Record<GoalPriority, number> = { high: 0, medium: 1, low: 2 }
        return rank[a.priority] - rank[b.priority] || a.title.localeCompare(b.title)
      })
  }, [categoryFilter, dateGoals, showArchived, sortBy, statusFilter])

  const completedCount = dateGoals.filter((goal) => goal.status === 'completed').length
  const inProgressCount = dateGoals.filter((goal) => goal.status === 'inProgress').length
  const pendingCount = dateGoals.filter((goal) => goal.status === 'pending').length
  const completionRate = dateGoals.length ? Math.round((completedCount / dateGoals.length) * 100) : 0

  const saveGoal = (draft: GoalDraft) => {
    if (dialogGoal) {
      setData((current) => ({
        ...current,
        goals: current.goals.map((goal) => goal.id === dialogGoal.id
          ? {
            ...goal,
            ...draft,
            titleKey: undefined,
            updatedAt: new Date().toISOString(),
            completedAt: draft.status === 'completed' ? goal.completedAt ?? new Date().toISOString() : null,
            statusHistory: goal.status === draft.status
              ? goal.statusHistory
              : [...goal.statusHistory, { status: draft.status, changedAt: new Date().toISOString() }],
          }
          : goal),
      }))
    } else {
      const goal = createGoal({ ...draft, dueDate: draft.dueDate || selectedDate })
      setData((current) => ({ ...current, goals: [goal, ...current.goals] }))
    }
    setDialogOpen(false)
    setDialogGoal(null)
  }

  const duplicateGoal = (goal: DailyGoal) => {
    const now = new Date().toISOString()
    setData((current) => ({
      ...current,
      goals: [{
        ...goal,
        id: crypto.randomUUID(),
        title: `${goal.titleKey ? t(goal.titleKey) : goal.title} (${t('dailyGoals.copySuffix')})`,
        titleKey: undefined,
        status: 'pending',
        currentProgress: 0,
        archived: false,
        createdAt: now,
        updatedAt: now,
        completedAt: null,
        statusHistory: [{ status: 'pending', changedAt: now }],
      }, ...current.goals],
    }))
  }

  const moveGoal = (id: string, dueDate: string) => {
    if (!dueDate) return
    setData((current) => ({
      ...current,
      goals: current.goals.map((goal) => goal.id === id ? { ...goal, dueDate, updatedAt: new Date().toISOString() } : goal),
    }))
  }

  const archiveGoal = (id: string) => {
    setData((current) => ({
      ...current,
      goals: current.goals.map((goal) => goal.id === id ? { ...goal, archived: true, updatedAt: new Date().toISOString() } : goal),
    }))
  }

  const restoreGoal = (id: string) => {
    setData((current) => ({
      ...current,
      goals: current.goals.map((goal) => goal.id === id ? { ...goal, archived: false, updatedAt: new Date().toISOString() } : goal),
    }))
  }

  const removeGoal = (id: string) => {
    setData((current) => ({ ...current, goals: current.goals.filter((goal) => goal.id !== id) }))
  }

  const addCategory = () => {
    const category = newCategory.trim()
    if (!category || categories.some((item) => item.toLocaleLowerCase() === category.toLocaleLowerCase())) return
    setData((current) => ({ ...current, customCategories: [...current.customCategories, category] }))
    setNewCategory('')
  }

  const removeCategory = (category: string) => {
    if (categoryDefaults.includes(category)) return
    setData((current) => ({
      ...current,
      customCategories: current.customCategories.filter((item) => item !== category),
      goals: current.goals.map((goal) => goal.category === category
        ? { ...goal, category: 'other', updatedAt: new Date().toISOString() }
        : goal),
    }))
    if (categoryFilter === category) setCategoryFilter('all')
  }

  const openNewGoal = () => {
    setDialogGoal(null)
    setDialogOpen(true)
  }

  const openEditGoal = (goal: DailyGoal) => {
    setDialogGoal(goal)
    setDialogOpen(true)
  }

  return (
    <Box sx={styles.root}>
      <Box sx={styles.container}>
        <Box sx={styles.header}>
          <Box>
            <Typography sx={styles.title}>{t('dailyGoals.title')}</Typography>
            <Typography color="text.secondary" sx={styles.description}>{t('dailyGoals.description')}</Typography>
          </Box>
          <Box sx={styles.dateNav}>
            <IconButton aria-label={t('dailyGoals.previousDay')} onClick={() => setSelectedDate((date) => shiftDate(date, -1))}>‹</IconButton>
            <TextField onChange={(event) => setSelectedDate(event.target.value)} size="small" sx={styles.dateField} type="date" value={selectedDate} />
            <IconButton aria-label={t('dailyGoals.nextDay')} onClick={() => setSelectedDate((date) => shiftDate(date, 1))}>›</IconButton>
            {selectedDate !== todayKey() && <Button onClick={() => setSelectedDate(todayKey())} size="small">{t('dailyGoals.today')}</Button>}
          </Box>
        </Box>

        <Box sx={styles.statsGrid}>
          {[
            [t('dailyGoals.totalGoals'), dateGoals.length],
            [t('dailyGoals.completedGoals'), completedCount],
            [t('dailyGoals.inProgressGoals'), inProgressCount],
            [t('dailyGoals.pendingGoals'), pendingCount],
          ].map(([label, count]) => (
            <Box key={label} sx={styles.statCard}>
              <Typography sx={styles.statValue}>{count}</Typography>
              <Typography sx={styles.statLabel}>{label}</Typography>
            </Box>
          ))}
        </Box>

        <Card variant="outlined" sx={styles.progressCard}>
          <CardContent sx={styles.progressContent}>
            <Box sx={styles.progressHeader}>
              <Box>
                <Typography sx={styles.sectionTitle}>{t('dailyGoals.progressTitle')}</Typography>
                <Typography color="text.secondary" sx={{ fontSize: 10, mt: 0.25 }}>
                  {completedCount} / {dateGoals.length} {t('dailyGoals.doneCount')}
                </Typography>
              </Box>
              <Typography color="primary" sx={{ fontSize: 20, fontWeight: 850 }}>{completionRate}%</Typography>
            </Box>
            <LinearProgress value={completionRate} variant="determinate" sx={styles.progressBar} />
          </CardContent>
        </Card>

        <Box sx={styles.toolsRow}>
          <Box sx={styles.filters}>
            <TextField
              label={t('dailyGoals.filterStatus')}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              select
              size="small"
              sx={styles.filterField}
              value={statusFilter}
            >
              <MenuItem value="all">{t('dailyGoals.allStatuses')}</MenuItem>
              {(['pending', 'inProgress', 'completed'] as const).map((status) => <MenuItem key={status} value={status}>{t(`dailyGoals.goalStatuses.${status}`)}</MenuItem>)}
            </TextField>
            <TextField
              label={t('dailyGoals.filterCategory')}
              onChange={(event) => setCategoryFilter(event.target.value)}
              select
              size="small"
              sx={styles.filterField}
              value={categoryFilter}
            >
              <MenuItem value="all">{t('dailyGoals.allCategories')}</MenuItem>
              {categories.map((category) => <MenuItem key={category} value={category}>{t(`dailyGoals.categories.${category}`) === `dailyGoals.categories.${category}` ? category : t(`dailyGoals.categories.${category}`)}</MenuItem>)}
            </TextField>
            <TextField label={t('dailyGoals.sortBy')} onChange={(event) => setSortBy(event.target.value)} select size="small" sx={styles.filterField} value={sortBy}>
              <MenuItem value="priority">{t('dailyGoals.sortPriority')}</MenuItem>
              <MenuItem value="deadline">{t('dailyGoals.sortDeadline')}</MenuItem>
              <MenuItem value="status">{t('dailyGoals.sortStatus')}</MenuItem>
            </TextField>
            <Button onClick={() => setShowArchived((value) => !value)} size="small" variant={showArchived ? 'contained' : 'outlined'}>
              {showArchived ? t('dailyGoals.showGoals') : `${t('dailyGoals.viewArchive')} (${data.goals.filter((goal) => goal.archived).length})`}
            </Button>
          </Box>
          <Button onClick={openNewGoal} sx={neonButtonStyles} variant="contained">+ {t('dailyGoals.addButton')}</Button>
        </Box>

        {visibleGoals.length === 0 ? (
          <Typography sx={styles.empty}>{t('dailyGoals.empty')}</Typography>
        ) : (
          <Box sx={styles.goalList}>
            {visibleGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onArchive={() => archiveGoal(goal.id)}
                onDelete={() => removeGoal(goal.id)}
                onDuplicate={() => duplicateGoal(goal)}
                onEdit={() => openEditGoal(goal)}
                onMoveDate={(date) => moveGoal(goal.id, date)}
                onPriority={(priority: GoalPriority) => updatePriority(goal.id, priority)}
                onProgress={(progress) => updateProgress(goal.id, progress)}
                onRestore={() => restoreGoal(goal.id)}
                onStatus={(status: GoalStatus) => setStatus(goal.id, status)}
                now={now}
              />
            ))}
          </Box>
        )}

        <Box sx={styles.categoryControls}>
          <Typography sx={styles.categoryTitle}>{t('dailyGoals.manageCategories')}</Typography>
          <Stack direction="row" spacing={1}>
            <TextField
              onChange={(event) => setNewCategory(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addCategory() } }}
              placeholder={t('dailyGoals.newCategory')}
              size="small"
              value={newCategory}
            />
            <Button disabled={!newCategory.trim()} onClick={addCategory} size="small" variant="outlined">{t('dailyGoals.addCategory')}</Button>
          </Stack>
          {data.customCategories.length > 0 && (
            <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', mt: 1 }}>
              {data.customCategories.map((category) => (
                <Button key={category} onClick={() => removeCategory(category)} size="small" sx={{ textTransform: 'none' }} variant="text">
                  {category} ×
                </Button>
              ))}
            </Stack>
          )}
          <Box sx={styles.categoryStats}>
            {categories.map((category) => {
              const goals = dateGoals.filter((goal) => goal.category === category)
              if (!goals.length) return null
              const done = goals.filter((goal) => goal.status === 'completed').length
              const translated = t(`dailyGoals.categories.${category}`)
              return (
                <Typography key={category} sx={styles.categoryStat}>
                  {translated === `dailyGoals.categories.${category}` ? category : translated}: {done}/{goals.length}
                </Typography>
              )
            })}
          </Box>
        </Box>
        <Typography sx={styles.historyNote}>{t('dailyGoals.historyHint')}</Typography>
      </Box>

      <GoalDialog
        key={dialogGoal?.id ?? `new-${dialogOpen}`}
        categories={categories}
        defaultDueDate={selectedDate}
        goal={dialogGoal}
        onClose={() => { setDialogOpen(false); setDialogGoal(null) }}
        onSave={saveGoal}
        open={dialogOpen}
      />
    </Box>
  )
}
