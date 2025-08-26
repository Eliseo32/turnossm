import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../api/apiClient';
import { PlusCircle, Edit, Trash2, LoaderCircle } from 'lucide-react';
import CustomButton from '../components/ui/CustomButton';
import AdminLayout from '../components/layout/AdminLayout';
import HealthCenterModal from '../components/admin/HealthCenterModal';

const AdminHealthCenters = () => {
    const [centers, setCenters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCenter, setSelectedCenter] = useState(null);

    const fetchCenters = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/admin/health-centers');
            setCenters(response.data);
        } catch (error) {
            console.error("Error al obtener centros de salud:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCenters();
    }, []);

    const handleOpenModal = (center = null) => {
        setSelectedCenter(center);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedCenter(null);
    };

    const handleSave = () => {
        handleCloseModal();
        fetchCenters();
    };

    const handleDelete = async (centerId) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este centro de salud?')) {
            try {
                await apiClient.delete(`/admin/health-centers/${centerId}`);
                fetchCenters();
            } catch (error) {
                console.error("Error al eliminar centro de salud:", error);
                alert('No se pudo eliminar el centro de salud.');
            }
        }
    };

    if (loading) {
        return <AdminLayout><div className="flex justify-center items-center h-64"><LoaderCircle className="animate-spin text-teal-500" size={48} /></div></AdminLayout>;
    }

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Gestión de Centros de Salud</h1>
                <CustomButton onClick={() => handleOpenModal()}>
                    <PlusCircle size={20} className="mr-2" />
                    Añadir Centro
                </CustomButton>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b-2 border-gray-100">
                            <th className="p-4">Nombre</th>
                            <th className="p-4">Dirección</th>
                            <th className="p-4">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {centers.map(center => (
                            <tr key={center.id} className="border-b border-gray-50 hover:bg-gray-50">
                                <td className="p-4 font-medium text-gray-700">{center.name}</td>
                                <td className="p-4 text-gray-600">{center.address}</td>
                                <td className="p-4 flex gap-2">
                                    <button onClick={() => handleOpenModal(center)} className="p-2 text-blue-500 hover:bg-blue-100 rounded-full"><Edit size={18} /></button>
                                    <button onClick={() => handleDelete(center.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full"><Trash2 size={18} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <HealthCenterModal 
                        center={selectedCenter} 
                        onClose={handleCloseModal}
                        onSave={handleSave}
                    />
                )}
            </AnimatePresence>
        </AdminLayout>
    );
};
export default AdminHealthCenters;