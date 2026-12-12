import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Trash2,
  Plus,
  Minus,
  ScanBarcode,
  Camera
} from 'lucide-react';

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

export default function PosTab({
  products,
  API_URL,
  fetchProducts,
  fetchSales,
  showToast,
  setLastReceipt
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const searchInputRef = useRef(null);

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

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

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat =
      selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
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
                      Rs. {item.unitPrice.toLocaleString()} x {item.quantity}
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

      {/* Camera Barcode Scanner Modal */}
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