import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { MOCK_REVIEWS } from '../data/products';
import { formatINR } from '../lib/currency';
import { 
  ArrowLeft, 
  Heart, 
  Share2, 
  Star, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Check, 
  ShoppingBag,
  Info,
  Zap
} from 'lucide-react';

interface Props {
  product: Product;
  onClose: () => void;
}

export const ProductDetailScreen: React.FC<Props> = ({ product, onClose }) => {
  const { 
    addToCart, 
    buyNow,
    toggleWishlist, 
    isWishlisted, 
    showToast,
    setActiveTab,
    t
  } = useApp();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | number>(product.sizes[0] || 'Standard');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || 'Standard');
  const [activeTab, setDetailTab] = useState<'details' | 'specs' | 'reviews'>('details');

  const images = product.images && product.images.length > 0 ? product.images : [product.imageUrl];
  const isFav = isWishlisted(product.id);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: `Check out ${product.title} on KICKCULTURE!`,
          url: window.location.href
        });
      } catch (e) {
        // Share cancelled
      }
    } else {
      navigator.clipboard?.writeText(window.location.href);
      showToast('Product link copied to clipboard!', 'info');
    }
  };

  const handleAddToCart = () => {
    addToCart(product, selectedSize, selectedColor, 1);
  };

  const handleBuyNow = () => {
    buyNow(product, selectedSize, selectedColor, 1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col overflow-y-auto animate-in fade-in">
      {/* Top Floating App Bar */}
      <div className="sticky top-0 z-20 flex items-center justify-between p-4 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/60 max-w-lg mx-auto w-full">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          {product.brand}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => toggleWishlist(product.id)}
            className={`p-2 rounded-full bg-zinc-900 border border-zinc-800 cursor-pointer transition-all ${
              isFav ? 'text-rose-500 scale-110' : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500' : ''}`} />
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto w-full pb-28">
        {/* Main Image Gallery */}
        <div className="relative bg-zinc-900 overflow-hidden aspect-square">
          <img
            src={images[activeImageIndex] || product.imageUrl}
            alt={product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-all duration-300"
          />

          {product.badge && (
            <div className="absolute top-4 left-4 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-orange-600 text-white shadow-lg shadow-orange-600/30">
              {product.badge}
            </div>
          )}

          {/* Dots Indicator */}
          {images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 p-1.5 rounded-full bg-black/60 backdrop-blur-sm">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeImageIndex === idx ? 'w-5 bg-orange-500' : 'w-1.5 bg-zinc-500'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Thumbnail Selector */}
        {images.length > 1 && (
          <div className="flex gap-2 p-3 overflow-x-auto no-scrollbar border-b border-zinc-900">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                  activeImageIndex === idx ? 'border-orange-500 scale-105' : 'border-zinc-800 opacity-60'
                }`}
              >
                <img 
                  src={img} 
                  alt="thumbnail" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover" 
                />
              </button>
            ))}
          </div>
        )}

        {/* Details Section */}
        <div className="p-4 space-y-5">
          {/* Title & Price */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-500">
                {product.brand}
              </span>
              <div className="flex items-center gap-1 text-xs text-amber-400 font-semibold bg-amber-400/10 px-2 py-0.5 rounded-md">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>{product.rating}</span>
                <span className="text-zinc-500">({product.reviewsCount})</span>
              </div>
            </div>

            <h1 className="text-xl font-extrabold text-white mt-1 leading-snug">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-2.5 mt-2">
              <span className="text-2xl font-black text-white">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-sm text-zinc-500 line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="text-xs font-bold text-emerald-400">
                    Save {formatINR(product.originalPrice - product.price)} (
                    {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%)
                  </span>
                </>
              )}
            </div>
            {product.badge === 'BUNDLE' && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-300 text-xs font-bold">
                <span>✦ Single Total Price: All 10 Essential Items Included</span>
              </div>
            )}
          </div>

          {/* Bundle Items Breakdown (All 10 Items Collected in One Photo Pack) */}
          {(product.id === 'prod-bundle-10-items' || product.badge === 'BUNDLE') && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/40 via-zinc-900 to-zinc-950 border border-orange-500/40 space-y-3">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-orange-600/20 border border-orange-500/40 flex items-center justify-center text-orange-400 font-black text-xs">
                    10
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white uppercase tracking-wider">
                      All 10 Items Collected in This Single Pack
                    </h3>
                    <p className="text-[10px] text-zinc-400">
                      Single consolidated price • Sourced directly from village growers
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  SAVE ₹500
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {[
                  { name: 'Green Gram', qty: '1 kg Whole Moong Dal', icon: '🌾' },
                  { name: 'Green Peas', qty: '500g Farm Sweet Peas', icon: '🟢' },
                  { name: 'Chickpea', qty: '1 kg Desi Kabuli Chana', icon: '🥣' },
                  { name: 'Lentils', qty: '1 kg Red Masoor Dal', icon: '🍲' },
                  { name: 'Cooking Oil', qty: '1 Litre Wood-Pressed Bottle', icon: '🫒' },
                  { name: 'Flat Beans', qty: '500g Fresh Broad Beans', icon: '🫛' },
                  { name: 'Turmeric', qty: '250g Stone-Ground Haldi', icon: '🟡' },
                  { name: 'Cinnamon', qty: '100g Ceylon Dalchini Bark', icon: '🪵' },
                  { name: 'Pepper', qty: '150g Malabar Peppercorns', icon: '⚫' },
                  { name: 'Chili Powder', qty: '250g Byadgi Red Mirch', icon: '🌶️' }
                ].map((item, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-800 flex items-center gap-2">
                    <span className="text-base">{item.icon}</span>
                    <div className="min-w-0">
                      <span className="font-bold text-white block truncate leading-tight">{item.name}</span>
                      <span className="text-[9px] text-zinc-400 block truncate">{item.qty}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-2.5 rounded-xl bg-orange-950/40 border border-orange-500/40 flex items-center justify-between text-xs">
                <span className="text-zinc-200 font-semibold">Single Total Pack Price:</span>
                <span className="text-base font-black text-orange-400 font-mono">{formatINR(product.price)}</span>
              </div>
            </div>
          )}

          {/* Colorway Selection */}
          {product.colors && product.colors.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-zinc-300">Select Colorway</span>
                <span className="text-zinc-400 font-medium">{selectedColor}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((color) => {
                  const isSelected = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color.name)}
                      title={color.name}
                      className={`relative w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center cursor-pointer ${
                        isSelected ? 'border-orange-500 ring-2 ring-orange-500/40 scale-110' : 'border-zinc-700 hover:border-zinc-500'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    >
                      {isSelected && (
                        <Check className={`w-3.5 h-3.5 ${color.hex === '#f4f4f5' || color.hex === '#fafaf9' || color.hex === '#ffffff' ? 'text-black' : 'text-white'}`} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size / Pack Selection */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-zinc-300">
                  {product.category === 'food' || product.badge === 'BUNDLE' ? 'Select Pack Weight' : 'Select Size'}
                </span>
                {product.category !== 'food' && product.badge !== 'BUNDLE' && (
                  <span className="text-orange-400 text-[11px] cursor-pointer hover:underline">
                    Size Guide
                  </span>
                )}
              </div>
              <div className={`grid ${product.sizes.length <= 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-4'} gap-2`}>
                {product.sizes.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-2 px-2.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer text-center ${
                        isSelected 
                          ? 'bg-orange-600 text-white border-orange-500 shadow-md shadow-orange-600/30' 
                          : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Value props banner */}
          <div className="grid grid-cols-3 gap-2 py-3 px-2 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-[11px]">
            <div className="flex flex-col items-center text-center gap-1 text-zinc-300">
              <Truck className="w-4 h-4 text-orange-400" />
              <span>Fast 2-Day Delivery</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1 text-zinc-300 border-x border-zinc-800 px-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Authentic</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1 text-zinc-300">
              <RotateCcw className="w-4 h-4 text-blue-400" />
              <span>Free 30-Day Returns</span>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="border-t border-zinc-800 pt-4">
            <div className="flex border-b border-zinc-800 mb-3">
              {(['details', 'specs', 'reviews'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setDetailTab(tab)}
                  className={`pb-2.5 px-3 text-xs font-bold capitalize transition-colors cursor-pointer border-b-2 -mb-px ${
                    activeTab === tab 
                      ? 'border-orange-500 text-white' 
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'details' && (
              <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
                <p>{product.description}</p>
                {product.details && (
                  <ul className="space-y-1.5 list-disc pl-4 text-zinc-400">
                    {product.details.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="divide-y divide-zinc-800/80 text-xs">
                {product.specs ? (
                  Object.entries(product.specs).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 text-zinc-300">
                      <span className="text-zinc-500">{key}</span>
                      <span className="font-semibold text-white">{value}</span>
                    </div>
                  ))
                ) : (
                  <div className="py-2 text-zinc-400">Standard specifications apply.</div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-3">
                {MOCK_REVIEWS.map((rev) => (
                  <div key={rev.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800/80 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {rev.avatar && (
                          <img 
                            src={rev.avatar} 
                            alt={rev.author} 
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-full object-cover" 
                          />
                        )}
                        <span className="text-xs font-bold text-white">{rev.author}</span>
                        {rev.verified && (
                          <span className="text-[10px] text-emerald-400 flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5" /> Verified
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-500">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-zinc-300 leading-normal">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 p-3 bg-zinc-950/95 backdrop-blur-lg border-t border-zinc-800/80 max-w-lg mx-auto">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="pl-1 pr-1 shrink-0">
            <span className="text-[10px] uppercase font-bold text-zinc-400 block leading-tight">Total Price</span>
            <span className="text-base sm:text-lg font-black text-white leading-none">{formatINR(product.price)}</span>
          </div>

          {/* Add to Bag (Only adds to cart, does NOT start checkout) */}
          <button
            onClick={handleAddToCart}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
            title="Add to Cart only"
          >
            <ShoppingBag className="w-4 h-4 text-orange-400" />
            <span>{t('addToBag')}</span>
          </button>

          {/* Buy Now (Directly proceeds to Checkout screen) */}
          <button
            onClick={handleBuyNow}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-extrabold text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer active:scale-95"
            title="Buy Now and proceed directly to Checkout"
          >
            <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
            <span>{t('buyNow')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
