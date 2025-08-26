import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthPageLayout from '../components/layout/AuthPageLayout';
import CustomButton from '../components/ui/CustomButton';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin =  async  (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (result.success) {
      if (result.user.role.includes('admin')) {
        navigate('/admin/panel', { replace: true });
      } else {
        navigate('/panel', { replace: true });
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <AuthPageLayout  title ="Bienvenido de Nuevo"  subtitle ="Ingresa a tu cuenta para gestionar tus turnos.">
      <form  className ="space-y-6"  onSubmit ={handleLogin}>
        <div  className ="relative">
            <User  className ="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input  type ="email"  placeholder ="Correo Electrónico"  value ={email}  onChange ={(e) => setEmail(e.target.value)}  className ="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500"  required  />
        </div>
        <div  className ="relative">
            <Lock  className ="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input  type ="password"  placeholder ="Contraseña"  value ={password}  onChange ={(e) => setPassword(e.target.value)}  className ="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500"  required  />
        </div>
        
        {error && <p  className ="text-red-500 text-sm text-center">{error}</p>}
        
        {/* CORRECCIÓN: Se usa <Link> en lugar de <a> */}
        <div className="flex justify-between items-center text-sm">
            <Link to="/activar-cuenta" className="font-medium text-teal-600 hover:text-teal-700">¿Necesitas activar tu cuenta?</Link>
            <Link to="/forgot-password" className="font-medium text-teal-600 hover:text-teal-700">¿Olvidaste tu contraseña?</Link>
        </div>

        <CustomButton  type ="submit"  className ="w-full">Iniciar Sesión</CustomButton>
      </form>
      <p  className ="text-sm text-center text-gray-600 mt-6">¿Aún no tienes una cuenta?{' '}<Link  to ="/registro"  className ="font-medium text-teal-600 hover:text-teal-700">Infórmate aquí</Link></p>
    </AuthPageLayout>
  );
};

export default LoginPage;
