import {
  Box,
  Button,
  IconButton,
  LinearProgress,
  SvgIcon,
  Typography,
} from '@mui/material'
import { useDashboardData } from '../../components/dashboard/useDashboardData'
import ProductivityPanel from '../../components/dashboard/ProductivityPanel'
import DashboardFeaturePreviews from '../../components/dashboard/DashboardFeaturePreviews'
import { useTranslation } from '../../translation/TranslationProvider'
import { dashboardStyles as styles } from '../../styles/pages/dashboardStyles'

function greetingKey(hour: number) {
  if (hour < 12) return 'goodMorning'
  if (hour < 18) return 'goodAfternoon'
  return 'goodEvening'
}

function DashboardIcon({ kind }: { kind: 'goals' | 'focus' | 'workspace' | 'code' | 'next' | 'play' | 'check' | 'document' }) {
  const paths = {
    goals: 'M19 3h-1V1h-2v2H8V1H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm0 16H5V8h14v11Zm-9-2-3-3 1.4-1.4L10 14.2l4.6-4.6L16 11l1.4 1.4-7.4 7.4Z',
    focus: 'M15 1H9v2h6V1Zm-1 12h-2V7h2v6Zm6.03-6.39-1.42 1.42A7.96 7.96 0 0 1 21 13a8 8 0 1 1-8-8c1.1 0 2.13.23 3.07.62l1.45-1.45A9.93 9.93 0 0 0 13 3a10 10 0 1 0 10 10c0-2.76-1.12-5.26-2.97-7.07Z',
    workspace: 'M10 4H2v16h20V6H12l-2-2Zm10 14H4V8h16v10ZM6 10h12v2H6v-2Zm0 4h8v2H6v-2Z',
    code: 'm8 7-5 5 5 5 1.4-1.4L5.8 12l3.6-3.6L8 7Zm8 0-1.4 1.4 3.6 3.6-3.6 3.6L16 17l5-5-5-5ZM13.5 5l-3 14h2l3-14h-2Z',
    next: 'M10 6 8.6 7.4 13.2 12l-4.6 4.6L10 18l6-6-6-6Z',
    play: 'M8 5v14l11-7L8 5Z',
    check: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-2 15-5-5 1.4-1.4L10 14.2l6.6-6.6L18 9l-8 8Z',
    document: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 2 4 4h-4V4ZM6 20V4h6v6h6v10H6Zm2-8h8v2H8v-2Zm0 4h8v2H8v-2Z',
  } satisfies Record<string, string>
  return <SvgIcon><path d={paths[kind]} /></SvgIcon>
}

