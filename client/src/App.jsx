import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ActivationPage from './pages/ActivationPage';
import DoctorLoginPage from './pages/DoctorLoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import PatientDashboard from './pages/PatientDashboard';
import NewAppointmentPage from './pages/NewAppointmentPage';
import PatientAppointments from './pages/PatientAppointments';
import PatientProfile from './pages/PatientProfile';
import AdminDashboard from './pages/AdminDashboard';
import AdminPatients from './pages/AdminPatients';
import AdminDoctors from './pages/AdminDoctors';
import AdminSpecialties from './pages/AdminSpecialties';
import AdminDoctorSchedules from './pages/AdminDoctorSchedules';
import AdminAppointments from './pages/AdminAppointments';
import AdminHealthCenters from './pages/AdminHealthCenters';
import AdminUsers from './pages/AdminUsers';
import DoctorDashboard from './pages/DoctorDashboard';
import ProtectedRoute from './components/utils/ProtectedRoute';
import AdminRoute from './components/utils/AdminRoute';
import DoctorRoute from './components/utils/DoctorRoute';
import NotFoundPage from './pages/NotFoundPage';
import { useAuth } from './contexts/AuthContext';
import PatientFamily from './pages/PatientFamily';
import PatientDocuments from './pages/PatientDocuments';

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen bg-gray-50 text-teal-600 font-bold">Cargando Aplicación...</div>;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />
      <main className="flex-grow pt-20">
        <Routes>
          { /* Rutas Públicas */ }
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/activar-cuenta" element={<ActivationPage />} />
          <Route path="/doctor/login" element={<DoctorLoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} /> {/* NUEVA RUTA */}
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} /> {/* NUEVA RUTA */}
          
          { /* Rutas Protegidas para Pacientes */ }
          <Route element={<ProtectedRoute />}>
            <Route path="/panel" element={<PatientDashboard />} />
            <Route path="/panel/nuevo-turno" element={<NewAppointmentPage />} />
            <Route path="/panel/turnos" element={<PatientAppointments />} />
            <Route path="/panel/familia" element={<PatientFamily />} />
            <Route path="/panel/documentos" element={<PatientDocuments />} />            
            <Route path="/panel/perfil" element={<PatientProfile />} />
          </Route>

          { /* Rutas Protegidas para Administradores */ }
          <Route element={<AdminRoute />}>
            <Route path="/admin/panel" element={<AdminDashboard />} />
            <Route path="/admin/patients" element={<AdminPatients />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/doctors" element={<AdminDoctors />} />
            <Route path="/admin/specialties" element={<AdminSpecialties />} />
            <Route path="/admin/doctors/:doctorId/schedules" element={<AdminDoctorSchedules />} />
            <Route path="/admin/appointments" element={<AdminAppointments />} />
            <Route path="/admin/health-centers" element={<AdminHealthCenters />} />
          </Route>

          { /* Rutas Protegidas para Médicos */ }
          <Route element={<DoctorRoute />}>
            <Route path="/doctor/agenda" element={<DoctorDashboard />} />
          </Route>
          
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!isAuthenticated && <Footer />}
    </div>
  );
}

export default App;
