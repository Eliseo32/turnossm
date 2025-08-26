// File: server/src/controllers/notificationController.js
const { Notification } = require('../models');
const { Op } = require('sequelize');

// Obtener las notificaciones del usuario logueado
exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
            limit: 20 // Traer solo las últimas 20 para no sobrecargar
        });
        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener notificaciones.', error });
    }
};

// Marcar notificaciones como leídas
exports.markAsRead = async (req, res) => {
    try {
        // Se pueden marcar todas o un array de IDs específicos
        const { ids } = req.body;
        const whereClause = { userId: req.user.id, isRead: false };

        if (ids && Array.isArray(ids)) {
            whereClause.id = { [Op.in]: ids };
        }

        await Notification.update({ isRead: true }, { where: whereClause });

        res.status(200).json({ message: 'Notificaciones marcadas como leídas.' });
    } catch (error) {
        res.status(500).json({ message: 'Error al marcar notificaciones.', error });
    }
};
