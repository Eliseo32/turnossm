import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const AdminRoute = () => {
  const { isAuthenticated, user, loading } = useAuth();
  
  if (loading) {
    return <div>Cargando...</div>; // O un spinner
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // CORRECCIÓN: Comprobar si el rol del usuario incluye la palabra 'admin'
  const isAdmin = user?.role?.includes('admin');

  return isAdmin ? <Outlet /> : <Navigate to="/panel" replace />;
};

export default AdminRoute;
