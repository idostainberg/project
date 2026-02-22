const db = require('../util/database');

module.exports = class Product {
  constructor({
    productId = null,
    userId,
    categoryId,
    name,
    price,
    description,
    isActive,
    productCondition,
    productDate,
    image,
  }) {
    this.productId = productId;
    this.userId = userId;
    this.categoryId = categoryId;
    this.name = name;
    this.price = price;
    this.description = description;
    this.isActive = isActive;
    this.productCondition = productCondition;
    this.productDate = productDate;
    this.image = image;
  }

  save() {
    return db.execute(
      'INSERT INTO Product (user_id_product, category_id, product_name, product_price, product_description, is_active, product_condition, product_date, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        this.userId,
        this.categoryId,
        this.name,
        this.price,
        this.description,
        this.isActive,
        this.productCondition,
        this.productDate,
        this.image,
      ]
    );
  }

  static fetchAll() {
    // Backward-compatible method: return active products.
    return db.execute(
      `SELECT p.*, c.category_name
       FROM Product p
       LEFT JOIN Categories c ON p.category_id = c.category_id
       WHERE p.is_active = 1
       ORDER BY p.product_date DESC, p.product_id DESC`
    );
  }

  static fetchById(id) {
    return db.execute(
      `SELECT p.*, c.category_name, u.username AS seller_username, u.phone AS seller_phone
       FROM Product p
       LEFT JOIN Categories c ON p.category_id = c.category_id
       LEFT JOIN Users u ON p.user_id_product = u.id
       WHERE p.product_id = ?
       LIMIT 1`,
      [id]
    );
  }

  static fetchFiltered({ q = '', categoryName = '' } = {}) {
    let sql = `
      SELECT p.*, c.category_name
      FROM Product p
      LEFT JOIN Categories c ON p.category_id = c.category_id
      WHERE p.is_active = 1
    `;
    const params = [];

    if (q) {
      sql += ` AND (p.product_name LIKE ? OR p.product_description LIKE ?)`;
      params.push(`%${q}%`, `%${q}%`);
    }

    if (categoryName) {
      sql += ` AND c.category_name = ?`;
      params.push(categoryName);
    }

    sql += ` ORDER BY p.product_date DESC, p.product_id DESC`;

    return db.execute(sql, params);
  }

  static fetchByUser(userId) {
    return db.execute(
      `SELECT p.*, c.category_name
       FROM Product p
       LEFT JOIN Categories c ON p.category_id = c.category_id
       WHERE p.user_id_product = ?
       ORDER BY p.product_date DESC, p.product_id DESC`,
      [userId]
    );
  }


  static deleteByOwner({ productId, userId }) {
    return db.execute(
      `DELETE FROM Product WHERE product_id = ? AND user_id_product = ?`,
      [productId, userId]
    );
  }

  static updatePriceStatus({ productId, userId, price, isActive }) {
    return db.execute(
      `UPDATE Product SET product_price = ?, is_active = ?
       WHERE product_id = ? AND user_id_product = ?`,
      [price, isActive, productId, userId]
    );
  }

  static fetchAllForClient() {
    // Same as fetchAll but only the fields we need for client-side rendering
    return db.execute(
      `SELECT p.product_id, p.product_name, p.product_price, p.product_description, p.image, p.product_condition, p.product_date, c.category_name
       FROM Product p
       LEFT JOIN Categories c ON p.category_id = c.category_id
       ORDER BY p.product_id DESC`
    );
  }

  static fetchRandomTrending(limit = 5) {
    const lim = Number(limit) || 5;
    // Exclude placeholder image from trending pool (hero uses placeholder.jpg)
    return db.execute(
      `SELECT p.*, c.category_name
       FROM Product p
       LEFT JOIN Categories c ON p.category_id = c.category_id
       WHERE p.is_active = 1
         AND (p.image IS NULL OR p.image NOT LIKE '%placeholder%')
       ORDER BY RAND()
       LIMIT ${lim}`
    );
  }

  static fetchLatestTrending(limit = 5) {
    const lim = Number(limit) || 5;
    // Show the latest items uploaded (by date/id), excluding placeholder image.
    return db.execute(
      `SELECT p.*, c.category_name
       FROM Product p
       LEFT JOIN Categories c ON p.category_id = c.category_id
       WHERE p.is_active = 1
         AND (p.image IS NULL OR p.image NOT LIKE '%placeholder%')
       ORDER BY p.product_date DESC, p.product_id DESC
       LIMIT ${lim}`
    );
  }
};
