// src/App.tsx
import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext'; // Import useAuth
import UnauthorizedPage from './pages/UnauthorizedPage';
import UserManagementPage from './pages/UserManagementPage';
import CreateUserPage from './pages/CreateUserPage';

// Contoh komponen halaman admin (buat file baru: src/pages/AdminPage.tsx)
const AdminPage: React.FC = () => {
  return (
    <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h2>Admin Panel</h2>
      <p>This page is only accessible by users with the 'admin' role.</p>
      {/* Konten khusus admin */}
    </div>
  );
};

const App: React.FC = () => {
  const { isAuthenticated, user, hasRole } = useAuth(); // Ambil hasRole() juga

  return (
    <div>
      <nav style={{ padding: '10px 20px', backgroundColor: '#f8f9fa', borderBottom: '1px solid #e9ecef', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Link to="/" style={{ marginRight: '15px', textDecoration: 'none', color: '#007bff', fontWeight: 'bold' }}>Home</Link>
          {isAuthenticated && (
            <Link to="/dashboard" style={{ marginRight: '15px', textDecoration: 'none', color: '#007bff' }}>Dashboard</Link>
          )}
          {/* Tampilkan link Admin Panel HANYA jika user memiliki role 'admin' */}
          {isAuthenticated && hasRole('admin') && (
            <Link to="/admin" style={{ marginRight: '15px', textDecoration: 'none', color: '#28a745', fontWeight: 'bold' }}>Admin Panel</Link>
          )}
        </div>
        <div>
          {isAuthenticated ? (
            <span style={{ marginRight: '15px' }}>Welcome, {user?.name}!</span>
          ) : (
            <Link to="/login" style={{ textDecoration: 'none', color: '#007bff' }}>Login</Link>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Rute yang dilindungi untuk SEMUA user terautentikasi */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Route>

        {/* Rute yang dilindungi KHUSUS untuk role 'admin' */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}> {/* Proteksi khusus admin */}
          <Route path="/admin/users" element={<UserManagementPage />} /> {/* Rute baru */}
          <Route path="/admin/users/create" element={<CreateUserPage />} /> {/* Rute baru untuk Create User */}
          {/* Tambahkan rute admin lainnya di sini */}
        </Route>

        <Route path="/" element={
          <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>Welcome to the App!</h1>
            <p>Please {isAuthenticated ? 'go to your ' : ''}
              {isAuthenticated ? <Link to="/dashboard">Dashboard</Link> : <Link to="/login">Login</Link>}
              {isAuthenticated ? '' : ' to access the content.'}
            </p>
          </div>
        } />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={
          <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h2>404 - Page Not Found</h2>
            <p>The page you are looking for does not exist.</p>
            <Link to="/">Go to Home</Link>
          </div>
        } />
      </Routes>
    </div>
  );
};

export default App;