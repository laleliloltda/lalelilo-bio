import '@/styles/index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import PaginaTelefones from './PaginaTelefones'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PaginaTelefones />
  </StrictMode>,
)
