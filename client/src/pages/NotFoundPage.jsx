import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import CustomButton from '../components/ui/CustomButton';
import { HeartCrack } from 'lucide-react';

const NotFoundPage = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center px-4 -mt-20">
            <motion.div
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <HeartCrack className="w-24 h-24 text-teal-300 mx-auto" />
            </motion.div>
            
            <motion.h1 
                className="mt-8 text-6xl md:text-8xl font-bold text-teal-600"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
            >
                404
            </motion.h1>
            
            <motion.h2 
                className="mt-4 text-2xl md:text-3xl font-semibold text-gray-800"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
            >
                Página no encontrada
            </motion.h2>
            
            <motion.p 
                className="mt-2 text-gray-600 max-w-md"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
            >
                Lo sentimos, parece que te has perdido. La página que buscas no existe o fue movida.
            </motion.p>
            
            <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 1 }}
            >
                <Link to="/">
                    <CustomButton className="mt-8">
                        Volver al Inicio
                    </CustomButton>
                </Link>
            </motion.div>
        </div>
    );
};
export default NotFoundPage;