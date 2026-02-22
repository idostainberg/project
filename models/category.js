const db = require('../util/database');

module.exports = class Category {
  constructor({
    name,
    slug,
    description,
    icon,
    color,
    isActive,
    sortOrder,
  }) {
    this.name = name;
    this.slug = slug;
    this.description = description;
    this.icon = icon;
    this.color = color;
    this.isActive = isActive;
    this.sortOrder = sortOrder;
  }

  save() {
    return db.execute(
      `INSERT INTO Categories
      (category_name, slug, category_description, icon, color, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [this.name, this.slug, this.description, this.icon, this.color, this.isActive, this.sortOrder]
    );
  }

  static fetchAll() {
    return db.execute('SELECT * FROM Categories ORDER BY sort_order ASC, category_id DESC');
  }

  static async ensureDefaults() {
    // Ensure the default categories exist (without requiring running schema.sql again)
    const defaults = [
      { name: 'Electronics', slug: 'electronics', description: 'Phones, laptops, gadgets, and more', icon: '🎧', color: '#0171E3', isActive: 1, sortOrder: 1 },
      { name: 'Fashion', slug: 'fashion', description: 'Clothes, shoes, accessories', icon: '👕', color: '#A855F7', isActive: 1, sortOrder: 2 },
      { name: 'Home', slug: 'home', description: 'Furniture, kitchen, home items', icon: '🛋️', color: '#111111', isActive: 1, sortOrder: 3 },
      { name: 'Kids', slug: 'kids', description: 'Kids items, toys, and more', icon: '🧸', color: '#FFB703', isActive: 1, sortOrder: 4 },
      { name: 'Sports', slug: 'sports', description: 'Sports equipment and apparel', icon: '🏀', color: '#2A9D8F', isActive: 1, sortOrder: 5 },
      { name: 'Vehicles', slug: 'vehicles', description: 'Bikes, scooters, car parts', icon: '🚲', color: '#6C757D', isActive: 1, sortOrder: 6 },
      { name: 'Other', slug: 'other', description: 'Everything else', icon: '✨', color: '#ADB5BD', isActive: 1, sortOrder: 999 }
    ];

    const [rows] = await db.execute('SELECT category_name FROM Categories');
    const existing = new Set((rows || []).map(r => (r.category_name || '').toLowerCase()));

    const toInsert = defaults.filter(d => !existing.has(d.name.toLowerCase()));
    if (!toInsert.length) return;

    const valuesSql = toInsert.map(() => '(?, ?, ?, ?, ?, ?, ?)').join(', ');
    const params = [];
    toInsert.forEach(d => {
      params.push(d.name, d.slug, d.description, d.icon, d.color, d.isActive, d.sortOrder);
    });

    await db.execute(
      `INSERT INTO Categories (category_name, slug, category_description, icon, color, is_active, sort_order)
       VALUES ${valuesSql}`,
      params
    );
  }

};
