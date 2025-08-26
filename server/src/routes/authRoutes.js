// File: server/src/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// --- Rutas para Pacientes/Admins ---
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/activate-account', authController.activateAccount);

// --- RUTA PARA MÉDICOS ---

router.post('/doctor/login', authController.doctorLogin);

// --- RUTAS PARA RECUPERACIÓN DE CONTRASEÑA ---

router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

module.exports = router;
