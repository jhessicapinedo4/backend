const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { productValidation, validate } = require('../middleware/validation');

// Rutas para productos
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', validate(productValidation.create), productController.createProduct);
router.put('/:id', validate(productValidation.update), productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router;