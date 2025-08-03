// src/services/api.ts
import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';

// Definisikan base URL API Anda.
// Idealnya, ambil dari environment variable (.env) agar mudah diubah.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://6c671c03045d.ngrok-free.app/api'; // Ganti dengan URL API Anda

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // Timeout request dalam milidetik (misal: 10 detik)
});

// --- INTERCEPTOR UNTUK MENAMBAHKAN BEARER TOKEN ---
api.interceptors.request.use(
  (config) => {
    // Dapatkan token dari localStorage atau sumber lain yang Anda gunakan
    const token = localStorage.getItem('authToken'); // Misal: 'authToken' adalah kunci untuk token Anda

    if (token) {
      // Tambahkan header Authorization jika token ada
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    // Tangani error jika terjadi saat menyiapkan request
    return Promise.reject(error);
  }
);

// --- INTERCEPTOR UNTUK MENANGANI ERROR RESPONSE (Opsional tapi Direkomendasikan) ---
api.interceptors.response.use(
  (response: AxiosResponse) => response, // Jika respons sukses, teruskan saja
  async (error: AxiosError) => {
    if (error.response) {
      // Server merespons dengan status code di luar 2xx
      console.error('API Error Response:', error.response.data);

      // Contoh: Menangani Unauthorized (401) - Token expired atau tidak valid
      if (error.response.status === 401) {
        console.warn('Unauthorized request. Token might be invalid or expired.');
        // Contoh: Redirect ke halaman login atau lakukan refresh token
        // window.location.href = '/login';
        // Atau: Anda bisa emit event untuk memberitahu aplikasi global
      }
      // Anda bisa menambahkan penanganan untuk status code lain (403 Forbidden, 404 Not Found, dll.)
    } else if (error.request) {
      // Request dibuat tapi tidak ada respons
      console.error('API No Response:', error.request);
    } else {
      // Ada yang salah saat menyiapkan request (misal: masalah CORS, jaringan)
      console.error('API Request Setup Error:', error.message);
    }
    return Promise.reject(error); // Tetap reject promise agar komponen pemanggil bisa menangani
  }
);

export default api;