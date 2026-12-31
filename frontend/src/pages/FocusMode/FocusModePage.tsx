import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { neonButtonStyles } from '../../styles/components/commonStyles'
import { useTranslation } from '../../translation/TranslationProvider'
import { focusModeStyles as styles } from '../../styles/pages/focusModeStyles'
import { useFocusData } from '../../components/focusMode/useFocusData'
import type { ActiveFocusSession, FocusSession, FocusTask } from '../../components/focusMode/types'

const SECOND = 1000
const MINUTE = 60 * SECOND

function elapsedMs(session: ActiveFocusSession | null, now: number) {
  if (!session) return 0
  return session.accumulatedMs + (session.paused ? 0 : Math.max(0, now - new Date(session.startedAt).getTime()))
}

function formatDuration(milliseconds: number) {
  const totalSeconds = Math.floor(Math.max(0, milliseconds) / SECOND)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

function sessionDateLabel(startedAt: string, endedAt: string, language: string) {
  const locale = language === 'uk' ? 'uk-UA' : 'en-US'
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(startedAt))
  const time = new Intl.DateTimeFormat(locale, { timeStyle: 'short' })
  return `${date} · ${time.format(new Date(startedAt))}–${time.format(new Date(endedAt))}`
}

function makeSession(taskId: string | null, taskTitle: string, durationMs: number, startedAt: string, endedAt: string): FocusSession {
  const start = new Date(startedAt)
  return {
    id: crypto.randomUUID(),
    taskId,
    taskTitle,
    startedAt: start.toISOString(),
    endedAt,
    durationMs,
  }
}

