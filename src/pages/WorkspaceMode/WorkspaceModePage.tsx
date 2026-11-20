import { Card, CardContent, Stack, Typography } from '@mui/material'
import HoldToPublish from '../../components/holdToPublish/HoldToPublish'
import { useTranslation } from '../../translation/TranslationProvider'
import { workspaceStyles } from '../../styles/pages/pageStyles'

type WorkspaceModePageProps = {
  mode: 'onlineCode' | 'aiCodeReview'
}

export default function WorkspaceModePage({ mode }: WorkspaceModePageProps) {
  const { t } = useTranslation()
  const copy = mode === 'onlineCode'
    ? { title: t('workspace.onlineCodeTitle'), description: t('workspace.onlineCodeDescription'), label: t('workspace.runButton'), completed: t('workspace.runCompleted') }
    : { title: t('workspace.aiCodeReviewTitle'), description: t('workspace.aiCodeReviewDescription'), label: t('workspace.reviewButton'), completed: t('workspace.reviewCompleted') }

  return (
    <Stack spacing={3} sx={workspaceStyles.root}>
      <Stack spacing={1}>
        <Typography sx={workspaceStyles.title}>{copy.title}</Typography>
        <Typography color="text.secondary">{copy.description}</Typography>
      </Stack>
      <Card variant="outlined" sx={workspaceStyles.card}>
        <CardContent sx={workspaceStyles.cardContent}>
          <HoldToPublish completedLabel={copy.completed} label={copy.label} />
        </CardContent>
      </Card>
    </Stack>
  )
}
