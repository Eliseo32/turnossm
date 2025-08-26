import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../api/apiClient';
import AdminLayout from '../components/layout/AdminLayout';
import CustomButton from '../components/ui/CustomButton';
import PatientModal from '../components/admin/PatientModal';
import { PlusCircle, LoaderCircle, UserCheck, UserX, Search } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

const AdminPatients = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Estado para el filtro de búsqueda
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500);

    const fetchPatients = useCallback(async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (debouncedSearchTerm) {
                params.append('search', debouncedSearchTerm);
            }
            // El endpoint en el backend es /admin/users, que ahora acepta el parámetro 'search'
            const response = await apiClient.get(`/admin/users?${params.toString()}`);
            // Filtramos para mostrar solo pacientes en el frontend
            setPatients(response.data.filter(user => user.role === 'patient'));
        } catch (error) {
            console.error("Error al obtener pacientes:", error);
            setPatients([]);
        } finally {
            setLoading(false);
        }
    }, [debouncedSearchTerm]);

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients]);

    const handleOpenModal = () => setIsModalOpen(true);
    const handleCloseModal = () => setIsModalOpen(false);
    
    const handleSave = () => {
        handleCloseModal();
        fetchPatients();
    };

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Gestión de Pacientes</h1>
                <CustomButton onClick={handleOpenModal}>
                    <PlusCircle size={20} className="mr-2" />
                    Registrar Paciente
                </CustomButton>
            </div>

            {/* Barra de Búsqueda */}
            <div className="bg-white p-4 rounded-xl shadow-md mb-6">
                <div className="relative">
                    <label htmlFor="search" className="sr-only">Buscar Paciente</label>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        name="search"
                        id="search"
                        placeholder="Buscar por nombre, DNI o email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 p-2 border border-gray-300 rounded-lg"
                    />
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b-2 border-gray-100">
                            <th className="p-4">Nombre Completo</th>
                            <th className="p-4">DNI</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="4" className="text-center py-10"><LoaderCircle className="animate-spin text-teal-500 mx-auto" size={40} /></td></tr>
                        ) : patients.length > 0 ? (
                            patients.map(patient => (
                                <tr key={patient.id} className="border-b border-gray-50 hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-700">{patient.fullName}</td>
                                    <td className="p-4 text-gray-600">{patient.dni}</td>
                                    <td className="p-4 text-gray-600">{patient.email}</td>
                                    <td className="p-4">
                                        {patient.status === 'active' ? (
                                            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 flex items-center gap-1 w-fit">
                                                <UserCheck size={14}/> Activo
                                            </span>
                                        ) : (
                                           <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 flex items-center gap-1 w-fit">
                                                <UserX size={14}/> Pendiente
                                           </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="4" className="text-center py-10 text-gray-500">No se encontraron pacientes.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <PatientModal onClose={handleCloseModal} onSave={handleSave} />
                )}
            </AnimatePresence>
        </AdminLayout>
    );
};

export default AdminPatients;
