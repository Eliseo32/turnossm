import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../api/apiClient';
import DashboardLayout from '../components/layout/DashboardLayout';
import CustomButton from '../components/ui/CustomButton';
import FamilyMemberModal from '../components/patient/FamilyMemberModal';
import { PlusCircle, LoaderCircle, User, Trash2, Edit } from 'lucide-react';
import { format, differenceInYears } from 'date-fns';
import { es } from 'date-fns/locale';

const PatientFamily = () => {
    const [dependents, setDependents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDependent, setSelectedDependent] = useState(null);

    const fetchDependents = useCallback(async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/dependents');
            setDependents(response.data);
        } catch (error) {
            console.error("Error al obtener familiares:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDependents();
    }, [fetchDependents]);

    const handleOpenModal = (dependent = null) => {
        setSelectedDependent(dependent);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedDependent(null);
    };

    const handleSave = () => {
        handleCloseModal();
        fetchDependents();
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar a este familiar?')) {
            try {
                await apiClient.delete(`/dependents/${id}`);
                fetchDependents();
            } catch (error) {
                console.error("Error al eliminar familiar:", error);
                alert('No se pudo eliminar al familiar.');
            }
        }
    };

    return (
        <DashboardLayout>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Mi Grupo Familiar</h1>
                <CustomButton onClick={() => handleOpenModal()}>
                    <PlusCircle size={20} className="mr-2" />
                    Añadir Familiar
                </CustomButton>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
                {loading ? (
                    <div className="flex justify-center items-center h-48"><LoaderCircle className="animate-spin text-teal-500" size={40} /></div>
                ) : dependents.length > 0 ? (
                    <div className="space-y-4">
                        {dependents.map(dep => (
                            <div key={dep.id} className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-gray-100 rounded-full">
                                        <User className="text-gray-600" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-800">{dep.fullName}</p>
                                        <p className="text-sm text-gray-500">
                                            {dep.relationship} - {differenceInYears(new Date(), new Date(dep.birthDate))} años
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleOpenModal(dep)} className="p-2 text-blue-500 hover:bg-blue-100 rounded-full"><Edit size={18} /></button>
                                    <button onClick={() => handleDelete(dep.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full"><Trash2 size={18} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10">
                        <p className="text-gray-500">Aún no has añadido a ningún familiar.</p>
                        <p className="text-sm text-gray-400 mt-2">Añade a los miembros de tu familia para poder gestionar sus turnos.</p>
                    </div>
                )}
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <FamilyMemberModal
                        dependent={selectedDependent}
                        onClose={handleCloseModal}
                        onSave={handleSave}
                    />
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default PatientFamily;
