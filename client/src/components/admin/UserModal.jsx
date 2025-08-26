import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import apiClient from '../../api/apiClient';
import CustomButton from '../ui/CustomButton';
import { X } from 'lucide-react';

const UserModal = ({ user, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        fullName: user?.fullName || '',
        dni: user?.dni || '',
        email: user?.email || '',
        password: '',
        role: user?.role || 'patient',
        healthCenterId: user?.healthCenterId || '',
    });
    const [healthCenters, setHealthCenters] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Cargar centros de salud para el selector si el rol es center_admin
        if (formData.role === 'center_admin') {
            apiClient.get('/admin/health-centers')
                .then(res => setHealthCenters(res.data))
                .catch(err => console.error("Error fetching health centers", err));
        }
    }, [formData.role]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (user) {
                await apiClient.put(`/admin/users/${user.id}`, formData);
            } else {
                await apiClient.post('/admin/users', formData);
            }
            onSave();
        } catch (err) {
            setError(err.response?.data?.message || 'No se pudo guardar el usuario.');
        } finally {
            setLoading(false);
        }
    };

    const isEditMode = !!user;

    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}
                className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">{isEditMode ? 'Editar Usuario' : 'Crear Nuevo Usuario'}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" name="fullName" placeholder="Nombre y Apellido" value={formData.fullName} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required />
                    <input type="text" name="dni" placeholder="DNI" value={formData.dni} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required />
                    <input type="email" name="email" placeholder="Correo Electrónico" value={formData.email} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required />
                    <input type="password" name="password" placeholder={isEditMode ? 'Nueva contraseña (opcional)' : 'Contraseña'} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required={!isEditMode} />
                    
                    <div>
                        <label className="text-sm font-medium text-gray-700">Rol</label>
                        <select name="role" value={formData.role} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg">
                            <option value="patient">Paciente</option>
                            <option value="center_admin">Admin de Centro</option>
                            <option value="super_admin">Super Admin</option>
                        </select>
                    </div>

                    {formData.role === 'center_admin' && (
                        <div>
                            <label className="text-sm font-medium text-gray-700">Centro de Salud</label>
                            <select name="healthCenterId" value={formData.healthCenterId} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required>
                                <option value="">-- Selecciona un centro --</option>
                                {healthCenters.map(center => (
                                    <option key={center.id} value={center.id}>{center.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <div className="flex justify-end gap-4 pt-4">
                        <CustomButton type="button" onClick={onClose} className="bg-gray-200 text-gray-800 hover:bg-gray-300">Cancelar</CustomButton>
                        <CustomButton type="submit" disabled={loading}>{loading ? 'Guardando...' : 'Guardar'}</CustomButton>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default UserModal;
