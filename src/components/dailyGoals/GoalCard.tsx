import { useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Chip,
  IconButton,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import type { DailyGoal, GoalPriority, GoalStatus } from './types'
import { useTranslation } from '../../translation/TranslationProvider'
import { dailyGoalCardStyles as styles } from '../../styles/components/dailyGoalCardStyles'

type Props = {
  goal: DailyGoal
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
  onArchive: () => void
  onRestore: () => void
  onStatus: (status: GoalStatus) => void
  onProgress: (progress: number) => void
  onPriority: (priority: GoalPriority) => void
  onMoveDate: (date: string) => void
  now: number
}

function deadlineLabel(value: string, language: string) {
  if (!value) return ''
  const locale = language === 'uk' ? 'uk-UA' : 'en-US'
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export default function GoalCard({
  goal,
  onEdit,
  onDuplicate,
  onDelete,
  onArchive,
  onRestore,
  onStatus,
  onProgress,
  onPriority,
  onMoveDate,
  now,
}: Props) {
  const { t, language } = useTranslation()
  const [progressInput, setProgressInput] = useState(String(goal.currentProgress))
  const progressPercent = Math.min(100, Math.round((goal.currentProgress / goal.target) * 100))
  const overdue = Boolean(now && goal.deadline && goal.status !== 'completed' && new Date(goal.deadline).getTime() < now)
  const statusColor = goal.status === 'completed' ? 'success' : goal.status === 'inProgress' ? 'warning' : 'default'

  return (
    <Card variant="outlined" sx={styles.card}>
      <CardContent sx={styles.content}>
        <Box sx={styles.main}>
          <Box sx={styles.heading}>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography sx={styles.title}>{goal.titleKey ? t(goal.titleKey) : goal.title}</Typography>
              {goal.description && <Typography sx={styles.description}>{goal.description}</Typography>}
            </Box>
            <Stack direction="row" spacing={0.25}>
              <IconButton aria-label={t('dailyGoals.edit')} onClick={onEdit} size="small">✎</IconButton>
              <IconButton aria-label={t('dailyGoals.duplicate')} onClick={onDuplicate} size="small">⧉</IconButton>
              {goal.status === 'completed' && !goal.archived && <IconButton aria-label={t('dailyGoals.archive')} onClick={onArchive} size="small">▣</IconButton>}
              {goal.archived && <IconButton aria-label={t('dailyGoals.restore')} onClick={onRestore} size="small">↶</IconButton>}
              <IconButton aria-label={t('dailyGoals.remove')} onClick={onDelete} size="small">×</IconButton>
            </Stack>
          </Box>

          <Box sx={styles.metadata}>
            <Chip
              color={statusColor}
              label={t(`dailyGoals.goalStatuses.${goal.status}`)}
              size="small"
              sx={styles.chip}
            />
            <Chip label={t(`dailyGoals.categories.${goal.category}`) === `dailyGoals.categories.${goal.category}` ? goal.category : t(`dailyGoals.categories.${goal.category}`)} size="small" sx={styles.chip} />
            <Chip label={t(`dailyGoals.priorities.${goal.priority}`)} size="small" sx={styles.priority(goal.priority)} />
            {goal.deadline && (
              <Typography sx={{ ...styles.metaText, color: overdue ? 'error.main' : 'text.secondary' }}>
                {overdue ? `${t('dailyGoals.overdue')} · ` : ''}{deadlineLabel(goal.deadline, language)}
              </Typography>
            )}
            {goal.updatedAt && <Typography sx={styles.metaText}>{t('dailyGoals.updated')} {deadlineLabel(goal.updatedAt, language)}</Typography>}
            {goal.statusHistory.length > 1 && <Typography sx={styles.metaText}>{t('dailyGoals.statusChanges')}: {goal.statusHistory.length - 1}</Typography>}
          </Box>

          <Box sx={styles.progressRow}>
            <LinearProgress color={goal.status === 'completed' ? 'success' : 'primary'} value={progressPercent} variant="determinate" sx={styles.progressBar} />
            <Typography sx={styles.progressText}>{progressPercent}%</Typography>
            <Typography sx={styles.metaText}>{goal.currentProgress}/{goal.target}</Typography>
            <TextField
              aria-label={t('dailyGoals.currentProgress')}
              onBlur={() => {
                const nextProgress = Math.max(0, Math.min(goal.target, Number(progressInput) || 0))
                setProgressInput(String(nextProgress))
                if (nextProgress !== goal.currentProgress) onProgress(nextProgress)
              }}
              onChange={(event) => setProgressInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }}
              size="small"
              sx={styles.progressInput}
              type="number"
              value={progressInput}
            />
          </Box>

          <Box sx={styles.footer}>
            <TextField
              aria-label={t('dailyGoals.statusLabel')}
              onChange={(event) => onStatus(event.target.value as GoalStatus)}
              select
              size="small"
              sx={styles.statusSelect}
              value={goal.status}
            >
              {(['pending', 'inProgress', 'completed'] as const).map((status) => (
                <MenuItem key={status} value={status}>{t(`dailyGoals.goalStatuses.${status}`)}</MenuItem>
              ))}
            </TextField>
            <TextField
              aria-label={t('dailyGoals.priority')}
              onChange={(event) => onPriority(event.target.value as GoalPriority)}
              select
              size="small"
              sx={styles.prioritySelect}
              value={goal.priority}
            >
              {(['low', 'medium', 'high'] as const).map((priority) => (
                <MenuItem key={priority} value={priority}>{t(`dailyGoals.priorities.${priority}`)}</MenuItem>
              ))}
            </TextField>
            <TextField
              aria-label={t('dailyGoals.moveToDate')}
              onChange={(event) => onMoveDate(event.target.value)}
              size="small"
              sx={styles.dateSelect}
              type="date"
              value={goal.dueDate}
            />
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}
