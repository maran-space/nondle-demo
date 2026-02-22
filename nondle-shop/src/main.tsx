import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import './styles.css'
import '@fontsource/geist-sans/300';
import '@fontsource/geist-sans/400';
import '@fontsource/geist-sans/500';
import '@fontsource/geist-sans/600';
import '@fontsource/geist-sans/700';


ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
