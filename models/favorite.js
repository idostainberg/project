const db = require('../util/database');

module.exports = class Favorite {
  static add({ userId, productId, note = '', tag = 'saved', priority = 1 }) {
    return db.execute(
      `INSERT INTO Favorites
      (user_id, product_id, note, tag, priority, is_active)
      VALUES (?, ?, ?, ?, ?, 1)`,
      [userId, productId, note, tag, priority]
    );
  }

  static remove({ userId, productId }) {
    return db.execute(
      'DELETE FROM Favorites WHERE user_id = ? AND product_id = ? LIMIT 1',
      [userId, productId]
    );
  }

  static exists({ userId, productId }) {
    return db.execute(
      'SELECT favorite_id FROM Favorites WHERE user_id = ? AND product_id = ? LIMIT 1',
      [userId, productId]
    );
  }

  static fetchForUser(userId) {
    return db.execute(
      `SELECT f.*, p.product_name, p.product_price, p.product_description, p.image
       FROM Favorites f
       JOIN Product p ON f.product_id = p.product_id
       WHERE f.user_id = ?
       ORDER BY f.favorite_id DESC`,
      [userId]
    );
  }
};
