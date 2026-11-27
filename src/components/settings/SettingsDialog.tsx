import {
  Box,
  Button,
  ButtonBase,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material'
import { useState } from 'react'
import { useTranslation } from '../../translation/TranslationProvider'
import { useAppTheme } from '../../styles/theme/ThemeProvider.tsx'
import { type ThemeMode } from '../../styles/theme/themes'
import { settingsStyles } from '../../styles/components/settingsStyles'
import { neonButtonStyles } from '../../styles/components/commonStyles'

type SettingsDialogProps = {
  open: boolean
  onClose: () => void
}

export default function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const { language, setLanguage, t } = useTranslation()
  const { mode, setMode } = useAppTheme()
  if (!open) return null

  return (
    <SettingsDialogContent
      language={language}
      mode={mode}
      onClose={onClose}
      setLanguage={setLanguage}
      setMode={setMode}
      t={t}
    />
  )
}

type SettingsDialogContentProps = {
  language: ReturnType<typeof useTranslation>['language']
  mode: ThemeMode
  onClose: () => void
  setLanguage: ReturnType<typeof useTranslation>['setLanguage']
  setMode: ReturnType<typeof useAppTheme>['setMode']
  t: ReturnType<typeof useTranslation>['t']
}

function SettingsDialogContent({
  language,
  mode,
  onClose,
  setLanguage,
  setMode,
  t,
}: SettingsDialogContentProps) {
  const [draftMode, setDraftMode] = useState(mode)
  const [draftLanguage, setDraftLanguage] = useState(language)

  const hasChanges = draftMode !== mode || draftLanguage !== language
  const handleSave = () => {
    setMode(draftMode)
    setLanguage(draftLanguage)
    onClose()
  }

  const themes: Array<{ mode: ThemeMode; label: string; color: string }> = [
    { mode: 'light', label: t('settings.light'), color: '#f1f1f7' },
    { mode: 'dark', label: t('settings.dark'), color: '#17132c' },
    { mode: 'system', label: t('settings.system'), color: 'linear-gradient(135deg, #f1f1f7 50%, #17132c 50%)' },
  ]

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open>
      <DialogTitle sx={settingsStyles.title}>{t('settings.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3} sx={settingsStyles.content}>
          <Box sx={settingsStyles.section}>
            <Typography sx={settingsStyles.sectionTitle}>
              {t('settings.appearance')}
            </Typography>
            <Typography color="text.secondary" sx={settingsStyles.sectionDescription}>
              {t('settings.appearanceDescription')}
            </Typography>
            <Box sx={settingsStyles.themeGrid} role="radiogroup" aria-label={t('settings.appearance')}>
              {themes.map((theme) => (
                <ButtonBase
                  key={theme.mode}
                  aria-checked={draftMode === theme.mode}
                  onClick={() => setDraftMode(theme.mode)}
                  role="radio"
                  sx={settingsStyles.themeOption(draftMode === theme.mode)}
                >
                  <Box sx={settingsStyles.themePreview(theme.color)} />
                  <Typography sx={settingsStyles.themeLabel}>{theme.label}</Typography>
                </ButtonBase>
              ))}
            </Box>
          </Box>
          <Box sx={settingsStyles.section}>
            <Typography sx={settingsStyles.languageTitle}>
              {t('settings.language')}
            </Typography>
            <Stack
              direction="row"
              sx={settingsStyles.languageGroup}
            >
              {[
                { label: t('settings.english'), value: 'en' as const },
                { label: t('settings.ukrainian'), value: 'uk' as const },
              ].map((option) => (
                <Button
                  key={option.value}
                  onClick={() => setDraftLanguage(option.value)}
                  sx={settingsStyles.languageButton(draftLanguage === option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </Stack>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={settingsStyles.actions}>
        <Button onClick={onClose} sx={settingsStyles.secondaryButton}>{t('settings.close')}</Button>
        <Button disabled={!hasChanges} onClick={handleSave} sx={neonButtonStyles} variant="contained">
          {t('settings.saveChanges')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
