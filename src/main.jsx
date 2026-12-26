import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { redirectLegacyLink } from './lib/legacyLinks.js'
import './styles/globals.css'

redirectLegacyLink()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
