import React, { useState } from 'react';
import axios from 'axios';
import {
  Phone,
  MapPin,
  MessageCircle,
  Lock,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Clock,
  X,
  Globe,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import Snowfall from './components/Snowfall';

const API_BASE = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:5000' : '');

const CATEGORIES = [
  'All',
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

const TEXT = {
  en: {
    navCollection: 'Collection',
    navWhy: 'Why Us',
    navVisit: 'Visit',
    staffPos: 'Staff POS',
    tagline: 'DEFINE YOUR STYLE',
    heroDesc:
      'Fashion for men and girls, from everyday T-shirts to sneakers, perfumes and caps. Visit us in Awariyawatta and find your look.',
    viewCollection: 'View Collection',
    findShop: 'Find The Shop',
    inStore: 'In-Store Arrivals',
    ourCollection: 'Our Collection',
    inStock: 'In Stock',
    soldOut: 'Sold Out',
    orderAsk: 'Order / Ask',
    emptyCat: 'New arrivals coming soon to this category.',
    why1Title: 'Curated Style',
    why1Desc: "Handpicked men's & women's wear, sneakers, caps, and signature perfumes updated weekly.",
    why2Title: 'Fair Local Pricing',
    why2Desc: 'Premium look and durable fabrics at honest prices right in your neighborhood.',
    why3Title: 'Easy Exchange',
    why3Desc: '7-day size and item exchange guarantee with your printed ZAVERO receipt.',
    locContact: 'Location & Contact',
    visitStore: 'Visit Our Store',
    addressTitle: 'Store Address',
    phoneTitle: 'Call / WhatsApp',
    hoursTitle: 'Opening Hours',
    hoursVal: 'Daily: 9:30 AM – 8:30 PM',
    callNow: 'Call Now (0763737001)',
    openMaps: 'Open Google Maps'
  },
  si: {
    navCollection: 'ඇඳුම් එකතුව',
    navWhy: 'අප ගැන',
    navVisit: 'ස්ථානය',
    staffPos: 'Staff POS',
    tagline: 'ඔබේ විලාසිතාව හඳුනාගන්න',
    heroDesc:
      'පිරිමි සහ කාන්තා නවීනතම T-Shirts, Shirts, Sneakers, Perfumes සහ Caps එකම තැනකින්. අදම අපගේ අවරියවත්ත ප්‍රදර්ශනාගාරයට පිවිසෙන්න.',
    viewCollection: 'ඇඳුම් බලන්න',
    findShop: 'කඩේ පිහිටීම',
    inStore: 'නවතම විලාසිතා',
    ourCollection: 'අපගේ ඇඳුම් එකතුව',
    inStock: 'තොග ඇත',
    soldOut: 'අවසන්',
    orderAsk: 'WhatsApp ඇණවුම',
    emptyCat: 'මෙම කාණ්ඩයේ අලුත් ඇඳුම් ඉක්මනින් එකතු වේ.',
    why1Title: 'තෝරාගත් නවීන විලාසිතා',
    why1Desc: 'සතිපතා අලුත් වන උසස් තත්ත්වයේ පිරිමි සහ කාන්තා ඇඳුම්, සපත්තු සහ සුවඳ විලවුන්.',
    why2Title: 'සාධාරණ මිල ගණන්',
    why2Desc: 'ඔබේ අතේ ඇති මුදලට ගැළපෙන සුපිරි නිමාවකින් යුත් ඇඳුම් පැළඳුම්.',
    why3Title: 'පහසු මාරු කිරීමේ හැකියාව',
    why3Desc: 'ZAVERO බිල්පත සමඟ දින 7ක් ඇතුළත ප්‍රමාණයන් (Sizes) මාරු කරගැනීමේ පහසුව.',
    locContact: 'ලිපිනය සහ සම්බන්ධතා',
    visitStore: 'අපගේ වෙළඳසැලට පිවිසෙන්න',
    addressTitle: 'වෙළඳසැලේ ලිපිනය',
    phoneTitle: 'දුරකථන / WhatsApp',
    hoursTitle: 'විවෘත වේලාවන්',
    hoursVal: 'දිනපතා: පෙ.ව. 9:30 – ප.ව. 8:30',
    callNow: 'දැන්ම අමතන්න (0763737001)',
    openMaps: 'Google Maps බලන්න'
  }
};

function ProductCard({ item, t, onWhatsAppOrder }) {
  const allImages =
    item.images && item.images.length > 0
      ? item.images
      : item.imageUrl
      ? [item.imageUrl]
      : [];
  const [imgIndex, setImgIndex] = useState(0);

  const nextImg = (e) => {
    e.stopPropagation();
    setImgIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImg = (e) => {
    e.stopPropagation();
    setImgIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  return (
    <div className="group bg-[#121212] border border-gray-800 hover:border-amber-400/60 rounded-2xl overflow-hidden transition flex flex-col justify-between">
      {/* Product Image Gallery */}
      <div className="h-72 bg-[#181818] relative flex items-center justify-center overflow-hidden">
        {allImages.length > 0 ? (
          <>
            <img
              src={allImages[imgIndex]}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
            {allImages.length > 1 && (
              <>
                <button
                  onClick={prevImg}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-1.5 rounded-full transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextImg}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white p-1.5 rounded-full transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {allImages.map((_, i) => (
                    <span
                      key={i}
                      className={`w-2 h-2 rounded-full transition ${
                        i === imgIndex ? 'bg-amber-400 scale-110' : 'bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="text-center p-6">
            <div className="w-12 h-12 rounded-full border border-amber-400/40 flex items-center justify-center mx-auto mb-2 font-serif text-amber-400/70 text-xl">
              Z
            </div>
            <span className="text-[10px] tracking-[0.25em] text-gray-500 uppercase">
              {item.category}
            </span>
          </div>
        )}

        <span
          className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-sm ${
            item.remainingStock > 0
              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
              : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
          }`}
        >
          {item.remainingStock > 0 ? t.inStock : t.soldOut}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center text-[11px] text-amber-400/80 font-mono mb-1">
            <span>{item.category}</span>
            <span>{item.sku}</span>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">{item.name}</h3>

          {/* Size & Color Badges */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {item.size &&
              item.size.split(',').map((sz, idx) => (
                <span
                  key={idx}
                  className="text-[11px] bg-[#1d1d1d] border border-gray-700 text-gray-300 px-2 py-0.5 rounded"
                >
                  {sz.trim()}
                </span>
              ))}
            {item.color && (
              <span className="text-[11px] bg-amber-400/10 border border-amber-400/30 text-amber-300 px-2 py-0.5 rounded">
                {item.color}
              </span>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-gray-800/80 flex items-center justify-between">
          <span className="text-xl font-bold text-amber-400">
            Rs. {item.sellingPrice.toLocaleString()}
          </span>
          <button
            onClick={() => onWhatsAppOrder(item)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition"
          >
            <MessageCircle className="w-3.5 h-3.5" /> {t.orderAsk}
          </button>
        </div>
      </div>
    </div>
  );
}
export default function Storefront({ products, onOpenPOS }) {
  const [lang, setLang] = useState('en');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const t = TEXT[lang];

  const filteredItems = products.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory
  );

  const handleWhatsAppOrder = (product) => {
    const text = product
      ? `Hello ZAVERO FASHION! 👋 I'm interested in:\n*${product.name}* (${product.sku})\nSize: ${product.size || 'Any'}\nPrice: Rs. ${product.sellingPrice.toLocaleString()}\nIs it available?`
      : `Hello ZAVERO FASHION! 👋 I would like to inquire about your collection.`;
    window.open(
      `https://wa.me/94763737001?text=${encodeURIComponent(text)}`,
      '_blank'
    );
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    if (!pinInput.trim()) return;

    setIsVerifying(true);
    setPinError('');

    try {
      const res = await axios.post(`${API_BASE}/api/verify-owner`, {
        password: pinInput
      });

      if (res.data.success) {
        axios.defaults.headers.common['x-admin-key'] = pinInput;
        setShowLoginModal(false);
        setPinInput('');
        setPinError('');
        onOpenPOS();
      }
    } catch (err) {
      setPinError('වැරදි රහස් අංකයකි! කරුණාකර නැවත පරීක්ෂා කරන්න.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f5f5f0] font-sans selection:bg-amber-400 selection:text-black">
      {/* Auto-Seasonal Festive Effects */}
      <Snowfall />

      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-amber-500/20 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border-2 border-amber-400 flex items-center justify-center font-serif text-amber-400 font-bold text-lg">
              Z
            </div>
            <span className="tracking-[0.28em] font-light text-lg text-white">
              ZAVERO
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs tracking-[0.2em] text-gray-300 uppercase">
            <a href="#collection" className="hover:text-amber-400 transition">
              {t.navCollection}
            </a>
            <a href="#why-us" className="hover:text-amber-400 transition">
              {t.navWhy}
            </a>
            <a href="#visit" className="hover:text-amber-400 transition">
              {t.navVisit}
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Language Toggle Button */}
            <button
              onClick={() => setLang(lang === 'en' ? 'si' : 'en')}
              className="flex items-center gap-1.5 bg-[#161616] border border-gray-700 hover:border-amber-400 text-gray-200 px-3 py-1.5 rounded-full text-xs font-semibold transition"
            >
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              {lang === 'en' ? 'සිංහල' : 'English'}
            </button>

            <button
              onClick={() => {
                setPinError('');
                setPinInput('');
                setShowLoginModal(true);
              }}
              className="flex items-center gap-1.5 border border-amber-400/50 hover:bg-amber-400 hover:text-black text-amber-400 px-3.5 py-1.5 rounded-full text-xs font-semibold transition"
            >
              <Lock className="w-3.5 h-3.5" /> {t.staffPos}
            </button>
          </div>
        </div>
      </nav>

      {/* Luxury Hero Section */}
      <section className="relative py-24 px-6 text-center border-b border-amber-500/15 bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.12),_transparent_65%)]">
        <div className="max-w-3xl mx-auto flex flex-col items-center">
          <div className="w-20 h-20 rounded-full border-2 border-amber-400/80 flex items-center justify-center mb-7 shadow-[0_0_35px_rgba(251,191,36,0.2)]">
            <span className="font-serif text-4xl text-amber-400">Z</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-light tracking-[0.32em] text-amber-400 mb-3">
            ZAVERO
          </h1>
          <p className="text-sm sm:text-base tracking-[0.45em] text-gray-300 uppercase mb-2">
            FASHION
          </p>
          <p className="text-xs tracking-[0.3em] text-amber-400/80 uppercase mb-8">
            {t.tagline}
          </p>

          <p className="text-gray-400 text-sm sm:text-base max-w-xl leading-relaxed mb-10">
            {t.heroDesc}
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="#collection"
              className="bg-amber-400 hover:bg-amber-300 text-black font-bold tracking-[0.15em] text-xs uppercase px-7 py-3.5 rounded transition shadow-lg shadow-amber-400/20"
            >
              {t.viewCollection}
            </a>
            <a
              href="#visit"
              className="border border-amber-400/70 hover:bg-amber-400/10 text-amber-400 font-bold tracking-[0.15em] text-xs uppercase px-7 py-3.5 rounded transition"
            >
              {t.findShop}
            </a>
          </div>
        </div>
      </section>

      {/* Live Inventory Collection Section */}
      <section id="collection" className="max-w-7xl mx-auto py-20 px-6">
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.3em] text-amber-400 uppercase mb-2">
            {t.inStore}
          </p>
          <h2 className="text-3xl font-light tracking-[0.18em] text-white uppercase">
            {t.ourCollection}
          </h2>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs tracking-wider uppercase transition ${
                selectedCategory === cat
                  ? 'bg-amber-400 text-black font-bold'
                  : 'bg-[#141414] border border-gray-800 text-gray-400 hover:border-amber-400/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-16 bg-[#121212] border border-gray-800/80 rounded-2xl">
            <ShoppingBag className="w-10 h-10 text-amber-400/60 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">{t.emptyCat}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <ProductCard
                key={item._id}
                item={item}
                t={t}
                onWhatsAppOrder={handleWhatsAppOrder}
              />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Us Section */}
      <section
        id="why-us"
        className="border-y border-amber-500/15 bg-[#0e0e0e] py-16 px-6"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="p-6">
            <Sparkles className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <h3 className="text-sm font-bold tracking-[0.2em] uppercase text-white mb-2">
              {t.why1Title}
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">{t.why1Desc}</p>
          </div>
          <div className="p-6">
            <ShieldCheck className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <h3 className="text-sm font-bold tracking-[0.2em] uppercase text-white mb-2">
              {t.why2Title}
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">{t.why2Desc}</p>
          </div>
          <div className="p-6">
            <Clock className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <h3 className="text-sm font-bold tracking-[0.2em] uppercase text-white mb-2">
              {t.why3Title}
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">{t.why3Desc}</p>
          </div>
        </div>
      </section>

      {/* Visit The Shop Section */}
      <section id="visit" className="max-w-5xl mx-auto py-20 px-6 text-center">
        <p className="text-xs tracking-[0.3em] text-amber-400 uppercase mb-2">
          {t.locContact}
        </p>
        <h2 className="text-3xl font-light tracking-[0.18em] text-white uppercase mb-8">
          {t.visitStore}
        </h2>

        <div className="bg-[#121212] border border-amber-500/25 rounded-2xl p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center text-left">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-white">{t.addressTitle}</h4>
                <p className="text-sm text-gray-400">
                  Amandoluwa Road, Awariyawatta
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-white">{t.phoneTitle}</h4>
                <p className="text-sm text-gray-400">076 373 7001</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-white">{t.hoursTitle}</h4>
                <p className="text-sm text-gray-400">{t.hoursVal}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href="tel:0763737001"
              className="w-full bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs tracking-[0.15em] uppercase py-3.5 rounded-xl text-center transition"
            >
              {t.callNow}
            </a>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Amandoluwa+Road+Awariyawatta"
              target="_blank"
              rel="noreferrer"
              className="w-full border border-amber-400/60 hover:bg-amber-400/10 text-amber-400 font-bold text-xs tracking-[0.15em] uppercase py-3.5 rounded-xl text-center transition"
            >
              {t.openMaps}
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-900 py-8 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} ZAVERO FASHION — Define Your Style. All
        Rights Reserved.
      </footer>

      {/* Floating WhatsApp Button */}
      <button
        onClick={() => handleWhatsAppOrder(null)}
        className="fixed bottom-6 right-6 z-40 bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-4 py-3 rounded-full shadow-xl flex items-center gap-2 text-xs transition"
      >
        <MessageCircle className="w-5 h-5" /> WhatsApp us
      </button>

      {/* Owner / Staff POS Password Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50">
          <div className="bg-[#141414] border border-amber-400/40 rounded-2xl max-w-sm w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <Lock className="w-4 h-4" /> Owner / Staff Access
              </h3>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-400 mb-4">
              Photos Upload කිරීමට, Stock පාලනයට සහ POS බිල්පත් සඳහා අයිතිකරුගේ
              රහස් අංකය ඇතුළත් කරන්න.
            </p>
            <form onSubmit={handlePinSubmit} className="space-y-3">
              <input
                type="password"
                autoFocus
                placeholder="Enter Owner Password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-gray-700 rounded-xl px-4 py-2.5 text-center text-base tracking-widest text-white focus:outline-none focus:border-amber-400"
              />
              {pinError && (
                <p className="text-xs text-rose-400 text-center">{pinError}</p>
              )}
              <button
                type="submit"
                disabled={isVerifying}
                className="w-full bg-amber-400 hover:bg-amber-300 disabled:bg-gray-700 text-black font-bold py-2.5 rounded-xl text-sm transition"
              >
                {isVerifying ? 'Checking...' : 'Unlock Owner Panel'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}