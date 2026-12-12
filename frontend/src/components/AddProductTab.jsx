import React, { useState } from 'react';
import axios from 'axios';
import { ImagePlus, X } from 'lucide-react';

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

export default function AddProductTab({ API_URL, fetchProducts, showToast }) {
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

  return (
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
                setNewProduct({ ...newProduct, costPrice: e.target.value })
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
                setNewProduct({ ...newProduct, sellingPrice: e.target.value })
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
                setNewProduct({ ...newProduct, remainingStock: e.target.value })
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
  );
}