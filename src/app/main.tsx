import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CssBaseline, GlobalStyles } from '@mui/material'
import App from './App.tsx'
import { AppThemeProvider } from '../styles/theme/ThemeProvider.tsx'
import { TranslationProvider } from '../translation/TranslationProvider.tsx'
import { appGlobalStyles } from '../styles/globalStyles'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TranslationProvider>
      <AppThemeProvider>
        <CssBaseline />
        <GlobalStyles styles={appGlobalStyles} />
        <App />
      </AppThemeProvider>
    </TranslationProvider>
  </StrictMode>,
)
