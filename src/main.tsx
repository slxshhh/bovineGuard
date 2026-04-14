import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AnomalyProvider } from './context/AnomalyContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AnomalyProvider>
      <App />
    </AnomalyProvider>
  </StrictMode>,
);
