// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '../types/user'; // Import tipe User

// Definisikan tipe untuk AuthState yang akan disediakan oleh context
interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    roles: string[];
    login: (userData: User, token: string, roles?: string[]) => void;
    logout: () => void;
    hasRole: (roleName: string) => boolean;
    loading: boolean; // Menunjukkan apakah proses inisialisasi autentikasi sedang berlangsung
}

// Buat Context dengan nilai default
const AuthContext = createContext<AuthState | undefined>(undefined);

// Props untuk AuthProvider
interface AuthProviderProps {
    children: ReactNode;
}

// Komponen AuthProvider
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [user, setUser] = useState<User | null>(null);
    const [roles, setRoles] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(true); // Untuk inisialisasi awal

    // Efek untuk memuat status autentikasi dari localStorage saat aplikasi dimuat
    useEffect(() => {
        const token = localStorage.getItem('authToken');
        const storedUser = localStorage.getItem('currentUser');
        const storedRoles = localStorage.getItem('userRoles');

        if (token && storedUser) {
            try {
                const parsedUser: User = JSON.parse(storedUser);
                const parsedRoles: string[] = storedRoles ? JSON.parse(storedRoles) : [];
                setUser(parsedUser);
                setRoles(parsedRoles);
                setIsAuthenticated(true);
            } catch (e) {
                console.error("Failed to parse stored user or roles:", e);
                // Clear invalid data
                localStorage.removeItem('authToken');
                localStorage.removeItem('currentUser');
                localStorage.removeItem('userRoles');
            }
        }
        setLoading(false); // Selesai memuat
    }, []);

    // Fungsi untuk login
    const login = (userData: User, token: string, userRoles: string[] = []) => {
        localStorage.setItem('authToken', token);
        localStorage.setItem('currentUser', JSON.stringify(userData));
        localStorage.setItem('userRoles', JSON.stringify(userRoles));
        setUser(userData);
        setRoles(userRoles);
        setIsAuthenticated(true);
    };

    // Fungsi untuk logout
    const logout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('userRoles');
        setUser(null);
        setRoles([]);
        setIsAuthenticated(false);
    };

    // Fungsi untuk memeriksa peran
    const hasRole = (roleName: string): boolean => {
        return roles.includes(roleName);
    };

    const authState: AuthState = {
        isAuthenticated,
        user,
        roles,
        login,
        logout,
        hasRole,
        loading,
    };

    return (
        <AuthContext.Provider value={authState}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom Hook untuk menggunakan AuthContext
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};