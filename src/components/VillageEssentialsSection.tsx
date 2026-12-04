import React, { useState, useMemo, useRef } from 'react';
import { 
  VILLAGE_25_PRODUCTS, 
  VillageProductItem, 
  villageItemToProduct 
} from '../data/villageEssentials';
import { formatINR } from '../lib/currency';
import { useApp } from '../context/AppContext';
import { 
  Sparkles, 
  Plus, 
  Star, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  LayoutGrid, 
  SlidersHorizontal,
  Check,
  ShieldCheck,
  Truck,
  Leaf,
  Zap
} from 'lucide-react';

export const VillageEssentialsSection: React.FC = () => {
  const { addToCart, buyNow, setSelectedProduct, t } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'rice' | 'vegetables' | 'essentials'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'carousel'>('grid');
  const [addedItemId, setAddedItemId] = useState<string | null>(null);

  const carouselRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(() => {
    return VILLAGE_25_PRODUCTS.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch = 
        searchQuery.trim() === '' ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.badge.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    return {
      all: VILLAGE_25_PRODUCTS.length,
      rice: VILLAGE_25_PRODUCTS.filter(i => i.category === 'rice').length,
      vegetables: VILLAGE_25_PRODUCTS.filter(i => i.category === 'vegetables').length,
      essentials: VILLAGE_25_PRODUCTS.filter(i => i.category === 'essentials').length
    };
  }, []);

  const handleQuickAdd = (e: React.MouseEvent, item: VillageProductItem) => {
    e.stopPropagation();
    const product = villageItemToProduct(item);
    addToCart(product);
    setAddedItemId(item.id);
    setTimeout(() => {
      setAddedItemId(null);
    }, 1500);
  };

  const handleBuyNow = (e: React.MouseEvent, item: VillageProductItem) => {
    e.stopPropagation();
    const product = villageItemToProduct(item);
    buyNow(product);
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = 320;
      carouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section className="space-y-4 px-4 pt-4 pb-2">
      {/* Section Header */}
      <div className="bg-gradient-to-br from-amber-950/40 via-zinc-900 to-zinc-950 p-4 sm:p-6 rounded-3xl border border-orange-500/30 shadow-2xl relative overflow-hidden">
        {/* Subtle Decorative Background Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-amber-600/10 rounded-full blur-2xl pointer-events-none -ml-20 -mb-20" />

        <div className="relative z-10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-500/20 text-orange-400 border border-orange-500/40 flex items-center gap-1">
                  <Leaf className="w-3 h-3 text-emerald-400" />
                  <span>28 Authentic Village Products</span>
                </span>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  Direct Farm Sourced
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1.5 flex items-center gap-2">
                <span>Village Rice, Fresh Veggies & Daily Essentials</span>
              </h2>

              <p className="text-xs text-zinc-300 max-w-2xl leading-relaxed mt-1">
                Explore our complete collection of 28 farm-fresh staples. Each item is harvested from rural growers with transparent pricing, zero polish, and no middlemen.
              </p>
            </div>

            {/* View Mode Toggle: Grid vs Carousel */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto bg-black/60 backdrop-blur-md p-1 rounded-xl border border-zinc-800">
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
                title="Grid Layout"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid View</span>
              </button>

              <button
                onClick={() => setViewMode('carousel')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'carousel'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
                title="Slider / Carousel Layout"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Slider View</span>
              </button>
            </div>
          </div>

          {/* Search & Category Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-2 border-t border-zinc-800/80">
            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {[
                { id: 'all', label: t('all'), count: categoryCounts.all },
                { id: 'rice', label: t('riceAndGrains'), count: categoryCounts.rice },
                { id: 'vegetables', label: t('freshVegetables'), count: categoryCounts.vegetables },
                { id: 'essentials', label: t('dailyEssentials'), count: categoryCounts.essentials }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id as any)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                    selectedCategory === tab.id
                      ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                      : 'bg-zinc-900/90 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    selectedCategory === tab.id ? 'bg-orange-700 text-white' : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Quick Search Input */}
            <div className="relative min-w-[220px] sm:min-w-[260px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search 28 village items (e.g. rice, okra, oil)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-orange-500 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Carousel Navigation Header (Only in Carousel View) */}
      {viewMode === 'carousel' && (
        <div className="flex items-center justify-between px-1">
          <div className="text-xs text-zinc-400 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span>Showing {filteredItems.length} products • Swipe or use arrows</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => scrollCarousel('left')}
              aria-label="Scroll left"
              className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 transition-all cursor-pointer active:scale-95 shadow-md"
              title="Previous Items"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollCarousel('right')}
              aria-label="Scroll right"
              className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 transition-all cursor-pointer active:scale-95 shadow-md"
              title="Next Items"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Product Display: Grid or Carousel View */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12 bg-zinc-900/40 rounded-2xl border border-zinc-800 p-6 space-y-2">
          <p className="text-zinc-400 text-sm font-semibold">No village products match "{searchQuery}"</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="text-xs font-bold text-orange-400 hover:underline cursor-pointer"
          >
            Clear Filters & View All 28 Products
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Mobile-optimized Grid Layout: 2 columns on mobile, 3 on md, 4 on lg/xl */
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {filteredItems.map((item) => (
            <ProductCard
              key={item.id}
              item={item}
              isAdded={addedItemId === item.id}
              onQuickAdd={(e) => handleQuickAdd(e, item)}
              onBuyNow={(e) => handleBuyNow(e, item)}
              onSelect={() => setSelectedProduct(villageItemToProduct(item))}
            />
          ))}
        </div>
      ) : (
        /* Carousel / Slider Layout: Smooth horizontal scrolling properly scaled on mobile */
        <div
          ref={carouselRef}
          className="flex gap-2.5 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth py-1 snap-x"
        >
          {filteredItems.map((item) => (
            <div key={item.id} className="w-[165px] sm:w-[240px] shrink-0 snap-start">
              <ProductCard
                item={item}
                isAdded={addedItemId === item.id}
                onQuickAdd={(e) => handleQuickAdd(e, item)}
                onBuyNow={(e) => handleBuyNow(e, item)}
                onSelect={() => setSelectedProduct(villageItemToProduct(item))}
              />
            </div>
          ))}
        </div>
      )}

      {/* Value Proposition Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
        <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800/80">
          <div className="w-8 h-8 rounded-xl bg-orange-600/20 text-orange-400 flex items-center justify-center shrink-0">
            <Leaf className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">100% Unadulterated Produce</div>
            <div className="text-[10px] text-zinc-400">Chemical-free, zero polishing agents</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800/80">
          <div className="w-8 h-8 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Transparent Village Pricing</div>
            <div className="text-[10px] text-zinc-400">Fair value directly credited to growers</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800/80">
          <div className="w-8 h-8 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Aroma-Locked Packaging</div>
            <div className="text-[10px] text-zinc-400">Daily sunrise harvest dispatch in jute</div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface ProductCardProps {
  item: VillageProductItem;
  isAdded: boolean;
  onQuickAdd: (e: React.MouseEvent) => void;
  onBuyNow: (e: React.MouseEvent) => void;
  onSelect: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ item, isAdded, onQuickAdd, onBuyNow, onSelect }) => {
  const { t } = useApp();
  return (
    <div
      onClick={onSelect}
      className="group relative rounded-xl sm:rounded-2xl bg-zinc-900/90 border border-zinc-800/90 hover:border-orange-500/60 p-2 sm:p-3 flex flex-col justify-between transition-all duration-300 shadow-xl cursor-pointer hover:-translate-y-0.5 select-none"
    >
      <div>
        {/* Product Image with Explicit Image Name & Price Label Overlay */}
        <div className="relative aspect-square w-full rounded-lg sm:rounded-xl overflow-hidden bg-zinc-950 mb-2 sm:mb-2.5">
          <img
            src={item.imageUrl}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Top Floating Badge & Unit Spec */}
          <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1 z-10 pointer-events-none">
            <span className={`px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-black uppercase tracking-wider backdrop-blur-md border shadow pointer-events-auto ${item.badgeColor}`}>
              {item.badge}
            </span>

            <span className="px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-bold bg-black/80 backdrop-blur-md text-zinc-200 border border-zinc-700/60 shadow pointer-events-auto">
              {item.unit}
            </span>
          </div>
        </div>

        {/* Detailed Item Meta Under Image */}
        <div className="space-y-1 px-0.5">
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-zinc-400">
            <span className="truncate max-w-[85px] sm:max-w-[130px] text-orange-400/90 font-semibold">{item.origin}</span>
            <div className="flex items-center gap-0.5 text-amber-400 shrink-0 font-bold">
              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
              <span>{item.rating.toFixed(1)}</span>
            </div>
          </div>

          <h3 className="text-xs sm:text-sm font-extrabold text-zinc-100 group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug min-h-[2rem]">
            {item.name}
          </h3>

          <p className="text-[10px] sm:text-[11px] text-zinc-400 line-clamp-1 leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      {/* Bottom Pricing & Quick Bag Action */}
      <div className="mt-2 pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-1 px-0.5">
        <div className="min-w-0">
          <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-zinc-500 font-bold block leading-none mb-0.5">
            {t('farmPrice')}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-xs sm:text-base font-black text-white">{formatINR(item.price)}</span>
            {item.originalPrice && (
              <span className="text-[9px] sm:text-[11px] text-zinc-500 line-through truncate">{formatINR(item.originalPrice)}</span>
            )}
          </div>
          {item.originalPrice && (
            <span className="text-[8px] sm:text-[9px] text-emerald-400 font-bold block truncate">
              {t('save')} {formatINR(item.originalPrice - item.price)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onQuickAdd}
            className={`py-1 px-1.5 sm:px-2 rounded-lg text-[10px] font-bold flex items-center gap-0.5 shadow-sm transition-all cursor-pointer active:scale-95 ${
              isAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/70'
            }`}
            title="Add to shopping bag only"
          >
            {isAdded ? (
              <>
                <Check className="w-3 h-3 text-white" />
                <span className="hidden xs:inline">{t('added')}</span>
              </>
            ) : (
              <>
                <Plus className="w-3 h-3 text-orange-400" />
                <span>{t('bag')}</span>
              </>
            )}
          </button>

          <button
            onClick={onBuyNow}
            className="py-1 px-2 sm:px-2.5 rounded-lg bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white text-[10px] sm:text-xs font-black flex items-center gap-0.5 shadow-md shadow-orange-600/30 transition-all cursor-pointer active:scale-95 whitespace-nowrap"
            title="Buy Now (Proceed directly to Checkout)"
          >
            <Zap className="w-3 h-3 fill-amber-300 text-amber-300" />
            <span>{t('buyNow')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
