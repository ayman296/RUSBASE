// currency.js
const express = require('express');
const router = express.Router();
const Currency = require('../models/Currency');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    let rate = await Currency.findOne();
    if (!rate) rate = await Currency.create({ egpToRub: 2.5, usdToRub: 89.5 });
    res.json({ success: true, data: rate });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/', protect, adminOnly, async (req, res) => {
  try {
    const { egpToRub, usdToRub } = req.body;
    let rate = await Currency.findOne();
    if (!rate) rate = new Currency();
    rate.egpToRub = egpToRub;
    rate.usdToRub = usdToRub;
    rate.updatedAt = new Date();
    await rate.save();
    res.json({ success: true, data: rate });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
