import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import HomeCatalog from './pages/HomeCatalog';
import ResourceBooking from './pages/ResourceBooking';
import MyBookings from './pages/MyBookings';
import AdminRequests from './pages/AdminRequests';
import AdminResources from './pages/AdminResources';
import AdminUsers from './pages/AdminUsers';
import PasswordChange from './pages/PasswordChange';

function AppRoutes() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem('campus-theme');
    return ['dark', 'pink', 'neon'].includes(savedTheme) ? savedTheme : 'light';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('campus-theme', theme);
  }, [theme]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Se inițializează Campus Cercetare...
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="*"
          element={<Navigate to="/login" replace state={{ from: location }} />}
        />
      </Routes>
    );
  }

  if (user.mustChangePassword) {
    return (
      <Routes>
        <Route path="/schimba-parola" element={<PasswordChange forced />} />
        <Route path="*" element={<Navigate to="/schimba-parola" replace />} />
      </Routes>
    );
  }

  return (
    <Layout theme={theme} onThemeChange={setTheme}>
      <Routes>
        <Route
          path="/login"
          element={<Navigate to={user.role === 'ADMIN' ? '/admin/cereri' : '/'} replace />}
        />
        <Route path="/register" element={<Navigate to="/" replace />} />
        <Route path="/schimba-parola" element={<Navigate to="/setari" replace />} />
        <Route path="/" element={<HomeCatalog />} />
        <Route path="/resursa/:id" element={<ResourceBooking />} />
        <Route path="/rezervarile-mele" element={<MyBookings />} />
        <Route
          path="/setari"
          element={<PasswordChange />}
        />
        <Route path="/admin/cereri" element={<AdminRequests mode="PENDING" />} />
        <Route path="/admin/istoric" element={<AdminRequests mode="HISTORY" />} />
        <Route
          path="/admin/utilizatori"
          element={user.role === 'ADMIN' ? <AdminUsers /> : <Navigate to="/" replace />}
        />
        <Route
          path="/admin/imagini"
          element={user?.role === 'ADMIN' ? <Navigate to="/admin/resurse" replace /> : <Navigate to="/" replace />}
        />
        <Route
          path="/admin/resurse"
          element={user?.role === 'ADMIN' ? <AdminResources /> : <Navigate to="/" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}