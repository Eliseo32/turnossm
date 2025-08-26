// File: server/src/routes/dependentRoutes.js
const express = require('express');
const router = express.Router();
const dependentController = require('../controllers/dependentController');
const authMiddleware = require('../middleware/authMiddleware');

// Proteger todas las rutas, solo usuarios logueados pueden gestionar sus dependientes
router.use(authMiddleware);

router.get('/', dependentController.getDependents);
router.post('/', dependentController.createDependent);
router.put('/:id', dependentController.updateDependent);
router.delete('/:id', dependentController.deleteDependent);

module.exports = router;
