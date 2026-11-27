import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import SpringDropdown from '../../components/dailyGoals/SpringDropdown'
import SegmentedControl from '../../components/dailyGoals/SegmentedControl'
import AnimatedCheckboxList from '../../components/dailyGoals/AnimatedCheckboxList'
import { useTranslation } from '../../translation/TranslationProvider'
import { dailyGoalsStyles } from '../../styles/pages/pageStyles'
import { neonButtonStyles } from '../../styles/components/commonStyles'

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
    <Box sx={dailyGoalsStyles.root}>
      <Box sx={dailyGoalsStyles.container}>
        <Typography sx={dailyGoalsStyles.title}>
          {t('dailyGoals.title')}
        </Typography>
        <Typography color="text.secondary" sx={dailyGoalsStyles.description}>
          {t('dailyGoals.description')}
        </Typography>

        <Box sx={dailyGoalsStyles.grid}>
          <Card variant="outlined" sx={dailyGoalsStyles.card}>
            <CardContent sx={dailyGoalsStyles.cardContent}>
              <Stack spacing={2.5}>
                <Box sx={dailyGoalsStyles.headerRow}>
                  <Box>
                    <Typography sx={dailyGoalsStyles.sectionTitle}>{t('dailyGoals.todayTitle')}</Typography>
                    <Typography color="text.secondary" sx={dailyGoalsStyles.sectionDescription}>
                      {t('dailyGoals.todayDescription')}
                    </Typography>
                  </Box>
                  <Typography color="primary" sx={dailyGoalsStyles.count}>
                    {completedCount}/{goals.length}
                  </Typography>
                </Box>

                <Box
                  component="form"
                  onSubmit={(event) => {
                    event.preventDefault()
                    addGoal()
                  }}
                  sx={dailyGoalsStyles.addForm}
                >
                  <TextField
                    fullWidth
                    onChange={(event) => setNewGoal(event.target.value)}
                    placeholder={t('dailyGoals.addPlaceholder')}
                    size="small"
                    value={newGoal}
                  />
                  <Button disabled={!newGoal.trim()} sx={neonButtonStyles} type="submit" variant="contained">
                    {t('dailyGoals.addButton')}
                  </Button>
                </Box>

                <SegmentedControl
                  ariaLabel={t('dailyGoals.filterLabel')}
                  onChange={(index) => setFilter((['all', 'active', 'completed'] as GoalFilter[])[index])}
                  options={(['all', 'active', 'completed'] as GoalFilter[]).map((filterOption) => t(`dailyGoals.filters.${filterOption}`))}
                  selectedIndex={(['all', 'active', 'completed'] as GoalFilter[]).indexOf(filter)}
                />

                <Divider />
                {visibleGoals.length === 0 ? (
                  <Typography color="text.secondary" sx={dailyGoalsStyles.empty}>
                    {t('dailyGoals.empty')}
                  </Typography>
                ) : (
                  <AnimatedCheckboxList
                    countLabel={`${t('dailyGoals.todayTitle')}|${t('dailyGoals.doneCount')}`}
                    items={visibleGoals.map((goal) => ({
                      checked: goal.completed,
                      id: goal.id,
                      label: goal.titleKey ? t(goal.titleKey) : goal.title ?? '',
                    }))}
                    onRemove={removeGoal}
                    onToggle={toggleGoal}
                    removeLabel={t('dailyGoals.remove')}
                  />
                )}
              </Stack>
            </CardContent>
          </Card>

          <Stack spacing={2.5}>
            <Card variant="outlined" sx={dailyGoalsStyles.card}>
              <CardContent sx={dailyGoalsStyles.cardContent}>
                <Stack spacing={2}>
                  <Box sx={dailyGoalsStyles.headerRow}>
                    <Typography sx={dailyGoalsStyles.progressTitle}>{t('dailyGoals.progressTitle')}</Typography>
                    <Typography color="primary" sx={dailyGoalsStyles.progressValue}>{progress}%</Typography>
                  </Box>
                  <LinearProgress value={progress} variant="determinate" sx={dailyGoalsStyles.progressBar} />
                  <Typography color="text.secondary" sx={dailyGoalsStyles.progressDescription}>
                    {t('dailyGoals.progressDescription')}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={dailyGoalsStyles.card}>
              <CardContent sx={dailyGoalsStyles.cardContent}>
                <Stack spacing={2}>
                  <Box>
                    <Typography sx={dailyGoalsStyles.progressTitle}>{t('dailyGoals.focusTitle')}</Typography>
                    <Typography color="text.secondary" sx={dailyGoalsStyles.focusDescription}>
                      {t('dailyGoals.focusDescription')}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography sx={[dailyGoalsStyles.statusLabel, { color: 'text.secondary' }]}>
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
