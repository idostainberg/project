const express = require('express');
const router = express.Router();

const productController = require('../controllers/products');
const isAuth = require('../middleware/isAuth');

// Add product
router.get('/add', isAuth, productController.getAddProduct);
router.post('/save', isAuth, productController.saveProduct);


// My products (manage)
router.get('/mine', isAuth, productController.getMyProducts);
router.post('/mine/:id', isAuth, productController.postUpdateMyProduct);
router.post('/mine/:id/delete', isAuth, productController.postDeleteMyProduct);

// Browse items
router.get('/', productController.getAllProducts);

// Product details
router.get('/:id', productController.getProductDetails);

module.exports = router;
