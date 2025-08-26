import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const DoctorRoute = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div>Cargando...</div>; // O un spinner
  }
  
  // Redirige si no está autenticado o si no tiene el rol de 'doctor'
  if (!isAuthenticated || user?.role !== 'doctor') {
    return <Navigate to="/doctor/login" replace />;
  }

  return <Outlet />;
};

export default DoctorRoute;
