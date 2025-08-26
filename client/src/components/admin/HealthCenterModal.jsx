import React, { useState } from 'react';
import { motion } from 'framer-motion';
import apiClient from '../../api/apiClient';
import CustomButton from '../ui/CustomButton';
import { X } from 'lucide-react';

const HealthCenterModal = ({ center, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        name: center?.name || '',
        address: center?.address || '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (center) {
                await apiClient.put(`/admin/health-centers/${center.id}`, formData);
            } else {
                await apiClient.post('/admin/health-centers', formData);
            }
            onSave();
        } catch (error) {
            console.error("Error al guardar el centro de salud:", error);
            alert('No se pudo guardar la información del centro de salud.');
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
                    <h2 className="text-2xl font-bold text-gray-800">{center ? 'Editar Centro de Salud' : 'Añadir Nuevo Centro'}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Nombre del Centro</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg" required />
                    </div>
                    <div>
                        <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                        <input type="text" name="address" id="address" value={formData.address} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg" required />
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <CustomButton type="button" onClick={onClose} className="bg-gray-200 text-gray-800 hover:bg-gray-300">Cancelar</CustomButton>
                        <CustomButton type="submit">Guardar</CustomButton>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};
export default HealthCenterModal;