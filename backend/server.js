const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Product = require('./models/Product');
const Sale = require('./models/Sale');

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Owner Password Security Middleware
const OWNER_PASSWORD = process.env.OWNER_PASSWORD || 'SHASHINIKA2004@';

const verifyOwner = (req, res, next) => {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== OWNER_PASSWORD) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Owner password required!'
    });
  }
  next();
};

// MongoDB Connection (Cached for Vercel Serverless + Local)
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/zavero_fashion';

let cachedDb = null;
const connectDB = async () => {
  if (cachedDb && mongoose.connection.readyState === 1) {
    return cachedDb;
  }
  cachedDb = await mongoose.connect(MONGO_URI);
  console.log('✅ MongoDB Connected: zavero_fashion');
  return cachedDb;
};

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err);
    res.status(500).json({ message: 'Database connection failed' });
  }
});

// ==========================================
// 0. OWNER PASSWORD VERIFICATION ROUTE
// ==========================================
app.post('/api/verify-owner', (req, res) => {
  const { password } = req.body;
  if (password === OWNER_PASSWORD) {
    return res.json({ success: true, message: 'Access Granted' });
  }
  return res.status(401).json({ success: false, message: 'Invalid Password' });
});

// ==========================================
// 1. PRODUCT / INVENTORY ROUTES
// ==========================================

// Public: Get all products (Website & POS)
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Owner Only: Add new product
app.post('/api/products', verifyOwner, async (req, res) => {
  try {
    const product = new Product(req.body);
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Owner Only: Update product details or stock
app.put('/api/products/:id', verifyOwner, async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Owner Only: Restock product
app.patch('/api/products/:id/restock', verifyOwner, async (req, res) => {
  try {
    const { quantity } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { remainingStock: Number(quantity) } },
      { new: true }
    );
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Owner Only: Delete product
app.delete('/api/products/:id', verifyOwner, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==========================================
// 2. POS BILLING & SALES ROUTES (OWNER ONLY)
// ==========================================

// Owner Only: Create a new sale & auto-reduce remaining stock
app.post('/api/sales', verifyOwner, async (req, res) => {
  try {
    const { customerName, customerPhone, items, discount = 0, paymentMethod } =
      req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty!' });
    }

    let subTotal = 0;
    let totalProfit = 0;
    const processedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res
          .status(404)
          .json({ message: `Product not found: ${item.name}` });
      }
      if (product.remainingStock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Available: ${product.remainingStock}`
        });
      }

      const itemTotal = product.sellingPrice * item.quantity;
      const itemProfit =
        (product.sellingPrice - product.costPrice) * item.quantity;

      subTotal += itemTotal;
      totalProfit += itemProfit;

      processedItems.push({
        productId: product._id,
        sku: product.sku,
        name: product.name,
        size: product.size,
        quantity: item.quantity,
        unitPrice: product.sellingPrice,
        costPrice: product.costPrice,
        total: itemTotal
      });
    }

    // Deduct stock and increment soldCount
    for (const item of processedItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: {
          remainingStock: -item.quantity,
          soldCount: item.quantity
        }
      });
    }

    const grandTotal = Math.max(0, subTotal - Number(discount));
    const netProfit = totalProfit - Number(discount);
    const billNumber = `ZF-${Date.now().toString().slice(-6)}`;

    const sale = new Sale({
      billNumber,
      customerName: customerName || 'Walk-in Customer',
      customerPhone: customerPhone || '',
      items: processedItems,
      subTotal,
      discount: Number(discount),
      grandTotal,
      totalProfit: netProfit,
      paymentMethod: paymentMethod || 'Cash'
    });

    const savedSale = await sale.save();
    res.status(201).json(savedSale);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Owner Only: Get all sales history
app.get('/api/sales', verifyOwner, async (req, res) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 });
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// Owner Only: Delete a sale & restore remaining stock
app.delete('/api/sales/:id', verifyOwner, async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    // Restore stock & reduce soldCount if product still exists
    for (const item of sale.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: {
          remainingStock: item.quantity,
          soldCount: -item.quantity
        }
      });
    }

    await Sale.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bill deleted and stock restored!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ZAVERO FASHION Backend API is running!' });
});

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 ZAVERO FASHION Server running on port ${PORT}`);
  });
}

module.exports = app;