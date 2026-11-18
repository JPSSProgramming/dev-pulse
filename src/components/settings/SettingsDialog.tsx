import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Switch,
  Typography,
} from '@mui/material'
import { useTranslation } from '../../translation/TranslationProvider'
import { useAppTheme } from '../../theme/ThemeProvider'
import { type ThemeMode } from '../../theme/themes'

type SettingsDialogProps = {
  open: boolean
  onClose: () => void
}

export default function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const { language, setLanguage, t } = useTranslation()
  const { mode, setMode } = useAppTheme()
  const themes: Array<{ mode: ThemeMode; label: string; color: string }> = [
    { mode: 'light', label: t('settings.light'), color: '#f1f1f7' },
    { mode: 'dark', label: t('settings.dark'), color: '#17132c' },
    { mode: 'system', label: t('settings.system'), color: 'linear-gradient(135deg, #f1f1f7 50%, #17132c 50%)' },
  ]

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open={open}>
      <DialogTitle sx={{ pb: 1 }}>{t('settings.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3} sx={{ pt: 1 }}>
          <Box>
            <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 0.5 }}>
              {t('settings.appearance')}
            </Typography>
            <Typography color="text.secondary" sx={{ fontSize: 13, mb: 2 }}>
              {t('settings.appearanceDescription')}
            </Typography>
            <Stack direction="row" spacing={1.5}>
              {themes.map((theme) => (
                <Box
                  key={theme.mode}
                  onClick={() => setMode(theme.mode)}
                  sx={{
                    border: mode === theme.mode ? '2px solid #7c5cff' : '1px solid',
                    borderColor: mode === theme.mode ? '#7c5cff' : 'divider',
                    borderRadius: 2,
                    cursor: 'pointer',
                    flex: 1,
                    p: 1.5,
                    textAlign: 'center',
                  }}
                >
                  <Box sx={{ background: theme.color, borderRadius: 1, height: 38, mb: 1 }} />
                  <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{theme.label}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
          <Box>
            <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 1 }}>
              {t('settings.language')}
            </Typography>
            <Stack
              direction="row"
              sx={{ backgroundColor: '#f4f2fb', borderRadius: 2, gap: 0.5, p: 0.5 }}
            >
              {[
                { label: t('settings.english'), value: 'en' as const },
                { label: t('settings.ukrainian'), value: 'uk' as const },
              ].map((option) => (
                <Button
                  key={option.value}
                  onClick={() => setLanguage(option.value)}
                  sx={{
                    borderRadius: 1.5,
                    color: language === option.value ? '#fff' : 'text.secondary',
                    flex: 1,
                    fontSize: 13,
                    fontWeight: 700,
                    minHeight: 38,
                    textTransform: 'none',
                    backgroundColor: language === option.value ? '#7656ef' : 'transparent',
                    '&:hover': {
                      backgroundColor: language === option.value ? '#6848df' : 'rgba(118, 86, 239, 0.08)',
                    },
                  }}
                >
                  {option.label}
                </Button>
              ))}
            </Stack>
          </Box>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                {t('settings.compactSidebar')}
              </Typography>
              <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                {t('settings.compactSidebarDescription')}
              </Typography>
            </Box>
            <Switch disabled />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t('settings.close')}</Button>
        <Button disabled variant="contained">
          {t('settings.saveChanges')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
