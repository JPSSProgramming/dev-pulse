import { Box, Stack, SvgIcon, Typography } from '@mui/material'
import { useTranslation } from '../../translation/TranslationProvider'

export default function ComingSoon() {
  const { t } = useTranslation()

  return (
    <Box
      sx={{
        alignItems: 'center',
        display: 'flex',
        justifyContent: 'center',
        minHeight: '100vh',
        p: 4,
      }}
    >
      <Stack spacing={2} sx={{ alignItems: 'center', maxWidth: 440, textAlign: 'center' }}>
        <Box
          sx={{
            alignItems: 'center',
            backgroundColor: '#eeeaff',
            borderRadius: '50%',
            color: '#7656ef',
            display: 'flex',
            height: 72,
            justifyContent: 'center',
            width: 72,
          }}
        >
          <SvgIcon sx={{ fontSize: 36 }}>
            <path d="M12 2a10 10 0 1 0 10 10A10.01 10.01 0 0 0 12 2Zm1 17h-2v-2h2v2Zm2.07-7.25-.9.92A3.5 3.5 0 0 0 13 15h-2a5.1 5.1 0 0 1 1.46-3.54l1.24-1.26A1.98 1.98 0 0 0 12.3 6.8a2.1 2.1 0 0 0-2.27 1.7L8.08 8.08A4.2 4.2 0 0 1 12.3 5a4 4 0 0 1 2.77 6.75Z" />
          </SvgIcon>
        </Box>
        <Typography sx={{ color: '#17132c', fontSize: { sm: 32, xs: 28 }, fontWeight: 700 }}>
          {t('comingSoon.title')}
        </Typography>
        <Typography color="text.secondary">
          {t('comingSoon.description')}
        </Typography>
      </Stack>
    </Box>
  )
}
