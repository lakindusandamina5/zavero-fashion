import React, { useState } from 'react';
import axios from 'axios';
import { Trash2, Printer, AlertTriangle, Tag } from 'lucide-react';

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

export default function InventoryTab({
  products,
  API_URL,
  fetchProducts,
  showToast
}) {
  const [barcodeLabelItem, setBarcodeLabelItem] = useState(null);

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

  const lowStockItems = products.filter((p) => p.remainingStock <= 3);

  return (
    <div className="space-y-6">
      {lowStockItems.length > 0 && (
        <div className="bg-amber-950/50 border border-amber-600/50 p-4 rounded-xl flex items-center gap-3 text-amber-300 text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <span>
            අවවාදයයි: අයිතම <strong>{lowStockItems.length}</strong> ක Stock
            අවසන් වෙමින් පවතී (3ක් හෝ ඊට අඩුයි).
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

      {/* Barcode Sticker Print Modal */}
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
    </div>
  );
}