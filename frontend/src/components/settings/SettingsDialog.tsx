import {
  Box,
  Button,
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
import { settingsStyles } from '../../styles/components/settingsStyles'
import { neonButtonStyles } from '../../styles/components/commonStyles'
import ThemeModeSlider from './ThemeModeSlider'

type SettingsDialogProps = {
  open: boolean
  onClose: () => void
}

export default function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const { language, setLanguage, t } = useTranslation()
  if (!open) return null

  return (
    <SettingsDialogContent
      language={language}
      onClose={onClose}
      setLanguage={setLanguage}
      t={t}
    />
  )
}

type SettingsDialogContentProps = {
  language: ReturnType<typeof useTranslation>['language']
  onClose: () => void
  setLanguage: ReturnType<typeof useTranslation>['setLanguage']
  t: ReturnType<typeof useTranslation>['t']
}

function SettingsDialogContent({
  language,
  onClose,
  setLanguage,
  t,
}: SettingsDialogContentProps) {
  const { palettePosition, previewPalettePosition, setPalettePosition } = useAppTheme()
  const [draftLanguage, setDraftLanguage] = useState(language)

  const hasChanges = draftLanguage !== language
  const handleSave = () => {
    setLanguage(draftLanguage)
    onClose()
  }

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
            <ThemeModeSlider
              darkLabel={t('settings.dark')}
              label={t('settings.themeSlider')}
              lightLabel={t('settings.light')}
              onPreview={previewPalettePosition}
              onChange={setPalettePosition}
              paletteNames={{
                midnight: t('settings.palettes.midnight'),
                ocean: t('settings.palettes.ocean'),
                forest: t('settings.palettes.forest'),
                copper: t('settings.palettes.copper'),
                lavender: t('settings.palettes.lavender'),
                daylight: t('settings.palettes.daylight'),
              }}
              value={palettePosition}
            />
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
