import { Avatar, ButtonBase } from '@mui/material'
import { useState } from 'react'
import AuthDialog from '../auth/AuthDialog'
import { useTranslation } from '../../translation/TranslationProvider'
import { userProfileStyles } from '../../styles/components/userProfileStyles'

type UserProfileProps = {
  collapsed: boolean
}

export default function UserProfile({ collapsed }: UserProfileProps) {
  const { t } = useTranslation()
  const [authOpen, setAuthOpen] = useState(false)

  return (
    <>
      <ButtonBase
        aria-label={t('profile.openProfile')}
        onClick={() => setAuthOpen(true)}
        sx={userProfileStyles.root(collapsed)}
      >
        <Avatar sx={userProfileStyles.avatar} />
        {!collapsed && <span>{t('profile.guest')}</span>}
      </ButtonBase>
      <AuthDialog onClose={() => setAuthOpen(false)} open={authOpen} />
    </>
  )
}
