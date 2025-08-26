import React, { useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import AuthPageLayout from '../components/layout/AuthPageLayout';
import CustomButton from '../components/ui/CustomButton';
import { Lock } from 'lucide-react';

function useQuery() {
    return new URLSearchParams(useLocation().search);
}

const ResetPasswordPage = () => {
    const { token } = useParams();
    const query = useQuery();
    const userType = query.get('userType');
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }
        setError('');
        setLoading(true);

        try {
            const response = await apiClient.post(`/auth/reset-password/${token}`, { password, userType });
            setMessage(response.data.message);
            setTimeout(() => {
                if (userType === 'doctor') {
                    navigate('/doctor/login');
                } else {
                    navigate('/login');
                }
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Ocurrió un error al restablecer la contraseña.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPageLayout title="Restablecer Contraseña" subtitle="Ingresa tu nueva contraseña a continuación.">
            <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input type="password" placeholder="Nueva Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500" required />
                </div>
                <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input type="password" placeholder="Confirmar Nueva Contraseña" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500" required />
                </div>

                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                {message && <p className="text-green-600 text-sm text-center">{message}</p>}

                <CustomButton type="submit" className="w-full" disabled={loading || message}>
                    {loading ? 'Actualizando...' : 'Actualizar Contraseña'}
                </CustomButton>
            </form>
        </AuthPageLayout>
    );
};

export default ResetPasswordPage;
