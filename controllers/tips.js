const Tip = require('../models/tip');

exports.getManageTips = async (req, res) => {
  try {
    const [rows] = await Tip.fetchAll();
    res.render('admin_tips', { tips: rows || [] });
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};

exports.postAddTip = async (req, res) => {
  try {
    const title = (req.body.title || '').trim();
    const body = (req.body.body || '').trim();
    const is_active = req.body.is_active === '1' || req.body.is_active === 'on';

    if (!title || !body) {
      return res.redirect('/admin/tips');
    }

    await Tip.create({ title, body, is_active });
    res.redirect('/admin/tips');
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};

exports.postToggleTip = async (req, res) => {
  try {
    const tipId = Number(req.params.id);
    const nextActive = req.body.next_active === '1';
    await Tip.toggleActive(tipId, nextActive);
    res.redirect('/admin/tips');
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};

exports.postDeleteTip = async (req, res) => {
  try {
    const tipId = Number(req.params.id);
    await Tip.delete(tipId);
    res.redirect('/admin/tips');
  } catch (err) {
    console.error(err);
    res.status(500).send('DB error');
  }
};
