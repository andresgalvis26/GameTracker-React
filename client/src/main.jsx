import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './sweetalert2-custom.css'
import App from './App.jsx'
import AiSettingsProvider from './context/AiSettingsProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AiSettingsProvider>
      <App />
    </AiSettingsProvider>
  </StrictMode>,
)
