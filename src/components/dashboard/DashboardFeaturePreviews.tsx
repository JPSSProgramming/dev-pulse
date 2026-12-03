import type { ReactNode } from 'react'
import { Box, Button, LinearProgress, Typography } from '@mui/material'
import type { DashboardSummary } from './types'
import { dashboardStyles as styles } from '../../styles/pages/dashboardStyles'
import { useTranslation } from '../../translation/TranslationProvider'

type PreviewCardProps = {
  route: string
  onNavigate: (page: string) => void
  children: ReactNode
}

function PreviewCard({ route, onNavigate, children }: PreviewCardProps) {
  const { t } = useTranslation()

  return (
    <Box component="article" sx={styles.previewCard}>
      <Typography component="h3" sx={styles.previewTitle}>{t(`navigation.${route}`)}</Typography>
      <Box sx={styles.previewContent}>{children}</Box>
      <Button
        aria-label={`${t('dashboard.open')} ${t(`navigation.${route}`)}`}
        onClick={() => onNavigate(route)}
        size="small"
        sx={styles.previewButton}
      >
        {t('dashboard.open')}
      </Button>
    </Box>
  )
}

export default function DashboardFeaturePreviews({
  summary,
  onNavigate,
}: {
  summary: DashboardSummary
  onNavigate: (page: string) => void
}) {
  const { t } = useTranslation()
  const focusProgress = Math.min(100, Math.round(summary.focusMinutes / summary.focusDailyGoalMinutes * 100))
  const focusProgressLabel = t('dashboard.previewFocusProgress')
    .replace('{{done}}', String(summary.focusMinutes))
    .replace('{{goal}}', String(summary.focusDailyGoalMinutes))
  let focusStatus = t('dashboard.previewFocusReady')
  if (summary.hasActiveFocusSession) {
    focusStatus = t(summary.focusSessionPaused ? 'focusMode.paused' : 'dashboard.previewFocusActive')
  }
  const latestCodeSession = summary.latestCodeSession
  const { previews } = summary

  return (
    <Box component="section" aria-label={t('dashboard.previewsTitle')}>
      <Box sx={styles.sectionHeader}>
        <Box>
          <Typography component="h2" sx={styles.sectionTitle}>{t('dashboard.previewsTitle')}</Typography>
          <Typography sx={styles.sectionSubtitle}>{t('dashboard.previewsHint')}</Typography>
        </Box>
      </Box>
      <Box sx={styles.featurePreviewsGrid}>
        <PreviewCard onNavigate={onNavigate} route="focusMode">
          <Box>
            <Typography sx={styles.previewMetric}>{focusStatus}</Typography>
            <Typography sx={styles.previewDetail}>
              {summary.hasActiveFocusSession
                ? summary.focusTaskTitle || t('focusMode.unassigned')
                : t('dashboard.previewFocusHint')}
            </Typography>
          </Box>
          <Box>
            <Typography sx={styles.previewDetail}>{focusProgressLabel}</Typography>
            <LinearProgress value={focusProgress} variant="determinate" sx={styles.previewProgress} />
          </Box>
        </PreviewCard>

        <PreviewCard onNavigate={onNavigate} route="onlineCode">
          <Box>
            <Typography sx={styles.previewMetric}>
              {latestCodeSession?.name ?? t('dashboard.previewNoCodeSession')}
            </Typography>
            <Typography sx={styles.previewDetail}>
              {latestCodeSession
                ? `${latestCodeSession.language} · ${t('dashboard.previewCodeFiles').replace('{{count}}', String(latestCodeSession.projectFiles?.length ?? 1))}`
                : t('dashboard.previewCodeHint')}
            </Typography>
          </Box>
          <Typography sx={styles.previewTag}>
            {t('dashboard.codeSessions')}: {summary.codeSessionCount}
          </Typography>
        </PreviewCard>

        <PreviewCard onNavigate={onNavigate} route="aiCodeReview">
          <Box>
            <Typography sx={styles.previewMetric}>
              {previews.latestReview?.name ?? t('dashboard.previewNoReview')}
            </Typography>
            <Typography sx={styles.previewDetail}>
              {previews.latestReview
                ? t('dashboard.previewReviewScore').replace(
                  '{{score}}',
                  previews.latestReview.score === null ? '—' : String(previews.latestReview.score),
                )
                : t('dashboard.previewReviewHint')}
            </Typography>
          </Box>
          {previews.latestReview && (
            <Typography sx={styles.previewTag}>
              {t('dashboard.previewReviewFindings')
                .replace('{{count}}', String(previews.latestReview.findingCount))
                .replace('{{high}}', String(previews.latestReview.highFindingCount))}
            </Typography>
          )}
        </PreviewCard>

        <PreviewCard onNavigate={onNavigate} route="apiTester">
          <Box>
            <Typography sx={styles.previewMetric}>
              {previews.latestApiRequest
                ? `${previews.latestApiRequest.method} ${previews.latestApiRequest.url}`
                : 'GET /api/health'}
            </Typography>
            <Typography sx={styles.previewDetail}>
              {previews.latestApiRequest
                ? t('dashboard.previewApiResult')
                  .replace('{{status}}', previews.latestApiRequest.status === null ? '—' : String(previews.latestApiRequest.status))
                  .replace('{{duration}}', String(previews.latestApiRequest.durationMs))
                : t('dashboard.previewApiHint')}
            </Typography>
          </Box>
          <Typography sx={styles.previewTag}>
            {t('dashboard.previewSavedRequests').replace('{{count}}', String(previews.savedApiRequestCount))}
          </Typography>
        </PreviewCard>

        <PreviewCard onNavigate={onNavigate} route="codeDataFormatter">
          <Typography sx={styles.previewDetail}>{t('dashboard.previewFormatterHint')}</Typography>
          <Box sx={styles.formatterPreview}>
            <Typography component="code">{'{ "status": "ready", "focus": true }'}</Typography>
            <Typography aria-hidden sx={styles.formatterArrow}>→</Typography>
            <Typography component="code">{'{\n  "status": "ready",\n  "focus": true\n}'}</Typography>
          </Box>
        </PreviewCard>

        <PreviewCard onNavigate={onNavigate} route="ai">
          <Box>
            <Typography sx={styles.previewMetric}>
              {previews.latestAiChatTitle ?? t('dashboard.previewNoAiChats')}
            </Typography>
            <Typography sx={styles.previewDetail}>
              {t('dashboard.previewAiChatCount').replace('{{count}}', String(previews.aiChatCount))}
            </Typography>
          </Box>
          <Typography sx={styles.previewTag}>{t('aiTools.localDemo')}</Typography>
        </PreviewCard>

        <PreviewCard onNavigate={onNavigate} route="appUpgrade">
          <Box>
            <Typography sx={styles.previewMetric}>
              {previews.latestUpgradeAnalysis?.projectName ?? t('dashboard.previewNoUpgrade')}
            </Typography>
            <Typography sx={styles.previewDetail}>
              {previews.latestUpgradeAnalysis
                ? t('dashboard.previewUpgradeStats')
                  .replace('{{files}}', String(previews.latestUpgradeAnalysis.fileCount))
                  .replace('{{dependencies}}', String(previews.latestUpgradeAnalysis.dependencyCount))
                  .replace('{{findings}}', String(previews.latestUpgradeAnalysis.findingCount))
                : t('dashboard.previewUpgradeHint')}
            </Typography>
          </Box>
        </PreviewCard>
      </Box>
    </Box>
  )
}
