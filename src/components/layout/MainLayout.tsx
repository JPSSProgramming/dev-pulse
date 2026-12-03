import { Box, IconButton, SvgIcon, Typography, useMediaQuery } from '@mui/material'
import { useState } from 'react'
import ComingSoon from '../../pages/ComingSoon/ComingSoon'
import AiToolsPage from '../../pages/AiTools/AiToolsPage'
import DailyGoalsPage from '../../pages/DailyGoals/DailyGoalsPage'
import WorkspaceModePage from '../../pages/WorkspaceMode/WorkspaceModePage'
import DeveloperWorkspacePage from '../developerWorkspace/DeveloperWorkspacePage'
import FocusModePage from '../../pages/FocusMode/FocusModePage'
import ApiTesterPage from '../../pages/ApiTester/ApiTesterPage'
import CodeDataFormatterPage from '../../pages/CodeDataFormatter/CodeDataFormatterPage'
import DashboardPage from '../../pages/Dashboard/DashboardPage'
import AppUpgradePage from '../../pages/AppUpgrade/AppUpgradePage'
import Sidebar from './Sidebar'
import { mainLayoutStyles } from '../../styles/components/layoutStyles'
import { useTranslation } from '../../translation/TranslationProvider'

export default function MainLayout() {
  const { t } = useTranslation()
  const isMobile = useMediaQuery('(max-width:767.95px)')
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false)

  return (
    <Box sx={mainLayoutStyles.root}>
      <Sidebar
        onNavigate={setCurrentPage}
        mobileOpen={mobileNavigationOpen}
        onClose={() => setMobileNavigationOpen(false)}
      />
      <Box sx={mainLayoutStyles.pageColumn}>
        {isMobile && (
          <Box component="header" sx={mainLayoutStyles.mobileHeader}>
            <IconButton
              aria-label={t('navigation.openMenu')}
              aria-expanded={mobileNavigationOpen}
              onClick={() => setMobileNavigationOpen(true)}
              sx={mainLayoutStyles.mobileMenuButton}
            >
              <SvgIcon>
                <path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
              </SvgIcon>
            </IconButton>
            <Typography sx={mainLayoutStyles.mobileTitle}>
              {currentPage === 'dashboard' ? t('brand') : t(`navigation.${currentPage}`)}
            </Typography>
          </Box>
        )}
        <Box component="main" sx={mainLayoutStyles.content}>
          {currentPage === 'dashboard' ? (
            <DashboardPage onNavigate={setCurrentPage} />
          ) : currentPage === 'focusMode' ? (
            <FocusModePage />
          ) : currentPage === 'apiTester' ? (
            <ApiTesterPage />
          ) : currentPage === 'codeDataFormatter' ? (
            <CodeDataFormatterPage />
          ) : currentPage === 'ai' ? (
            <AiToolsPage />
          ) : currentPage === 'dailyGoals' ? (
            <DailyGoalsPage />
          ) : currentPage === 'onlineCode' ? (
            <WorkspaceModePage mode="onlineCode" />
          ) : currentPage === 'aiCodeReview' ? (
            <WorkspaceModePage mode="aiCodeReview" />
          ) : currentPage === 'developerKnowledgeBase' ? (
            <DeveloperWorkspacePage />
          ) : currentPage === 'appUpgrade' ? (
            <AppUpgradePage />
          ) : (
            <ComingSoon key={currentPage} />
          )}
        </Box>
      </Box>
    </Box>
  )
}