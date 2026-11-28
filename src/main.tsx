import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
// 1. Importamos el Toaster
import { Toaster } from 'react-hot-toast';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* 2. Colocamos el Toaster con los estilos de tu obra */}
    <Toaster 
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#0f172a', // Color de fondo oscuro (midnight)
          color: '#fbbf24', // Texto dorado
          border: '1px solid #475569', // Borde sutil
          fontSize: '14px',
        },
        success: {
          iconTheme: {
            primary: '#22c55e',
            secondary: '#0f172a',
          },
        },
        error: {
          iconTheme: {
            primary: '#ef4444',
            secondary: '#0f172a',
          },
        },
      }}
    />
    <App />
  </StrictMode>
);
