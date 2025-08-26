import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../../api/apiClient';
import { ChevronDown } from 'lucide-react';

const StatusBadge = ({ status }) => {
    const statusStyles = {
        scheduled: 'bg-blue-100 text-blue-800',
        completed: 'bg-green-100 text-green-800',
        cancelled: 'bg-red-100 text-red-800',
    };
    const statusText = {
        scheduled: 'Programado',
        completed: 'Completado',
        cancelled: 'Cancelado',
    };

    return (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusStyles[status]}`}>
            {statusText[status]}
        </span>
    );
};

const StatusChanger = ({ appointmentId, currentStatus, onStatusChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const statuses = ['scheduled', 'completed', 'cancelled'];

    const handleStatusUpdate = async (newStatus) => {
        if (newStatus === currentStatus) {
            setIsOpen(false);
            return;
        }
        try {
            await apiClient.patch(`/admin/appointments/${appointmentId}/status`, { status: newStatus });
            onStatusChange(appointmentId, newStatus);
        } catch (error) {
            console.error("Error al actualizar estado:", error);
            alert("No se pudo actualizar el estado del turno.");
        } finally {
            setIsOpen(false);
        }
    };

    return (
        <div className="relative">
            <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="flex items-center gap-2"
            >
                <StatusBadge status={currentStatus} />
                <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-full mt-2 w-40 bg-white rounded-lg shadow-xl border z-10"
                    >
                        {statuses.map(status => (
                            <button
                                key={status}
                                onClick={() => handleStatusUpdate(status)}
                                className="w-full text-left px-4 py-2 hover:bg-gray-100"
                            >
                                <StatusBadge status={status} />
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
export default StatusChanger;