import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import AuthPageLayout from '../components/layout/AuthPageLayout';
import CustomButton from '../components/ui/CustomButton';
import { Mail, User, Stethoscope } from 'lucide-react';

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [userType, setUserType] = useState('user'); // 'user' para pacientes/admins, 'doctor' para médicos
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            const response = await apiClient.post('/auth/forgot-password', { email, userType });
            setMessage(response.data.message);
        } catch (error) {
            // Mostramos un mensaje genérico para no revelar información
            setMessage('Si tu correo está registrado, recibirás un enlace para recuperar tu contraseña.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPageLayout title="Recuperar Contraseña" subtitle="Ingresa tu email y te enviaremos un enlace para restablecerla.">
            <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="text-center">
                    <p className="text-sm font-medium text-gray-600 mb-2">¿Eres paciente/admin o médico?</p>
                    <div className="inline-flex rounded-lg shadow-sm">
                        <button type="button" onClick={() => setUserType('user')} className={`px-4 py-2 text-sm font-semibold border rounded-l-lg flex items-center gap-2 ${userType === 'user' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-700'}`}>
                            <User size={16} /> Paciente / Admin
                        </button>
                        <button type="button" onClick={() => setUserType('doctor')} className={`px-4 py-2 text-sm font-semibold border rounded-r-lg flex items-center gap-2 ${userType === 'doctor' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-700'}`}>
                            <Stethoscope size={16} /> Médico
                        </button>
                    </div>
                </div>

                <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input type="email" placeholder="Correo Electrónico" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500" required />
                </div>

                {message && <p className="text-green-600 text-sm text-center font-semibold">{message}</p>}

                <CustomButton type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Enviando...' : 'Enviar Enlace de Recuperación'}
                </CustomButton>
            </form>
            <p className="text-sm text-center text-gray-600 mt-6">
                ¿Recordaste tu contraseña?{' '}
                <Link to="/login" className="font-medium text-teal-600 hover:text-teal-700">
                    Volver a Iniciar Sesión
                </Link>
            </p>
        </AuthPageLayout>
    );
};

export default ForgotPasswordPage;
