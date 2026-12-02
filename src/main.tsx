import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ShopProvider } from './contexts/ShopProvider';
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ShopProvider>
      <App />
    </ShopProvider>
  </StrictMode>,
)
