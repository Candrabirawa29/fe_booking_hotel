// Contoh di komponen Login.tsx atau service autentikasi
import api from '../services/api'; // Sesuaikan path

interface LoginResponse {
  token: string;
  user: { id: number; name: string; email: string };
  // ... properti lain
}

const handleLogin = async (credentials: any) => {
  try {
    const response = await api.post<LoginResponse>('/auth/login', credentials);
    const { token, user } = response.data;

    // Simpan token ke localStorage
    localStorage.setItem('authToken', token);
    // Simpan data user jika diperlukan
    localStorage.setItem('currentUser', JSON.stringify(user));

    // Arahkan pengguna ke dashboard
    // navigate('/dashboard'); // Menggunakan useNavigate dari React Router DOM
  } catch (error) {
    console.error('Login failed:', error);
    // Tampilkan pesan error ke pengguna
  }
};
