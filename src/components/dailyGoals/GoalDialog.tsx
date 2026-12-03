import { useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import type { DailyGoal, GoalCategory, GoalPriority, GoalStatus } from './types'
import { todayKey } from './useDailyGoals'
import { neonButtonStyles } from '../../styles/components/commonStyles'
import { useTranslation } from '../../translation/TranslationProvider'

export type GoalDraft = Omit<DailyGoal, 'id' | 'createdAt' | 'updatedAt' | 'completedAt' | 'archived' | 'statusHistory'>

type Props = {
  open: boolean
  goal: DailyGoal | null
  defaultDueDate: string
  categories: string[]
  onClose: () => void
  onSave: (draft: GoalDraft) => void
}

function toLocalDateTime(value: string) {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export default function GoalDialog({ open, goal, defaultDueDate, categories, onClose, onSave }: Props) {
  const { t } = useTranslation()
  const [title, setTitle] = useState(goal?.titleKey ? t(goal.titleKey) : goal?.title ?? '')
  const [description, setDescription] = useState(goal?.description ?? '')
  const [dueDate, setDueDate] = useState(goal?.dueDate ?? defaultDueDate ?? todayKey())
  const [deadline, setDeadline] = useState(toLocalDateTime(goal?.deadline ?? ''))
  const [priority, setPriority] = useState<GoalPriority>(goal?.priority ?? 'medium')
  const [category, setCategory] = useState<GoalCategory>(goal?.category ?? 'code')
  const [status, setStatus] = useState<GoalStatus>(goal?.status ?? 'pending')
  const [target, setTarget] = useState(String(goal?.target ?? 1))
  const [currentProgress, setCurrentProgress] = useState(String(goal?.currentProgress ?? 0))

  const save = () => {
    const targetValue = Math.max(1, Number(target) || 1)
    const progressValue = Math.max(0, Math.min(Number(currentProgress) || 0, targetValue))
    const resolvedStatus = progressValue >= targetValue ? 'completed' : status
    onSave({
      title: title.trim(),
      description: description.trim(),
      dueDate,
      deadline: deadline ? new Date(deadline).toISOString() : '',
      priority,
      category,
      status: resolvedStatus,
      target: targetValue,
      currentProgress: progressValue,
    })
  }

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open={open}>
      <DialogTitle>{goal ? t('dailyGoals.editGoal') : t('dailyGoals.createGoal')}</DialogTitle>
      <DialogContent>
        <Stack spacing={1.75} sx={{ pt: 1 }}>
          <TextField autoFocus fullWidth label={t('dailyGoals.goalName')} onChange={(event) => setTitle(event.target.value)} value={title} />
          <TextField fullWidth label={t('dailyGoals.goalDescription')} minRows={2} multiline onChange={(event) => setDescription(event.target.value)} value={description} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField fullWidth label={t('dailyGoals.dueDate')} onChange={(event) => setDueDate(event.target.value)} type="date" slotProps={{ inputLabel: { shrink: true } }} value={dueDate} />
            <TextField fullWidth label={t('dailyGoals.deadline')} onChange={(event) => setDeadline(event.target.value)} type="datetime-local" slotProps={{ inputLabel: { shrink: true } }} value={deadline} />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField fullWidth label={t('dailyGoals.priority')} onChange={(event) => setPriority(event.target.value as GoalPriority)} select value={priority}>
              {(['low', 'medium', 'high'] as const).map((value) => <MenuItem key={value} value={value}>{t(`dailyGoals.priorities.${value}`)}</MenuItem>)}
            </TextField>
            <TextField fullWidth label={t('dailyGoals.category')} onChange={(event) => setCategory(event.target.value)} select value={category}>
              {categories.map((value) => <MenuItem key={value} value={value}>{t(`dailyGoals.categories.${value}`) === `dailyGoals.categories.${value}` ? value : t(`dailyGoals.categories.${value}`)}</MenuItem>)}
            </TextField>
            <TextField fullWidth label={t('dailyGoals.statusLabel')} onChange={(event) => setStatus(event.target.value as GoalStatus)} select value={status}>
              {(['pending', 'inProgress', 'completed'] as const).map((value) => <MenuItem key={value} value={value}>{t(`dailyGoals.goalStatuses.${value}`)}</MenuItem>)}
            </TextField>
          </Stack>
          <Stack direction="row" spacing={1}>
            <TextField fullWidth slotProps={{ htmlInput: { min: 1 } }} label={t('dailyGoals.target')} onChange={(event) => setTarget(event.target.value)} type="number" value={target} />
            <TextField fullWidth slotProps={{ htmlInput: { min: 0 } }} label={t('dailyGoals.currentProgress')} onChange={(event) => setCurrentProgress(event.target.value)} type="number" value={currentProgress} />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>{t('dailyGoals.cancel')}</Button>
        <Button disabled={!title.trim()} onClick={save} sx={neonButtonStyles} variant="contained">{t('dailyGoals.save')}</Button>
      </DialogActions>
    </Dialog>
  )
}
