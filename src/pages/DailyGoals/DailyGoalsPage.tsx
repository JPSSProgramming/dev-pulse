import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Divider,
  IconButton,
  LinearProgress,
  Stack,
  SvgIcon,
  TextField,
  Typography,
} from '@mui/material'
import SpringDropdown from '../../components/dailyGoals/SpringDropdown'
import { useTranslation } from '../../translation/TranslationProvider'

type Goal = {
  id: number
  titleKey?: string
  title?: string
  completed: boolean
}

type GoalFilter = 'all' | 'active' | 'completed'

const initialGoals: Goal[] = [
  { id: 1, titleKey: 'dailyGoals.items.reviewTasks', completed: true },
  { id: 2, titleKey: 'dailyGoals.items.learnSpring', completed: false },
  { id: 3, titleKey: 'dailyGoals.items.buildUi', completed: false },
]

export default function DailyGoalsPage() {
  const { t } = useTranslation()
  const [goals, setGoals] = useState<Goal[]>(() => {
    try {
      const saved = localStorage.getItem('devpulse-daily-goals')
      return saved ? JSON.parse(saved) as Goal[] : initialGoals
    } catch {
      return initialGoals
    }
  })
  const [newGoal, setNewGoal] = useState('')
  const [filter, setFilter] = useState<GoalFilter>('all')

  useEffect(() => {
    localStorage.setItem('devpulse-daily-goals', JSON.stringify(goals))
  }, [goals])

  const completedCount = goals.filter((goal) => goal.completed).length
  const progress = goals.length === 0 ? 0 : Math.round((completedCount / goals.length) * 100)
  const visibleGoals = useMemo(
    () => goals.filter((goal) => filter === 'all' || (filter === 'completed' ? goal.completed : !goal.completed)),
    [filter, goals],
  )

  const addGoal = () => {
    const title = newGoal.trim()
    if (!title) return

    setGoals((currentGoals) => [...currentGoals, { id: Date.now(), title, completed: false }])
    setNewGoal('')
  }

  const toggleGoal = (id: number) => {
    setGoals((currentGoals) =>
      currentGoals.map((goal) => (goal.id === id ? { ...goal, completed: !goal.completed } : goal)),
    )
  }

  const removeGoal = (id: number) => {
    setGoals((currentGoals) => currentGoals.filter((goal) => goal.id !== id))
  }

  return (
    <Box sx={{ minHeight: '100vh', px: { xs: 2.5, sm: 4, md: 6 }, py: { xs: 3, md: 6 } }}>
      <Box sx={{ maxWidth: 1040, mx: 'auto' }}>
        <Typography sx={{ fontSize: { xs: 28, md: 34 }, fontWeight: 700, letterSpacing: '-0.03em', mb: 1 }}>
          {t('dailyGoals.title')}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: { xs: 3, md: 4 } }}>
          {t('dailyGoals.description')}
        </Typography>

        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { md: 'minmax(0, 1fr) 300px' } }}>
          <Card variant="outlined" sx={{ borderColor: 'divider', borderRadius: 3 }}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Stack spacing={2.5}>
                <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <Box>
                    <Typography sx={{ fontSize: 18, fontWeight: 700 }}>{t('dailyGoals.todayTitle')}</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 13, mt: 0.5 }}>
                      {t('dailyGoals.todayDescription')}
                    </Typography>
                  </Box>
                  <Typography color="primary" sx={{ fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {completedCount}/{goals.length}
                  </Typography>
                </Box>

                <Box
                  component="form"
                  onSubmit={(event) => {
                    event.preventDefault()
                    addGoal()
                  }}
                  sx={{ display: 'flex', gap: 1 }}
                >
                  <TextField
                    fullWidth
                    onChange={(event) => setNewGoal(event.target.value)}
                    placeholder={t('dailyGoals.addPlaceholder')}
                    size="small"
                    value={newGoal}
                  />
                  <Button disabled={!newGoal.trim()} type="submit" variant="contained">
                    {t('dailyGoals.addButton')}
                  </Button>
                </Box>

                <Stack direction="row" spacing={0.75}>
                  {(['all', 'active', 'completed'] as GoalFilter[]).map((filterOption) => (
                    <Button
                      key={filterOption}
                      onClick={() => setFilter(filterOption)}
                      size="small"
                      sx={{ borderRadius: 2, fontSize: 12, minWidth: 0, px: 1.5 }}
                      variant={filter === filterOption ? 'contained' : 'text'}
                    >
                      {t(`dailyGoals.filters.${filterOption}`)}
                    </Button>
                  ))}
                </Stack>

                <Divider />
                <Stack spacing={0.5}>
                  {visibleGoals.length === 0 ? (
                    <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                      {t('dailyGoals.empty')}
                    </Typography>
                  ) : visibleGoals.map((goal) => (
                    <Box
                      key={goal.id}
                      sx={{
                        alignItems: 'center',
                        borderRadius: 2,
                        display: 'flex',
                        gap: 1,
                        minHeight: 52,
                        px: 0.5,
                        '&:hover': { backgroundColor: 'action.hover' },
                      }}
                    >
                      <Checkbox checked={goal.completed} color="primary" onChange={() => toggleGoal(goal.id)} sx={{ p: 1 }} />
                      <Typography
                        sx={{
                          color: goal.completed ? 'text.secondary' : 'text.primary',
                          flex: 1,
                          fontSize: 14,
                          textDecoration: goal.completed ? 'line-through' : 'none',
                        }}
                      >
                        {goal.titleKey ? t(goal.titleKey) : goal.title}
                      </Typography>
                      <IconButton aria-label={t('dailyGoals.remove')} onClick={() => removeGoal(goal.id)} size="small">
                        <SvgIcon sx={{ fontSize: 18 }}>
                          <path d="M7 21a2 2 0 0 1-2-2V7h14v12a2 2 0 0 1-2 2H7ZM8 9v9h2V9H8Zm6 0v9h2V9h-2ZM18 4h-3l-1-1h-4L9 4H6v2h12V4Z" />
                        </SvgIcon>
                      </IconButton>
                    </Box>
                  ))}
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderColor: 'divider', borderRadius: 3 }}>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack spacing={2}>
                  <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
                    <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{t('dailyGoals.progressTitle')}</Typography>
                    <Typography color="primary" sx={{ fontSize: 20, fontWeight: 700 }}>{progress}%</Typography>
                  </Box>
                  <LinearProgress value={progress} variant="determinate" sx={{ borderRadius: 4, height: 8 }} />
                  <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                    {t('dailyGoals.progressDescription')}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderColor: 'divider', borderRadius: 3 }}>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack spacing={2}>
                  <Box>
                    <Typography sx={{ fontSize: 16, fontWeight: 700, mb: 0.5 }}>{t('dailyGoals.focusTitle')}</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                      {t('dailyGoals.focusDescription')}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography sx={{ color: 'text.secondary', fontSize: 12, fontWeight: 700, mb: 0.75 }}>
                      {t('dailyGoals.statusLabel')}
                    </Typography>
                    <SpringDropdown />
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Box>
      </Box>
    </Box>
  )
}
