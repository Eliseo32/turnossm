import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import apiClient from '../../api/apiClient';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Link } from 'react-router-dom';

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    const fetchNotifications = useCallback(async () => {
        try {
            const response = await apiClient.get('/notifications');
            setNotifications(response.data);
        } catch (error) {
            console.error("Error al obtener notificaciones:", error);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
        // Actualizar notificaciones cada 1 minuto
        const interval = setInterval(fetchNotifications, 60000);
        return () => clearInterval(interval);
    }, [fetchNotifications]);

    const handleMarkAllAsRead = async () => {
        try {
            await apiClient.patch('/notifications/read');
            // Actualizar el estado localmente para una respuesta instantánea
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        } catch (error) {
            console.error("Error al marcar notificaciones como leídas:", error);
        }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div className="relative">
            <button onClick={() => setIsOpen(!isOpen)} className="relative p-2 text-gray-600 hover:text-teal-600">
                <Bell size={24} />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 block h-3 w-3 rounded-full bg-red-500 border-2 border-white" />
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-80 md:w-96 bg-white rounded-xl shadow-2xl border z-50 overflow-hidden"
                    >
                        <div className="p-4 flex justify-between items-center border-b">
                            <h3 className="font-bold text-gray-800">Notificaciones</h3>
                            {unreadCount > 0 && (
                                <button onClick={handleMarkAllAsRead} className="text-sm text-teal-600 hover:underline flex items-center gap-1">
                                    <CheckCheck size={16} /> Marcar todas como leídas
                                </button>
                            )}
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length > 0 ? (
                                notifications.map(notif => (
                                    <Link to={notif.link || '#'} key={notif.id} onClick={() => setIsOpen(false)}>
                                        <div className={`p-4 border-b hover:bg-gray-50 ${!notif.isRead ? 'bg-teal-50' : ''}`}>
                                            <p className="text-sm text-gray-700">{notif.message}</p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: es })}
                                            </p>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <div className="p-8 text-center text-gray-500">
                                    <p>No tienes notificaciones.</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationBell;
