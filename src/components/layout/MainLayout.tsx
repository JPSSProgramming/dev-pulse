import { Box } from '@mui/material'
import { useState } from 'react'
import ComingSoon from '../../pages/ComingSoon/ComingSoon'
import AiToolsPage from '../../pages/AiTools/AiToolsPage'
import DailyGoalsPage from '../../pages/DailyGoals/DailyGoalsPage'
import WorkspaceModePage from '../../pages/WorkspaceMode/WorkspaceModePage'
import DeveloperWorkspacePage from '../developerWorkspace/DeveloperWorkspacePage'
import Sidebar from './Sidebar'
import { mainLayoutStyles } from '../../styles/components/layoutStyles'

export default function MainLayout() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  return (
    <Box sx={mainLayoutStyles.root}>
      <Sidebar
        onNavigate={setCurrentPage}
      />
      <Box component="main" sx={mainLayoutStyles.content}>
        {currentPage === 'ai' ? (
          <AiToolsPage />
        ) : currentPage === 'dailyGoals' ? (
          <DailyGoalsPage />
        ) : currentPage === 'onlineCode' ? (
          <WorkspaceModePage mode="onlineCode" />
        ) : currentPage === 'aiCodeReview' ? (
          <WorkspaceModePage mode="aiCodeReview" />
        ) : currentPage === 'developerKnowledgeBase' ? (
          <DeveloperWorkspacePage />
        ) : (
          <ComingSoon key={currentPage} />
        )}
      </Box>
    </Box>
  )
}