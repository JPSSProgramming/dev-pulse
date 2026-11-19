import { Stack, Typography } from '@mui/material'
import PromptBox from '../../components/promptBox/PromptBox'
import { useTranslation } from '../../translation/TranslationProvider'
import { aiToolsStyles } from '../../styles/pages/pageStyles'

export default function AiToolsPage() {
  const { t } = useTranslation()

  return (
    <Stack spacing={1} sx={aiToolsStyles.root}>
      <Typography sx={aiToolsStyles.title}>
        {t('aiTools.title')}
      </Typography>
      <Typography color="text.secondary">{t('aiTools.description')}</Typography>
      <Stack sx={aiToolsStyles.promptArea}>
        <PromptBox
          placeholder={t('aiTools.placeholder')}
          readyLabel={t('aiTools.ready')}
          stoppedLabel={t('aiTools.stopped')}
          thinkingLabel={t('aiTools.thinking')}
        />
      </Stack>
    </Stack>
  )
}
