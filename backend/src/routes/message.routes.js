// backend/src/routes/message.routes.js
const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const authMiddleware = require('../middleware/auth');

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

router.get('/', messageController.getMessages);
router.get('/:id', messageController.getMessage);
router.post('/', messageController.createMessage);
router.patch('/:id/status', messageController.updateMessageStatus);

module.exports = router;