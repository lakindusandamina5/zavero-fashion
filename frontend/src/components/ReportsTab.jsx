import React from 'react';
import axios from 'axios';
import { Trash2, Printer, Calendar } from 'lucide-react';

export default function ReportsTab({
  sales,
  API_URL,
  fetchSales,
  fetchProducts,
  showToast,
  setLastReceipt
}) {
  const handleDeleteSale = async (id) => {
    if (!window.confirm('මෙම බිල්පත මකා දැමීමට අවශ්‍යද? (Stock නැවත එකතු වේ)')) return;
    try {
      await axios.delete(`${API_URL}/sales/${id}`);
      fetchSales();
      fetchProducts();
      showToast('බිල්පත මකා දමා Stock යාවත්කාලීන කරන ලදී!');
    } catch (err) {
      showToast('බිල්පත මකා දැමීමේ දෝෂයකි!', 'error');
    }
  };

  const todayStr = new Date().toDateString();
  const todaysSalesList = sales.filter(
    (s) => new Date(s.createdAt).toDateString() === todayStr
  );
  const todayRevenue = todaysSalesList.reduce((sum, s) => sum + s.grandTotal, 0);
  const todayProfit = todaysSalesList.reduce((sum, s) => sum + s.totalProfit, 0);

  const totalRevenue = sales.reduce((sum, s) => sum + s.grandTotal, 0);
  const totalProfit = sales.reduce((sum, s) => sum + s.totalProfit, 0);

  return (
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
              <th className="p-4 text-right">Actions</th>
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
                <td className="p-4 text-right space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => setLastReceipt(s)}
                    className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" /> View
                  </button>
                  <button
                    onClick={() => handleDeleteSale(s._id)}
                    className="text-rose-400 hover:bg-rose-950 p-1.5 rounded-lg inline-flex"
                    title="Delete Bill"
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
  );
}