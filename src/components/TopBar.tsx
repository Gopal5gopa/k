import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Heart, MapPin, Smartphone, Monitor, Globe } from 'lucide-react';
import { DOMAIN_NAME } from '../lib/currency';
import { LanguageSelectorModal } from './LanguageSelectorModal';

export const TopBar: React.FC = () => {
  const { 
    setIsSearchOpen, 
    wishlist, 
    setActiveTab, 
    isMobileFrame, 
    toggleMobileFrame,
    user,
    openAuthModal,
    language,
    supportedLanguages,
    t
  } = useApp();

  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const currentLangObj = supportedLanguages.find(l => l.code === language) || supportedLanguages[0];

  return (
    <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 px-4 py-3">
      {/* Domain badge ticker on top */}
      <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-zinc-900 text-[10px] text-zinc-400">
        <div className="flex items-center gap-1.5">
          <Globe className="w-3 h-3 text-orange-400" />
          <span className="font-mono text-zinc-300 font-bold tracking-tight">{DOMAIN_NAME}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
        </div>
        <div className="text-zinc-500 flex items-center gap-1">
          <span className="text-orange-400 font-medium hidden sm:inline">Hub: Ramapura, Chamarajanagar</span>
          <span className="text-zinc-700 hidden sm:inline">•</span>
          <span>Prices in INR (₹)</span>
          <span className="text-zinc-700">•</span>
          <span className="text-emerald-400 font-semibold">{t('track')}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand & Location */}
        <div className="flex items-center gap-2 min-w-0">
          <button 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer focus:outline-none min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 via-amber-500 to-yellow-500 flex items-center justify-center font-black text-white text-base tracking-tighter shadow-md shadow-orange-500/25 group-hover:scale-105 transition-transform shrink-0">
              KV
            </div>
            <div className="min-w-0">
              <div className="font-black tracking-tight text-white text-base leading-none flex items-center gap-1 truncate">
                KUKU<span className="text-orange-500">VILLAGE</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-zinc-400 mt-0.5">
                <MapPin className="w-2.5 h-2.5 text-orange-400 shrink-0" />
                <span className="truncate max-w-[130px] sm:max-w-[170px]">Ramapura, Chamarajanagar</span>
              </div>
            </div>
          </button>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Multi-language selector pill */}
          <button
            onClick={() => setIsLangModalOpen(true)}
            className="px-2 py-1.5 rounded-xl bg-zinc-900/90 border border-zinc-800 hover:border-orange-500/60 text-zinc-300 hover:text-white flex items-center gap-1 text-[11px] font-bold transition-all cursor-pointer shadow-sm"
            title="Choose language / மொழி தேர்வு"
          >
            <span className="text-xs">{currentLangObj.flag}</span>
            <span className="hidden xs:inline text-[10px] text-orange-400 font-mono font-extrabold uppercase">
              {currentLangObj.code}
            </span>
            <span className="truncate max-w-[65px] sm:max-w-[80px]">
              {currentLangObj.nativeName}
            </span>
          </button>

          {/* Bezel Toggle: Mobile App view vs Desktop Website view */}
          <button
            onClick={toggleMobileFrame}
            title={isMobileFrame ? 'Switch to Full Website View' : 'Switch to Mobile App Bezel View'}
            className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors relative flex items-center gap-1"
          >
            {isMobileFrame ? (
              <>
                <Monitor className="w-4 h-4 text-orange-400" />
                <span className="text-[10px] font-bold text-orange-400 hidden sm:inline">Web</span>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4" />
                <span className="text-[10px] font-bold text-zinc-400 hidden sm:inline">App</span>
              </>
            )}
          </button>

          {/* Search Trigger */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors"
            title={t('search')}
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Wishlist */}
          <button
            onClick={() => setActiveTab('catalog')}
            className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors relative"
            title={t('wishlistTab')}
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            )}
          </button>

          {/* Auth avatar or login pill */}
          {!user ? (
            <button
              onClick={() => openAuthModal('login')}
              className="ml-0.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/60 transition-colors cursor-pointer"
            >
              {t('signIn')}
            </button>
          ) : (
            <button
              onClick={() => setActiveTab('profile')}
              className="ml-0.5 w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-[11px] font-bold text-white border border-orange-400/40 cursor-pointer shadow-sm hover:ring-2 hover:ring-orange-500/50"
              title={t('account')}
            >
              {user.displayName ? user.displayName.slice(0, 2).toUpperCase() : 'KV'}
            </button>
          )}
        </div>
      </div>

      <LanguageSelectorModal
        isOpen={isLangModalOpen}
        onClose={() => setIsLangModalOpen(false)}
      />
    </header>
  );
};
