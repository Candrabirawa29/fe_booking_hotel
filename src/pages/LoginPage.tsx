// src/pages/LoginPage.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Untuk navigasi setelah login
import api from '../services/api'; // Axios instance Anda
import type { ApiResponse, AuthData } from '../types/api';
import { useAuth } from '../context/AuthContext'; // Hook useAuth yang baru dibuat

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{ field?: string; message: string; }[]>([]);

  const navigate = useNavigate();
  const { login } = useAuth(); // Ambil fungsi login dari AuthContext

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setGeneralError(null);
    setValidationErrors([]);

    try {
      // Panggil API login
      const response = await api.post<ApiResponse<AuthData>>('/login', { email, password });

      if (response.data.status === 200 && response.data.data) {
        // Login berhasil, gunakan fungsi login dari context
        login(
          response.data.data.user,
          response.data.data.token,
          response.data.data.roles
        );

        alert(response.data.message || 'Login successful!');
        navigate('/dashboard'); // Arahkan ke dashboard
      } else {
        // Ini seharusnya jarang terjadi jika status 200, tapi untuk jaga-jaga
        setGeneralError(response.data.message || response.data.error || 'Login failed: Unknown reason.');
      }
    } catch (error: any) {
      console.error('Login Error:', error);
      if (error.response && error.response.data) {
        const apiError: ApiResponse<null> = error.response.data;
        setGeneralError(apiError.message || apiError.error || 'An unexpected error occurred.');

        // Tampilkan error validasi per field jika ada
        if (apiError.errors && apiError.errors.length > 0) {
          setValidationErrors(apiError.errors);
        }
      } else {
        setGeneralError('Network error or server unreachable. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        {generalError && <p style={{ color: 'red', textAlign: 'center' }}>{generalError}</p>}

        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="email" style={{ display: 'block', marginBottom: '5px' }}>Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', border: '1px solid #ddd', borderRadius: '4px' }}
          />
          {validationErrors.find(e => e.field === 'email') && (
            <p style={{ color: 'red', fontSize: '0.8em', marginTop: '5px' }}>
              {validationErrors.find(e => e.field === 'email')?.message}
            </p>
          )}
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="password" style={{ display: 'block', marginBottom: '5px' }}>Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', border: '1px solid #ddd', borderRadius: '4px' }}
          />
          {validationErrors.find(e => e.field === 'password') && (
            <p style={{ color: 'red', fontSize: '0.8em', marginTop: '5px' }}>
              {validationErrors.find(e => e.field === 'password')?.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px 15px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            fontSize: '1em'
          }}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default LoginPage;