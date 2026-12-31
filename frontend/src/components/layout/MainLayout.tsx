import { Alert, Box, CircularProgress, IconButton, Snackbar, SvgIcon, Typography, useMediaQuery } from '@mui/material'
import { lazy, Suspense, useEffect, useState } from 'react'
import ComingSoon from '../../pages/ComingSoon/ComingSoon'
import Sidebar from './Sidebar'
import GlobalCommandPalette from './GlobalCommandPalette'
import DesktopOnlyNotice from './DesktopOnlyNotice'
import WhatsNewDialog from './WhatsNewDialog'
import { mainLayoutStyles } from '../../styles/components/layoutStyles'
import { useTranslation } from '../../translation/TranslationProvider'
import { STORAGE_ERROR_EVENT } from '../../utils/browserStorage'

const AiToolsPage = lazy(() => import('../../pages/AiTools/AiToolsPage'))
const DailyGoalsPage = lazy(() => import('../../pages/DailyGoals/DailyGoalsPage'))
const WorkspaceModePage = lazy(() => import('../../pages/WorkspaceMode/WorkspaceModePage'))
const DeveloperWorkspacePage = lazy(() => import('../developerWorkspace/DeveloperWorkspacePage'))
const FocusModePage = lazy(() => import('../../pages/FocusMode/FocusModePage'))
const ApiTesterPage = lazy(() => import('../../pages/ApiTester/ApiTesterPage'))
const CodeDataFormatterPage = lazy(() => import('../../pages/CodeDataFormatter/CodeDataFormatterPage'))
const DashboardPage = lazy(() => import('../../pages/Dashboard/DashboardPage'))
const AppUpgradePage = lazy(() => import('../../pages/AppUpgrade/AppUpgradePage'))
const SnippetsPage = lazy(() => import('../../pages/Snippets/SnippetsPage'))

const desktopOnlyPages = new Set(['onlineCode', 'aiCodeReview', 'apiTester', 'codeDataFormatter', 'appUpgrade'])

export default function MainLayout() {
  const { t } = useTranslation()
  const isMobile = useMediaQuery('(max-width:767.95px)')
  const isDesktopViewport = useMediaQuery('(min-width:900px)')
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false)
  const [storageNotice, setStorageNotice] = useState(false)
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  useEffect(() => {
    const showStorageNotice = () => setStorageNotice(true)
    window.addEventListener(STORAGE_ERROR_EVENT, showStorageNotice)
    return () => window.removeEventListener(STORAGE_ERROR_EVENT, showStorageNotice)
  }, [])

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  return (
    <Box sx={mainLayoutStyles.root}>
      <WhatsNewDialog />
      <Sidebar
        activePage={currentPage}
        onNavigate={setCurrentPage}
        onOpenSearch={() => setCommandPaletteOpen(true)}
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
            <IconButton
              aria-label={t('commandPalette.open')}
              onClick={() => setCommandPaletteOpen(true)}
              sx={mainLayoutStyles.mobileMenuButton}
            >
              <SvgIcon>
                <circle cx="10.8" cy="10.8" r="6.3" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="m15.5 15.5 4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
              </SvgIcon>
            </IconButton>
            <Typography sx={mainLayoutStyles.mobileTitle}>
              {currentPage === 'dashboard' ? t('brand') : t(`navigation.${currentPage}`)}
            </Typography>
          </Box>
        )}
        <Box component="main" sx={mainLayoutStyles.content}>
          {desktopOnlyPages.has(currentPage) && !isDesktopViewport ? (
            <DesktopOnlyNotice />
          ) : (
            <Suspense fallback={<Box sx={mainLayoutStyles.loading}><CircularProgress size={24} /></Box>}>
              <Box key={currentPage} sx={mainLayoutStyles.pageTransition}>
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
              ) : currentPage === 'snippets' ? (
                <SnippetsPage />
              ) : (
                <ComingSoon key={currentPage} />
              )}
              </Box>
            </Suspense>
          )}
        </Box>
      </Box>
      <Snackbar autoHideDuration={7000} onClose={() => setStorageNotice(false)} open={storageNotice}>
        <Alert onClose={() => setStorageNotice(false)} severity="warning" variant="filled">
          {t('storage.unavailable')}
        </Alert>
      </Snackbar>
      <GlobalCommandPalette
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={setCurrentPage}
        open={commandPaletteOpen}
      />
    </Box>
  )
}