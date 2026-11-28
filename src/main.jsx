import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './i18n/i18n'
import { ThemeProvider } from './context/ThemeContext'
import { blindar } from './security/devtools'

if (import.meta.env.PROD) blindar()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
)
