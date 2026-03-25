const mongoose = require('mongoose');

const currencySchema = new mongoose.Schema({
  egpToRub: { type: Number, required: true, default: 2.5 },
  usdToRub: { type: Number, required: true, default: 89.5 },
  updatedAt: { type: Date, default: Date.now },
  updatedBy: { type: String, default: 'admin' }
});

module.exports = mongoose.model('Currency', currencySchema);
