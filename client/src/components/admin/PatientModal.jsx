import React, { useState } from 'react';
import { motion } from 'framer-motion';
import apiClient from '../../api/apiClient';
import CustomButton from '../ui/CustomButton';
import { X, User, Hash, AtSign } from 'lucide-react';

const PatientModal = ({ onClose, onSave }) => {
    const [formData, setFormData] = useState({
        fullName: '',
        dni: '',
        email: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await apiClient.post('/admin/patients/register', formData);
            onSave();
        } catch (err) {
            setError(err.response?.data?.message || 'No se pudo registrar al paciente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Registrar Nuevo Paciente</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X /></button>
                </div>
                <p className="text-gray-600 mb-4 text-sm">
                    Ingresa los datos del paciente. Se le enviará un correo electrónico para que pueda activar su cuenta y crear una contraseña.
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="relative">
                        <User className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="text" name="fullName" placeholder="Nombre y Apellido" onChange={handleChange} className="w-full py-3 pl-10 pr-4 text-gray-700 bg-gray-50 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" required />
                    </div>
                     <div className="relative">
                        <Hash className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="text" name="dni" placeholder="DNI" onChange={handleChange} className="w-full py-3 pl-10 pr-4 text-gray-700 bg-gray-50 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" required />
                    </div>
                     <div className="relative">
                        <AtSign className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="email" name="email" placeholder="Correo Electrónico" onChange={handleChange} className="w-full py-3 pl-10 pr-4 text-gray-700 bg-gray-50 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" required />
                    </div>
                    
                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <div className="flex justify-end gap-4 pt-4">
                        <CustomButton type="button" onClick={onClose} className="bg-gray-200 text-gray-800 hover:bg-gray-300">Cancelar</CustomButton>
                        <CustomButton type="submit" disabled={loading}>{loading ? 'Guardando...' : 'Guardar Paciente'}</CustomButton>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default PatientModal;
