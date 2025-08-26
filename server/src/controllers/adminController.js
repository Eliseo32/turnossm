const { Doctor, Specialty, Schedule, Appointment, User, HealthCenter, sequelize } = require('../models');
const { Op } = require('sequelize');
const crypto = require('crypto');
const { sendActivationEmail, sendAppointmentConfirmedByAdminEmail } = require('../services/emailService');
const { format } = require('date-fns');
const { es } = require('date-fns/locale');
const { Notification } = require('../models');

// --- Gestión de Turnos con Filtros ---
exports.getAllAppointments = async (req, res) => {
    try {
        const { search, status, startDate, endDate } = req.query;
        let whereClause = {};
        
        if (req.user.role === 'center_admin') {
            whereClause['$doctor.healthCenterId$'] = req.user.healthCenterId;
        }
        if (status) {
            whereClause.status = status;
        }
        if (startDate && endDate) {
            whereClause.appointmentDateTime = { [Op.between]: [new Date(startDate), new Date(endDate)] };
        }
        if (search) {
            whereClause[Op.or] = [
                { '$patient.fullName$': { [Op.like]: `%${search}%` } },
                { '$patient.dni$': { [Op.like]: `%${search}%` } },
                { '$doctor.fullName$': { [Op.like]: `%${search}%` } },
            ];
        }

        const appointments = await Appointment.findAll({
            where: whereClause,
            include: [
                { model: User, as: 'patient', attributes: ['id', 'fullName', 'dni'] },
                { model: Doctor, as: 'doctor', include: [Specialty, HealthCenter] }
            ],
            order: [['appointmentDateTime', 'DESC']]
        });
        res.status(200).json(appointments);
    } catch (error) {
        console.error("Error al obtener todos los turnos:", error);
        res.status(500).json({ message: 'Error al obtener todos los turnos.' });
    }
};

// --- Gestión de Doctores con Filtros ---
exports.getAllDoctors = async (req, res) => {
    try {
        const { search, specialtyId } = req.query;
        let whereClause = {};

        if (req.user.role === 'center_admin') {
            whereClause.healthCenterId = req.user.healthCenterId;
        }
        if (search) {
            whereClause.fullName = { [Op.like]: `%${search}%` };
        }
        if (specialtyId) {
            whereClause.specialtyId = specialtyId;
        }

        const doctors = await Doctor.findAll({ 
            where: whereClause, 
            include: [Specialty, HealthCenter] 
        });
        res.status(200).json(doctors);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los doctores.', error });
    }
};

// --- Gestión de Usuarios con Filtros ---
exports.getAllUsers = async (req, res) => {
    try {
        const { search, role } = req.query;
        let whereClause = {};

        if (search) {
            whereClause[Op.or] = [
                { fullName: { [Op.like]: `%${search}%` } },
                { dni: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } },
            ];
        }
        if (role) {
            whereClause.role = role;
        }

        const users = await User.findAll({
            where: whereClause,
            attributes: { exclude: ['password', 'activationCode', 'resetPasswordToken', 'resetPasswordExpires'] },
            include: [HealthCenter]
        });
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los usuarios.', error });
    }
};

// --- Función para Confirmar un turno pendiente ---
exports.confirmAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const appointment = await Appointment.findOne({
            where: { id: appointmentId },
            include: [
                { model: User, as: 'patient' },
                { model: Doctor, as: 'doctor', include: [Specialty] }
            ]
        });
        if (!appointment) return res.status(404).json({ message: 'Turno no encontrado.' });
        if (appointment.status !== 'pending_confirmation') return res.status(400).json({ message: 'Este turno no está pendiente de confirmación.' });
        
        appointment.status = 'scheduled';
        await appointment.save();

        await Notification.create({
            userId: appointment.patient.id,
            message: `Tu turno con ${appointment.doctor.fullName} ha sido confirmado.`,
            link: '/panel/turnos'
        });
                
        await sendAppointmentConfirmedByAdminEmail(appointment.patient.email, {
            doctor: appointment.doctor.fullName,
            specialty: appointment.doctor.Specialty.name,
            date: format(new Date(appointment.appointmentDateTime), 'PPPP', { locale: es }),
            time: format(new Date(appointment.appointmentDateTime), 'p', { locale: es }),
        });
        res.status(200).json({ message: 'Turno confirmado con éxito.', appointment });
    } catch (error) {
        console.error("Error al confirmar el turno:", error);
        res.status(500).json({ message: "Error interno al confirmar el turno." });
    }
};

