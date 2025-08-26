import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../api/apiClient';
import DashboardLayout from '../components/layout/DashboardLayout';
import { LoaderCircle, Upload, FileText, Trash2, Download } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const PatientDocuments = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [file, setFile] = useState(null);
    const [description, setDescription] = useState('');
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const fetchDocuments = useCallback(async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/documents');
            setDocuments(response.data);
        } catch (error) {
            console.error("Error al obtener documentos:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDocuments();
    }, [fetchDocuments]);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file || !description) {
            setError('Por favor, añade un archivo y una descripción.');
            return;
        }
        setError('');
        setUploading(true);

        const formData = new FormData();
        formData.append('document', file);
        formData.append('description', description);

        try {
            await apiClient.post('/documents/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            // Limpiar formulario y recargar lista
            setFile(null);
            setDescription('');
            document.getElementById('file-input').value = ''; // Limpiar el input de archivo
            fetchDocuments();
        } catch (err) {
            setError('Error al subir el archivo. Inténtalo de nuevo.');
            console.error(err);
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este documento?')) {
            try {
                await apiClient.delete(`/documents/${id}`);
                fetchDocuments();
            } catch (error) {
                console.error("Error al eliminar el documento:", error);
                alert('No se pudo eliminar el documento.');
            }
        }
    };

    return (
        <DashboardLayout>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Mis Documentos</h1>

            {/* Formulario de Subida */}
            <div className="bg-white p-6 rounded-2xl shadow-lg mb-8">
                <form onSubmit={handleUpload} className="space-y-4">
                    <h2 className="text-xl font-semibold text-gray-700">Subir Nuevo Documento</h2>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                        <input
                            type="text"
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Ej: Análisis de Sangre - Julio 2025"
                            className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                    </div>
                    <div>
                        <label htmlFor="file-input" className="block text-sm font-medium text-gray-700 mb-1">Archivo (PDF, JPG, PNG)</label>
                        <input
                            type="file"
                            id="file-input"
                            onChange={handleFileChange}
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <div className="text-right">
                        <button type="submit" disabled={uploading} className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 disabled:bg-gray-400">
                            {uploading ? <LoaderCircle className="animate-spin" /> : <Upload size={18} />}
                            {uploading ? 'Subiendo...' : 'Subir Documento'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Lista de Documentos */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
                 <h2 className="text-xl font-semibold text-gray-700 mb-4">Documentos Subidos</h2>
                 {loading ? (
                    <div className="flex justify-center items-center h-32"><LoaderCircle className="animate-spin text-teal-500" size={40} /></div>
                 ) : documents.length > 0 ? (
                    <div className="space-y-3">
                        {documents.map(doc => (
                            <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                                <div className="flex items-center gap-3">
                                    <FileText className="text-teal-500" />
                                    <div>
                                        <p className="font-semibold text-gray-800">{doc.description}</p>
                                        <p className="text-xs text-gray-500">Subido el {format(new Date(doc.createdAt), 'dd/MM/yyyy', { locale: es })}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <a href={`http://localhost:3001${doc.filePath}`} target="_blank" rel="noopener noreferrer" className="p-2 text-blue-500 hover:bg-blue-100 rounded-full" title="Ver/Descargar">
                                        <Download size={18} />
                                    </a>
                                    <button onClick={() => handleDelete(doc.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full" title="Eliminar">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                 ) : (
                    <p className="text-center text-gray-500 py-8">No has subido ningún documento.</p>
                 )}
            </div>
        </DashboardLayout>
    );
};

export default PatientDocuments;
