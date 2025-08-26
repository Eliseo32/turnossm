import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../api/apiClient';
import { LoaderCircle, Lock, User as UserIcon } from 'lucide-react';
import CustomButton from '../components/ui/CustomButton';
import { motion } from 'framer-motion';

const PatientProfile = () => {
    const { user: authUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '' });
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await apiClient.get('/profile/me');
                setProfile(response.data);
            } catch (error) {
                console.error("Error al obtener el perfil:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handlePasswordChange = (e) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });
        try {
            const response = await apiClient.put('/profile/me/password', passwordData);
            setMessage({ type: 'success', text: response.data.message });
            setPasswordData({ currentPassword: '', newPassword: '' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Error al cambiar la contraseña.' });
        }
    };

    if (loading) {
        return <DashboardLayout><div className="flex justify-center items-center h-64"><LoaderCircle className="animate-spin text-teal-500" size={48} /></div></DashboardLayout>;
    }

    return (
        <DashboardLayout>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Mi Perfil</h1>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Tarjeta de Información Personal */}
                    <div className="bg-white p-8 rounded-2xl shadow-lg">
                        <h2 className="text-2xl font-bold text-gray-700 mb-6">Información Personal</h2>
                        <div className="space-y-4">
                            <div className="flex items-center">
                                <UserIcon className="w-5 h-5 mr-3 text-teal-600" />
                                <div>
                                    <p className="text-sm text-gray-500">Nombre Completo</p>
                                    <p className="font-semibold text-lg">{profile?.fullName}</p>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <UserIcon className="w-5 h-5 mr-3 text-teal-600" />
                                <div>
                                    <p className="text-sm text-gray-500">DNI</p>
                                    <p className="font-semibold text-lg">{profile?.dni}</p>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <UserIcon className="w-5 h-5 mr-3 text-teal-600" />
                                <div>
                                    <p className="text-sm text-gray-500">Email</p>
                                    <p className="font-semibold text-lg">{profile?.email}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tarjeta para Cambiar Contraseña */}
                    <div className="bg-white p-8 rounded-2xl shadow-lg">
                        <h2 className="text-2xl font-bold text-gray-700 mb-6">Cambiar Contraseña</h2>
                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            <div className="relative">
                                <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input type="password" name="currentPassword" placeholder="Contraseña Actual" value={passwordData.currentPassword} onChange={handlePasswordChange} className="w-full py-3 pl-10 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500" required />
                            </div>
                            <div className="relative">
                                <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input type="password" name="newPassword" placeholder="Nueva Contraseña" value={passwordData.newPassword} onChange={handlePasswordChange} className="w-full py-3 pl-10 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500" required />
                            </div>
                            {message.text && (
                                <p className={`text-sm text-center ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                                    {message.text}
                                </p>
                            )}
                            <div className="pt-2">
                                <CustomButton type="submit" className="w-full">Actualizar Contraseña</CustomButton>
                            </div>
                        </form>
                    </div>
                </div>
            </motion.div>
        </DashboardLayout>
    );
};
export default PatientProfile;