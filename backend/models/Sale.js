const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  billNumber: { type: String, required: true, unique: true },
  customerName: { type: String, default: 'Walk-in Customer' },
  customerPhone: { type: String, default: '' },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      sku: String,
      name: String,
      size: String,
      quantity: Number,
      unitPrice: Number,
      costPrice: Number,
      total: Number
    }
  ],
  subTotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  grandTotal: { type: Number, required: true },
  totalProfit: { type: Number, required: true },
  paymentMethod: { type: String, default: 'Cash' }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);