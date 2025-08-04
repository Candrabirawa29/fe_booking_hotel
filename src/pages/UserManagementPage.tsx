// src/pages/UserManagementPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import type { ApiResponse, PaginationMeta, ErrorDetail } from '../types/api';
import type { User } from '../types/user';
import debounce from 'lodash.debounce'; // Install lodash.debounce: npm install lodash.debounce

// Definisi Role (opsional, bisa diambil dari API jika ada endpoint untuk daftar role)
const availableRoles = ['admin', 'user']; // Sesuaikan dengan roles di sistem Anda

const UserManagementPage: React.FC = () => {
    const { hasRole, user: currentUser } = useAuth(); // Dapatkan hasRole dari AuthContext
    const [users, setUsers] = useState<User[]>([]);
    const [meta, setMeta] = useState<PaginationMeta | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // State untuk filter dan sorting
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [filterRole, setFilterRole] = useState<string>('');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [perPage, setPerPage] = useState<number>(5);

    // State untuk manajemen individual user (opsional, jika ada fitur edit/view detail)
    // const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const fetchUsers = useCallback(
        async (page: number = currentPage, search: string = searchTerm, role: string = filterRole) => {
            setLoading(true);
            setError(null);

            try {
                const params = {
                    page: page,
                    per_page: perPage,
                    search: search,
                    role: role,
                    sortBy: sortBy,
                    sortOrder: sortOrder,
                };

                // Hapus parameter yang kosong agar tidak dikirim ke API
                Object.keys(params).forEach((key) => {
                    if (!params[key as keyof typeof params]) {
                        delete params[key as keyof typeof params];
                    }
                });

                const response = await api.get<ApiResponse<User[]>>('/users', { params });

                if (response.data.status === 200 && response.data.data) {
                    setUsers(response.data.data);
                    console.log(response.data.data);

                    setMeta(response.data.meta || null);
                } else {
                    setError(response.data.error || 'Failed to fetch users.');
                }
            } catch (err: any) {
                console.error('Error fetching users:', err);
                if (err.response && err.response.data) {
                    const apiError: ApiResponse<null> = err.response.data;
                    setError(apiError.message || apiError.error || 'An unexpected error occurred.');
                    // Handle 401/403: user not authorized (already handled by ProtectedRoute)
                } else {
                    setError('Network error or server unreachable.');
                }
            } finally {
                setLoading(false);
            }
        },
        [perPage, sortBy, sortOrder, currentPage, searchTerm, filterRole] // Dependency array untuk useCallback
    );

    // Debounce search term untuk mengurangi jumlah request API
    const debouncedSearch = useCallback(
        debounce((nextSearchTerm: string) => {
            setSearchTerm(nextSearchTerm);
            setCurrentPage(1); // Reset page saat search term berubah
        }, 500),
        []
    );

    useEffect(() => {
        // Panggil fetchUsers setiap kali parameter filter/sort/paginasi berubah
        fetchUsers(currentPage, searchTerm, filterRole);
    }, [currentPage, searchTerm, filterRole, sortBy, sortOrder, fetchUsers]);


    // Handler untuk paginasi
    const handlePageChange = (newPage: number) => {
        if (meta && newPage >= 1 && newPage <= meta.last_page) {
            setCurrentPage(newPage);
        }
    };

    // Handler untuk change per_page
    const handlePerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setPerPage(Number(e.target.value));
        setCurrentPage(1); // Reset page saat per_page berubah
    };

    // Handler untuk sort
    const handleSortChange = (column: string) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(column);
            setSortOrder('asc'); // Default ke asc saat kolom baru dipilih
        }
        setCurrentPage(1); // Reset page saat sort berubah
    };

    if (!hasRole('admin')) {
        // Ini seharusnya sudah ditangani oleh ProtectedRoute, tapi sebagai fallback
        return (
            <div style={{ textAlign: 'center', marginTop: '50px', color: 'red' }}>
                <h2>Access Denied!</h2>
                <p>You do not have administrative privileges to access this page.</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1000px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2>Manage Users</h2>

            {/* Filter and Search Controls */}
            <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input
                    type="text"
                    placeholder="Search by name, email, or role..."
                    defaultValue={searchTerm} // Gunakan defaultValue agar debounce tidak lag di UI
                    onChange={(e) => debouncedSearch(e.target.value)}
                    style={{ padding: '8px', flex: '1 1 200px' }}
                />
                <select
                    value={filterRole}
                    onChange={(e) => {
                        setFilterRole(e.target.value);
                        setCurrentPage(1); // Reset page saat filter role berubah
                    }}
                    style={{ padding: '8px', flex: '0 1 150px' }}
                >
                    <option value="">All Roles</option>
                    {availableRoles.map(role => (
                        <option key={role} value={role}>{role.charAt(0).toUpperCase() + role.slice(1)}</option>
                    ))}
                </select>
                <select
                    value={perPage}
                    onChange={handlePerPageChange}
                    style={{ padding: '8px', flex: '0 1 100px' }}
                >
                    <option value="5">5 / Page</option>
                    <option value="25">25 / Page</option>
                    <option value="50">50 / Page</option>
                </select>
            </div>

            {loading && <p style={{ textAlign: 'center' }}>Loading users...</p>}
            {error && <p style={{ color: 'red', textAlign: 'center' }}>Error: {error}</p>}

            {!loading && !error && users.length === 0 && <p style={{ textAlign: 'center' }}>No users found.</p>}

            {!loading && !error && users.length > 0 && (
                <>
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f2f2f2' }}>
                                <th style={tableHeaderStyle} onClick={() => handleSortChange('id')}>ID {sortBy === 'id' && (sortOrder === 'asc' ? '↑' : '↓')}</th>
                                <th style={tableHeaderStyle} onClick={() => handleSortChange('name')}>Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}</th>
                                <th style={tableHeaderStyle} onClick={() => handleSortChange('email')}>Email {sortBy === 'email' && (sortOrder === 'asc' ? '↑' : '↓')}</th>
                                <th style={tableHeaderStyle} onClick={() => handleSortChange('role_name')}>Roles {sortBy === 'role_name' && (sortOrder === 'asc' ? '↑' : '↓')}</th>
                                <th style={tableHeaderStyle} onClick={() => handleSortChange('created_at')}>Created At {sortBy === 'created_at' && (sortOrder === 'asc' ? '↑' : '↓')}</th>
                                <th style={tableHeaderStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={tableCellStyle}>{user.id}</td>
                                    <td style={tableCellStyle}>{user.name}</td>
                                    <td style={tableCellStyle}>{user.email}</td>
                                    <td style={tableCellStyle}>
                                        {user.roles.length > 0 ? user.roles.map(r => r.name).join(', ') : 'No Role'}
                                    </td>
                                    <td style={tableCellStyle}>{new Date(user.created_at).toLocaleDateString()}</td>
                                    <td style={tableCellStyle}>
                                        <button style={actionButtonStyle}>Edit</button>
                                        <button style={{ ...actionButtonStyle, backgroundColor: '#dc3545', marginLeft: '5px' }}>Delete</button>
                                        {/* Tambah tombol untuk manage roles */}
                                        <button style={{ ...actionButtonStyle, backgroundColor: '#ffc107', color: '#333', marginLeft: '5px' }}>Manage Roles</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Pagination Controls */}
                    {meta && (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '20px', gap: '10px' }}>
                            <button
                                onClick={() => handlePageChange(meta.current_page - 1)}
                                disabled={meta.current_page === 1 || loading}
                                style={paginationButtonStyle}
                            >
                                Previous
                            </button>
                            <span>
                                Page {meta.current_page} of {meta.last_page}
                            </span>
                            <button
                                onClick={() => handlePageChange(meta.current_page + 1)}
                                disabled={meta.current_page === meta.last_page || loading}
                                style={paginationButtonStyle}
                            >
                                Next
                            </button>
                            <span style={{ marginLeft: '20px', fontSize: '0.9em', color: '#555' }}>Total Users: {meta.total}</span>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

// --- Komponen Pembantu: UserRolesDisplay (Untuk menampilkan Roles) ---
// Ini diperlukan karena endpoint /api/users hanya mengembalikan data users.*
// tanpa eager loading roles secara default agar efisien untuk paginasi.
// Jika Anda ingin menampilkan roles, Anda perlu:
// A) Eager load roles di backend endpoint /api/users (misal: `User::with('roles')...`)
// B) Atau fetch roles secara terpisah per user (kurang efisien)
// C) Atau tambahkan kolom virtual di User model (appends) yang berisi role names.
// Saya akan menggunakan opsi C sebagai contoh di backend Laravel (bagian selanjutnya)
// Namun, untuk sementara, kita buat komponen yang fetch roles jika tidak tersedia langsung.
// Atau lebih baik, pastikan User API Anda mengembalikan `roles` array langsung.

// Untuk sementara, jika Anda belum memodifikasi API /users untuk eager load roles,
// ini adalah komponen placeholder. Nantinya, Anda bisa hapus jika API sudah mengembalikan roles.
// interface UserRolesDisplayProps {
//     userId: number;
// }
// const UserRolesDisplay: React.FC<UserRolesDisplayProps> = ({ userId }) => {
//     const [roles, setRoles] = useState<string[]>([]);
//     const [roleLoading, setRoleLoading] = useState(true);

//     useEffect(() => {
//         const fetchUserRoles = async () => {
//             setRoleLoading(true);
//             try {
//                 // Asumsi ada endpoint /api/users/{id}/roles
//                 // Atau, yang lebih baik, API /api/users sudah eager-load roles
//                 const response = await api.get<ApiResponse<{ roles: [] }>>(`/users/${userId}/roles`);
//                 if (response.data.status === 200 && response.data.data) {
//                     setRoles(response.data.data.roles);
//                 }
//             } catch (err) {
//                 console.error(`Failed to fetch roles for user ${userId}:`, err);
//             } finally {
//                 setRoleLoading(false);
//             }
//         };
//         // HANYA jika Anda TIDAK eager loading roles di API /users
//         // fetchUserRoles();
//     }, [userId]);

//     // Untuk saat ini, anggaplah API /users akan mengembalikan user.roles
//     // Jika tidak, Anda perlu mengubah cara fetch atau membuat API lain.
//     // Jika User object langsung memiliki `roles` property setelah eager loading:
//     // Contoh di UserManagementPage: <td style={tableCellStyle}>{user.roles.map(r => r.name).join(', ')}</td>
//     return roleLoading ? 'Loading...' : (roles.length > 0 ? roles.join(', ') : 'No Role');
// };

// Styles (bisa dipindahkan ke file CSS atau module CSS)
const tableHeaderStyle: React.CSSProperties = {
    padding: '12px 15px',
    border: '1px solid #ddd',
    textAlign: 'left',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
};

const tableCellStyle: React.CSSProperties = {
    padding: '10px 15px',
    border: '1px solid #ddd',
    textAlign: 'left',
    verticalAlign: 'top'
};

const actionButtonStyle: React.CSSProperties = {
    padding: '6px 10px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.85em'
};

const paginationButtonStyle: React.CSSProperties = {
    padding: '8px 15px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9em'
};

export default UserManagementPage;