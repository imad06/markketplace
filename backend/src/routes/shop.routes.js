const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shop.controller');
const authMiddleware = require('../middleware/auth');

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

router.get('/', shopController.getShop);
router.put('/', shopController.updateShop);
router.get('/stats', shopController.getShopStats);

module.exports = router;
