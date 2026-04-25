import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Initialize dark mode from localStorage
const darkMode = localStorage.getItem('driveease_darkmode') !== 'false';
if (!darkMode) {
  document.body.classList.add('light-mode');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
