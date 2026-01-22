// backend/src/routes/product.routes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const authMiddleware = require('../middleware/auth');
const upload = require('../config/upload');

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

router.get('/', productController.getProducts);
router.get('/:id', productController.getProduct);

// Upload multiple images (max 5)
router.post('/', upload.array('images', 5), productController.createProduct);
router.put('/:id', upload.array('images', 5), productController.updateProduct);

// Route pour supprimer une image spécifique
router.delete('/:id/images/:imageId', productController.deleteProductImage);

router.delete('/:id', productController.deleteProduct);

module.exports = router;