function formatDate(date: Date, language: string) {
  return new Intl.DateTimeFormat(language === 'uk' ? 'uk-UA' : 'en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

function formatTime(minutes: number, t: (key: string) => string) {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  if (hours === 0) return t('dashboard.minutesValue').replace('{{count}}', String(remainingMinutes))
  return t('dashboard.hoursMinutesValue')
    .replace('{{hours}}', String(hours))
    .replace('{{minutes}}', String(remainingMinutes))
}

export default function DashboardPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const { summary, setGoalStatus } = useDashboardData()
  const { t, language } = useTranslation()
  const activeGoals = summary.todayGoals.filter((goal) => goal.status !== 'completed')
  const topGoals = [...activeGoals, ...summary.todayGoals.filter((goal) => goal.status === 'completed')].slice(0, 4)
  const currentDate = new Date()

  return (
    <Box sx={styles.root}>
      <Box sx={styles.container}>
        <Box sx={styles.header}>
          <Box>
            <Typography sx={styles.greeting}>{t(`dashboard.${greetingKey(currentDate.getHours())}`)}</Typography>
            <Typography sx={styles.date}>{formatDate(currentDate, language)}</Typography>
          </Box>
          <Button
            onClick={() => onNavigate('focusMode')}
            startIcon={<DashboardIcon kind={summary.hasActiveFocusSession ? 'focus' : 'play'} />}
            sx={styles.focusButton}
            variant="contained"
          >
            {summary.hasActiveFocusSession ? t('dashboard.resumeFocus') : t('dashboard.startFocus')}
          </Button>
        </Box>

        <Box sx={styles.statsGrid}>
          {[
            { label: t('dashboard.goalsDone'), value: `${summary.completedGoals}/${summary.todayGoals.length}`, icon: <DashboardIcon kind="goals" /> },
            { label: t('dashboard.focusToday'), value: formatTime(summary.focusMinutes, t), icon: <DashboardIcon kind="focus" /> },
            { label: t('dashboard.workspaceDocs'), value: summary.documentCount, icon: <DashboardIcon kind="workspace" /> },
            { label: t('dashboard.codeSessions'), value: summary.codeSessionCount, icon: <DashboardIcon kind="code" /> },
          ].map((item) => (
            <Box key={item.label} sx={styles.statCard}>
              <Box sx={styles.statIcon}>{item.icon}</Box>
              <Typography sx={styles.statValue}>{item.value}</Typography>
              <Typography sx={styles.statLabel}>{item.label}</Typography>
            </Box>
          ))}
        </Box>

        <ProductivityPanel
          days={summary.productivityDays}
          focusMinutes={summary.focusMinutes}
          goalCount={summary.todayGoals.length}
          productivity={summary.productivity}
        />

        <Box sx={styles.contentGrid}>
          <Box sx={styles.sectionCard}>
            <Box sx={styles.sectionHeader}>
              <Box>
                <Typography sx={styles.sectionTitle}>{t('dashboard.todayGoals')}</Typography>
                <Typography sx={styles.sectionSubtitle}>
                  {t('dashboard.goalsSummary')
                    .replace('{{completed}}', String(summary.completedGoals))
                    .replace('{{total}}', String(summary.todayGoals.length))}
                </Typography>
              </Box>
              <Button endIcon={<DashboardIcon kind="next" />} onClick={() => onNavigate('dailyGoals')} size="small">{t('dashboard.viewAll')}</Button>
            </Box>
            {topGoals.length === 0 ? (
              <Box sx={styles.emptyState}>
                <DashboardIcon kind="goals" />
                <Typography>{t('dashboard.noGoals')}</Typography>
                <Button onClick={() => onNavigate('dailyGoals')} size="small">{t('dashboard.planGoals')}</Button>
              </Box>
            ) : (
              <Box sx={styles.goalList}>
                {topGoals.map((goal) => (
                  <Box key={goal.id} sx={styles.goalItem}>
                    <IconButton
                      aria-label={t(goal.status === 'completed' ? 'dashboard.reopenGoal' : 'dashboard.completeGoal')}
                      onClick={() => setGoalStatus(goal.id, goal.status === 'completed' ? 'pending' : 'completed')}
                      size="small"
                      sx={styles.goalCheck}
                    >
                      {goal.status === 'completed' ? <DashboardIcon kind="check" /> : <DashboardIcon kind="goals" />}
                    </IconButton>
                    <Box sx={styles.goalText}>
                      <Typography sx={goal.status === 'completed' ? styles.goalCompleteTitle : styles.goalTitle}>{goal.titleKey ? t(goal.titleKey) : goal.title}</Typography>
                      <Typography sx={styles.goalMeta}>{t(`dailyGoals.priorities.${goal.priority}`)} · {goal.currentProgress}/{goal.target}</Typography>
                    </Box>
                    <Box sx={styles.goalProgressWrap}>
                      <Typography sx={styles.goalPercent}>{Math.min(100, Math.round(goal.currentProgress / goal.target * 100))}%</Typography>
                      <LinearProgress value={Math.min(100, goal.currentProgress / goal.target * 100)} variant="determinate" sx={styles.goalProgress} />
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Box>

          <Box sx={styles.sectionCard}>
            <Box sx={styles.sectionHeader}>
              <Box>
                <Typography sx={styles.sectionTitle}>{t('dashboard.recentWorkspace')}</Typography>
                <Typography sx={styles.sectionSubtitle}>{t('dashboard.recentWorkspaceHint')}</Typography>
              </Box>
              <Button endIcon={<DashboardIcon kind="next" />} onClick={() => onNavigate('developerKnowledgeBase')} size="small">{t('dashboard.viewAll')}</Button>
            </Box>
            {summary.recentDocuments.length === 0 ? (
              <Box sx={styles.emptyState}>
                <DashboardIcon kind="document" />
                <Typography>{t('dashboard.noDocuments')}</Typography>
                <Button onClick={() => onNavigate('developerKnowledgeBase')} size="small">{t('dashboard.openWorkspace')}</Button>
              </Box>
            ) : (
              <Box sx={styles.documentList}>
                {summary.recentDocuments.map((document) => (
                  <Box key={document.id} sx={styles.documentItem}>
                    <Box sx={styles.documentIcon}><DashboardIcon kind="document" /></Box>
                    <Box sx={styles.documentText}>
                      <Typography sx={styles.documentTitle}>{document.title}</Typography>
                      <Typography sx={styles.documentMeta}>{document.type} · {new Intl.DateTimeFormat(language === 'uk' ? 'uk-UA' : 'en-US', { month: 'short', day: 'numeric' }).format(new Date(document.updatedAt))}</Typography>
                    </Box>
                    <Box sx={styles.documentArrow}><DashboardIcon kind="next" /></Box>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Box>

        <DashboardFeaturePreviews onNavigate={onNavigate} summary={summary} />
      </Box>
    </Box>
  )
}
