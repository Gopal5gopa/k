import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { PRODUCTS, CATEGORIES } from '../data/products';
import { Product } from '../types';
import { formatINR } from '../lib/currency';
import { 
  Search, 
  SlidersHorizontal, 
  Heart, 
  Plus, 
  Star, 
  X, 
  ArrowUpDown,
  Check,
  Zap
} from 'lucide-react';

export const CatalogScreen: React.FC = () => {
  const { 
    setSelectedProduct, 
    addToCart, 
    buyNow,
    toggleWishlist, 
    isWishlisted,
    selectedCategory,
    setSelectedCategory,
    t
  } = useApp();

  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Extract unique brands
  const brands = useMemo(() => {
    const set = new Set(PRODUCTS.map(p => p.brand));
    return ['all', ...Array.from(set)];
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...PRODUCTS];

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Search query
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    // Brand filter
    if (selectedBrand !== 'all') {
      result = result.filter(p => p.brand === selectedBrand);
    }

    // Stock filter
    if (onlyInStock) {
      result = result.filter(p => p.inStock);
    }

    // Sorting
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [selectedCategory, query, selectedBrand, onlyInStock, sortBy]);

  const activeFilterCount = (selectedBrand !== 'all' ? 1 : 0) + (onlyInStock ? 1 : 0);

  return (
    <div className="pb-24 pt-2 space-y-4 px-4">
      {/* Search and Filter Row */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search catalog..."
            className="w-full pl-9 pr-8 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500 transition-colors"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Drawer Toggle */}
        <button
          onClick={() => setIsFilterDrawerOpen(prev => !prev)}
          className={`p-2.5 rounded-xl border flex items-center justify-center cursor-pointer transition-colors relative ${
            isFilterDrawerOpen || activeFilterCount > 0 
              ? 'bg-orange-600/20 border-orange-500/50 text-orange-400' 
              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
          }`}
          title="Filter and Sort"
        >
          <SlidersHorizontal className="w-4 h-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-500 text-white text-[9px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Category Horizontal Filter Bar */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`py-1.5 px-3 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                isSelected 
                  ? 'bg-white text-zinc-950 font-bold shadow' 
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Filter Drawer Accordion */}
      {isFilterDrawerOpen && (
        <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Filter & Sort
            </span>
            <button
              onClick={() => {
                setSelectedBrand('all');
                setOnlyInStock(false);
                setSortBy('featured');
              }}
              className="text-[11px] text-orange-400 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
              Sort By
            </label>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {[
                { id: 'featured', label: 'Featured Drops' },
                { id: 'price-asc', label: 'Price: Low to High' },
                { id: 'price-desc', label: 'Price: High to Low' },
                { id: 'rating', label: 'Customer Rating' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setSortBy(opt.id as any)}
                  className={`py-2 px-2.5 rounded-lg text-left font-medium border transition-colors cursor-pointer ${
                    sortBy === opt.id 
                      ? 'bg-orange-600/20 border-orange-500/60 text-orange-400 font-semibold' 
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Brand Filter */}
          <div>
            <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
              Brand / Collection
            </label>
            <div className="flex flex-wrap gap-1.5">
              {brands.map((brand) => (
                <button
                  key={brand}
                  onClick={() => setSelectedBrand(brand)}
                  className={`py-1 px-2.5 rounded-md text-xs font-medium capitalize border transition-colors cursor-pointer ${
                    selectedBrand === brand 
                      ? 'bg-white text-zinc-950 border-white font-bold' 
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  {brand === 'all' ? 'All Brands' : brand}
                </button>
              ))}
            </div>
          </div>

          {/* In Stock toggle */}
          <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
            <span className="text-xs text-zinc-300 font-medium">In-Stock Only</span>
            <button
              onClick={() => setOnlyInStock(!onlyInStock)}
              className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                onlyInStock ? 'bg-orange-600' : 'bg-zinc-800'
              }`}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-0.5 ${
                onlyInStock ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>
        </div>
      )}

      {/* Products Count Header */}
      <div className="flex items-center justify-between text-xs text-zinc-400 pt-1">
        <span>Showing {filteredProducts.length} items</span>
        {activeFilterCount > 0 && (
          <span className="text-orange-400 font-semibold">Active filters applied</span>
        )}
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 text-zinc-500 space-y-3">
          <p className="text-sm font-semibold">No products match your criteria</p>
          <button
            onClick={() => {
              setQuery('');
              setSelectedCategory('all');
              setSelectedBrand('all');
              setOnlyInStock(false);
            }}
            className="py-2 px-4 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white font-bold hover:bg-zinc-800 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          {filteredProducts.map((product) => {
            const isFav = isWishlisted(product.id);

            return (
              <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className="group relative flex flex-col justify-between bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800/80 hover:border-orange-500/50 rounded-xl sm:rounded-2xl overflow-hidden p-2 sm:p-3 transition-all duration-200 cursor-pointer shadow-lg select-none hover:-translate-y-0.5"
              >
                {/* Image & Badges */}
                <div className="relative aspect-square w-full rounded-lg sm:rounded-xl bg-zinc-950 overflow-hidden mb-2">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />

                  {/* Badge */}
                  {product.badge && (
                    <div className="absolute top-1.5 left-1.5 px-1.5 sm:px-2 py-0.5 rounded text-[8px] sm:text-[9px] font-black uppercase tracking-wider bg-orange-600 text-white shadow z-10">
                      {product.badge}
                    </div>
                  )}

                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    className={`absolute top-1.5 right-1.5 p-1 sm:p-1.5 rounded-full bg-black/60 backdrop-blur-sm transition-all cursor-pointer z-10 ${
                      isFav ? 'text-rose-500 scale-110' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500' : ''}`} />
                  </button>
                </div>

                {/* Info Container with Equal Height Alignment */}
                <div className="flex-1 flex flex-col justify-between px-0.5">
                  <div>
                    <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-zinc-400 mb-0.5">
                      <span className="font-bold text-orange-400 uppercase tracking-wider truncate max-w-[100px] sm:max-w-[140px]">{product.brand}</span>
                      <div className="flex items-center gap-0.5 text-amber-400 font-bold shrink-0">
                        <Star className="w-2.5 h-2.5 fill-amber-400" />
                        <span>{product.rating}</span>
                      </div>
                    </div>

                    <h3 className="text-xs sm:text-sm font-extrabold text-zinc-100 line-clamp-2 leading-snug group-hover:text-orange-400 transition-colors min-h-[2rem]">
                      {product.title}
                    </h3>
                  </div>

                  <div className="mt-2 pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-1">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xs sm:text-base font-black text-white">
                          {formatINR(product.price)}
                        </span>
                        {product.originalPrice && (
                          <span className="text-[9px] sm:text-[11px] text-zinc-500 line-through truncate">
                            {formatINR(product.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product);
                        }}
                        className="py-1 px-1.5 sm:px-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/70 text-[10px] font-bold flex items-center gap-0.5 shadow-sm transition-all cursor-pointer active:scale-95"
                        title={t('addToBag')}
                      >
                        <Plus className="w-3 h-3 text-orange-400" />
                        <span>{t('bag')}</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          buyNow(product);
                        }}
                        className="py-1 px-2 sm:px-2.5 rounded-lg bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white text-[10px] sm:text-xs font-black flex items-center gap-0.5 shadow-md shadow-orange-600/30 transition-all cursor-pointer active:scale-95 whitespace-nowrap"
                        title={t('buyNow')}
                      >
                        <Zap className="w-3 h-3 fill-amber-300 text-amber-300" />
                        <span>{t('buyNow')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
