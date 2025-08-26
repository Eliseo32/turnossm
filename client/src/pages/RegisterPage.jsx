import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, AtSign, Hash, ShieldPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthPageLayout from '../components/layout/AuthPageLayout';
import CustomButton from '../components/ui/CustomButton';

const RegisterPage = () => {
    const [formData, setFormData] = useState({ 
        fullName: '', 
        dni: '', 
        obraSocialNumber: '', // Nuevo campo
        email: '', 
        password: '' 
    });
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const result = await register(formData);
        if (result.success) {
            // Redirigir al panel del paciente después de un registro exitoso
            navigate('/panel');
        } else {
            setError(result.message);
        }
    };

    return (
        <AuthPageLayout title="Crea tu Cuenta" subtitle="Es rápido, fácil y seguro.">
            <form className="space-y-4" onSubmit={handleSubmit}>
                 <div className="relative">
                    <User className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input type="text" name="fullName" placeholder="Nombre y Apellido" onChange={handleChange} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 rounded-full" required />
                </div>
                 <div className="relative">
                    <Hash className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input type="text" name="dni" placeholder="DNI" onChange={handleChange} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 rounded-full" required />
                </div>
                 <div className="relative">
                    <ShieldPlus className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input type="text" name="obraSocialNumber" placeholder="N° de Carnet de Obra Social (Opcional)" onChange={handleChange} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 rounded-full" />
                </div>
                 <div className="relative">
                    <AtSign className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input type="email" name="email" placeholder="Correo Electrónico" onChange={handleChange} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 rounded-full" required />
                </div>
                 <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input type="password" name="password" placeholder="Crear Contraseña" onChange={handleChange} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 rounded-full" required />
                </div>
                
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                
                <div className="pt-2">
                    <CustomButton type="submit" className="w-full">Crear Cuenta</CustomButton>
                </div>
            </form>
            <p className="text-sm text-center text-gray-600 mt-6">
                ¿Ya tienes una cuenta?{' '}
                <Link to="/login" className="font-medium text-teal-600 hover:text-teal-700">
                    Inicia sesión
                </Link>
            </p>
        </AuthPageLayout>
    );
};

export default RegisterPage;
