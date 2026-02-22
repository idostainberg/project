const express = require('express');
const categoriesController = require('../controllers/categories');
const isAdmin = require('../middleware/isAdmin');

const router = express.Router();

router.get('/', isAdmin, categoriesController.getCategories);
router.post('/add', isAdmin, categoriesController.postAddCategory);

module.exports = router;
