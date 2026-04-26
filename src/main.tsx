import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

// Clear any persisted state from older versions (localStorage)
try {
  ;['questline-v1', 'questline-v2'].forEach((k) => localStorage.removeItem(k))
} catch {}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
