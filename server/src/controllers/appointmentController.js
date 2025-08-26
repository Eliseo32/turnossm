const { Specialty, Doctor, Appointment, Schedule, User, Dependent } = require('../models');
const { Op } = require('sequelize');
const { startOfDay, endOfDay, parseISO, format } = require('date-fns');
const { es } = require('date-fns/locale');
const { sendAppointmentPendingEmail } = require('../services/emailService');

// --- Funciones existentes (sin cambios) ---
exports.getSpecialties = async (req, res) => {
    try {
        const specialties = await Specialty.findAll({ order: [['name', 'ASC']] });
        res.status(200).json(specialties);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener las especialidades.' });
    }
};

exports.getDoctorsBySpecialty = async (req, res) => {
    try {
        const { specialtyId } = req.params;
        const doctors = await Doctor.findAll({ where: { specialtyId } });
        res.status(200).json(doctors);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los doctores.' });
    }
};

exports.getAvailableSlots = async (req, res) => {
    try {
        const { doctorId, date } = req.params;
        const targetDate = parseISO(date);
        const dayOfWeek = targetDate.getDay();
        const schedule = await Schedule.findOne({ where: { doctorId, dayOfWeek } });
        if (!schedule) {
            return res.status(200).json([]);
        }
        const start = startOfDay(targetDate);
        const end = endOfDay(targetDate);
        const existingAppointments = await Appointment.findAll({
            where: {
                doctorId,
                appointmentDateTime: { [Op.between]: [start, end] },
                status: { [Op.in]: ['scheduled', 'pending_confirmation'] }
            }
        });
        const bookedTimes = existingAppointments.map(app => format(new Date(app.appointmentDateTime), 'HH:mm'));
        const availableSlots = [];
        const [startHour, startMinute] = schedule.startTime.split(':').map(Number);
        const [endHour, endMinute] = schedule.endTime.split(':').map(Number);
        const appointmentDuration = 30;
        let currentTime = new Date(targetDate);
        currentTime.setHours(startHour, startMinute, 0, 0);
        let endTime = new Date(targetDate);
        endTime.setHours(endHour, endMinute, 0, 0);
        while (currentTime < endTime) {
            const timeSlot = format(currentTime, 'HH:mm');
            if (!bookedTimes.includes(timeSlot)) {
                availableSlots.push(timeSlot);
            }
            currentTime.setMinutes(currentTime.getMinutes() + appointmentDuration);
        }
        res.status(200).json(availableSlots);
    } catch (error) {
        console.error('Error al obtener horarios disponibles:', error);
        res.status(500).json({ message: 'Error al obtener horarios disponibles.' });
    }
};

// --- Función de Creación de Turno (Mejorada) ---
exports.createAppointment = async (req, res) => {
  console.log("Iniciando creación de turno con datos:", req.body);
  try {
    const { doctorId, appointmentDateTime, dependentId } = req.body;
    const patientId = req.user.id;

    if (dependentId) {
        const dependent = await Dependent.findOne({ where: { id: dependentId, userId: patientId } });
        if (!dependent) {
            return res.status(403).json({ message: "No tienes permiso para solicitar un turno para este familiar." });
        }
    }

    console.log("Creando registro de turno en la base de datos...");
    const newAppointment = await Appointment.create({
      patientId,
      doctorId,
      appointmentDateTime,
      dependentId: dependentId || null,
      status: 'pending_confirmation',
    });
    console.log("Turno creado con ID:", newAppointment.id);

    console.log("Obteniendo datos para el email de notificación...");
    const patient = await User.findByPk(patientId);
    const doctor = await Doctor.findByPk(doctorId, { include: [Specialty] });

    if (!patient || !doctor) {
        console.error("No se encontró al paciente o al doctor para enviar la notificación.");
        return res.status(201).json({
            message: 'Solicitud de turno enviada (pero hubo un problema al notificar).',
            appointment: newAppointment,
        });
    }

    // CORRECCIÓN CLAVE: Acceso seguro al nombre de la especialidad
    const specialtyName = doctor.Specialty ? doctor.Specialty.name : 'Sin especialidad';

    console.log("Enviando email de turno pendiente...");
    await sendAppointmentPendingEmail(patient.email, {
        doctor: doctor.fullName,
        specialty: specialtyName,
        date: format(new Date(appointmentDateTime), 'PPPP', { locale: es }),
        time: format(new Date(appointmentDateTime), 'p', { locale: es }),
    });
    console.log("Email enviado con éxito.");

    res.status(201).json({
      message: 'Solicitud de turno enviada con éxito. Queda pendiente de confirmación.',
      appointment: newAppointment,
    });
  } catch (error) {
    console.error("ERROR DETALLADO AL CREAR TURNO:", error);
    res.status(500).json({ message: 'Error interno del servidor al solicitar el turno.' });
  }
};

// --- Resto de funciones (sin cambios) ---
exports.getMyAppointments = async (req, res) => {
  try {
    const patientId = req.user.id;
    const appointments = await Appointment.findAll({
      where: { patientId },
      include: [
        { model: Doctor, as: 'doctor', include: [Specialty] },
        { model: Dependent, as: 'dependent' }
      ],
      order: [['appointmentDateTime', 'DESC']]
    });
    res.status(200).json(appointments);
  } catch (error) {
    console.error('Error al obtener mis turnos:', error);
    res.status(500).json({ message: 'Error al obtener tus turnos.' });
  }
};

exports.cancelAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const patientId = req.user.id;
        const appointment = await Appointment.findOne({ where: { id: appointmentId, patientId } });
        if (!appointment) {
            return res.status(404).json({ message: 'Turno no encontrado o no tienes permiso para cancelarlo.' });
        }
        appointment.status = 'cancelled';
        await appointment.save();
        res.status(200).json({ message: 'Turno cancelado con éxito.', appointment });
    } catch (error) {
        console.error('Error al cancelar el turno:', error);
        res.status(500).json({ message: 'Error al cancelar el turno.' });
    }
};
