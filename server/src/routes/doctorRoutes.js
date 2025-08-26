// File: server/src/routes/doctorRoutes.js
const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const authMiddleware = require('../middleware/authMiddleware');
const doctorMiddleware = require('../middleware/doctorMiddleware');

// Proteger todas las rutas de este archivo
router.use(authMiddleware, doctorMiddleware);

// GET /api/doctor/agenda - Obtiene los turnos del día para el médico logueado
router.get('/agenda', doctorController.getTodaysAgenda);

// POST /api/doctor/appointments/:appointmentId/notes - Añade notas a una consulta
router.post('/appointments/:appointmentId/notes', doctorController.addOrUpdateClinicalNotes);

module.exports = router;
