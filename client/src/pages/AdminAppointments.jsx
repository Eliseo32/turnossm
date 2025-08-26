import React, { useState, useEffect, useCallback } from 'react';
import apiClient from '../api/apiClient';
import AdminLayout from '../components/layout/AdminLayout';
import { LoaderCircle, Search, X, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import StatusChanger from '../components/admin/StatusChanger';
import { useDebounce } from '../hooks/useDebounce';

const AdminAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    // Estados para los filtros
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        startDate: '',
        endDate: '',
    });

    const debouncedSearch = useDebounce(filters.search, 500);

    const fetchAppointments = useCallback(async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (debouncedSearch) params.append('search', debouncedSearch);
            if (filters.status) params.append('status', filters.status);
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);

            const response = await apiClient.get(`/admin/appointments?${params.toString()}`);
            setAppointments(response.data);
        } catch (error) {
            console.error("Error al obtener los turnos:", error);
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch, filters.status, filters.startDate, filters.endDate]);

    useEffect(() => {
        fetchAppointments();
    }, [fetchAppointments]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };
    
    const clearFilters = () => {
        setFilters({
            search: '',
            status: '',
            startDate: '',
            endDate: '',
        });
    };

    const handleStatusChange = (appointmentId, newStatus) => {
        setAppointments(prev => prev.map(app =>
            app.id === appointmentId ? { ...app, status: newStatus } : app
        ));
    };

    const handleConfirmAppointment = async (appointmentId) => {
        try {
            const response = await apiClient.patch(`/admin/appointments/${appointmentId}/confirm`);
            setAppointments(prev => prev.map(app =>
                app.id === appointmentId ? response.data.appointment : app
            ));
        } catch (error) {
            console.error("Error al confirmar el turno:", error);
            alert("No se pudo confirmar el turno.");
        }
    };

    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Gestión de Turnos</h1>
            
            {/* Barra de Filtros */}
            <div className="bg-white p-4 rounded-xl shadow-md mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                <div className="relative col-span-full lg:col-span-1">
                    <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
                    <Search className="absolute left-3 top-9 text-gray-400" size={20} />
                    <input
                        type="text"
                        name="search"
                        id="search"
                        placeholder="Paciente, DNI o Médico..."
                        value={filters.search}
                        onChange={handleFilterChange}
                        className="w-full pl-10 p-2 border border-gray-300 rounded-lg"
                    />
                </div>
                <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                    <select name="status" id="status" value={filters.status} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-lg">
                        <option value="">Todos</option>
                        <option value="pending_confirmation">Pendiente</option>
                        <option value="scheduled">Programado</option>
                        <option value="completed">Completado</option>
                        <option value="cancelled">Cancelado</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">Desde</label>
                    <input type="date" name="startDate" id="startDate" value={filters.startDate} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-lg" />
                </div>
                <div className="flex gap-2">
                    <div className="flex-grow">
                        <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">Hasta</label>
                        <input type="date" name="endDate" id="endDate" value={filters.endDate} onChange={handleFilterChange} className="w-full p-2 border border-gray-300 rounded-lg" />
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
                            <th className="p-4">Paciente</th>
                            <th className="p-4">Médico</th>
                            <th className="p-4">Fecha y Hora</th>
                            <th className="p-4">Estado</th>
                            <th className="p-4">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" className="text-center py-10"><LoaderCircle className="animate-spin text-teal-500 mx-auto" size={40} /></td></tr>
                        ) : appointments.length > 0 ? (
                            appointments.map(app => (
                                <tr key={app.id} className={`border-b border-gray-50 hover:bg-gray-50 ${app.status === 'pending_confirmation' ? 'bg-yellow-50' : ''}`}>
                                    <td className="p-4 font-medium text-gray-700">
                                        {app.patient.fullName}
                                        <span className="block text-sm text-gray-500">{app.patient.dni}</span>
                                    </td>
                                    <td className="p-4 text-gray-600">
                                        {app.doctor.fullName}
                                        <span className="block text-sm text-gray-500">{app.doctor.Specialty.name}</span>
                                    </td>
                                    <td className="p-4 text-gray-600">
                                        {format(new Date(app.appointmentDateTime), 'Pp', { locale: es })}
                                    </td>
                                    <td className="p-4">
                                        {app.status === 'pending_confirmation' ? (
                                            <span className="font-semibold text-yellow-800 bg-yellow-100 px-3 py-1 rounded-full text-xs">Pendiente</span>
                                        ) : (
                                            <StatusChanger 
                                                 appointmentId={app.id} 
                                                 currentStatus={app.status}
                                                 onStatusChange={handleStatusChange}
                                            />
                                        )}
                                    </td>
                                    <td className="p-4">
                                        {app.status === 'pending_confirmation' && (
                                            <button
                                                onClick={() => handleConfirmAppointment(app.id)}
                                                className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 font-semibold rounded-lg hover:bg-green-200 text-sm"
                                            >
                                                <CheckCircle size={16} />
                                                Confirmar
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="5" className="text-center py-10 text-gray-500">No se encontraron turnos con los filtros aplicados.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
};

export default AdminAppointments;
