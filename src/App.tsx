import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';

// --- Mendefinisikan Tipe Data ---
interface User {
  name: string;
  email: string;
}

// Skema validasi Zod untuk formulir pendaftaran
const registerSchema = z.object({
  name: z.string().min(2, "Nama harus memiliki setidaknya 2 karakter"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(8, "Kata sandi harus memiliki setidaknya 8 karakter"),
});

type RegisterFormData = z.infer<typeof registerSchema>;

// --- Komponen Shadcn/ui Sederhana (untuk contoh mandiri) ---
const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`}>
    {children}
  </div>
);
const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>
    {children}
  </div>
);
const CardTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <h3 className={`text-2xl font-semibold leading-none tracking-tight ${className}`}>
    {children}
  </h3>
);
const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`p-6 pt-0 ${className}`}>
    {children}
  </div>
);
const CardFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`flex items-center p-6 pt-0 ${className}`}>
    {children}
  </div>
);
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default' | 'outline' | 'link' }> = ({ children, variant = 'default', className = '', ...props }) => {
  const baseClasses = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2';
  const variantClasses = {
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
    link: 'text-primary underline-offset-4 hover:underline',
  };
  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};
const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ type = 'text', placeholder = '', className = '', ...props }, ref) => (
  <input
    type={type}
    placeholder={placeholder}
    className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    ref={ref}
    {...props}
  />
));
Input.displayName = 'Input';
const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = ({ children, className = '', ...props }) => (
  <label
    className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
    {...props}
  >
    {children}
  </label>
);

// --- Komponen Halaman Login ---
const LoginPage: React.FC<{ onLogin: (email: string, password: string) => Promise<boolean> }> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Email dan password tidak boleh kosong.');
      return;
    }
    setIsLoading(true);
    const success = await onLogin(email, password);
    setIsLoading(false);
    if (!success) {
      setError('Login gagal. Silakan periksa kredensial Anda.');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Login
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button variant="link" onClick={() => navigate('/register')} disabled={isLoading}>
            Belum punya akun? Daftar
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

// --- Komponen Halaman Register ---
const RegisterPage: React.FC<{ onRegister: (data: RegisterFormData) => Promise<boolean> }> = ({ onRegister }) => {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setError(null);
    setIsLoading(true);
    const success = await onRegister(data);
    setIsLoading(false);
    if (!success) {
      setError("Registrasi gagal. Silakan periksa data Anda dan coba lagi.");
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Daftar Akun Baru</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Lengkap</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                {...register('name')}
                disabled={isLoading}
              />
              {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                {...register('email')}
                disabled={isLoading}
              />
              {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
                disabled={isLoading}
              />
              {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Daftar
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button variant="link" onClick={() => navigate('/login')} disabled={isLoading}>
            Sudah punya akun? Login
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

// --- Komponen Halaman Dashboard (Terlindungi) ---
const DashboardPage: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-50">
      <h1 className="text-4xl font-bold mb-4">Selamat Datang, {user.name}!</h1>
      <p className="text-lg mb-8">Anda berhasil login ke dashboard.</p>
      <Button onClick={onLogout}>Logout</Button>
    </div>
  );
};

// --- Komponen Halaman Utama (Publik) ---
const HomePage: React.FC<{ user: User | null; onLogout: () => void }> = ({ user, onLogout }) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-50 text-center">
      <h1 className="text-5xl font-extrabold mb-4">Aplikasi Otentikasi</h1>
      <p className="text-xl max-w-2xl mb-8">
        Selamat datang di halaman utama. Ini adalah halaman yang bisa dilihat semua orang.
      </p>
      <div className="space-x-4">
        {user ? (
          <>
            <Button onClick={() => navigate('/dashboard')}>
              Lihat Dashboard
            </Button>
            <Button variant="outline" onClick={onLogout}>
              Logout
            </Button>
          </>
        ) : (
          <Button onClick={() => navigate('/login')}>
            Login atau Daftar
          </Button>
        )}
      </div>
    </div>
  );
};

// --- Komponen Pelindung Rute (Protected Route) ---
const ProtectedRoute: React.FC<{ children: React.ReactNode; user: User | null }> = ({ children, user }) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// --- Komponen Utama (App) ---
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    if (storedToken) {
      // Di aplikasi nyata, Anda akan memanggil API untuk mendapatkan data pengguna
      // dengan menggunakan token ini. Untuk contoh ini, kita pakai data mock.
      const mockUser = { name: 'Pengguna', email: 'user@example.com' };
      setUser(mockUser);
    }
  }, []);

  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await axios.post('https://b22aef0c6e73.ngrok-free.app/api/login', {
        email,
        password,
      });

      const { user: userData, token } = response.data;
      localStorage.setItem('authToken', token);
      setUser(userData);
      return true;
    } catch (error) {
      console.error('Login gagal:', error);
      localStorage.removeItem('authToken');
      return false;
    }
  };

  const handleRegister = async (data: RegisterFormData) => {
    try {
      await axios.post('https://b22aef0c6e73.ngrok-free.app/api/register', data);
      return true;
    } catch (error) {
      console.error('Registrasi gagal:', error);
      return false;
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('authToken');
    navigate('/');
  };

  return (
    <div className="font-sans antialiased text-foreground bg-background">
      <Routes>
        <Route path="/" element={<HomePage user={user} onLogout={handleLogout} />} />
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="/register" element={<RegisterPage onRegister={handleRegister} />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              {user ? <DashboardPage user={user} onLogout={handleLogout} /> : null}
            </ProtectedRoute>
          }
        />
        <Route path="*" element={
          <div className="flex items-center justify-center h-screen text-4xl font-bold text-red-500">
            404 - Halaman Tidak Ditemukan
          </div>
        } />
      </Routes>
    </div>
  );
}
