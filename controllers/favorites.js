const Favorite = require('../models/favorite');

exports.getFavorites = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const [rows] = await Favorite.fetchForUser(userId);
    res.render('favorites', { favorites: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};

exports.postAddFavorite = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const productId = Number(req.body.productId);
    if (!productId) return res.redirect('/products');

    const [existsRows] = await Favorite.exists({ userId, productId });
    if (!existsRows.length) {
      await Favorite.add({ userId, productId });
    }

    res.redirect('/products/' + productId);
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};

exports.postRemoveFavorite = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const productId = Number(req.body.productId);
    if (!productId) return res.redirect('/favorites');

    await Favorite.remove({ userId, productId });
    res.redirect('/favorites');
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};
