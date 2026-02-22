const express = require('express');
const router = express.Router();

const tipsController = require('../controllers/tips');
const isAuth = require('../middleware/isAuth');

// Simple admin-only guard (same pattern as the rest of the project)
const isAdmin = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.username === 'admin') return next();
  return res.status(403).send('Forbidden');
};

router.get('/', isAuth, isAdmin, tipsController.getManageTips);
router.post('/add', isAuth, isAdmin, tipsController.postAddTip);
router.post('/:id/toggle', isAuth, isAdmin, tipsController.postToggleTip);
router.post('/:id/delete', isAuth, isAdmin, tipsController.postDeleteTip);

module.exports = router;
