import { Box, IconButton, Stack, SvgIcon, Typography } from '@mui/material'
import { useAppTheme } from '../../styles/theme/ThemeProvider'
import { useTranslation } from '../../translation/TranslationProvider'
import ThemeModeSlider from '../settings/ThemeModeSlider'

export default function ThemeSwitcher({ collapsed }: { collapsed: boolean }) {
  const { resolvedMode, setMode } = useAppTheme()
  const { t } = useTranslation()
  const nextMode = resolvedMode === 'dark' ? 'light' : 'dark'
  const nextModeLabel = nextMode === 'light' ? t('settings.switchToLight') : t('settings.switchToDark')

  return (
    <Box sx={{
      borderTop: '1px solid',
      borderColor: 'divider',
      mt: 1,
      px: collapsed ? 0 : 1,
      pt: 1.25,
      width: '100%',
    }}>
      <Stack spacing={0.25}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between' }}>
          {!collapsed && (
            <Typography sx={{ color: 'text.secondary', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {t('settings.appearance')}
            </Typography>
          )}
          <IconButton
            aria-label={nextModeLabel}
            onClick={() => setMode(nextMode)}
            size="small"
            title={nextModeLabel}
            sx={{ color: 'text.secondary' }}
          >
            <SvgIcon fontSize="small">
              {resolvedMode === 'dark'
                ? <path d="M12 3v2m0 14v2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42M3 12h2m14 0h2M5.64 18.36l1.42-1.42m9.88-9.88 1.42-1.42M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
                : <path d="M20.2 15.1A8.4 8.4 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />}
            </SvgIcon>
          </IconButton>
        </Stack>
        <ThemeModeSlider
          compact={collapsed}
          darkLabel={t('settings.dark')}
          label={t('settings.themeSlider')}
          lightLabel={t('settings.light')}
          mode={resolvedMode}
          onChange={setMode}
        />
      </Stack>
    </Box>
  )
}
