import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../api/apiClient';
import { PlusCircle, Edit, Trash2, LoaderCircle } from 'lucide-react';
import CustomButton from '../components/ui/CustomButton';
import AdminLayout from '../components/layout/AdminLayout';
import SpecialtyModal from '../components/admin/SpecialtyModal';

const AdminSpecialties = () => {
    const [specialties, setSpecialties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSpecialty, setSelectedSpecialty] = useState(null);

    const fetchSpecialties = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/appointments/specialties');
            setSpecialties(response.data);
        } catch (error) {
            console.error("Error al obtener especialidades:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSpecialties();
    }, []);

    const handleOpenModal = (specialty = null) => {
        setSelectedSpecialty(specialty);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedSpecialty(null);
    };

    const handleSave = () => {
        handleCloseModal();
        fetchSpecialties();
    };

    const handleDelete = async (specialtyId) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar esta especialidad? Esto podría afectar a los médicos asociados.')) {
            try {
                await apiClient.delete(`/admin/specialties/${specialtyId}`);
                fetchSpecialties();
            } catch (error) {
                console.error("Error al eliminar especialidad:", error);
                alert('No se pudo eliminar la especialidad.');
            }
        }
    };

    if (loading) {
        return <AdminLayout><div className="flex justify-center items-center h-64"><LoaderCircle className="animate-spin text-teal-500" size={48} /></div></AdminLayout>;
    }

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Gestión de Especialidades</h1>
                <CustomButton onClick={() => handleOpenModal()}>
                    <PlusCircle size={20} className="mr-2" />
                    Añadir Especialidad
                </CustomButton>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b-2 border-gray-100">
                            <th className="p-4">ID</th>
                            <th className="p-4">Nombre</th>
                            <th className="p-4">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {specialties.map(spec => (
                            <tr key={spec.id} className="border-b border-gray-50 hover:bg-gray-50">
                                <td className="p-4 font-mono text-gray-500">{spec.id}</td>
                                <td className="p-4 font-medium text-gray-700">{spec.name}</td>
                                <td className="p-4 flex gap-2">
                                    <button onClick={() => handleOpenModal(spec)} className="p-2 text-blue-500 hover:bg-blue-100 rounded-full"><Edit size={18} /></button>
                                    <button onClick={() => handleDelete(spec.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full"><Trash2 size={18} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <SpecialtyModal 
                        specialty={selectedSpecialty} 
                        onClose={handleCloseModal}
                        onSave={handleSave}
                    />
                )}
            </AnimatePresence>
        </AdminLayout>
    );
};
export default AdminSpecialties;