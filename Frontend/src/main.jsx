import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrandingProvider } from './context/BrandingContext.jsx'
import { installImageFallback } from './utils/imageFallback.js'

// Broken or missing images show a neutral placeholder instead of a broken icon
installImageFallback()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrandingProvider>
      <App />
    </BrandingProvider>
  </StrictMode>,
)
