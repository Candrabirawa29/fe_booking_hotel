// src/pages/DashboardPage.tsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext'; // Hook useAuth
import api from '../services/api'; // Axios instance
import type { ApiResponse, User } from '../types/api'; // Tipe-tipe API Anda

const DashboardPage: React.FC = () => {
  const { user, roles, logout, loading: authLoading, hasRole } = useAuth(); // Ambil user dan logout dari AuthContext
  const [serverData, setServerData] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    // Ambil data dari endpoint yang dilindungi (misal /api/user atau /api/dashboard-data)
    // Hanya fetch jika tidak sedang authLoading dan user sudah ada
    if (!authLoading && user) {
      const fetchProtectedData = async () => {
        setDataLoading(true);
        setDataError(null);
        try {
          // Endpoint ini harus dilindungi di Laravel dengan middleware 'auth:sanctum'
          const response = await api.get<ApiResponse<any>>('/user');
          console.log(response.data);

          if (response.data.status === 200 && response.data.data) {
            setServerData(JSON.stringify(response.data.data, null, 2));
          } else {
            setDataError(response.data.error || 'Failed to load dashboard data.');
          }
        } catch (error: any) {
          console.error('Error fetching dashboard data:', error);
          if (error.response && error.response.data) {
            const apiError: ApiResponse<null> = error.response.data;
            setDataError(apiError.message || apiError.error || 'An error occurred while fetching data.');
            if (apiError.status === 401) {
              // Jika token expired atau tidak valid, panggil logout
              alert('Your session has expired. Please log in again.');
              logout(); // Otomatis mengarahkan ke halaman login karena route protector
            }
          } else {
            setDataError('Network error or server unreachable.');
          }
        } finally {
          setDataLoading(false);
        }
      };
      fetchProtectedData();
    }
  }, [user, roles, authLoading, logout]); // Dependensi: user, authLoading, dan logout
  console.log(roles);

  if (authLoading) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading authentication status...</div>;
  }

  // Jika user belum login, mereka akan diarahkan oleh ProtectedRoute
  // Jadi, kita hanya perlu menampilkan konten dashboard di sini.
  return (
    <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h2>Welcome to your Dashboard, {user ? user.name : 'Guest'}!</h2>
      <p>Your current roles: {user && roles && roles.length > 0 ? roles.join(', ') : 'No roles assigned'}</p>


      {/* Menampilkan tombol "Manage Users" hanya jika user memiliki role 'admin' */}
      {hasRole('admin') && (
        <button
          style={{
            padding: '10px 15px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1em',
            marginRight: '10px'
          }}
          onClick={() => console.log('Go to User Management')}
        >
          Manage Users
        </button>
      )}

      {/* Menampilkan pesan khusus untuk user biasa */}
      {hasRole('user') && !hasRole('admin') && (
        <p>As a standard user, you have limited access to certain features.</p>
      )}

      <button
        onClick={logout}
        style={{
          padding: '10px 15px',
          backgroundColor: '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '1em'
        }}
      >
        Logout
      </button>

      <h3 style={{ marginTop: '30px' }}>Your Data from Server:</h3>
      {dataLoading && <p>Loading data...</p>}
      {dataError && <p style={{ color: 'red' }}>Error: {dataError}</p>}
      {serverData && !dataLoading && !dataError && (
        <pre style={{ backgroundColor: '#f4f4f4', padding: '15px', borderRadius: '4px', overflowX: 'auto' }}>
          <code>{serverData}</code>
        </pre>
      )}
      {!serverData && !dataLoading && !dataError && <p>No data loaded yet.</p>}
    </div>
  );
};

export default DashboardPage;