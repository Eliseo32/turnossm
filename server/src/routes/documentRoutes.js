// File: server/src/routes/documentRoutes.js
const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', documentController.getDocuments);
router.post('/upload', documentController.uploadDocument);
router.delete('/:id', documentController.deleteDocument);

module.exports = router;
