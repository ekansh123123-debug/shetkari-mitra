import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { WorkersPage } from './pages/WorkersPage';
import { WorkerDetailPage } from './pages/WorkerDetailPage';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { WorkerDashboard } from './pages/WorkerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { HelpPage } from './pages/HelpPage';

function ProtectedRoute({
  allowedRole,
  children,
}: {
  allowedRole: 'farmer' | 'worker' | 'admin';
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return <div className="py-16 text-center font-bold text-slate-600">{t.common.loading}</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-emerald-200 bg-white py-6 text-center text-xs text-slate-600">
      <div className="mx-auto max-w-7xl px-4">
        <strong className="text-emerald-900">{t.brandName}</strong> — {t.tagline}
      </div>
    </footer>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <div className="flex min-h-[100dvh] flex-col">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/workers" element={<WorkersPage />} />
                  <Route path="/workers/:id" element={<WorkerDetailPage />} />
                  <Route
                    path="/farmer"
                    element={
                      <ProtectedRoute allowedRole="farmer">
                        <FarmerDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/worker"
                    element={
                      <ProtectedRoute allowedRole="worker">
                        <WorkerDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute allowedRole="admin">
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/help" element={<HelpPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
