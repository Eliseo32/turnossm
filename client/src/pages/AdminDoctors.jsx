import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { PlusCircle, Edit, Trash2, LoaderCircle, Clock, Search, X } from 'lucide-react';
import CustomButton from '../components/ui/CustomButton';
import DoctorModal from '../components/admin/DoctorModal';
import AdminLayout from '../components/layout/AdminLayout';
import { useDebounce } from '../hooks/useDebounce';

const AdminDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [specialties, setSpecialties] = useState([]);

    // Estados para los filtros
    const [filters, setFilters] = useState({
        search: '',
        specialtyId: '',
    });

    const debouncedSearch = useDebounce(filters.search, 500);

    const fetchDoctors = useCallback(async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (debouncedSearch) params.append('search', debouncedSearch);
            if (filters.specialtyId) params.append('specialtyId', filters.specialtyId);

            const response = await apiClient.get(`/admin/doctors?${params.toString()}`);
            setDoctors(response.data);
        } catch (error) {
            console.error("Error al obtener doctores:", error);
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch, filters.specialtyId]);

    useEffect(() => {
        fetchDoctors();
    }, [fetchDoctors]);

    // Cargar especialidades para el filtro
    useEffect(() => {
        apiClient.get('/appointments/specialties')
            .then(res => setSpecialties(res.data))
            .catch(err => console.error("Error al obtener especialidades:", err));
    }, []);

    const handleFilterChange = (e) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
    const clearFilters = () => {
        setFilters({ search: '', specialtyId: '' });
    };

    const handleOpenModal = (doctor = null) => {
        setSelectedDoctor(doctor);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedDoctor(null);
    };

    const handleSave = () => {
        handleCloseModal();
        fetchDoctors();
    };
    
    const handleDelete = async (doctorId) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar a este doctor?')) {
            try {
                await apiClient.delete(`/admin/doctors/${doctorId}`);
                fetchDoctors();
            } catch (error) {
                console.error("Error al eliminar doctor:", error);
                alert('No se pudo eliminar al doctor.');
            }
        }
    };

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Gestión de Médicos</h1>
                <CustomButton onClick={() => handleOpenModal()}>
                    <PlusCircle size={20} className="mr-2" />
                    Añadir Médico
                </CustomButton>
            </div>

            {/* Barra de Filtros */}
            <div className="bg-white p-4 rounded-xl shadow-md mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div className="relative md:col-span-2">
                    <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Buscar por Nombre</label>
                    <Search className="absolute left-3 top-9 text-gray-400" size={20} />
                    <input
                        type="text"
                        name="search"
                        id="search"
                        placeholder="Nombre del médico..."
                        value={filters.search}
                        onChange={handleFilterChange}
                        className="w-full pl-10 p-2 border border-gray-300 rounded-lg"
                    />
                </div>
                <div className="flex gap-2">
                    <div className="flex-grow">
                        <label htmlFor="specialtyId" className="block text-sm font-medium text-gray-700 mb-1">Especialidad</label>
                        <select name="specialtyId" id="specialtyId" value={filters.specialtyId} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-lg">
                            <option value="">Todas</option>
                            {specialties.map(spec => (
                                <option key={spec.id} value={spec.id}>{spec.name}</option>
                            ))}
                        </select>
                    </div>
                    <button onClick={clearFilters} className="p-2 bg-gray-200 text-gray-600 rounded-lg self-end hover:bg-gray-300" title="Limpiar filtros">
                        <X size={20} />
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b-2 border-gray-100">
                            <th className="p-4">Nombre Completo</th>
                            <th className="p-4">Especialidad</th>
                            <th className="p-4">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="3" className="text-center py-10"><LoaderCircle className="animate-spin text-teal-500 mx-auto" size={40} /></td></tr>
                        ) : doctors.length > 0 ? (
                            doctors.map(doctor => (
                                <tr key={doctor.id} className="border-b border-gray-50 hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-700 flex items-center gap-3">
                                        <img src={doctor.avatarUrl || `https://placehold.co/100x100/E2E8F0/4A5568?text=${doctor.fullName.charAt(0)}`} alt={doctor.fullName} className="w-10 h-10 rounded-full" />
                                        {doctor.fullName}
                                    </td>
                                    <td className="p-4 text-gray-600">{doctor.Specialty?.name || 'N/A'}</td>
                                    <td className="p-4 flex gap-2">
                                        <Link to={`/admin/doctors/${doctor.id}/schedules`} state={{ doctorName: doctor.fullName }} className="p-2 text-green-500 hover:bg-green-100 rounded-full" title="Gestionar Horarios">
                                            <Clock size={18} />
                                        </Link>
                                        <button onClick={() => handleOpenModal(doctor)} className="p-2 text-blue-500 hover:bg-blue-100 rounded-full" title="Editar"><Edit size={18} /></button>
                                        <button onClick={() => handleDelete(doctor.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full" title="Eliminar"><Trash2 size={18} /></button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                             <tr><td colSpan="3" className="text-center py-10 text-gray-500">No se encontraron médicos con los filtros aplicados.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            <AnimatePresence>
                {isModalOpen && (
                    <DoctorModal 
                         doctor={selectedDoctor} 
                         onClose={handleCloseModal}
                         onSave={handleSave}
                    />
                )}
            </AnimatePresence>
        </AdminLayout>
    );
};

export default AdminDoctors;
