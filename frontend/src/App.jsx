import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Storefront from './Storefront';
import { Html5Qrcode } from 'html5-qrcode';
import {
  ShoppingBag,
  PlusCircle,
  Package,
  Receipt,
  Trash2,
  Plus,
  Minus,
  Printer,
  CheckCircle2,
  AlertTriangle,
  ScanBarcode,
  Globe,
  TrendingUp,
  ImagePlus,
  X,
  Tag,
  Calendar,
  Camera
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:5000' : '');
const API_URL = `${API_BASE}/api`;
axios.defaults.headers.common['x-admin-key'] = 'SHASHINIKA2004@';

const CATEGORIES = [
  'T-Shirts',
  'Shirts',
  'Shorts',
  'Trousers',
  'Sneakers',
  'Slippers',
  'Perfumes',
  'Caps',
  'Girls Fashion'
];

// Simple Built-in Code39 Barcode SVG Generator
function BarcodeSVG({ code }) {
  const CODE39 = {
    '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn',
    '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw',
    '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw',
    'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn',
    'G': 'nnnnnwwnw', 'H': 'wnnnnwwnn', 'I': 'nnwnnwwnn', 'J': 'nnnnwwwnn',
    'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww',
    'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn',
    'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn', 'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw',
    'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn',
    '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn'
  };

  const fullText = `*${(code || 'ZAVERO').toUpperCase()}*`;
  const bars = [];
  let x = 10;

  for (let i = 0; i < fullText.length; i++) {
    const ch = fullText[i];
    const pattern = CODE39[ch] || CODE39['-'];
    for (let j = 0; j < pattern.length; j++) {
      const isBar = j % 2 === 0;
      const width = pattern[j] === 'w' ? 3.2 : 1.3;
      if (isBar) {
        bars.push(<rect key={`${i}-${j}`} x={x} y={4} width={width} height={44} fill="#000" />);
      }
      x += width;
    }
    x += 1.5;
  }

  return (
    <svg viewBox={`0 0 ${x + 10} 54`} className="w-full h-14 mx-auto">
      <rect x="0" y="0" width={x + 10} height="54" fill="#fff" />
      {bars}
    </svg>
  );
}

export default function App() {
  const [showPOS, setShowPOS] = useState(false);
  const [activeTab, setActiveTab] = useState('pos');
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);

  // POS Billing State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [discount, setDiscount] = useState(0);
  const [lastReceipt, setLastReceipt] = useState(null);
  const [barcodeLabelItem, setBarcodeLabelItem] = useState(null);
  const [toast, setToast] = useState(null);
  const [showScanner, setShowScanner] = useState(false);

  const searchInputRef = useRef(null);

  // Add New Stock Form State (Supports up to 3 photos)
  const [newProduct, setNewProduct] = useState({
    sku: '',
    name: '',
    category: 'T-Shirts',
    size: 'M, L, XL',
    color: '',
    costPrice: '',
    sellingPrice: '',
    remainingStock: '',
    imageUrl: '',
    images: []
  });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchProducts = async () => {
    try {
      const prodRes = await axios.get(`${API_URL}/products`);
      setProducts(prodRes.data);
    } catch (err) {
      console.error('Products fetch error:', err);
    }
  };

  const fetchSales = async () => {
    try {
      const salesRes = await axios.get(`${API_URL}/sales`);
      setSales(salesRes.data);
    } catch (err) {
      console.error('Sales fetch error:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (showPOS) {
      fetchSales();
      if (activeTab === 'pos' && searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }
  }, [showPOS, activeTab]);

  // Camera Barcode Scanner Effect
  useEffect(() => {
    if (!showScanner) return;

    const html5QrCode = new Html5Qrcode('camera-barcode-reader');
    html5QrCode
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 260, height: 120 } },
        (decodedText) => {
          const code = decodedText.trim().toLowerCase();
          const matched = products.find(
            (p) => p.sku && p.sku.toLowerCase() === code
          );
          if (matched) {
            addToCart(matched);
          } else {
            setSearchTerm(decodedText);
            showToast(`Barcode (${decodedText}) සොයාගත නොහැක!`, 'error');
          }
          html5QrCode.stop().catch(() => {});
          setShowScanner(false);
        },
        () => {}
      )
      .catch(() => {
        showToast('Camera open කළ නොහැක. Camera permission allow කරන්න!', 'error');
        setShowScanner(false);
      });

    return () => {
      if (html5QrCode.isScanning) {
        html5QrCode.stop().catch(() => {});
      }
    };
  }, [showScanner, products]);

  // Handle Multiple Photos Upload (Max 3 photos, resized for fast loading)
  const handleMultipleImageUpload = (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 750;
          const scale = Math.min(1, MAX_WIDTH / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);

          setNewProduct((prev) => {
            const updatedImages = [...prev.images, compressedBase64].slice(0, 3);
            return {
              ...prev,
              imageUrl: updatedImages[0] || '',
              images: updatedImages
            };
          });
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const removeUploadedImage = (idx) => {
    setNewProduct((prev) => {
      const updated = prev.images.filter((_, i) => i !== idx);
      return {
        ...prev,
        imageUrl: updated[0] || '',
        images: updated
      };
    });
  };

  // Barcode Scanner Auto-Add on Enter Key
  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && searchTerm.trim() !== '') {
      e.preventDefault();
      const query = searchTerm.trim().toLowerCase();
      const exactMatch = products.find(
        (p) => p.sku.toLowerCase() === query || p.name.toLowerCase() === query
      );

      if (exactMatch) {
        addToCart(exactMatch);
        setSearchTerm('');
      } else {
        const filtered = products.filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.sku.toLowerCase().includes(query)
        );
        if (filtered.length === 1) {
          addToCart(filtered[0]);
          setSearchTerm('');
        } else {
          showToast('ගැළපෙන SKU Code එකක් හමු නොවීය!', 'error');
        }
      }
    }
  };

  const addToCart = (product) => {
    if (product.remainingStock <= 0) {
      showToast(`"${product.name}" Stock අවසන්!`, 'error');
      return;
    }

    const existing = cart.find((item) => item.productId === product._id);
    if (existing) {
      if (existing.quantity >= product.remainingStock) {
        showToast(`තොගයේ ඇත්තේ ${product.remainingStock}ක් පමණි!`, 'error');
        return;
      }
      setCart(
        cart.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product._id,
          sku: product.sku,
          name: product.name,
          size: product.size,
          unitPrice: product.sellingPrice,
          maxStock: product.remainingStock,
          quantity: 1
        }
      ]);
    }
    showToast(`${product.name} බිලට එකතු විය`);
  };

  const updateCartQty = (productId, delta) => {
    setCart(
      cart
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            if (newQty > item.maxStock) {
              showToast('තොග ප්‍රමාණය ඉක්මවා ඇත!', 'error');
              return item;
            }
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const subTotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const grandTotal = Math.max(0, subTotal - Number(discount || 0));

  const handleCheckout = async () => {
    if (cart.length === 0) {
      showToast('බිල්පතට ඇඳුම් එකතු කරන්න!', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/sales`, {
        customerName: customerName || 'Walk-in Customer',
        customerPhone,
        paymentMethod,
        discount: Number(discount || 0),
        items: cart
      });

      setLastReceipt(res.data);
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setDiscount(0);
      fetchProducts();
      fetchSales();
      showToast(`බිල්පත සාර්ථකයි! (${res.data.billNumber})`);
    } catch (err) {
      showToast(err.response?.data?.message || 'බිල් කිරීමේ දෝෂයකි!', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/products`, {
        ...newProduct,
        costPrice: Number(newProduct.costPrice),
        sellingPrice: Number(newProduct.sellingPrice),
        remainingStock: Number(newProduct.remainingStock)
      });
      setNewProduct({
        sku: '',
        name: '',
        category: 'T-Shirts',
        size: 'M, L, XL',
        color: '',
        costPrice: '',
        sellingPrice: '',
        remainingStock: '',
        imageUrl: '',
        images: []
      });
      fetchProducts();
      showToast('නව අයිතමය Website සහ Stock එකට එකතු විය!');
    } catch (err) {
      showToast(
        err.response?.data?.message || 'අයිතමය එකතු කිරීමේ දෝෂයකි!',
        'error'
      );
    }
  };

  const handleRestock = async (id, qty = 5) => {
    try {
      await axios.patch(`${API_URL}/products/${id}/restock`, { quantity: qty });
      fetchProducts();
      showToast(`Stock +${qty} කින් යාවත්කාලීන විය!`);
    } catch (err) {
      showToast('Restock දෝෂයකි!', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('මෙම අයිතමය මකා දැමීමට අවශ්‍යද?')) return;
    try {
      await axios.delete(`${API_URL}/products/${id}`);
      fetchProducts();
      showToast('අයිතමය මකා දමන ලදී');
    } catch (err) {
      showToast('මකා දැමීමේ දෝෂයකි!', 'error');
    }
  };

  // Switch between Customer Website & Owner POS
  if (!showPOS) {
    return (
      <Storefront
        products={products}
        onOpenPOS={() => setShowPOS(true)}
      />
    );
  }

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat =
      selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Today's Sales & Profit Calculations
  const todayStr = new Date().toDateString();
  const todaysSalesList = sales.filter(
    (s) => new Date(s.createdAt).toDateString() === todayStr
  );
  const todayRevenue = todaysSalesList.reduce((sum, s) => sum + s.grandTotal, 0);
  const todayProfit = todaysSalesList.reduce((sum, s) => sum + s.totalProfit, 0);

  // All-Time Calculations
  const totalRevenue = sales.reduce((sum, s) => sum + s.grandTotal, 0);
  const totalProfit = sales.reduce((sum, s) => sum + s.totalProfit, 0);
  const lowStockItems = products.filter((p) => p.remainingStock <= 3);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-sm font-medium transition-all ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-amber-400 text-gray-950 p-2.5 rounded-xl font-black">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-wider text-amber-400">
                ZAVERO FASHION
              </h1>
              <p className="text-xs text-gray-400">
                Owner POS & Live Inventory System
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switch back to Customer Website */}
            <button
              onClick={() => setShowPOS(false)}
              className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 border border-amber-400/50 text-amber-400 px-3.5 py-2 rounded-xl text-xs font-bold transition mr-1"
            >
              <Globe className="w-4 h-4" /> Customer Website
            </button>

            <nav className="flex gap-2 bg-gray-950 p-1.5 rounded-xl border border-gray-800">
              <button
                onClick={() => setActiveTab('pos')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  activeTab === 'pos'
                    ? 'bg-amber-400 text-gray-950'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Receipt className="w-4 h-4" /> POS බිල්පත්
              </button>
              <button
                onClick={() => setActiveTab('inventory')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  activeTab === 'inventory'
                    ? 'bg-amber-400 text-gray-950'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Package className="w-4 h-4" /> Stock ({products.length})
              </button>
              <button
                onClick={() => setActiveTab('add')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  activeTab === 'add'
                    ? 'bg-amber-400 text-gray-950'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <PlusCircle className="w-4 h-4" /> අලුත් Stock
              </button>
              <button
                onClick={() => setActiveTab('sales')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  activeTab === 'sales'
                    ? 'bg-amber-400 text-gray-950'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <TrendingUp className="w-4 h-4" /> වාර්තා (Reports)
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        {/* ================= TAB 1: POS BILLING ================= */}
        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Side: Product Selection */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <ScanBarcode className="w-5 h-5 text-amber-400 absolute left-3.5 top-3" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Barcode Scan කරන්න හෝ නම / SKU type කරන්න..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    className="w-full bg-gray-900 border-2 border-amber-400/50 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowScanner(true)}
                  className="flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-gray-950 font-extrabold px-4 py-2.5 rounded-xl text-sm transition shrink-0"
                >
                  <Camera className="w-4 h-4" /> Scan
                </button>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-400"
                >
                  <option value="All">සියලුම වර්ග (All)</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Product Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[68vh] overflow-y-auto pr-1">
                {filteredProducts.map((product) => (
                  <div
                    key={product._id}
                    onClick={() => addToCart(product)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer flex gap-3 items-center ${
                      product.remainingStock > 0
                        ? 'bg-gray-900 border-gray-800 hover:border-amber-400'
                        : 'bg-gray-900/40 border-gray-800/50 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-16 h-16 rounded-lg object-cover shrink-0 border border-gray-700"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-gray-800 flex items-center justify-center shrink-0 text-amber-400 font-serif font-bold text-lg">
                        Z
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center gap-1">
                        <span className="text-[11px] font-mono text-amber-400">
                          {product.sku}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            product.remainingStock === 0
                              ? 'bg-rose-950 text-rose-400'
                              : product.remainingStock <= 3
                              ? 'bg-amber-950 text-amber-400'
                              : 'bg-emerald-950 text-emerald-400'
                          }`}
                        >
                          Stock: {product.remainingStock}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-white truncate mt-0.5">
                        {product.name}
                      </h3>
                      <p className="text-xs text-gray-400 truncate">
                        {product.category} • {product.size}
                      </p>
                      <span className="text-base font-extrabold text-amber-400 block mt-1">
                        Rs. {product.sellingPrice.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side: Cart & Checkout */}
            <div className="lg:col-span-5 bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between h-fit sticky top-24">
              <div>
                <h2 className="text-lg font-bold text-amber-400 border-b border-gray-800 pb-3 mb-4">
                  නව බිල්පත (Current Bill)
                </h2>

                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  <input
                    type="text"
                    placeholder="පාරිභෝගිකයාගේ නම"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400"
                  />
                  <input
                    type="text"
                    placeholder="දුරකථන අංකය"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Cart Items */}
                <div className="space-y-2.5 max-h-60 overflow-y-auto mb-4 pr-1">
                  {cart.length === 0 ? (
                    <p className="text-center text-gray-500 text-sm py-8">
                      වම් පැත්තෙන් අයිතම තෝරන්න හෝ Barcode Scan කරන්න
                    </p>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={item.productId}
                        className="bg-gray-950 p-3 rounded-xl border border-gray-800 flex justify-between items-center"
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            Rs. {item.unitPrice.toLocaleString()} x{' '}
                            {item.quantity}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateCartQty(item.productId, -1)}
                            className="p-1 bg-gray-800 rounded hover:bg-gray-700"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-bold w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.productId, 1)}
                            className="p-1 bg-gray-800 rounded hover:bg-gray-700"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => removeFromCart(item.productId)}
                            className="p-1 text-rose-400 hover:bg-rose-950 rounded ml-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Totals & Payment */}
              <div className="border-t border-gray-800 pt-4 space-y-3">
                <div className="flex justify-between text-sm text-gray-400">
                  <span>එකතුව (Sub Total):</span>
                  <span>Rs. {subTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-400">
                  <span>වට්ටම (Discount Rs.):</span>
                  <input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-24 bg-gray-950 border border-gray-800 rounded px-2 py-1 text-right text-white text-sm"
                  />
                </div>
                <div className="flex justify-between items-center text-sm text-gray-400">
                  <span>ගෙවීමේ ක්‍රමය:</span>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="bg-gray-950 border border-gray-800 rounded px-2.5 py-1 text-white text-xs"
                  >
                    <option value="Cash">Cash (මුදල්)</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                <div className="flex justify-between text-xl font-black text-amber-400 pt-2 border-t border-gray-800">
                  <span>ගෙවිය යුතු මුදල:</span>
                  <span>Rs. {grandTotal.toLocaleString()}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={loading || cart.length === 0}
                  className="w-full bg-amber-400 hover:bg-amber-300 disabled:bg-gray-700 disabled:text-gray-500 text-gray-950 font-extrabold py-3 rounded-xl transition text-sm uppercase tracking-wider"
                >
                  {loading ? 'සැකසෙමින් පවතී...' : 'බිල්පත නිකුත් කරන්න (Complete Sale)'}
                </button>
              </div>
            </div>
          </div>
        )}

      {/* ================= TAB 2: INVENTORY / STOCK MANAGEMENT ================= */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            {lowStockItems.length > 0 && (
              <div className="bg-amber-950/50 border border-amber-600/50 p-4 rounded-xl flex items-center gap-3 text-amber-300 text-sm">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <span>
                  අවවාදයයි: අයිතම <strong>{lowStockItems.length}</strong> ක
                  Stock අවසන් වෙමින් පවතී (3ක් හෝ ඊට අඩුයි).
                </span>
              </div>
            )}

            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-950 text-gray-400 text-xs uppercase border-b border-gray-800">
                    <th className="p-4">Photo</th>
                    <th className="p-4">SKU & Name</th>
                    <th className="p-4">Category / Size</th>
                    <th className="p-4">Cost</th>
                    <th className="p-4">Selling Price</th>
                    <th className="p-4">Sold</th>
                    <th className="p-4">Remaining Stock</th>
                    <th className="p-4 text-right">Actions & Barcode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800 text-sm">
                  {products.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-800/40">
                      <td className="p-4">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-12 h-12 rounded-lg object-cover border border-gray-700"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-800 flex items-center justify-center text-amber-400 font-serif font-bold">
                            Z
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="font-mono text-xs text-amber-400 block">
                          {p.sku}
                        </span>
                        <span className="font-bold text-white">{p.name}</span>
                      </td>
                      <td className="p-4 text-gray-300">
                        {p.category}{' '}
                        <span className="text-xs text-gray-500 block">
                          {p.size} {p.color && `• ${p.color}`}
                        </span>
                      </td>
                      <td className="p-4 text-gray-400">
                        Rs. {p.costPrice.toLocaleString()}
                      </td>
                      <td className="p-4 font-bold text-emerald-400">
                        Rs. {p.sellingPrice.toLocaleString()}
                      </td>
                      <td className="p-4 text-gray-300">{p.soldCount}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            p.remainingStock === 0
                              ? 'bg-rose-950 text-rose-400'
                              : p.remainingStock <= 3
                              ? 'bg-amber-950 text-amber-400'
                              : 'bg-emerald-950 text-emerald-400'
                          }`}
                        >
                          {p.remainingStock} pcs
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => setBarcodeLabelItem(p)}
                          className="bg-amber-400/15 hover:bg-amber-400/30 border border-amber-400/40 text-amber-300 px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                          title="Print Barcode Sticker"
                        >
                          <Tag className="w-3.5 h-3.5" /> Barcode
                        </button>
                        <button
                          onClick={() => handleRestock(p._id, 5)}
                          className="bg-gray-800 hover:bg-gray-700 text-emerald-400 px-2.5 py-1 rounded-lg text-xs font-semibold"
                        >
                          +5 Stock
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p._id)}
                          className="text-rose-400 hover:bg-rose-950 p-1.5 rounded-lg inline-flex"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 3: ADD NEW STOCK ================= */}
        {activeTab === 'add' && (
          <div className="max-w-2xl mx-auto bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-amber-400 mb-6">
              නව ඇඳුම් / අයිතම Stock එකට සහ Website එකට එක් කරන්න
            </h2>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="bg-gray-950 border-2 border-dashed border-gray-700 hover:border-amber-400 rounded-xl p-5 text-center transition">
                <label className="cursor-pointer flex flex-col items-center gap-2">
                  <ImagePlus className="w-9 h-9 text-amber-400" />
                  <span className="text-sm font-semibold text-white">
                    Photos Upload කරන්න (උපරිම Photos 3ක් — Front, Back, Detail)
                  </span>
                  <span className="text-xs text-gray-400">
                    JPG, PNG හෝ WEBP තෝරන්න ({newProduct.images.length}/3 Uploaded)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultipleImageUpload}
                    className="hidden"
                  />
                </label>

                {newProduct.images.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-3 mt-4">
                    {newProduct.images.map((imgSrc, idx) => (
                      <div key={idx} className="relative inline-block">
                        <img
                          src={imgSrc}
                          alt={`Preview ${idx + 1}`}
                          className="h-28 w-28 object-cover rounded-lg border border-amber-400/50"
                        />
                        <button
                          type="button"
                          onClick={() => removeUploadedImage(idx)}
                          className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1 shadow"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    SKU / Barcode අංකය *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="උදා: ZF-TS-001"
                    value={newProduct.sku}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, sku: e.target.value })
                    }
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    කාණ්ඩය (Category) *
                  </label>
                  <select
                    value={newProduct.category}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, category: e.target.value })
                    }
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  අයිතමයේ නම (Product Name) *
                </label>
                <input
                  required
                  type="text"
                  placeholder="උදා: Oversized Heavy Cotton T-Shirt"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    ප්‍රමාණ (Sizes - කොමා වලින් වෙන් කරන්න)
                  </label>
                  <input
                    type="text"
                    placeholder="S, M, L, XL"
                    value={newProduct.size}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, size: e.target.value })
                    }
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    පැහැය (Color)
                  </label>
                  <input
                    type="text"
                    placeholder="Black / Cream"
                    value={newProduct.color}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, color: e.target.value })
                    }
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    ගත් මිල (Cost) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="1500"
                    value={newProduct.costPrice}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        costPrice: e.target.value
                      })
                    }
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    විකුණුම් මිල (Price) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="2850"
                    value={newProduct.sellingPrice}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        sellingPrice: e.target.value
                      })
                    }
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    ආරම්භක තොගය *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="25"
                    value={newProduct.remainingStock}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        remainingStock: e.target.value
                      })
                    }
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-400 hover:bg-amber-300 text-gray-950 font-extrabold py-3 rounded-xl transition text-sm mt-2"
              >
                Save & Publish to Website
              </button>
            </form>
          </div>
        )}
        {/* ================= TAB 4: DAILY & TOTAL SALES REPORT ================= */}
        {activeTab === 'sales' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-1.5">
                <Calendar className="w-4 h-4" /> අද දවසේ වාර්තාව (Today's Summary —{' '}
                {new Date().toLocaleDateString()})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-amber-400/10 border border-amber-400/30 p-5 rounded-2xl">
                  <p className="text-xs text-amber-200/80">අද මුළු ආදායම (Today's Sales)</p>
                  <p className="text-2xl font-black text-amber-400 mt-1">
                    Rs. {todayRevenue.toLocaleString()}
                  </p>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/30 p-5 rounded-2xl">
                  <p className="text-xs text-emerald-200/80">අද ශුද්ධ ලාභය (Today's Profit)</p>
                  <p className="text-2xl font-black text-emerald-400 mt-1">
                    Rs. {todayProfit.toLocaleString()}
                  </p>
                </div>
                <div className="bg-gray-900 border border-gray-800 p-5 rounded-2xl">
                  <p className="text-xs text-gray-400">අද නිකුත් කළ බිල්පත් (Today's Bills)</p>
                  <p className="text-2xl font-black text-white mt-1">
                    {todaysSalesList.length}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                සමස්ත ව්‍යාපාර වාර්තාව (All-Time Totals)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-gray-900 border border-gray-800 p-5 rounded-2xl">
                  <p className="text-xs text-gray-400">මුළු විකුණුම් ආදායම</p>
                  <p className="text-2xl font-black text-white mt-1">
                    Rs. {totalRevenue.toLocaleString()}
                  </p>
                </div>
                <div className="bg-gray-900 border border-gray-800 p-5 rounded-2xl">
                  <p className="text-xs text-gray-400">මුළු ශුද්ධ ලාභය</p>
                  <p className="text-2xl font-black text-emerald-400 mt-1">
                    Rs. {totalProfit.toLocaleString()}
                  </p>
                </div>
                <div className="bg-gray-900 border border-gray-800 p-5 rounded-2xl">
                  <p className="text-xs text-gray-400">මුළු බිල්පත් ගණන</p>
                  <p className="text-2xl font-black text-white mt-1">
                    {sales.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-950 text-gray-400 text-xs uppercase border-b border-gray-800">
                    <th className="p-4">Bill No</th>
                    <th className="p-4">Date & Time</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Profit</th>
                    <th className="p-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800 text-sm">
                  {sales.map((s) => (
                    <tr key={s._id} className="hover:bg-gray-800/40">
                      <td className="p-4 font-mono font-bold text-amber-400">
                        {s.billNumber}
                      </td>
                      <td className="p-4 text-xs text-gray-400">
                        {new Date(s.createdAt).toLocaleString()}
                      </td>
                      <td className="p-4">{s.customerName}</td>
                      <td className="p-4 text-xs text-gray-300">
                        {s.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                      </td>
                      <td className="p-4 font-bold text-white">
                        Rs. {s.grandTotal.toLocaleString()}
                      </td>
                      <td className="p-4 font-semibold text-emerald-400">
                        Rs. {s.totalProfit.toLocaleString()}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setLastReceipt(s)}
                          className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* ================= PRINTABLE RECEIPT MODAL ================= */}
      {lastReceipt && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-white text-gray-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <div id="printable-receipt" className="text-center space-y-1">
              <h2 className="text-xl font-black tracking-widest">
                ZAVERO FASHION
              </h2>
              <p className="text-xs text-gray-500">
                Amandoluwa Road, Awariyawatta
              </p>
              <p className="text-xs text-gray-500">Tel: 077 903 1429</p>
              <div className="border-y border-dashed border-gray-400 my-3 py-2 text-left text-xs space-y-1">
                <p>
                  <strong>Bill No:</strong> {lastReceipt.billNumber}
                </p>
                <p>
                  <strong>Date:</strong>{' '}
                  {new Date(lastReceipt.createdAt).toLocaleString()}
                </p>
                <p>
                  <strong>Customer:</strong> {lastReceipt.customerName}
                </p>
              </div>
              <table className="w-full text-left text-xs my-2">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="py-1">Item</th>
                    <th className="py-1 text-center">Qty</th>
                    <th className="py-1 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {lastReceipt.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-1">{item.name}</td>
                      <td className="py-1 text-center">{item.quantity}</td>
                      <td className="py-1 text-right">
                        {item.total.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-dashed border-gray-400 pt-2 text-right text-xs space-y-1">
                <p>Sub Total: Rs. {lastReceipt.subTotal.toLocaleString()}</p>
                {lastReceipt.discount > 0 && (
                  <p>Discount: - Rs. {lastReceipt.discount.toLocaleString()}</p>
                )}
                <p className="text-base font-black">
                  GRAND TOTAL: Rs. {lastReceipt.grandTotal.toLocaleString()}
                </p>
              </div>
              <p className="text-[11px] text-gray-500 pt-4">
                Thank you for shopping at ZAVERO FASHION!
              </p>
            </div>

            <div className="flex gap-2 mt-5">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-gray-900 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
              <button
                onClick={() => setLastReceipt(null)}
                className="flex-1 bg-gray-200 text-gray-800 py-2.5 rounded-xl text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= BARCODE STICKER PRINT MODAL ================= */}
      {barcodeLabelItem && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-white text-gray-900 rounded-2xl max-w-xs w-full p-6 shadow-2xl text-center">
            <div className="border-2 border-gray-900 rounded-xl p-4 bg-white">
              <p className="text-[10px] font-black tracking-[0.25em] uppercase text-gray-700">
                ZAVERO FASHION
              </p>
              <p className="text-xs font-bold text-gray-900 truncate mt-0.5">
                {barcodeLabelItem.name}
              </p>
              <div className="my-2">
                <BarcodeSVG code={barcodeLabelItem.sku} />
              </div>
              <p className="font-mono text-xs font-bold tracking-widest">
                {barcodeLabelItem.sku}
              </p>
              <p className="text-sm font-black mt-1">
                Rs. {barcodeLabelItem.sellingPrice.toLocaleString()}
              </p>
            </div>

            <div className="flex gap-2 mt-5">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-gray-900 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print Tag
              </button>
              <button
                onClick={() => setBarcodeLabelItem(null)}
                className="flex-1 bg-gray-200 text-gray-800 py-2.5 rounded-xl text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CAMERA BARCODE SCANNER MODAL ================= */}
      {showScanner && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 w-full max-w-md text-center shadow-2xl">
            <h3 className="text-lg font-bold text-amber-400 mb-1">
              Barcode Scan කරන්න
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              Tag එකේ Barcode එක කොටුව ඇතුළට අල්ලන්න
            </p>
            <div
              id="camera-barcode-reader"
              className="w-full rounded-xl overflow-hidden bg-black"
            />
            <button
              type="button"
              onClick={() => setShowScanner(false)}
              className="mt-4 w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition"
            >
              Close Camera
            </button>
          </div>
        </div>
      )}
    </div>
  );
}