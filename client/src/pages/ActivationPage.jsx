import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthPageLayout from '../components/layout/AuthPageLayout';
import CustomButton from '../components/ui/CustomButton';
import { ShieldCheck, KeyRound, Lock } from 'lucide-react';

// Hook para parsear los query params de la URL
function useQuery() {
    return new URLSearchParams(useLocation().search);
}

const ActivationPage = () => {
    const query = useQuery();
    const navigate = useNavigate();
    const { loginWithToken } = useAuth(); // Asumo que tienes una función para loguear con token directamente

    const [formData, setFormData] = useState({
        dni: '',
        activationCode: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    // Rellenar el formulario si los datos vienen en la URL
    useEffect(() => {
        const codeFromUrl = query.get('code');
        const dniFromUrl = query.get('dni');
        if (codeFromUrl && dniFromUrl) {
            setFormData(prev => ({ ...prev, activationCode: codeFromUrl, dni: dniFromUrl }));
        }
    }, [query]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            // Aquí llamarías a tu API para activar la cuenta
            const response = await fetch('http://localhost:3001/api/auth/activate-account', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Error al activar la cuenta.');
            }
            
            setSuccess('¡Cuenta activada con éxito! Serás redirigido en unos segundos.');

            // Loguear al usuario automáticamente y redirigir
            setTimeout(() => {
                loginWithToken(data.token); // Necesitarás implementar esta función en AuthContext
                navigate('/panel');
            }, 3000);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };


    return (
        <AuthPageLayout title="Activa tu Cuenta" subtitle="Establece tu contraseña para empezar a usar TurnosSM.">
            <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="relative">
                    <KeyRound className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        name="dni"
                        placeholder="Tu DNI"
                        value={formData.dni}
                        onChange={handleChange}
                        className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500"
                        required
                    />
                </div>
                <div className="relative">
                    <ShieldCheck className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        name="activationCode"
                        placeholder="Código de Activación"
                        value={formData.activationCode}
                        onChange={handleChange}
                        className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500"
                        required
                    />
                </div>
                <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                        type="password"
                        name="password"
                        placeholder="Crea tu Contraseña"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full py-3 pl-12 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500"
                        required
                    />
                </div>

                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                {success && <p className="text-green-600 text-sm text-center">{success}</p>}

                <CustomButton type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Activando...' : 'Activar y Entrar'}
                </CustomButton>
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

export default ActivationPage;
