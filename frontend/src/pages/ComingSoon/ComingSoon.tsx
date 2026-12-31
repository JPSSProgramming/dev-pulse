import { Box, Stack, SvgIcon, Typography } from '@mui/material'
import { useTranslation } from '../../translation/TranslationProvider'
import { comingSoonStyles } from '../../styles/pages/pageStyles'

export default function ComingSoon() {
  const { t } = useTranslation()

  return (
    <Box
      sx={comingSoonStyles.root}
    >
      <Stack spacing={2} sx={comingSoonStyles.stack}>
        <Box
          sx={comingSoonStyles.iconBox}
        >
          <SvgIcon sx={comingSoonStyles.icon}>
            <path d="M12 2a10 10 0 1 0 10 10A10.01 10.01 0 0 0 12 2Zm1 17h-2v-2h2v2Zm2.07-7.25-.9.92A3.5 3.5 0 0 0 13 15h-2a5.1 5.1 0 0 1 1.46-3.54l1.24-1.26A1.98 1.98 0 0 0 12.3 6.8a2.1 2.1 0 0 0-2.27 1.7L8.08 8.08A4.2 4.2 0 0 1 12.3 5a4 4 0 0 1 2.77 6.75Z" />
          </SvgIcon>
        </Box>
        <Typography sx={comingSoonStyles.title}>
          {t('comingSoon.title')}
        </Typography>
        <Typography color="text.secondary">
          {t('comingSoon.description')}
        </Typography>
      </Stack>
    </Box>
  )
}
