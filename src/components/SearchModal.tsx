import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { PRODUCTS, CATEGORIES } from '../data/products';
import { formatINR } from '../lib/currency';
import { Search, X, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';

export const SearchModal: React.FC = () => {
  const { 
    isSearchOpen, 
    setIsSearchOpen, 
    setSelectedProduct, 
    setActiveTab, 
    setSelectedCategory 
  } = useApp();
  
  const [localQuery, setLocalQuery] = useState('');

  const trendingTags = ['Retro High', 'Heavyweight Hoodie', 'Cargo Pants', 'V2 Runner', 'Cold Brew', 'Bone White'];

  const results = useMemo(() => {
    if (!localQuery.trim()) return [];
    const q = localQuery.toLowerCase();
    return PRODUCTS.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }, [localQuery]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col animate-in fade-in">
      {/* Header with Search Input */}
      <div className="p-4 bg-zinc-950 border-b border-zinc-800">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search kicks, streetwear, accessories..."
              autoFocus
              className="w-full pl-10 pr-9 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500 transition-colors"
            />
            {localQuery && (
              <button
                onClick={() => setLocalQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setIsSearchOpen(false)}
            className="text-xs font-semibold text-zinc-400 hover:text-white py-2 px-2"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* Body Content */}
      <div className="flex-1 overflow-y-auto p-4 max-w-lg mx-auto w-full">
        {localQuery.trim() === '' ? (
          <div className="space-y-6">
            {/* Trending tags */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">
                <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
                <span>Trending Searches</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {trendingTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setLocalQuery(tag)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Categories */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                <span>Browse Categories</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.filter(c => c.id !== 'all').map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setActiveTab('catalog');
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/60 hover:bg-zinc-800/80 border border-zinc-800/60 text-left transition-colors cursor-pointer group"
                  >
                    <span className="text-sm font-semibold text-zinc-200 group-hover:text-orange-400 transition-colors">
                      {cat.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs font-medium text-zinc-400">
              Found {results.length} item{results.length === 1 ? '' : 's'} for "{localQuery}"
            </div>

            {results.length === 0 ? (
              <div className="text-center py-12 text-zinc-500">
                <p className="text-sm">No matches found for "{localQuery}"</p>
                <p className="text-xs mt-1">Try checking for typos or searching for sneakers, hoodie, or cargo.</p>
              </div>
            ) : (
              results.map((product) => (
                <div
                  key={product.id}
                  onClick={() => {
                    setSelectedProduct(product);
                    setIsSearchOpen(false);
                  }}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800/60 hover:border-orange-500/40 cursor-pointer transition-all group"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover bg-zinc-950 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold tracking-wider text-orange-500 uppercase">
                      {product.brand}
                    </span>
                    <h4 className="text-sm font-semibold text-zinc-100 truncate group-hover:text-orange-400 transition-colors">
                      {product.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-bold text-white">{formatINR(product.price)}</span>
                      {product.originalPrice && (
                        <span className="text-xs text-zinc-500 line-through">
                          {formatINR(product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-orange-400 mr-2 shrink-0 transition-colors" />
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
