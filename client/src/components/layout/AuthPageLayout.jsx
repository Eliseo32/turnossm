import React from 'react';
import { motion } from 'framer-motion';

const AuthPageLayout = ({ children, title, subtitle }) => (
  <div className="flex items-center justify-center min-h-screen bg-gray-100 -mt-20">
    <div className="container flex items-center justify-center px-4 py-20">
      <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: "circOut" }} className="w-full max-w-md p-8 space-y-6 bg-white rounded-3xl shadow-2xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800">{title}</h2>
          <p className="mt-2 text-gray-600">{subtitle}</p>
        </div>
        {children}
      </motion.div>
    </div>
  </div>
);
export default AuthPageLayout;