import { useState, type FormEvent } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  SvgIcon,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { useTranslation } from '../../translation/TranslationProvider'
import { authStyles } from '../../styles/components/authStyles'
import { neonButtonStyles } from '../../styles/components/commonStyles'

type AuthDialogProps = {
  open: boolean
  onClose: () => void
}

type AuthMode = 'login' | 'register'

export default function AuthDialog({ open, onClose }: AuthDialogProps) {
  const { t } = useTranslation()
  const [mode, setMode] = useState<AuthMode>('login')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onClose()
  }

  return (
    <Dialog fullWidth maxWidth="xs" onClose={onClose} open={open}>
      <DialogTitle sx={authStyles.title}>
        {mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={authStyles.content}>
          <Typography color="text.secondary" sx={authStyles.description}>
            {mode === 'login' ? t('auth.loginDescription') : t('auth.registerDescription')}
          </Typography>
          <Stack spacing={1}>
            <Button
              disabled
              fullWidth
              startIcon={<SvgIcon><path d="M21.35 11.1H12v2.95h5.35c-.25 1.5-1.6 4.4-5.35 4.4a6.45 6.45 0 1 1 0-12.9c2.05 0 3.4.88 4.18 1.63l2.27-2.2A9.53 9.53 0 0 0 12 2.8a9.2 9.2 0 1 0 0 18.4c5.31 0 8.83-3.73 8.83-8.98 0-.6-.07-1.02-.16-1.12Z" /></SvgIcon>}
              sx={authStyles.providerButton}
              variant="outlined"
            >
              {t('auth.continueWithGoogle')}
            </Button>
            <Button
              disabled
              fullWidth
              startIcon={<SvgIcon><path d="M12 .9a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1-.68.08-.67.08-.67 1.1.08 1.67 1.13 1.67 1.13.98 1.67 2.56 1.19 3.18.91.1-.7.39-1.19.7-1.46-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.22 1.13-3-.11-.28-.49-1.43.11-2.98 0 0 .92-.3 3.08 1.14a10.7 10.7 0 0 1 5.61 0c2.14-1.45 3.07-1.14 3.07-1.14.6 1.55.23 2.7.12 2.98.7.78 1.12 1.78 1.12 3 0 4.3-2.6 5.23-5.1 5.51.4.35.75 1.02.75 2.06v3.08c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .9Z" /></SvgIcon>}
              sx={authStyles.providerButton}
              variant="outlined"
            >
              {t('auth.continueWithGitHub')}
            </Button>
          </Stack>
          <Divider sx={authStyles.providerDivider}>{t('auth.orContinueWithEmail')}</Divider>
          <Tabs
            aria-label={t('auth.switchMode')}
            onChange={(_, value: AuthMode) => setMode(value)}
            value={mode}
            variant="fullWidth"
          >
            <Tab label={t('auth.login')} value="login" />
            <Tab label={t('auth.register')} value="register" />
          </Tabs>
          <Stack component="form" id="auth-form" onSubmit={handleSubmit} spacing={2}>
            {mode === 'register' && (
              <TextField autoComplete="name" fullWidth label={t('auth.name')} required />
            )}
            <TextField autoComplete="email" fullWidth label={t('auth.email')} required type="email" />
            <TextField autoComplete={mode === 'login' ? 'current-password' : 'new-password'} fullWidth label={t('auth.password')} required type="password" />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={authStyles.actions}>
        <Button onClick={onClose} sx={authStyles.secondaryButton}>{t('auth.cancel')}</Button>
        <Button form="auth-form" type="submit" sx={neonButtonStyles} variant="contained">
          {mode === 'login' ? t('auth.login') : t('auth.register')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
