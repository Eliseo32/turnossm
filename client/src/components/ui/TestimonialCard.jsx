import React from 'react';
import { motion } from 'framer-motion';

const TestimonialCard = ({ quote, name, location, avatar }) => (
    <motion.div initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.5 }} className="p-8 mx-auto bg-white rounded-2xl shadow-lg max-w-md">
        <p className="mb-6 italic text-gray-600">"{quote}"</p>
        <div className="flex items-center">
            <img src={avatar} alt={`Avatar de ${name}`} className="w-12 h-12 mr-4 rounded-full" />
            <div><p className="font-bold text-gray-800">{name}</p><p className="text-sm text-gray-500">{location}</p></div>
        </div>
    </motion.div>
);
export default TestimonialCard;