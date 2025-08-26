import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ProtectedRoute = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Cargando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // CORRECCIÓN: Esta ruta ahora es exclusivamente para pacientes.
  // Si el usuario no es un paciente, no puede acceder y es redirigido.
  if (user?.role !== 'patient') {
    // Si es un admin, lo mandamos a su panel. Si no, a la página principal.
    const redirectTo = user?.role?.includes('admin') ? '/admin/panel' : '/';
    return <Navigate to={redirectTo} replace />;
  }
  
  // Si es un paciente, puede ver el contenido.
  return <Outlet />;
};

export default ProtectedRoute;
