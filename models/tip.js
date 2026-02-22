const db = require('../util/database');

module.exports = class Tip {
  static fetchRandomActive(limit = 1) {
    const lim = Number(limit) || 1;
    return db.execute(
      `SELECT tip_id, title, body
       FROM Tips
       WHERE is_active = 1
       ORDER BY RAND()
       LIMIT ${lim}`
    );
  }

  static fetchAll() {
    return db.execute(
      `SELECT tip_id, title, body, is_active, created_at
       FROM Tips
       ORDER BY created_at DESC, tip_id DESC`
    );
  }

  static create({ title, body, is_active = 1 }) {
    return db.execute(
      `INSERT INTO Tips (title, body, is_active, created_at)
       VALUES (?, ?, ?, CURDATE())`,
      [title, body, is_active ? 1 : 0]
    );
  }

  static toggleActive(tip_id, is_active) {
    return db.execute(
      `UPDATE Tips SET is_active = ? WHERE tip_id = ?`,
      [is_active ? 1 : 0, tip_id]
    );
  }

  static delete(tip_id) {
    return db.execute(`DELETE FROM Tips WHERE tip_id = ?`, [tip_id]);
  }
};
