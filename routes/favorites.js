const express = require('express');
const favoritesController = require('../controllers/favorites');
const isAuth = require('../middleware/isAuth');

const router = express.Router();

router.get('/', isAuth, favoritesController.getFavorites);
router.post('/add', isAuth, favoritesController.postAddFavorite);
router.post('/remove', isAuth, favoritesController.postRemoveFavorite);

module.exports = router;
