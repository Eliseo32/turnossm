import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const Stepper = ({ currentStep, steps }) => (
  // Contenedor exterior que permite el scroll horizontal en pantallas pequeñas
  <div className="w-full overflow-x-auto pb-4 mb-6">
    <div className="flex items-start min-w-max px-2">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isCompleted = currentStep > stepNumber;
        const isActive = currentStep === stepNumber;
        return (
          <React.Fragment key={step}>
            {/* Contenedor de cada paso */}
            <div className="flex flex-col items-center text-center w-24 flex-shrink-0">
              <motion.div
                animate={{
                  backgroundColor: isCompleted || isActive ? '#0d9488' : '#e5e7eb',
                  color: isCompleted || isActive ? '#ffffff' : '#4b5563',
                  scale: isActive ? 1.1 : 1,
                }}
                transition={{ duration: 0.3 }}
                className="flex items-center justify-center w-10 h-10 rounded-full font-bold shadow-md"
              >
                {isCompleted ? <Check /> : stepNumber}
              </motion.div>
              <p className={`mt-2 text-sm font-medium ${isActive ? 'text-teal-600' : 'text-gray-500'}`}>{step}</p>
            </div>
            
            {/* Línea de conexión entre los pasos */}
            {index < steps.length - 1 && (
              <div className="flex-1 h-1 mt-5 bg-gray-200 rounded mx-2">
                <motion.div
                  className="h-1 bg-teal-500 rounded"
                  initial={{ width: '0%' }}
                  animate={{ width: isCompleted ? '100%' : '0%' }}
                  transition={{ duration: 0.4, ease: 'easeInOut' }}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  </div>
);

export default Stepper;
