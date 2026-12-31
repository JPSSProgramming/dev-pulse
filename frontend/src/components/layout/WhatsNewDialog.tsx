import { useState } from 'react'
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, SvgIcon, Typography } from '@mui/material'
import { APP_VERSION } from '../../app/appVersion'
import { useTranslation } from '../../translation/TranslationProvider'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

const ACKNOWLEDGED_VERSION_KEY = 'devpulse-whats-new-acknowledged-version'
const updateKeys = ['theme', 'performance', 'reliability', 'workspace'] as const

export default function WhatsNewDialog() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(
    () => readStorageItem(ACKNOWLEDGED_VERSION_KEY) !== APP_VERSION,
  )

  const acknowledge = () => {
    if (writeStorageItem(ACKNOWLEDGED_VERSION_KEY, APP_VERSION)) setOpen(false)
  }

  return (
    <Dialog
      aria-describedby="whats-new-description"
      aria-labelledby="whats-new-title"
      fullWidth
      maxWidth="sm"
      onClose={() => setOpen(true)}
      open={open}
    >
      <DialogTitle id="whats-new-title" sx={{ pb: 1 }}>
        <Stack spacing={0.75} sx={{ alignItems: 'flex-start' }}>
          <Typography color="primary.main" sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {t('whatsNew.release', { version: APP_VERSION })}
          </Typography>
          <Typography component="span" sx={{ fontSize: 24, fontWeight: 800 }}>
            {t('whatsNew.title')}
          </Typography>
        </Stack>
      </DialogTitle>
      <DialogContent dividers sx={{ pt: '16px !important' }}>
        <Typography color="text.secondary" id="whats-new-description" sx={{ fontSize: 14, mb: 2 }}>
          {t('whatsNew.description')}
        </Typography>
        <Stack spacing={1.25}>
          {updateKeys.map((key) => (
            <Box
              key={key}
              sx={{
                alignItems: 'flex-start',
                backgroundColor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                display: 'flex',
                gap: 1.25,
                p: 1.5,
              }}
            >
              <Box
                sx={{
                  alignItems: 'center',
                  backgroundColor: 'action.selected',
                  borderRadius: '50%',
                  color: 'primary.main',
                  display: 'flex',
                  flex: 'none',
                  height: 30,
                  justifyContent: 'center',
                  width: 30,
                }}
              >
                <SvgIcon aria-hidden="true" fontSize="small">
                  <path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </SvgIcon>
              </Box>
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 750 }}>
                  {t(`whatsNew.${key}Title`)}
                </Typography>
                <Typography color="text.secondary" sx={{ fontSize: 12.5, lineHeight: 1.55, mt: 0.35 }}>
                  {t(`whatsNew.${key}Description`)}
                </Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={acknowledge} variant="contained">
          {t('whatsNew.confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
