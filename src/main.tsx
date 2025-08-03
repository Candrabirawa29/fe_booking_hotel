import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom'; // Mengimpor BrowserRouter
import App from './App'; // Komponen utama aplikasi Anda
import './index.css'; // Pastikan untuk mengimpor CSS global atau Tailwind CSS

// Membungkus komponen <App> di dalam <BrowserRouter>
// Ini memungkinkan semua komponen di dalam <App> untuk menggunakan fitur routing
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
