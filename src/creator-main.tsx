import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Creator from './Creator'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Creator />
  </StrictMode>,
)
