// File: server/src/controllers/doctorController.js
const { Appointment, User, Specialty } = require('../models');
const { Op } = require('sequelize'); // Se importa el objeto de operadores
const { startOfDay, endOfDay } = require('date-fns');

// Obtener la agenda del día para el médico logueado
exports.getTodaysAgenda = async (req, res) => {
    try {
        const doctorId = req.user.id; // Obtenido del token JWT
        const todayStart = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());

        const appointments = await Appointment.findAll({
            where: {
                doctorId: doctorId,
                appointmentDateTime: {
                    [Op.between]: [todayStart, todayEnd], // CORRECCIÓN: Se usa el operador Op.between
                },
                status: 'scheduled', // Solo mostrar turnos programados
            },
            include: [
                {
                    model: User,
                    as: 'patient',
                    attributes: ['id', 'fullName', 'dni'],
                },
            ],
            order: [['appointmentDateTime', 'ASC']],
        });

        res.status(200).json(appointments);
    } catch (error) {
        console.error("Error al obtener la agenda del día:", error);
        res.status(500).json({ message: "Error al obtener la agenda." });
    }
};

// Añadir o actualizar notas clínicas de una consulta
exports.addOrUpdateClinicalNotes = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { notes } = req.body;
        const doctorId = req.user.id;

        const appointment = await Appointment.findOne({
            where: {
                id: appointmentId,
                doctorId: doctorId,
            },
        });

        if (!appointment) {
            return res.status(404).json({ message: "Turno no encontrado o no pertenece a este médico." });
        }

        appointment.clinicalNotes = notes;
        await appointment.save();

        res.status(200).json({ message: "Notas clínicas guardadas con éxito.", appointment });

    } catch (error) {
        console.error("Error al guardar las notas clínicas:", error);
        res.status(500).json({ message: "Error al guardar las notas." });
    }
};
