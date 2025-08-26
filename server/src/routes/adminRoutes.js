const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Proteger todas las rutas de este archivo con autenticación
router.use(authMiddleware);

// --- Rutas con acceso para 'center_admin' y 'super_admin' ---
router.get('/stats', roleMiddleware(['center_admin', 'super_admin']), adminController.getDashboardStats);
router.get('/appointments/stats', roleMiddleware(['center_admin', 'super_admin']), adminController.getAppointmentStats);
router.post('/patients/register', roleMiddleware(['center_admin', 'super_admin']), adminController.registerPatient);
router.get('/appointments', roleMiddleware(['center_admin', 'super_admin']), adminController.getAllAppointments);
router.patch('/appointments/:appointmentId/confirm', roleMiddleware(['center_admin', 'super_admin']), adminController.confirmAppointment);
router.patch('/appointments/:appointmentId/status', roleMiddleware(['center_admin', 'super_admin']), adminController.updateAppointmentStatus);

// --- Gestión de Doctores (Rutas compartidas) ---
router.get('/doctors', roleMiddleware(['center_admin', 'super_admin']), adminController.getAllDoctors);
router.post('/doctors', roleMiddleware(['center_admin', 'super_admin']), adminController.createDoctor);
router.put('/doctors/:id', roleMiddleware(['center_admin', 'super_admin']), adminController.updateDoctor);
router.delete('/doctors/:id', roleMiddleware(['center_admin', 'super_admin']), adminController.deleteDoctor);

// --- Gestión de Horarios (Rutas compartidas) ---
router.get('/doctors/:doctorId/schedules', roleMiddleware(['center_admin', 'super_admin']), adminController.getSchedulesForDoctor);
router.post('/doctors/:doctorId/schedules', roleMiddleware(['center_admin', 'super_admin']), adminController.addSchedule);
router.delete('/schedules/:scheduleId', roleMiddleware(['center_admin', 'super_admin']), adminController.deleteSchedule);


// --- Rutas con acceso SOLO para 'super_admin' ---
router.get('/users', roleMiddleware(['super_admin']), adminController.getAllUsers);
router.post('/users', roleMiddleware(['super_admin']), adminController.createUser);
router.put('/users/:id', roleMiddleware(['super_admin']), adminController.updateUser);

// Rutas para gestionar especialidades y centros de salud (solo super_admin)
router.post('/specialties', roleMiddleware(['super_admin']), adminController.createSpecialty);
router.put('/specialties/:id', roleMiddleware(['super_admin']), adminController.updateSpecialty);
router.delete('/specialties/:id', roleMiddleware(['super_admin']), adminController.deleteSpecialty);

router.post('/health-centers', roleMiddleware(['super_admin']), adminController.createHealthCenter);
router.get('/health-centers', roleMiddleware(['super_admin']), adminController.getAllHealthCenters);
router.put('/health-centers/:id', roleMiddleware(['super_admin']), adminController.updateHealthCenter);
router.delete('/health-centers/:id', roleMiddleware(['super_admin']), adminController.deleteHealthCenter);


module.exports = router;
