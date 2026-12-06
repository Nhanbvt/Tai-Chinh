import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// PWA: đăng ký service worker (bỏ qua trong app Android đóng gói bằng Capacitor)
const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
const isNative = !!cap?.isNativePlatform?.();
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !isNative && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
