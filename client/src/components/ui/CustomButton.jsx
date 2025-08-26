import React from 'react';
import { motion } from 'framer-motion';

const CustomButton = ({ children, className = '', onClick, type = 'button', disabled = false }) => (
  <motion.button
    whileHover={{ scale: disabled ? 1 : 1.05, y: disabled ? 0 : -2 }}
    whileTap={{ scale: disabled ? 1 : 0.95 }}
    onClick={onClick}
    type={type}
    disabled={disabled}
    className={`flex items-center justify-center px-6 py-3 font-bold text-white bg-teal-600 rounded-full shadow-lg hover:bg-teal-700 transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </motion.button>
);
export default CustomButton;