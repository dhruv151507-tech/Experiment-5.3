const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/catalogController');

/* Category routes */
router.post('/categories', ctrl.createCategory);
router.get('/categories', ctrl.getCategories);

/* Product routes */
router.post('/products', ctrl.createProduct);
router.get('/products/:id', ctrl.getProduct);
router.put('/products/:id', ctrl.updateProduct);
router.delete('/products/:id', ctrl.deleteProduct);

/* Search / filter */
router.get('/products', ctrl.searchProducts);

module.exports = router;
