import React from 'react';
import { motion } from 'framer-motion';

const FeatureCard = ({ icon, title, description }) => (
    <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.5 }} className="p-8 text-center bg-white rounded-2xl shadow-xl">
        <div className="inline-block p-4 mb-4 text-teal-600 bg-teal-100 rounded-full">{icon}</div>
        <h3 className="mb-2 text-xl font-bold text-gray-800">{title}</h3>
        <p className="text-gray-600">{description}</p>
    </motion.div>
);
export default FeatureCard;