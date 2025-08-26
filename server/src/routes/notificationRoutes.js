// File: server/src/routes/notificationRoutes.js
const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');

// Proteger todas las rutas, solo usuarios logueados pueden ver sus notificaciones
router.use(authMiddleware);

router.get('/', notificationController.getNotifications);
router.patch('/read', notificationController.markAsRead);

module.exports = router;
