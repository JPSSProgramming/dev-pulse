import { Box, SvgIcon, Typography } from '@mui/material'
import { useTranslation } from '../../translation/TranslationProvider'

export default function DesktopOnlyNotice() {
  const { t } = useTranslation()

  return (
    <Box
      sx={{
        alignItems: 'center',
        bgcolor: 'background.default',
        display: 'flex',
        height: '100%',
        justifyContent: 'center',
        minHeight: 420,
        p: 2,
      }}
    >
      <Box
        sx={{
          alignItems: 'center',
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          display: 'flex',
          flexDirection: 'column',
          maxWidth: 440,
          p: { xs: 3, sm: 4 },
          textAlign: 'center',
          width: '100%',
        }}
      >
        <SvgIcon sx={{ color: 'primary.main', fontSize: 38, mb: 1.5 }}>
          <path d="M4 5h16v11H4V5Zm-2 13h20v2H2v-2Zm8-2h4v1h-4v-1Z" />
        </SvgIcon>
        <Typography component="h1" sx={{ fontSize: 19, fontWeight: 800, letterSpacing: '-.02em' }}>
          {t('desktopOnly.title')}
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.65, mt: 1 }}>
          {t('desktopOnly.description')}
        </Typography>
        <Typography color="primary.main" sx={{ fontSize: 10, fontWeight: 700, mt: 2 }}>
          {t('desktopOnly.minimumWidth')}
        </Typography>
      </Box>
    </Box>
  )
}
