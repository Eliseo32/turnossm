import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save } from 'lucide-react';

const ClinicalNotesModal = ({ appointment, onClose, onSave }) => {
    const [notes, setNotes] = useState(appointment?.clinicalNotes || '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSave = async () => {
        setLoading(true);
        setError('');
        try {
            await onSave(notes);
        } catch (err) {
            setError('No se pudieron guardar las notas.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-800">Notas Clínicas</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X /></button>
                </div>
                <div className="mb-4 bg-gray-50 p-4 rounded-lg">
                    <p><strong>Paciente:</strong> {appointment.patient.fullName}</p>
                    <p><strong>DNI:</strong> {appointment.patient.dni}</p>
                </div>
                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Escribe aquí las notas de la consulta, observaciones, diagnóstico, tratamiento, etc."
                    className="w-full h-48 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                <div className="flex justify-end gap-4 mt-6">
                    <button onClick={onClose} className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300">
                        Cancelar
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="px-6 py-2 text-white bg-teal-600 rounded-lg font-semibold hover:bg-teal-700 flex items-center gap-2 disabled:bg-gray-400"
                    >
                        {loading ? 'Guardando...' : <><Save size={18} /> Guardar Notas</>}
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default ClinicalNotesModal;