// --- Resto de funciones del controlador ---
exports.registerPatient = async (req, res) => {
    try {
        const { fullName, dni, email } = req.body;
        const existingUser = await User.findOne({ where: { [Op.or]: [{ email }, { dni }] } });
        if (existingUser) {
            return res.status(409).json({ message: 'El email o DNI ya se encuentra registrado.' });
        }
        const activationCode = crypto.randomBytes(20).toString('hex');
        const newPatient = await User.create({
            fullName, dni, email, activationCode,
            role: 'patient', status: 'pending'
        });
        await sendActivationEmail(email, { name: fullName, dni: dni, activationCode: activationCode });
        res.status(201).json({ message: 'Paciente pre-registrado con éxito.', patient: newPatient });
    } catch (error) {
        console.error("Error registrando paciente:", error);
        res.status(500).json({ message: 'Error al registrar el paciente.', error });
    }
};

exports.createDoctor = async (req, res) => {
    try {
        const { fullName, email, password, specialtyId, healthCenterId, avatarUrl } = req.body;
        if (!fullName || !email || !password || !specialtyId) {
            return res.status(400).json({ message: 'Por favor, completa todos los campos requeridos.' });
        }
        const newDoctor = await Doctor.create({
            fullName, email, password, specialtyId,
            healthCenterId: healthCenterId || null,
            avatarUrl
        });
        res.status(201).json(newDoctor);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ message: 'El correo electrónico ya está en uso por otro doctor.' });
        }
        console.error("ERROR DETALLADO AL CREAR DOCTOR:", error); 
        res.status(500).json({ message: 'Error al crear el doctor.', error });
    }
};

exports.updateDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, email, password, specialtyId, healthCenterId, avatarUrl } = req.body;
        const doctor = await Doctor.findByPk(id);
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor no encontrado.' });
        }
        doctor.fullName = fullName;
        doctor.email = email;
        doctor.specialtyId = specialtyId;
        doctor.healthCenterId = healthCenterId || null;
        doctor.avatarUrl = avatarUrl;
        if (password) {
            doctor.password = password;
        }
        await doctor.save();
        return res.status(200).json(doctor);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ message: 'El correo electrónico ya está en uso.' });
        }
        console.error("ERROR DETALLADO AL ACTUALIZAR DOCTOR:", error);
        res.status(500).json({ message: "Error al actualizar el doctor.", error });
    }
};

exports.deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Doctor.destroy({ where: { id: id } });
        if (deleted) { return res.status(204).send(); }
        throw new Error('Doctor no encontrado.');
    } catch (error) {
        res.status(500).json({ message: "Error al eliminar el doctor.", error });
    }
};

exports.createSpecialty = async (req, res) => {
    try {
        const { name } = req.body;
        const newSpecialty = await Specialty.create({ name });
        res.status(201).json(newSpecialty);
    } catch (error) {
        res.status(500).json({ message: 'Error al crear la especialidad.', error });
    }
};

exports.updateSpecialty = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        const [updated] = await Specialty.update({ name }, { where: { id: id } });
        if (updated) {
            const updatedSpecialty = await Specialty.findByPk(id);
            return res.status(200).json(updatedSpecialty);
        }
        throw new Error('Especialidad no encontrada.');
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar la especialidad.', error });
    }
};

exports.deleteSpecialty = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Specialty.destroy({ where: { id: id } });
        if (deleted) { return res.status(204).send(); }
        throw new Error('Especialidad no encontrada.');
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar la especialidad.', error });
    }
};

exports.getSchedulesForDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const schedules = await Schedule.findAll({ where: { doctorId }, order: [['dayOfWeek', 'ASC'], ['startTime', 'ASC']] });
        res.status(200).json(schedules);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los horarios.', error });
    }
};

exports.addSchedule = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const { dayOfWeek, startTime, endTime } = req.body;
        const newSchedule = await Schedule.create({ doctorId, dayOfWeek, startTime, endTime });
        res.status(201).json(newSchedule);
    } catch (error) {
        res.status(500).json({ message: 'Error al añadir el horario.', error });
    }
};

exports.deleteSchedule = async (req, res) => {
    try {
        const { scheduleId } = req.params;
        const deleted = await Schedule.destroy({ where: { id: scheduleId } });
        if (deleted) { return res.status(204).send(); }
        throw new Error('Horario no encontrado.');
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar el horario.', error });
    }
};

exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { status } = req.body;
        if (!['scheduled', 'completed', 'cancelled'].includes(status)) {
            return res.status(400).json({ message: 'Estado no válido.' });
        }
        const [updated] = await Appointment.update({ status }, { where: { id: appointmentId } });
        if (updated) {
            const updatedAppointment = await Appointment.findByPk(appointmentId);
            return res.status(200).json(updatedAppointment);
        }
        throw new Error('Turno no encontrado.');
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar el estado del turno.", error });
    }
};

exports.getDashboardStats = async (req, res) => {
    try {
        const totalPatients = await User.count({ where: { role: 'patient', status: 'active' } });
        const totalDoctors = await Doctor.count();
        const totalAppointments = await Appointment.count();
        const scheduledAppointments = await Appointment.count({ where: { status: 'scheduled' } });
        res.status(200).json({ totalPatients, totalDoctors, totalAppointments, scheduledAppointments });
    } catch (error) {
        console.error("Error al obtener estadísticas:", error);
        res.status(500).json({ message: "Error al obtener las estadísticas del dashboard." });
    }
};

exports.getAppointmentStats = async (req, res) => {
    try {
        const appointmentsBySpecialty = await Appointment.findAll({
            attributes: [
                [sequelize.col('doctor.Specialty.name'), 'specialtyName'],
                [sequelize.fn('COUNT', sequelize.col('Appointment.id')), 'count']
            ],
            include: [{ model: Doctor, as: 'doctor', attributes: [], include: [{ model: Specialty, attributes: [] }] }],
            group: [sequelize.col('doctor.Specialty.name')],
            raw: true
        });
        res.status(200).json({ appointmentsBySpecialty });
    } catch (error) {
        console.error("Error al obtener estadísticas de turnos:", error);
        res.status(500).json({ message: "Error al obtener estadísticas de turnos." });
    }
};

exports.createHealthCenter = async (req, res) => {
    try {
        const { name, address } = req.body;
        const newCenter = await HealthCenter.create({ name, address });
        res.status(201).json(newCenter);
    } catch (error) {
        res.status(500).json({ message: 'Error al crear el centro de salud.', error });
    }
};

exports.getAllHealthCenters = async (req, res) => {
    try {
        const centers = await HealthCenter.findAll({ order: [['name', 'ASC']] });
        res.status(200).json(centers);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los centros de salud.', error });
    }
};

exports.updateHealthCenter = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address } = req.body;
        const [updated] = await HealthCenter.update({ name, address }, { where: { id: id } });
        if (updated) {
            const updatedCenter = await HealthCenter.findByPk(id);
            return res.status(200).json(updatedCenter);
        }
        throw new Error('Centro de salud no encontrado.');
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar el centro de salud.', error });
    }
};

exports.deleteHealthCenter = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await HealthCenter.destroy({ where: { id: id } });
        if (deleted) { return res.status(204).send(); }
        throw new Error('Centro de salud no encontrado.');
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar el centro de salud.', error });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { fullName, dni, email, password, role, healthCenterId } = req.body;
        if (role === 'super_admin' && req.user.role !== 'super_admin') {
            return res.status(403).json({ message: 'No tienes permiso para crear un Super Admin.' });
        }
        const existingUser = await User.findOne({ where: { [Op.or]: [{ email }, { dni }] } });
        if (existingUser) {
            return res.status(409).json({ message: 'El DNI o el correo electrónico ya están en uso.' });
        }
        const newUser = await User.create({
            fullName, dni, email, password, role,
            healthCenterId: role === 'center_admin' ? healthCenterId : null,
            status: 'active'
        });
        const userResponse = newUser.toJSON();
        delete userResponse.password;
        delete userResponse.activationCode;
        res.status(201).json(userResponse);
    } catch (error) {
        console.error("ERROR DETALLADO AL CREAR USUARIO:", error);
        res.status(500).json({ message: 'Ocurrió un error inesperado al crear el usuario.', error });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, dni, email, role, healthCenterId, status } = req.body;
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'Usuario no encontrado.' });
        }
        user.fullName = fullName;
        user.dni = dni;
        user.email = email;
        user.role = role;
        user.status = status;
        user.healthCenterId = role === 'center_admin' ? healthCenterId : null;
        await user.save();
        const userResponse = user.toJSON();
        delete userResponse.password;
        delete userResponse.activationCode;
        res.status(200).json(userResponse);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ message: 'El DNI o el correo electrónico ya están en uso.' });
        }
        console.error("ERROR DETALLADO AL ACTUALIZAR USUARIO:", error);
        res.status(500).json({ message: 'Error al actualizar el usuario.', error });
    }
};
