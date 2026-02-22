const bcrypt = require('bcrypt');
const User = require('../models/user');

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isDigits = (s) => /^[0-9]+$/.test(s);

exports.getSignup = (req, res) => {
  res.render('auth/signup', { pageTitle: 'Sign Up', errorMessage: null, old: {} });
};

exports.postSignup = async (req, res) => {
  try {
    const {
      username,
      password,
      firstName,
      lastName,
      email,
      phone,
      gender,
      birthDate,
      address,
      idLast4,
    } = req.body;

    const errors = [];
    if (!username || username.trim().length < 3) errors.push('Username must be at least 3 characters.');
    if (!password || password.length < 6) errors.push('Password must be at least 6 characters.');
    if (!firstName || firstName.trim().length < 2) errors.push('First name is too short.');
    if (!lastName || lastName.trim().length < 2) errors.push('Last name is too short.');
    if (!email || !isValidEmail(email)) errors.push('Email is invalid.');
    if (!phone || phone.trim().length < 9) errors.push('Phone is invalid.');
    if (!['female', 'male', 'other'].includes(gender)) errors.push('Gender is invalid.');
    if (!birthDate) errors.push('Birth date is required.');
    if (!address || address.trim().length < 2) errors.push('City is too short.');
    if (!idLast4 || idLast4.length !== 4 || !isDigits(idLast4)) errors.push('ID last 4 digits must be 4 numbers.');

    if (birthDate) {
      const bd = new Date(birthDate);
      const today = new Date();
      if (bd > today) errors.push('Birth date cannot be in the future.');
    }

    if (errors.length) {
      return res.status(422).render('auth/signup', {
        pageTitle: 'Sign Up',
        errorMessage: errors[0],
        old: req.body,
      });
    }

    const [u1] = await User.findByUsername(username.trim());
    if (u1.length) {
      return res.status(422).render('auth/signup', {
        pageTitle: 'Sign Up',
        errorMessage: 'Username already exists.',
        old: req.body,
      });
    }

    const [u2] = await User.findByEmail(email.trim());
    if (u2.length) {
      return res.status(422).render('auth/signup', {
        pageTitle: 'Sign Up',
        errorMessage: 'Email already exists.',
        old: req.body,
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = new User({
      username: username.trim(),
      passwordHash,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      gender,
      birthDate,
      address: address.trim(),
      idLast4,
    });

    await user.save();
    res.redirect('/auth/login');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.getLogin = (req, res) => {
  res.render('auth/login', { pageTitle: 'Login', errorMessage: null, old: {} });
};

exports.postLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    const [rows] = await User.findByUsername(username);
    if (!rows.length) {
      return res.status(401).render('auth/login', {
        pageTitle: 'Login',
        errorMessage: 'Invalid username or password.',
        old: { username },
      });
    }

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).render('auth/login', {
        pageTitle: 'Login',
        errorMessage: 'Invalid username or password.',
        old: { username },
      });
    }

    req.session.isLoggedIn = true;
    req.session.user = { id: user.id, username: user.username };
    return req.session.save(() => res.redirect('/'));
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.postLogout = (req, res) => {
  if (!req.session) return res.redirect('/');
  req.session.destroy(() => res.redirect('/'));
};
