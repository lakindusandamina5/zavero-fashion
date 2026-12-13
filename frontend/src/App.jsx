import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Storefront from './Storefront';
import PosTab from './components/PosTab';
import InventoryTab from './components/InventoryTab';
import AddProductTab from './components/AddProductTab';
import ReportsTab from './components/ReportsTab';
import {
  ShoppingBag,
  PlusCircle,
  Package,
  Receipt,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Globe,
  TrendingUp
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:5000' : '');
const API_URL = `${API_BASE}/api`;
axios.defaults.headers.common['x-admin-key'] = 'SHASHINIKA2004@';

export default function App() {
  const [showPOS, setShowPOS] = useState(false);
  const [activeTab, setActiveTab] = useState('pos');
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [lastReceipt, setLastReceipt] = useState(null);
  const [toast, setToast] = useState(null);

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
    }
  }, [showPOS]);

  if (!showPOS) {
    return (
      <Storefront
        products={products}
        onOpenPOS={() => setShowPOS(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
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
        {activeTab === 'pos' && (
          <PosTab
            products={products}
            API_URL={API_URL}
            fetchProducts={fetchProducts}
            fetchSales={fetchSales}
            showToast={showToast}
            setLastReceipt={setLastReceipt}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryTab
            products={products}
            API_URL={API_URL}
            fetchProducts={fetchProducts}
            showToast={showToast}
          />
        )}

        {activeTab === 'add' && (
          <AddProductTab
            API_URL={API_URL}
            fetchProducts={fetchProducts}
            showToast={showToast}
          />
        )}

        {activeTab === 'sales' && (
          <ReportsTab
            sales={sales}
            API_URL={API_URL}
            fetchSales={fetchSales}
            fetchProducts={fetchProducts}
            showToast={showToast}
            setLastReceipt={setLastReceipt}
          />
        )}
      </main>

      {/* Printable Receipt Modal */}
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
              <p className="text-xs text-gray-500">Tel: 076 373 7001</p>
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
    </div>
  );
}