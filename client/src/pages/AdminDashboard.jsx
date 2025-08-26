import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import AdminLayout from '../components/layout/AdminLayout';
import { motion } from 'framer-motion';
import apiClient from '../api/apiClient';
import StatCard from '../components/ui/StatCard';
import { Users, Stethoscope, Calendar as CalendarIcon, LoaderCircle } from 'lucide-react';
import SpecialtyPieChart from '../components/admin/SpecialtyPieChart';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [chartData, setChartData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [statsRes, chartRes] = await Promise.all([
                    apiClient.get('/admin/stats'),
                    apiClient.get('/admin/appointments/stats')
                ]);
                setStats(statsRes.data);
                setChartData(chartRes.data);
            } catch (error) {
                console.error("Error al obtener datos del dashboard:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
    };

    return (
        <AdminLayout>
            <motion.div initial="hidden" animate="visible" variants={containerVariants}>
                <motion.h1 variants={{hidden: {opacity:0, y:-20}, visible: {opacity:1, y:0}}} className="text-3xl font-bold text-gray-800">Panel de Administración</motion.h1>
                <motion.p variants={{hidden: {opacity:0, y:-20}, visible: {opacity:1, y:0}}} className="mt-2 text-gray-600">Bienvenido, <span className="font-semibold">{user?.fullName}</span>. Aquí tienes un resumen de la actividad.</motion.p>
                
                {loading ? (
                    <div className="flex justify-center items-center h-64"><LoaderCircle className="animate-spin text-teal-500" size={48}/></div>
                ) : (
                    <>
                        <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                            <StatCard icon={Users} value={stats?.totalPatients || 0} label="Pacientes Totales" color="#3b82f6" />
                            <StatCard icon={Stethoscope} value={stats?.totalDoctors || 0} label="Médicos Registrados" color="#8b5cf6" />
                            <StatCard icon={CalendarIcon} value={stats?.totalAppointments || 0} label="Turnos Totales" color="#10b981" />
                            <StatCard icon={CalendarIcon} value={stats?.scheduledAppointments || 0} label="Turnos Programados" color="#f97316" />
                        </motion.div>
                        
                        {/* CORRECCIÓN: Solo renderizar el gráfico si chartData y su propiedad existen */}
                        <motion.div className="mt-8" variants={{hidden: {opacity:0, y:20}, visible: {opacity:1, y:0}}}>
                            {chartData && chartData.appointmentsBySpecialty && (
                                <SpecialtyPieChart data={chartData.appointmentsBySpecialty} />
                            )}
                        </motion.div>
                    </>
                )}
            </motion.div>
        </AdminLayout>
    );
};

export default AdminDashboard;
