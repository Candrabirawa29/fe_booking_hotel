// src/pages/UnauthorizedPage.tsx
import React from 'react';
import { Link } from 'react-router-dom';

const UnauthorizedPage: React.FC = () => {
  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h2>Access Denied!</h2>
      <p>You do not have the necessary permissions to view this page.</p>
      <Link to="/dashboard" style={{ textDecoration: 'none', color: '#007bff', fontWeight: 'bold' }}>Go to Dashboard</Link>
    </div>
  );
};

export default UnauthorizedPage;