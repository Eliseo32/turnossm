import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ icon: Icon, value, label, color }) => (
    <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="p-6 bg-white rounded-2xl shadow-lg flex items-center space-x-4 border-l-4"
        style={{ borderColor: color }}
    >
        <div className="p-3 rounded-full" style={{ backgroundColor: `${color}20` }}>
            <Icon className="w-6 h-6" style={{ color }} />
        </div>
        <div>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
        </div>
    </motion.div>
);
export default StatCard;