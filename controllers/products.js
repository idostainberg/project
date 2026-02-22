const Product = require('../models/product');
const Category = require('../models/category');
const Favorite = require('../models/favorite');

const sortCategoryNames = (names=[]) => {
  const uniq = Array.from(new Set(names.filter(Boolean)));
  uniq.sort((a,b)=>a.localeCompare(b, 'en', { sensitivity:'base' }));
  const idx = uniq.findIndex(n => n.toLowerCase()==='other');
  if (idx !== -1) {
    const [other] = uniq.splice(idx,1);
    uniq.push(other);
  }
  return uniq;
};

const formatDateOnly = (d) => {
  if (!d) return '';
  const dt = (d instanceof Date) ? d : new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d);
  // Use local date (avoid UTC shifting to "yesterday" in some timezones)
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

// Always use Israel date to avoid "yesterday" when server runs in UTC.
const todayLocalISO = () => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jerusalem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
};

const isValidImageRef = (value) => {
  const v = (value || '').trim();
  if (!v) return false;
  // allow either a local file name (served from /public/img) OR a full URL
  const hasValidExt = /\.(jpg|jpeg|png|webp)$/i.test(v);
  const isUrl = /^https?:\/\//i.test(v);
  // if it's not a URL, keep it as a simple filename (no slashes)
  return hasValidExt && (isUrl || !v.includes('/'));
};

exports.getAddProduct = async (req, res) => {
  try {
    const [categories] = await Category.fetchAll();
    res.render('add_product', {
      categories,
      errorMessage: null,
      old: {},
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};

exports.saveProduct = async (req, res, next) => {
  try {
    // Basic sanitizing (trim) + validation to keep the DB stable and avoid bad input
    const name = (req.body.productName || '').trim();
    const price = Number(req.body.productPrice);
    const description = (req.body.productDescription || '').trim();
    const isActive = 1; // auto active on create
    const productCondition = req.body.productCondition;
    const productDate = todayLocalISO(); // auto today's date (local)
    const image = (req.body.image || '').trim();
    const categoryId = Number(req.body.categoryId);

    const errors = [];
    if (name.length < 3) errors.push('Product name must be at least 3 characters.');
    if (!Number.isFinite(price) || price <= 0 || price > 500000) errors.push('Price must be between 1 and 500,000.');
    if (description.length < 5) errors.push('Description must be at least 5 characters.');

    // MySQL column is usually VARCHAR(255). Long URLs can break the insert.
    if (image.length > 255) errors.push('Image link is too long. Please use a shorter URL or a local file name.');
    if (!isValidImageRef(image)) errors.push('Image must be a file name (from /public/img) or a full URL ending with .jpg/.jpeg/.png/.webp');
    if (!categoryId || Number.isNaN(categoryId)) errors.push('Please choose a category.');

    if (errors.length) {
      const [categories] = await Category.fetchAll();
      return res.status(422).render('add_product', {
        categories,
        errorMessage: errors[0],
        old: req.body,
      });
    }

    const userId = req.session.user.id;

    const product = new Product({
      userId,
      categoryId,
      name,
      price,
      description,
      isActive,
      productCondition,
      productDate,
      image,
    });

    await product.save();
    res.redirect('/products');
  } catch (err) {
    next(err);
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const cat = (req.query.cat || '').trim();

    const [catRows] = await Category.fetchAll();
    const categoryNames = sortCategoryNames((catRows || []).map(r => r.category_name));

    const [rows] = await Product.fetchFiltered({ q, categoryName: cat });
    const mapped = (rows || []).map(r => ({ ...r, product_date: formatDateOnly(r.product_date) }));

    res.render('browse', {
      products: mapped,
      q,
      cat,
      categories: categoryNames
    });
  } catch (err) {
    console.log(err);
    res.status(500).send('DB error');
  }
};


exports.getProductDetails = async (req, res) => {
  try {
    const id = req.params.id;
    const [rows] = await Product.fetchById(id);
    const product = rows[0];

    if (!product) {
      return res.status(404).send('Product not found');
    }

    // If product is inactive, only the owner can view it
    if (product.is_active === 0) {
      const isOwner = req.session && req.session.isLoggedIn && req.session.user && (Number(req.session.user.id) === Number(product.user_id_product));
      if (!isOwner) {
        return res.status(404).send('Product not found');
      }
    }

    let isFavorited = false;
    if (req.session && req.session.isLoggedIn) {
      const [favRows] = await Favorite.exists({ userId: req.session.user.id, productId: id });
      isFavorited = favRows.length > 0;
    }

    const productSafe = { ...product, product_date: formatDateOnly(product.product_date) };
    res.render('product_details', { product: productSafe, isFavorited });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading product');
  }
};


exports.getMyProducts = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const [rows] = await Product.fetchByUser(userId);
    const products = (rows || []).map(r => ({ ...r, product_date: formatDateOnly(r.product_date) }));
    res.render('my_products', { products, pageTitle: 'My Products', errorMessage: null });
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};

exports.postUpdateMyProduct = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const productId = req.params.id;

    const price = Number(req.body.product_price);
    const isActive = req.body.is_active === '1' ? 1 : 0;

    const errors = [];
    if (!Number.isFinite(price) || price <= 0 || price > 500000) errors.push('Price must be between 1 and 500,000.');

    if (errors.length) {
      const [rows] = await Product.fetchByUser(userId);
      const products = (rows || []).map(r => ({ ...r, product_date: formatDateOnly(r.product_date) }));
      return res.status(422).render('my_products', { products, pageTitle: 'My Products', errorMessage: errors[0] });
    }

    await Product.updatePriceStatus({ productId, userId, price, isActive });
    res.redirect('/products/mine');
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};


exports.postDeleteMyProduct = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const productId = req.params.id;
    await Product.deleteByOwner({ productId, userId });
    res.redirect('/products/mine');
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};
