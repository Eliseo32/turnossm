import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import apiClient from '../../api/apiClient';
import CustomButton from '../ui/CustomButton';
import { X, User, AtSign, Lock } from 'lucide-react';

const DoctorModal = ({ doctor, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        fullName: doctor?.fullName || '',
        email: doctor?.email || '',
        password: '', // La contraseña siempre empieza vacía por seguridad
        specialtyId: doctor?.specialtyId || '',
        healthCenterId: doctor?.healthCenterId || '',
        avatarUrl: doctor?.avatarUrl || '',
    });
    const [specialties, setSpecialties] = useState([]);
    const [healthCenters, setHealthCenters] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false); // Estado para la carga

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [specialtiesRes, centersRes] = await Promise.all([
                    apiClient.get('/appointments/specialties'),
                    apiClient.get('/admin/health-centers')
                ]);
                setSpecialties(specialtiesRes.data);
                setHealthCenters(centersRes.data);
                if (!doctor) {
                    setFormData(prev => ({
                        ...prev,
                        specialtyId: specialtiesRes.data[0]?.id || '',
                        healthCenterId: centersRes.data[0]?.id || ''
                    }));
                }
            } catch (error) {
                console.error("Error al cargar datos para el modal:", error);
            }
        };
        fetchData();
    }, [doctor]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true); // Iniciar carga
        try {
            if (doctor) {
                // Para editar, no enviamos la contraseña si está vacía
                const updateData = { ...formData };
                if (!updateData.password) {
                    delete updateData.password;
                }
                await apiClient.put(`/admin/doctors/${doctor.id}`, updateData);
            } else {
                await apiClient.post('/admin/doctors', formData);
            }
            onSave();
        } catch (err) {
            setError(err.response?.data?.message || 'No se pudo guardar la información del doctor.');
        } finally {
            setLoading(false); // Finalizar carga
        }
    };

    const isEditMode = !!doctor;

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
                    <h2 className="text-2xl font-bold text-gray-800">{isEditMode ? 'Editar Médico' : 'Añadir Nuevo Médico'}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" name="fullName" placeholder="Nombre y Apellido" value={formData.fullName} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required />
                    <input type="email" name="email" placeholder="Correo Electrónico" value={formData.email} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required />
                    <input type="password" name="password" placeholder={isEditMode ? 'Nueva contraseña (opcional)' : 'Contraseña'} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required={!isEditMode} />
                    
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">Especialidad</label>
                        <select name="specialtyId" value={formData.specialtyId} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required>
                            {specialties.map(spec => (<option key={spec.id} value={spec.id}>{spec.name}</option>))}
                        </select>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">Centro de Salud</label>
                        <select name="healthCenterId" value={formData.healthCenterId} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required>
                            {healthCenters.map(center => (<option key={center.id} value={center.id}>{center.name}</option>))}
                        </select>
                    </div>
                    <input type="text" name="avatarUrl" placeholder="URL de la Foto (Avatar)" value={formData.avatarUrl} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" />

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

export default DoctorModal;
