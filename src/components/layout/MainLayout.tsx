import { Box } from '@mui/material'
import { useState } from 'react'
import ComingSoon from '../../pages/ComingSoon/ComingSoon'
import DailyGoalsPage from '../../pages/DailyGoals/DailyGoalsPage'
import Sidebar from './Sidebar'

export default function MainLayout() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  return (
    <Box sx={{ backgroundColor: '#f7f7fb', display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        onNavigate={setCurrentPage}
      />
      <Box component="main" sx={{ flex: 1 }}>
        {currentPage === 'dailyGoals' ? (
          <DailyGoalsPage />
        ) : (
          <ComingSoon key={currentPage} />
        )}
      </Box>
    </Box>
  )
}