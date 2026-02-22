module.exports = (req, res, next) => {
  // Simple guard: only logged-in users can access protected pages
  if (!req.session || !req.session.isLoggedIn) {
    return res.redirect('/auth/login');
  }
  next();
};
