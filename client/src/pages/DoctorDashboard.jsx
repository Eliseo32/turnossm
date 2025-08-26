import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../api/apiClient';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, User, FileText, LoaderCircle } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import ClinicalNotesModal from '../components/doctor/ClinicalNotesModal'; // Importar el nuevo modal

const DoctorDashboard = () => {
    const { user } = useAuth();
    const [agenda, setAgenda] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    const fetchAgenda = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/doctor/agenda');
            setAgenda(response.data);
        } catch (error) {
            console.error("Error al cargar la agenda:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAgenda();
    }, []);

    const handleSaveNotes = async (notes) => {
        if (!selectedAppointment) return;

        try {
            await apiClient.post(`/doctor/appointments/${selectedAppointment.id}/notes`, { notes });
            // Actualizar la agenda localmente con las nuevas notas
            setAgenda(prevAgenda =>
                prevAgenda.map(app =>
                    app.id === selectedAppointment.id ? { ...app, clinicalNotes: notes } : app
                )
            );
            setSelectedAppointment(null); // Cerrar el modal
        } catch (error) {
            console.error("Error al guardar las notas:", error);
            // Propagar el error para que el modal pueda mostrar un mensaje
            throw error;
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    return (
        <>
            <div className="bg-gray-50 min-h-screen">
                <div className="container mx-auto px-4 py-8">
                    <motion.div initial="hidden" animate="visible" variants={containerVariants}>
                        <motion.h1 variants={{ hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0 } }} className="text-3xl font-bold text-gray-800">
                            Agenda del Día
                        </motion.h1>
                        <motion.p variants={{ hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0 } }} className="mt-1 text-gray-600">
                            Hola, <span className="font-semibold">{user?.fullName}</span>. Estos son tus turnos para hoy, {format(new Date(), 'PPPP', { locale: es })}.
                        </motion.p>
                    </motion.div>

                    {loading ? (
                        <div className="flex justify-center items-center h-64"><LoaderCircle className="animate-spin text-teal-500" size={48} /></div>
                    ) : (
                        <div className="mt-8">
                            {agenda.length > 0 ? (
                                <div className="space-y-4">
                                    {agenda.map(app => (
                                        <motion.div
                                            key={app.id}
                                            layout
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-white p-5 rounded-xl shadow-md border-l-4 border-teal-500 flex items-center justify-between"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="text-center border-r pr-4">
                                                    <p className="text-2xl font-bold text-teal-600">{format(new Date(app.appointmentDateTime), 'HH:mm')}</p>
                                                    <p className="text-sm text-gray-500">hs</p>
                                                </div>
                                                <div>
                                                    <p className="font-bold text-lg text-gray-800">{app.patient.fullName}</p>
                                                    <p className="text-sm text-gray-600">DNI: {app.patient.dni}</p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => setSelectedAppointment(app)}
                                                className="flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-700 font-semibold rounded-lg hover:bg-teal-100 transition-colors"
                                            >
                                                <FileText size={16} />
                                                Ver/Añadir Notas
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 px-6 bg-white rounded-2xl shadow-md">
                                    <Calendar size={48} className="mx-auto text-gray-300" />
                                    <h3 className="text-xl font-semibold text-gray-700 mt-4">No tienes turnos programados para hoy.</h3>
                                    <p className="text-gray-500 mt-2">Disfruta de tu día libre.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <AnimatePresence>
                {selectedAppointment && (
                    <ClinicalNotesModal
                        appointment={selectedAppointment}
                        onClose={() => setSelectedAppointment(null)}
                        onSave={handleSaveNotes}
                    />
                )}
            </AnimatePresence>
        </>
    );
};

export default DoctorDashboard;
