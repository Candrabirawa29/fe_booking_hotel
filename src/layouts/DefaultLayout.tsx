// src/layouts/DefaultLayout.tsx
import { Sidebar } from '@/components/ui/sidebar';
import React from 'react';

// Definisikan props yang diterima layout, biasanya children
interface DefaultLayoutProps {
  children: React.ReactNode; // React.ReactNode bisa berupa elemen JSX, string, number, array, dll.
}

const DefaultLayout: React.FC<DefaultLayoutProps> = ({ children }) => {
  return (
    <div className="layout-container">

      <main className="layout-content">
        <Sidebar/>
        {children} {/* Ini adalah tempat di mana konten halaman akan dirender */}
      </main>

      <footer className="main-footer">
        {/* Contoh Footer */}
        <p>&copy; 2025 My Awesome App. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default DefaultLayout;
