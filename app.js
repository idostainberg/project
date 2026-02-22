const express = require('express');
const path = require('path');
const session = require('express-session');

const app = express();

// View engine
app.set('view engine', 'ejs');
app.set('views', 'views');

// Routes
const productRoutes = require('./routes/products');
const authRoutes = require('./routes/auth'); 
const favoriteRoutes = require('./routes/favorites');
const tipsRoutes = require('./routes/tips');
const Product = require('./models/product');
const Category = require('./models/category');
const Tip = require('./models/tip');

// Parse form and JSON data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Sessions
app.use(
  session({
    secret: 'bazaario_support',
    resave: false,
    saveUninitialized: false,
  })
);

// Template locals
app.use((req, res, next) => {
  res.locals.isAuth = !!(req.session && req.session.isLoggedIn);
  res.locals.user = (req.session && req.session.user) || null;
  // Used to highlight the current page in the header nav
  res.locals.currentPath = req.path;
  next();
});

// Log every request (debug)
app.use((req, res, next) => {
  console.log('REQ:', req.method, req.url);
  next();
});

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Base URL for building absolute links (used for PHP support return links)
app.use((req, res, next) => {
  res.locals.baseUrl = `${req.protocol}://${req.get('host')}`;
  next();
});

// Home
app.get('/', async (req, res) => {
  try {
    // Latest 8 items for the home carousel
    const [rows] = await Product.fetchLatestTrending(8);

    // Always render exactly 8 slots (fill missing with null so the view shows placeholders)
    const trending = Array.isArray(rows) ? rows.slice(0, 8) : [];
    while (trending.length < 8) trending.push(null);

    // Random tip (only active tips). If there are no tips, we simply don't show the banner.
    const [tips] = await Tip.fetchRandomActive(1);
    const tip = (tips && tips.length) ? tips[0] : null;

    res.render('index', { trending, tip });
  } catch (err) {
    console.error(err);
    res.render('index', { trending: Array(8).fill(null), tip: null });
  }
});
   


// Mount routes
app.use('/auth', authRoutes);
app.use('/products', productRoutes); 
app.use('/favorites', favoriteRoutes);
app.use('/admin/tips', tipsRoutes);

// Central error handler (keeps the server from crashing and avoids leaking stack traces)
app.use((err, req, res, next) => {
  console.error('UNHANDLED ERROR:', err);
  if (res.headersSent) return next(err);
  res.status(500).send('Server error');
});

// 404
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'views', 'file_not_found.html'));
});

// Init DB (just to test connection on startup)
require('./util/database');

// Ensure default categories exist
(async () => {
  try {
    await Category.ensureDefaults();
  } catch (e) {
    console.error('Category.ensureDefaults failed:', e);
  }
})();

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
