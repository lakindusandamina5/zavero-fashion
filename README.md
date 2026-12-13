# 🛍️ ZAVERO FASHION — Full-Stack POS & Live Storefront System

A modern, full-stack Point of Sale (POS), Inventory Management, and Customer E-Commerce Storefront web application built for **ZAVERO FASHION**. Designed for real-world retail operations with real-time stock tracking, camera/USB barcode scanning, thermal receipt printing, and automated profit reporting.

🌐 **Live Website:** [zavero-fashion.vercel.app](https://zavero-fashion.vercel.app)

---

## ✨ Key Features

### 🛒 Staff POS & Billing System
- **Fast Checkout:** Search products by name, category, or SKU code to add items to the cart.
- **Camera & USB Barcode Scanner:** Built-in webcam/mobile camera barcode scanner (`html5-qrcode`) alongside physical barcode scanner support.
- **Discounts & Payment Modes:** Supports Cash, Card, and Bank Transfer with automatic subtotal and grand total calculation.
- **Printable Receipts:** Instant thermal/A4 receipt generation with store details, itemized breakdown, and bill numbers.

### 📦 Live Inventory & Barcode Management
- **Real-Time Stock Sync:** Automatically deducts stock upon sale and restores stock if a bill is cancelled/deleted.
- **Auto SKU & Code39 Barcode Generator:** Automatically generates category-based SKU codes and renders printable SVG barcode tags.
- **Low Stock Alerts:** Highlights items running low on stock (≤ 3 units) with quick `+5 Restock` actions.
- **Multi-Image Upload:** Client-side image compression supporting up to 3 product photos per item.

### 📊 Sales & Profit Analytics
- **Daily & All-Time Summaries:** Tracks today's revenue, net profit, and bill count separately from overall business totals.
- **Bill History & Audit:** View past receipts or delete erroneous test bills with automatic inventory rollback.

### 🌐 Customer Storefront
- **Live Catalog:** Displays available clothing, footwear, and accessories synced directly with store inventory.
- **Direct Ordering:** Integrated WhatsApp and Call actions for instant customer inquiries.

---

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons, `html5-qrcode`
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose)
- **Deployment:** Vercel (Frontend & Serverless API)

---

## 📂 Project Structure

```text
zavero-fashion-app/
├── api/                  # Vercel serverless API entry
├── backend/              # Express server, routes & MongoDB models
└── frontend/
    └── src/
        ├── components/   # Modular UI components (PosTab, InventoryTab, AddProductTab, ReportsTab, Snowfall)
        ├── App.jsx       # Main POS layout & state management
        └── Storefront.jsx# Customer-facing storefront