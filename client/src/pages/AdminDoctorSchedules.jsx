import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import apiClient from '../api/apiClient';
import AdminLayout from '../components/layout/AdminLayout';
import { Clock, Trash2, LoaderCircle, ArrowLeft } from 'lucide-react';
import CustomButton from '../components/ui/CustomButton';

const AdminDoctorSchedules = () => {
    const { doctorId } = useParams();
    const location = useLocation();
    const doctorName = location.state?.doctorName || 'Médico';
    
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newSchedule, setNewSchedule] = useState({ dayOfWeek: '1', startTime: '09:00', endTime: '12:00' });

    const daysOfWeek = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

    const fetchSchedules = async () => {
        try {
            setLoading(true);
            const schedulesRes = await apiClient.get(`/admin/doctors/${doctorId}/schedules`);
            setSchedules(schedulesRes.data);
        } catch (error) {
            console.error("Error al obtener horarios:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchedules();
    }, [doctorId]);

    const handleInputChange = (e) => {
        setNewSchedule({ ...newSchedule, [e.target.name]: e.target.value });
    };

    const handleAddSchedule = async (e) => {
        e.preventDefault();
        try {
            await apiClient.post(`/admin/doctors/${doctorId}/schedules`, newSchedule);
            fetchSchedules();
        } catch (error) {
            console.error("Error al añadir horario:", error);
            alert('No se pudo añadir el horario.');
        }
    };
    
    const handleDeleteSchedule = async (scheduleId) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este horario?')) {
            try {
                await apiClient.delete(`/admin/schedules/${scheduleId}`);
                fetchSchedules();
            } catch (error) {
                console.error("Error al eliminar horario:", error);
                alert('No se pudo eliminar el horario.');
            }
        }
    };
    
    return (
        <AdminLayout>
            <Link to="/admin/doctors" className="flex items-center text-teal-600 hover:underline mb-4">
                <ArrowLeft size={18} className="mr-2" />
                Volver a Médicos
            </Link>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Gestionar Horarios de <span className="text-teal-600">{doctorName}</span></h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                    <h2 className="text-xl font-bold mb-4">Añadir Nuevo Horario</h2>
                    <form onSubmit={handleAddSchedule} className="space-y-4">
                        <div>
                            <label htmlFor="dayOfWeek" className="block text-sm font-medium text-gray-700">Día de la semana</label>
                            <select name="dayOfWeek" value={newSchedule.dayOfWeek} onChange={handleInputChange} className="w-full mt-1 p-2 border border-gray-300 rounded-lg">
                                {daysOfWeek.map((day, index) => (
                                    <option key={index} value={index}>{day}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label htmlFor="startTime" className="block text-sm font-medium text-gray-700">Hora Inicio</label>
                                <input type="time" name="startTime" value={newSchedule.startTime} onChange={handleInputChange} className="w-full mt-1 p-2 border border-gray-300 rounded-lg" />
                            </div>
                            <div className="flex-1">
                                <label htmlFor="endTime" className="block text-sm font-medium text-gray-700">Hora Fin</label>
                                <input type="time" name="endTime" value={newSchedule.endTime} onChange={handleInputChange} className="w-full mt-1 p-2 border border-gray-300 rounded-lg" />
                            </div>
                        </div>
                        <CustomButton type="submit" className="w-full">Añadir Horario</CustomButton>
                    </form>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-lg">
                    <h2 className="text-xl font-bold mb-4">Horarios Actuales</h2>
                    {loading ? (
                        <div className="flex justify-center items-center h-32"><LoaderCircle className="animate-spin text-teal-500" size={32} /></div>
                    ) : (
                        <ul className="space-y-3">
                            {schedules.map(schedule => (
                                <li key={schedule.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center font-medium">
                                        <Clock size={18} className="mr-3 text-teal-500"/>
                                        <span className="w-28">{daysOfWeek[schedule.dayOfWeek]}</span>
                                        <span>{schedule.startTime.slice(0,5)} - {schedule.endTime.slice(0,5)}</span>
                                    </div>
                                    <button onClick={() => handleDeleteSchedule(schedule.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full"><Trash2 size={18} /></button>
                                </li>
                            ))}
                            {schedules.length === 0 && <p className="text-gray-500 text-center py-8">Este doctor aún no tiene horarios asignados.</p>}
                        </ul>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};
export default AdminDoctorSchedules;