import React, { useState } from 'react';
import { motion } from 'framer-motion';
import apiClient from '../../api/apiClient';
import CustomButton from '../ui/CustomButton';
import { X } from 'lucide-react';

const FamilyMemberModal = ({ dependent, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        fullName: dependent?.fullName || '',
        dni: dependent?.dni || '',
        birthDate: dependent?.birthDate || '',
        relationship: dependent?.relationship || '',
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
            if (dependent) {
                await apiClient.put(`/dependents/${dependent.id}`, formData);
            } else {
                await apiClient.post('/dependents', formData);
            }
            onSave();
        } catch (err) {
            setError(err.response?.data?.message || 'No se pudo guardar la información.');
        } finally {
            setLoading(false);
        }
    };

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
                    <h2 className="text-2xl font-bold text-gray-800">{dependent ? 'Editar Familiar' : 'Añadir Nuevo Familiar'}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" name="fullName" placeholder="Nombre y Apellido" value={formData.fullName} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required />
                    <input type="text" name="dni" placeholder="DNI" value={formData.dni} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required />
                    <div>
                        <label className="text-sm font-medium text-gray-700">Fecha de Nacimiento</label>
                        <input type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required />
                    </div>
                    <input type="text" name="relationship" placeholder="Parentesco (Ej: Hijo/a, Padre, etc.)" value={formData.relationship} onChange={handleChange} className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg" required />
                    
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

export default FamilyMemberModal;
