const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/specialties', appointmentController.getSpecialties);
router.get('/doctors/:specialtyId', appointmentController.getDoctorsBySpecialty);
router.get('/slots/:doctorId/:date', appointmentController.getAvailableSlots);
router.post('/', appointmentController.createAppointment);
router.get('/my-appointments', appointmentController.getMyAppointments);
router.patch('/:appointmentId/cancel', appointmentController.cancelAppointment);

module.exports = router;