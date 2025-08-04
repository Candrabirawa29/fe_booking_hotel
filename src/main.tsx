// src/main.tsx (atau index.tsx)
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom'; // Jika pakai React Router
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext.tsx'; // Import AuthProvider
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider> {/* Bungkus di sini */}
      <Router> {/* Router biasanya di dalam AuthProvider agar bisa redirect */}
        <App />
      </Router>
    </AuthProvider>
  </React.StrictMode>,
);