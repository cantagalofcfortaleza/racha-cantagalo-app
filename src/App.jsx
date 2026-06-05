import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Vagas from './pages/Vagas';
import AdminDashboard from './pages/AdminDashboard';
import Sumula from './pages/Sumula';
import Ranking from './pages/Ranking';

// Componente para proteger rotas (Redireciona para login se não estiver autenticado)
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>;
  
  return user ? children : <Navigate to="/login" replace />;
}

// Componente para rotas de administrador
function AdminRoute({ children }) {
  const { user, profile, loading } = useAuth();
  
  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>;
  
  return user && profile?.role === 'admin' ? children : <Navigate to="/" replace />;
}

// Componente principal do App com roteamento
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route 
        path="/" 
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/app/perfil" 
        element={
          <PrivateRoute>
            <Profile />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/app/vagas" 
        element={
          <PrivateRoute>
            <Vagas />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/app/ranking" 
        element={
          <PrivateRoute>
            <Ranking />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/admin" 
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } 
      />
      <Route 
        path="/admin/sumula/:id" 
        element={
          <AdminRoute>
            <Sumula />
          </AdminRoute>
        } 
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
