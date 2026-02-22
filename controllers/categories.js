const Category = require('../models/category');

const slugify = (s) =>
  (s || '')
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\-]/g, '')
    .replace(/\-\-+/g, '-');

exports.getCategories = async (req, res) => {
  try {
    const [rows] = await Category.fetchAll();
    const isAdmin = !!(req.session && req.session.user && req.session.user.username === 'admin');
    res.render('categories', { categories: rows, errorMessage: null, old: {}, isAdmin });
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};

exports.postAddCategory = async (req, res) => {
  try {
    const isAdmin = !!(req.session && req.session.user && req.session.user.username === 'admin');
    if (!isAdmin) {
      const [rows] = await Category.fetchAll();
      return res.status(403).render('categories', {
        categories: rows,
        errorMessage: 'Only admin can add categories.',
        old: {},
        isAdmin,
      });
    }

    const name = (req.body.name || '').trim();
    const description = (req.body.description || '').trim();
    const icon = (req.body.icon || '').trim();
    const color = '#222834';
    const isActive = req.body.isActive === '1' ? 1 : 0;
    const sortOrder = Number(req.body.sortOrder || 0);

    const errors = [];
    if (name.length < 3) errors.push('Category name must be at least 3 characters.');
    if (description.length < 5) errors.push('Description must be at least 5 characters.');
    if (icon.length < 1) errors.push('Icon is required (example: 🛋️).');

    if (errors.length) {
      const [rows] = await Category.fetchAll();
      return res.status(422).render('categories', {
        categories: rows,
        errorMessage: errors[0],
        old: req.body,
        isAdmin,
      });
    }

    const cat = new Category({
      name,
      slug: slugify(name),
      description,
      icon,
      color,
      isActive,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    });

    await cat.save();
    res.redirect('/categories');
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};
