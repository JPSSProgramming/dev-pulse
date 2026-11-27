import { useState, type FormEvent } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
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
