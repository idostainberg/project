module.exports = (req, res, next) => {
  // Only the "admin" user can access admin-only pages (like Categories)
  const isLoggedIn = !!(req.session && req.session.isLoggedIn);
  const username = req.session && req.session.user && req.session.user.username;

  if (!isLoggedIn) {
    return res.redirect('/auth/login');
  }

  if (username !== 'admin') {
    return res.redirect('/');
  }

  next();
};
