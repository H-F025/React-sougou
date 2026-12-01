import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { AuthProvider } from './context/AuthProvider';
import { ShopProvider } from './context/ShopProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* AuthProvider は店舗データを使うので ShopProvider の内側に置く */}
    <ShopProvider app={<AuthProvider app={<App />} />} />
  </StrictMode>,
);
