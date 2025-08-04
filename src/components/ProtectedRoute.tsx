// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: string[]; // Prop baru: array of roles yang diizinkan
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, hasRole, loading } = useAuth(); // Ambil hasRole()

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading authentication...</div>;
  }

  // Cek autentikasi terlebih dahulu
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Cek otorisasi berdasarkan role jika allowedRoles diberikan
  if (allowedRoles && allowedRoles.length > 0) {
    // Periksa apakah user memiliki SETIDAKNYA SATU dari role yang diizinkan
    const userHasRequiredRole = allowedRoles.some(role => hasRole(role));

    if (!userHasRequiredRole) {
      // Jika tidak punya role yang diizinkan, arahkan ke halaman unauthorized atau 403
      // Anda bisa membuat halaman khusus untuk Unauthorized
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // Jika terautentikasi dan memiliki role yang diizinkan (jika disyaratkan), render komponen anak
  return <Outlet />;
};

export default ProtectedRoute;