export default function FocusModePage() {
  const { t, language } = useTranslation()
  const [data, setData] = useFocusData()
  const [now, setNow] = useState(0)
  const [taskDialogOpen, setTaskDialogOpen] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [plannedMinutes, setPlannedMinutes] = useState('30')
  const [selectedTaskId, setSelectedTaskId] = useState('')
  const [manualDialogOpen, setManualDialogOpen] = useState(false)
  const [manualTaskId, setManualTaskId] = useState('')
  const [manualMinutes, setManualMinutes] = useState('25')
  const [editingSession, setEditingSession] = useState<FocusSession | null>(null)
  const [editMinutes, setEditMinutes] = useState('')
  const [dailyGoalInput, setDailyGoalInput] = useState(String(data.dailyGoalMinutes))

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  const activeDuration = elapsedMs(data.activeSession, now)
  const taskTotals = useMemo(() => {
    const totals = new Map<string, number>()
    data.sessions.forEach((session) => {
      if (session.taskId) totals.set(session.taskId, (totals.get(session.taskId) ?? 0) + session.durationMs)
    })
    if (data.activeSession?.taskId) {
      totals.set(data.activeSession.taskId, (totals.get(data.activeSession.taskId) ?? 0) + activeDuration)
    }
    return totals
  }, [activeDuration, data.activeSession, data.sessions])

  const todaySessions = useMemo(() => {
    const today = startOfDay(new Date(now))
    return data.sessions.filter((session) => new Date(session.startedAt).getTime() >= today)
  }, [data.sessions, now])
  const todayTotal = todaySessions.reduce((total, session) => total + session.durationMs, 0) + activeDuration
  const weekTotal = data.sessions.reduce((total, session) => (
    now - new Date(session.startedAt).getTime() < 7 * 86400000 ? total + session.durationMs : total
  ), 0) + activeDuration
  const monthTotal = data.sessions.reduce((total, session) => {
    const date = new Date(session.startedAt)
    const current = new Date(now)
    return date.getFullYear() === current.getFullYear() && date.getMonth() === current.getMonth()
      ? total + session.durationMs
      : total
  }, 0) + activeDuration
  const dayProgress = Math.min(100, (todayTotal / (data.dailyGoalMinutes * MINUTE)) * 100)
  const sortedSessions = [...data.sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt))

  const updateData = (updater: (current: typeof data) => typeof data) => {
    setData(updater)
  }

  const beginSession = () => {
    if (data.activeSession) return
    const task = data.tasks.find((candidate) => candidate.id === selectedTaskId) ?? null
    updateData((current) => ({
      ...current,
      activeSession: {
        taskId: task?.id ?? null,
        taskTitle: task?.title ?? t('focusMode.unassigned'),
        startedAt: new Date().toISOString(),
        accumulatedMs: 0,
        paused: false,
      },
    }))
  }

  const togglePause = () => {
    updateData((current) => {
      const active = current.activeSession
      if (!active) return current
      if (active.paused) {
        return { ...current, activeSession: { ...active, paused: false, startedAt: new Date().toISOString() } }
      }
      const accumulatedMs = elapsedMs(active, Date.now())
      return { ...current, activeSession: { ...active, accumulatedMs, paused: true } }
    })
  }

  const finishSession = () => {
    updateData((current) => {
      const active = current.activeSession
      if (!active) return current
      const durationMs = elapsedMs(active, Date.now())
      const session = durationMs > 0
        ? makeSession(active.taskId, active.taskTitle, durationMs, active.startedAt, new Date().toISOString())
        : null
      return {
        ...current,
        activeSession: null,
        sessions: session ? [...current.sessions, session] : current.sessions,
      }
    })
  }

  const switchTask = (taskId: string) => {
    const task = data.tasks.find((candidate) => candidate.id === taskId) ?? null
    if (!data.activeSession || data.activeSession.taskId === (task?.id ?? null)) return
    updateData((current) => {
      const active = current.activeSession
      if (!active) return current
      const durationMs = elapsedMs(active, Date.now())
      const completedSegment = durationMs > 0
        ? makeSession(active.taskId, active.taskTitle, durationMs, active.startedAt, new Date().toISOString())
        : null
      return {
        ...current,
        activeSession: {
          taskId: task?.id ?? null,
          taskTitle: task?.title ?? t('focusMode.unassigned'),
          startedAt: new Date().toISOString(),
          accumulatedMs: 0,
          paused: active.paused,
        },
        sessions: completedSegment ? [...current.sessions, completedSegment] : current.sessions,
      }
    })
  }

  const addTask = () => {
    const title = taskTitle.trim()
    const estimate = Number(plannedMinutes)
    if (!title || !Number.isFinite(estimate) || estimate < 0) return
    const task: FocusTask = {
      id: crypto.randomUUID(),
      title,
      plannedMinutes: estimate,
      createdAt: new Date().toISOString(),
    }
    updateData((current) => ({ ...current, tasks: [task, ...current.tasks] }))
    setTaskTitle('')
    setPlannedMinutes('30')
    setTaskDialogOpen(false)
  }

  const addManualSession = () => {
    const duration = Number(manualMinutes)
    if (!Number.isFinite(duration) || duration <= 0) return
    const task = data.tasks.find((candidate) => candidate.id === manualTaskId) ?? null
    const end = new Date()
    const start = new Date(end.getTime() - duration * MINUTE)
    const session = makeSession(task?.id ?? null, task?.title ?? t('focusMode.unassigned'), duration * MINUTE, start.toISOString(), end.toISOString())
    updateData((current) => ({ ...current, sessions: [...current.sessions, session] }))
    setManualDialogOpen(false)
  }

  const saveEditedSession = () => {
    const duration = Number(editMinutes)
    if (!editingSession || !Number.isFinite(duration) || duration <= 0) return
    updateData((current) => ({
      ...current,
      sessions: current.sessions.map((session) => session.id === editingSession.id
        ? { ...session, durationMs: duration * MINUTE, endedAt: new Date(new Date(session.startedAt).getTime() + duration * MINUTE).toISOString() }
        : session),
    }))
    setEditingSession(null)
  }

  const removeSession = (id: string) => {
    updateData((current) => ({ ...current, sessions: current.sessions.filter((session) => session.id !== id) }))
  }

  const saveDailyGoal = () => {
    const minutes = Number(dailyGoalInput)
    if (!Number.isFinite(minutes) || minutes < 1) return
    updateData((current) => ({ ...current, dailyGoalMinutes: minutes }))
  }

  return (
    <Box sx={styles.root}>
      <Box sx={styles.container}>
        <Box sx={styles.header}>
          <Box>
            <Typography sx={styles.title}>{t('focusMode.title')}</Typography>
            <Typography color="text.secondary" sx={styles.description}>{t('focusMode.description')}</Typography>
          </Box>
          <Button onClick={() => setManualDialogOpen(true)} variant="outlined" size="small">
            + {t('focusMode.addTime')}
          </Button>
        </Box>

        <Box sx={styles.grid}>
          <Stack spacing={2}>
            <Card variant="outlined" sx={styles.timerCard}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1.5}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography sx={styles.sectionTitle}>{t('focusMode.sessionTitle')}</Typography>
                    <Typography color="text.secondary" sx={styles.sectionDescription}>
                      {data.activeSession?.taskTitle ?? t('focusMode.chooseTaskHint')}
                    </Typography>
                  </Box>
                  {!data.activeSession && (
                    <TextField
                      fullWidth
                      label={t('focusMode.taskLabel')}
                      onChange={(event) => setSelectedTaskId(event.target.value)}
                      select
                      size="small"
                      sx={styles.taskChooser}
                      value={selectedTaskId}
                    >
                      <MenuItem value="">{t('focusMode.unassigned')}</MenuItem>
                      {data.tasks.map((task) => <MenuItem key={task.id} value={task.id}>{task.title}</MenuItem>)}
                    </TextField>
                  )}
                  {data.activeSession && (
                    <TextField
                      fullWidth
                      label={t('focusMode.switchTask')}
                      onChange={(event) => switchTask(event.target.value)}
                      select
                      size="small"
                      sx={styles.taskChooser}
                      value={data.activeSession.taskId ?? ''}
                    >
                      <MenuItem value="">{t('focusMode.unassigned')}</MenuItem>
                      {data.tasks.map((task) => <MenuItem key={task.id} value={task.id}>{task.title}</MenuItem>)}
                    </TextField>
                  )}
                  <Typography sx={styles.timer}>{formatDuration(activeDuration)}</Typography>
                  <Typography sx={styles.timerStatus}>
                    <Box sx={styles.statusDot(Boolean(data.activeSession && !data.activeSession.paused))} />
                    {data.activeSession
                      ? data.activeSession.paused ? t('focusMode.paused') : t('focusMode.tracking')
                      : t('focusMode.ready')}
                  </Typography>
                  <Box sx={styles.timerActions}>
                    {!data.activeSession ? (
                      <Button onClick={beginSession} sx={neonButtonStyles} variant="contained">
                        {t('focusMode.start')}
                      </Button>
                    ) : (
                      <>
                        <Button onClick={togglePause} variant="outlined">
                          {data.activeSession.paused ? t('focusMode.resume') : t('focusMode.pause')}
                        </Button>
                        <Button color="error" onClick={finishSession} variant="outlined">{t('focusMode.finish')}</Button>
                      </>
                    )}
                  </Box>
                  <Typography color="text.secondary" sx={{ fontSize: 10, textAlign: 'center' }}>
                    {t('focusMode.autoSaveHint')}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1.5}>
                  <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                    <Box>
                      <Typography sx={styles.sectionTitle}>{t('focusMode.tasksTitle')}</Typography>
                      <Typography color="text.secondary" sx={styles.sectionDescription}>{t('focusMode.tasksDescription')}</Typography>
                    </Box>
                    <Button onClick={() => setTaskDialogOpen(true)} size="small" variant="outlined">+ {t('focusMode.addTask')}</Button>
                  </Box>
                  {data.tasks.length === 0 ? (
                    <Typography sx={styles.empty}>{t('focusMode.noTasks')}</Typography>
                  ) : (
                    <Box sx={styles.taskList}>
                      {data.tasks.map((task) => {
                        const actual = taskTotals.get(task.id) ?? 0
                        const progress = task.plannedMinutes > 0
                          ? Math.min(100, actual / (task.plannedMinutes * MINUTE) * 100)
                          : actual > 0 ? 100 : 0
                        return (
                          <Box key={task.id} sx={styles.taskRow}>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography sx={styles.taskTitle}>{task.title}</Typography>
                              <Typography sx={styles.taskMeta}>
                                {t('focusMode.planned')} {formatDuration(task.plannedMinutes * MINUTE)}
                              </Typography>
                              <LinearProgress value={progress} variant="determinate" sx={styles.taskProgress} />
                            </Box>
                            <Typography sx={styles.taskTotal}>{formatDuration(actual)}</Typography>
                          </Box>
                        )
                      })}
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>

          <Stack spacing={2}>
            <Card variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1.75}>
                  <Typography sx={styles.sectionTitle}>{t('focusMode.statsTitle')}</Typography>
                  <Box sx={styles.statGrid}>
                    {[
                      [t('focusMode.today'), formatDuration(todayTotal)],
                      [t('focusMode.week'), formatDuration(weekTotal)],
                      [t('focusMode.month'), formatDuration(monthTotal)],
                    ].map(([label, value]) => (
                      <Box key={label} sx={styles.statCard}>
                        <Typography sx={styles.statValue}>{value}</Typography>
                        <Typography sx={styles.statLabel}>{label}</Typography>
                      </Box>
                    ))}
                  </Box>
                  <Divider />
                  <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                    <Box>
                      <Typography sx={styles.taskTitle}>{t('focusMode.dailyGoal')}</Typography>
                      <Typography sx={styles.taskMeta}>{formatDuration(todayTotal)} / {formatDuration(data.dailyGoalMinutes * MINUTE)}</Typography>
                    </Box>
                    <Box sx={styles.goalRow}>
                      <TextField
                        slotProps={{ htmlInput: { min: 1 } }}
                        onChange={(event) => setDailyGoalInput(event.target.value)}
                        onBlur={saveDailyGoal}
                        onKeyDown={(event) => { if (event.key === 'Enter') saveDailyGoal() }}
                        size="small"
                        sx={styles.goalField}
                        type="number"
                        value={dailyGoalInput}
                      />
                      <Typography color="text.secondary" sx={{ fontSize: 10 }}>{t('focusMode.minutes')}</Typography>
                    </Box>
                  </Box>
                  <LinearProgress value={dayProgress} variant="determinate" sx={styles.taskProgress} />
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1}>
                  <Typography sx={styles.sectionTitle}>{t('focusMode.historyTitle')}</Typography>
                  {sortedSessions.length === 0 ? (
                    <Typography sx={styles.empty}>{t('focusMode.noSessions')}</Typography>
                  ) : (
                    sortedSessions.slice(0, 10).map((session) => (
                      <Box key={session.id} sx={styles.sessionRow}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={styles.sessionTitle}>{session.taskTitle}</Typography>
                          <Typography sx={styles.sessionMeta}>{sessionDateLabel(session.startedAt, session.endedAt, language)}</Typography>
                        </Box>
                        <Typography sx={styles.sessionDuration}>{formatDuration(session.durationMs)}</Typography>
                        <Box sx={{ display: 'flex' }}>
                          <IconButton
                            aria-label={t('focusMode.editSession')}
                            onClick={() => {
                              setEditingSession(session)
                              setEditMinutes(String(Math.max(1, Math.round(session.durationMs / MINUTE))))
                            }}
                            size="small"
                          >✎</IconButton>
                          <IconButton aria-label={t('focusMode.deleteSession')} onClick={() => removeSession(session.id)} size="small">×</IconButton>
                        </Box>
                      </Box>
                    ))
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Box>
      </Box>

      <Dialog fullWidth maxWidth="xs" onClose={() => setTaskDialogOpen(false)} open={taskDialogOpen}>
        <DialogTitle>{t('focusMode.addTaskTitle')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField autoFocus fullWidth label={t('focusMode.taskName')} onChange={(event) => setTaskTitle(event.target.value)} value={taskTitle} />
            <TextField fullWidth slotProps={{ htmlInput: { min: 0 } }} label={t('focusMode.plannedMinutes')} onChange={(event) => setPlannedMinutes(event.target.value)} type="number" value={plannedMinutes} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setTaskDialogOpen(false)}>{t('focusMode.cancel')}</Button>
          <Button disabled={!taskTitle.trim()} onClick={addTask} sx={neonButtonStyles} variant="contained">{t('focusMode.addTask')}</Button>
        </DialogActions>
      </Dialog>

      <Dialog fullWidth maxWidth="xs" onClose={() => setManualDialogOpen(false)} open={manualDialogOpen}>
        <DialogTitle>{t('focusMode.manualEntryTitle')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField fullWidth label={t('focusMode.taskLabel')} onChange={(event) => setManualTaskId(event.target.value)} select value={manualTaskId}>
              <MenuItem value="">{t('focusMode.unassigned')}</MenuItem>
              {data.tasks.map((task) => <MenuItem key={task.id} value={task.id}>{task.title}</MenuItem>)}
            </TextField>
            <TextField autoFocus fullWidth slotProps={{ htmlInput: { min: 1 } }} label={t('focusMode.durationMinutes')} onChange={(event) => setManualMinutes(event.target.value)} type="number" value={manualMinutes} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setManualDialogOpen(false)}>{t('focusMode.cancel')}</Button>
          <Button disabled={!Number(manualMinutes)} onClick={addManualSession} sx={neonButtonStyles} variant="contained">{t('focusMode.saveEntry')}</Button>
        </DialogActions>
      </Dialog>

      <Dialog fullWidth maxWidth="xs" onClose={() => setEditingSession(null)} open={Boolean(editingSession)}>
        <DialogTitle>{t('focusMode.editSession')}</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth slotProps={{ htmlInput: { min: 1 } }} label={t('focusMode.durationMinutes')} onChange={(event) => setEditMinutes(event.target.value)} sx={{ mt: 1 }} type="number" value={editMinutes} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setEditingSession(null)}>{t('focusMode.cancel')}</Button>
          <Button disabled={!Number(editMinutes)} onClick={saveEditedSession} sx={neonButtonStyles} variant="contained">{t('focusMode.saveEntry')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
