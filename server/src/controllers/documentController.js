// File: server/src/controllers/documentController.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PatientDocument } = require('../models');

// --- Configuración de Multer para guardar archivos ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'public/uploads/';
        // Crear el directorio si no existe
        if (!fs.existsSync(dir)){
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        // Crear un nombre de archivo único para evitar colisiones
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, req.user.id + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage }).single('document'); // 'document' es el nombre del campo en el formulario

// --- Lógica del Controlador ---

exports.uploadDocument = (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            return res.status(500).json({ message: 'Error al subir el archivo.', error: err });
        }
        if (!req.file) {
            return res.status(400).json({ message: 'No se ha proporcionado ningún archivo.' });
        }

        try {
            const { description } = req.body;
            const newDocument = await PatientDocument.create({
                description,
                fileName: req.file.filename,
                originalName: req.file.originalname,
                filePath: `/uploads/${req.file.filename}`, // Ruta pública para acceder al archivo
                userId: req.user.id
            });
            res.status(201).json(newDocument);
        } catch (error) {
            res.status(500).json({ message: 'Error al guardar la información del documento.', error });
        }
    });
};

exports.getDocuments = async (req, res) => {
    try {
        const documents = await PatientDocument.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']] });
        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los documentos.', error });
    }
};

exports.deleteDocument = async (req, res) => {
    try {
        const { id } = req.params;
        const document = await PatientDocument.findOne({ where: { id, userId: req.user.id } });

        if (!document) {
            return res.status(404).json({ message: 'Documento no encontrado o no tienes permiso para eliminarlo.' });
        }

        // Eliminar el archivo físico del servidor
        fs.unlink(path.join('public', document.filePath), (err) => {
            if (err) console.error("Error al eliminar el archivo físico:", err);
        });

        await document.destroy();
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar el documento.', error });
    }
};
