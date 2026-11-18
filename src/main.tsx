import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CssBaseline } from '@mui/material'
import App from './app/App'
import { AppThemeProvider } from './theme/ThemeProvider'
import { TranslationProvider } from './translation/TranslationProvider'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TranslationProvider>
      <AppThemeProvider>
        <CssBaseline />
        <App />
      </AppThemeProvider>
    </TranslationProvider>
  </StrictMode>,
)
