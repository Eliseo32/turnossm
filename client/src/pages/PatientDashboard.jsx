import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, CheckCircle, Clock, PlusCircle, LoaderCircle } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatCard from '../components/ui/StatCard';
import AppointmentCard from '../components/ui/AppointmentCard';
import CustomButton from '../components/ui/CustomButton';
import { Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const PatientDashboard = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/appointments/my-appointments');
            // Asegurarnos de que siempre estamos guardando un array
            setAppointments(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Error al obtener mis turnos:", error);
            setAppointments([]); // En caso de error, asegurar que sea un array vacío
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const handleCancelAppointment = async (appointmentId) => {
        if (window.confirm('¿Estás seguro de que quieres cancelar este turno?')) {
            try {
                await apiClient.patch(`/appointments/${appointmentId}/cancel`);
                fetchAppointments(); 
            } catch (error) {
                console.error("Error al cancelar el turno:", error);
                alert(error.response?.data?.message || "No se pudo cancelar el turno.");
            }
        }
    };

    // CORRECCIÓN: Añadimos una comprobación para asegurarnos de que 'appointments' es un array antes de filtrar.
    const upcomingAppointments = Array.isArray(appointments)
        ? appointments.filter(a => new Date(a.appointmentDateTime) >= new Date() && a.status === 'scheduled')
        : [];
    
    const completedAppointments = Array.isArray(appointments)
        ? appointments.filter(a => a.status === 'completed')
        : [];

    const cancelledAppointments = Array.isArray(appointments)
        ? appointments.filter(a => a.status === 'cancelled')
        : [];

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
    
    return (
        <DashboardLayout>
            <motion.div initial="hidden" animate="visible" variants={containerVariants}>
                <motion.h1 variants={{hidden: {opacity:0, y:-20}, visible: {opacity:1, y:0}}} className="text-3xl font-bold text-gray-800">Hola, {user?.fullName || 'Paciente'}</motion.h1>
                <motion.p variants={{hidden: {opacity:0, y:-20}, visible: {opacity:1, y:0}}} className="mt-1 text-gray-600">Bienvenido a tu panel de control.</motion.p>
                
                {loading ? (
                    <div className="flex justify-center items-center h-48"><LoaderCircle className="animate-spin text-teal-500" size={40}/></div>
                ) : (
                    <>
                        <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                            <StatCard icon={Calendar} value={upcomingAppointments.length} label="Próximos Turnos" color="#0d9488" />
                            <StatCard icon={CheckCircle} value={completedAppointments.length} label="Turnos Completados" color="#0ea5e9" />
                            <StatCard icon={Clock} value={cancelledAppointments.length} label="Turnos Cancelados" color="#ef4444" />
                        </motion.div>
                        <div className="mt-12">
                            <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
                                <motion.h2 variants={{hidden: {opacity:0, x:-20}, visible: {opacity:1, x:0}}} className="text-2xl font-bold text-gray-800">Tus Próximos Turnos</motion.h2>
                                <Link to="/panel/nuevo-turno"><CustomButton className="w-full sm:w-auto"><PlusCircle size={20} className="mr-2" />Nuevo Turno</CustomButton></Link>
                            </div>
                            <motion.div variants={containerVariants} className="space-y-6">
                                <AnimatePresence>
                                    {upcomingAppointments.length > 0 ? (
                                        upcomingAppointments.map(app => (
                                            <AppointmentCard 
                                                 key={app.id} 
                                                 appointment={{
                                                    ...app,
                                                    specialty: app.doctor.Specialty.name,
                                                    doctor: app.doctor.fullName,
                                                    center: 'Hospital Regional',
                                                    date: format(new Date(app.appointmentDateTime), 'PPPP', { locale: es }),
                                                    time: format(new Date(app.appointmentDateTime), 'p', { locale: es }),
                                                }} 
                                                 onCancel={() => handleCancelAppointment(app.id)} 
                                            />
                                        ))
                                    ) : (
                                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20}} className="text-center py-12 px-6 bg-white rounded-2xl shadow-md">
                                            <h3 className="text-xl font-semibold text-gray-700">¡No tienes turnos pendientes!</h3>
                                            <p className="text-gray-500 mt-2">¿Necesitas ver a un especialista?</p>
                                            <Link to="/panel/nuevo-turno"><CustomButton className="mt-6">Solicitar un Turno</CustomButton></Link>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </div>
                    </>
                )}
            </motion.div>
        </DashboardLayout>
    );
};

export default PatientDashboard;
