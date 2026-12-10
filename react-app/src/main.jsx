import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './styles.css';
import App from './App.jsx';

// No StrictMode: the ported imperative effects (hero stack, footer tear,
// login orbit) mirror the live build's page-lifetime listeners exactly.
createRoot(document.getElementById('root')).render(<App />);
