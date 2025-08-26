import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../api/apiClient';
import { Calendar, Clock, User as UserIcon, Stethoscope, LoaderCircle, XCircle, FileText, ChevronDown, Hourglass } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useAuth } from '../contexts/AuthContext';

const AppointmentHistoryCard = ({ appointment, onCancel }) => {
    const { user } = useAuth();
    const [notesVisible, setNotesVisible] = useState(false);
    const isPast = new Date(appointment.appointmentDateTime) < new Date();
    const isCancelled = appointment.status === 'cancelled';
    const isPending = appointment.status === 'pending_confirmation';
    const hasNotes = appointment.clinicalNotes && appointment.clinicalNotes.trim() !== '';

    // Determina para quién es el turno
    const patientName = appointment.dependent ? appointment.dependent.fullName : user.fullName;
    const isForDependent = !!appointment.dependent;

    const getBorderColor = () => {
        if (isCancelled) return 'border-red-400';
        if (isPending) return 'border-yellow-400';
        if (isPast) return 'border-gray-400';
        return 'border-teal-500';
    };
    
    return (
        <motion.div
             layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -50 }}
             className={`p-6 bg-white rounded-2xl shadow-md border-l-4 ${getBorderColor()}`}
        >
            <div className="flex flex-col sm:flex-row justify-between sm:items-start">
                <div>
                    <h3 className={`text-xl font-bold ${isCancelled ? 'text-red-500' : 'text-gray-800'}`}>
                        {appointment.doctor?.Specialty?.name || 'Especialidad'}
                    </h3>
                    
                    {/* Muestra el nombre del paciente y si es un familiar */}
                    <p className="font-bold text-lg text-gray-800 mt-2">{patientName}</p>
                    {isForDependent && <span className="text-xs text-gray-500">(Turno para familiar)</span>}
                    
                    {isPending && <span className="text-xs font-semibold text-yellow-800 bg-yellow-100 px-2 py-1 rounded-full inline-flex items-center gap-1 mt-2"><Hourglass size={14}/>Pendiente de Confirmación</span>}
                    
                    <p className="flex items-center mt-2 space-x-2 text-gray-600"><UserIcon size={16} /><span>Dr(a). {appointment.doctor?.fullName}</span></p>
                </div>
                <div className="mt-4 sm:mt-0 sm:text-right">
                    <div className="flex items-center justify-start sm:justify-end space-x-2 font-semibold text-gray-700">
                        <Calendar size={18} />
                        <span>{format(new Date(appointment.appointmentDateTime), 'PPPP', { locale: es })}</span>
                    </div>
                    <div className="flex items-center justify-start sm:justify-end mt-1 space-x-2 font-semibold text-gray-700">
                        <Clock size={18} />
                        <span>{format(new Date(appointment.appointmentDateTime), 'p', { locale: es })}</span>
                    </div>
                </div>
            </div>
            
            {isPast && !isCancelled && hasNotes && (
                <div className="pt-4 mt-4 border-t border-gray-100">
                    <div>
                        <button 
                            onClick={() => setNotesVisible(!notesVisible)}
                            className="flex items-center justify-between w-full text-left font-semibold text-teal-700 py-2"
                        >
                            <span className="flex items-center gap-2">
                                <FileText size={16} />
                                Ver Notas de la Consulta
                            </span>
                            <ChevronDown size={20} className={`transition-transform ${notesVisible ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence>
                            {notesVisible && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-2 pl-2 border-l-2 border-gray-200"
                                >
                                    <p className="text-gray-600 whitespace-pre-wrap p-2 bg-gray-50 rounded-md">{appointment.clinicalNotes}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            {!isPast && !isCancelled && !isPending && (
                <div className="pt-4 mt-4 border-t border-gray-100">
                    <motion.button 
                         onClick={() => onCancel(appointment.id)}
                         whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                         className="flex items-center px-4 py-2 text-sm font-medium text-red-600 bg-red-100 rounded-full hover:bg-red-200 transition-colors"
                    >
                        <XCircle size={16} className="mr-2" />
                        Cancelar Turno
                    </motion.button>
                </div>
            )}
        </motion.div>
    );
};

const PatientAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/appointments/my-appointments');
            setAppointments(response.data);
        } catch (error) {
            console.error("Error al obtener mis turnos:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const handleCancel = async (appointmentId) => {
        if (window.confirm('¿Estás seguro de que quieres cancelar este turno?')) {
            try {
                await apiClient.patch(`/appointments/${appointmentId}/cancel`);
                fetchAppointments();
            } catch (error) {
                console.error("Error al cancelar el turno:", error);
                alert("No se pudo cancelar el turno.");
            }
        }
    };

    const upcomingAppointments = appointments.filter(a => new Date(a.appointmentDateTime) >= new Date() && a.status === 'scheduled');
    const pendingAppointments = appointments.filter(a => a.status === 'pending_confirmation');
    const pastAppointments = appointments.filter(a => new Date(a.appointmentDateTime) < new Date() || a.status === 'cancelled' || a.status === 'completed');

    if (loading) {
        return <DashboardLayout><div className="flex justify-center items-center h-64"><LoaderCircle className="animate-spin text-teal-500" size={48} /></div></DashboardLayout>;
    }

    return (
        <DashboardLayout>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Mis Turnos</h1>
            <div className="space-y-12">
                <section>
                    <h2 className="text-2xl font-semibold text-gray-700 mb-6 pb-2 border-b-2 border-yellow-500">Turnos Pendientes de Confirmación</h2>
                    <div className="space-y-6">
                        {pendingAppointments.length > 0 ? (
                            pendingAppointments.map(app => <AppointmentHistoryCard key={app.id} appointment={app} />)
                        ) : (
                            <p className="text-gray-500">No tienes turnos pendientes.</p>
                        )}
                    </div>
                </section>
                <section>
                    <h2 className="text-2xl font-semibold text-gray-700 mb-6 pb-2 border-b-2 border-teal-500">Próximos Turnos Confirmados</h2>
                    <div className="space-y-6">
                        {upcomingAppointments.length > 0 ? (
                            upcomingAppointments.map(app => <AppointmentHistoryCard key={app.id} appointment={app} onCancel={handleCancel} />)
                        ) : (
                            <p className="text-gray-500">No tienes turnos confirmados.</p>
                        )}
                    </div>
                </section>
                <section>
                    <h2 className="text-2xl font-semibold text-gray-700 mb-6 pb-2 border-b-2 border-gray-300">Historial de Turnos</h2>
                    <div className="space-y-6">
                        {pastAppointments.length > 0 ? (
                            pastAppointments.map(app => <AppointmentHistoryCard key={app.id} appointment={app} />)
                        ) : (
                            <p className="text-gray-500">Aún no tienes un historial de turnos.</p>
                        )}
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
};

export default PatientAppointments;
