import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, MapPin, XCircle } from 'lucide-react';

const AppointmentCard = ({ appointment, onCancel }) => {
    const cardVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    };

    return (
        <motion.div variants={cardVariants} className="p-6 bg-white rounded-2xl shadow-md border-l-4 border-teal-500">
            <div className="flex flex-col sm:flex-row justify-between sm:items-start">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">{appointment.specialty}</h3>
                    <p className="flex items-center mt-2 space-x-2 text-gray-600"><User size={16} /><span>{appointment.doctor}</span></p>
                    <p className="flex items-center mt-1 space-x-2 text-gray-600"><MapPin size={16} /><span>{appointment.center}</span></p>
                </div>
                <div className="mt-4 sm:mt-0 sm:text-right">
                    <div className="flex items-center justify-start sm:justify-end space-x-2 font-semibold text-teal-600"><Calendar size={18} /><span>{appointment.date}</span></div>
                    <div className="flex items-center justify-start sm:justify-end mt-1 space-x-2 font-semibold text-teal-600"><Clock size={18} /><span>{appointment.time}</span></div>
                </div>
            </div>
            <div className="pt-4 mt-4 border-t border-gray-100">
                <motion.button onClick={onCancel} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex items-center px-4 py-2 text-sm font-medium text-red-600 bg-red-100 rounded-full hover:bg-red-200 transition-colors">
                    <XCircle size={16} className="mr-2" />
                    Cancelar Turno
                </motion.button>
            </div>
        </motion.div>
    );
};
export default AppointmentCard;