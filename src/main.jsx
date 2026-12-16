import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { TaskProvider } from './TaskContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TaskProvider>
      <App />
    </TaskProvider>
  </StrictMode>
);
