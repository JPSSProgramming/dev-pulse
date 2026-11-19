import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CssBaseline } from '@mui/material'
import App from './App.tsx'
import { AppThemeProvider } from '../styles/theme/ThemeProvider.tsx'
import { TranslationProvider } from '../translation/TranslationProvider.tsx'
import '../styles/index.css'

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
