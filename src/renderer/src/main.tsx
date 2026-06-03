import './assets/main.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

// Register global error and promise rejection listeners in the renderer
window.addEventListener('error', (event) => {
  window.logger.log(
    'ERROR',
    'Renderer-Error',
    event.message || 'Unhandled runtime error',
    event.error ? { message: event.error.message, stack: event.error.stack } : undefined
  )
})

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason
  const message = reason instanceof Error ? reason.message : String(reason)
  const detail = reason instanceof Error ? { message: reason.message, stack: reason.stack } : reason
  window.logger.log(
    'ERROR',
    'Renderer-UnhandledRejection',
    `Unhandled promise rejection: ${message}`,
    detail
  )
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
