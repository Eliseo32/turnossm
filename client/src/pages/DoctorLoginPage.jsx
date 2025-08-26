import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Stethoscope, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthPageLayout from '../components/layout/AuthPageLayout';
import CustomButton from '../components/ui/CustomButton';

const DoctorLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { doctorLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const result = await doctorLogin(email, password);
    if (result.success) {
      navigate('/doctor/agenda', { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <AuthPageLayout title="Portal del Médico" subtitle="Accede a tu agenda y gestiona tus consultas.">
      <form className="space-y-6" onSubmit={handleLogin}>
        <div className="relative">
            <Stethoscope className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type="email" placeholder="Correo Electrónico Profesional" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500" required />
        </div>
        <div className="relative">
            <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500" required />
        </div>
        
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        
        <div className="text-right">
            <Link to="/forgot-password" className="text-sm font-medium text-teal-600 hover:text-teal-700">¿Olvidaste tu contraseña?</Link>
        </div>

        <CustomButton type="submit" className="w-full">Iniciar Sesión</CustomButton>
      </form>
      <p className="text-sm text-center text-gray-600 mt-6">
        ¿Eres un paciente?{' '}
        <Link to="/login" className="font-medium text-teal-600 hover:text-teal-700">
          Accede aquí
        </Link>
      </p>
    </AuthPageLayout>
  );
};

export default DoctorLoginPage;
