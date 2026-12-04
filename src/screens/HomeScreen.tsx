import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { PRODUCTS, FEATURED_STORIES, CATEGORIES, VILLAGE_SHOWCASE_ITEMS } from '../data/products';
import { VillageEssentialsSection } from '../components/VillageEssentialsSection';
import { formatINR, DOMAIN_NAME } from '../lib/currency';
import { 
  Sparkles, 
  Flame, 
  ArrowRight, 
  Heart, 
  Plus, 
  Star, 
  Zap, 
  CloudLightning,
  ShieldCheck,
  Truck,
  Warehouse,
  Navigation,
  ChevronLeft,
  ChevronRight,
  Store
} from 'lucide-react';

// Hero Showcase Slides (changes automatically every two seconds)
const HERO_SLIDES = [
  {
    id: 'hero-slide-1',
    productId: 'prod-bundle-10-items',
    tag: '10-IN-1 PANTRY BUNDLE',
    tagColor: 'bg-amber-600/30 border-amber-500/40 text-amber-300',
    title: '10-in-1 Village Kitchen Pantry Super-Bundle Pack',
    subtitle: 'All 10 authentic spices, grains & pure cooking oil in one single photo pack. Sourced from Ramapura growers.',
    price: 1499,
    originalPrice: 1999,
    imageUrl: '/src/assets/images/village_essentials_bundle_1790990161294.jpg',
    gradient: 'from-amber-950/70 via-zinc-900 to-zinc-950 border-orange-500/40',
    accentColor: 'text-orange-400'
  },
  {
    id: 'hero-slide-2',
    productId: 'prod-sneaker-01',
    tag: 'EXCLUSIVE RETRO DROP',
    tagColor: 'bg-rose-600/30 border-rose-500/40 text-rose-300',
    title: 'KuKu Air Retro High "Crimson Shadow"',
    subtitle: 'Full-grain tumble leather silhouette with responsive encapsulated Air cushioning for all-day movement.',
    price: 4999,
    originalPrice: 6499,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-rose-950/60 via-zinc-900 to-zinc-950 border-rose-500/40',
    accentColor: 'text-rose-400'
  },
  {
    id: 'hero-slide-3',
    productId: 'prod-food-01',
    tag: 'FRESH VILLAGE DELICACY',
    tagColor: 'bg-emerald-600/30 border-emerald-500/40 text-emerald-300',
    title: 'Authentic Village Golden Samosas (Pack of 6)',
    subtitle: 'Crisp handcrafted golden ghee pastry shells with spiced potatoes, green peas & mint chutney.',
    price: 249,
    originalPrice: 320,
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-emerald-950/60 via-zinc-900 to-zinc-950 border-emerald-500/40',
    accentColor: 'text-emerald-400'
  },
  {
    id: 'hero-slide-4',
    productId: 'prod-sneaker-02',
    tag: 'NEO URBAN RUNNER',
    tagColor: 'bg-lime-600/30 border-lime-500/40 text-lime-300',
    title: 'KuKu Cyber Runner Matrix V2',
    subtitle: 'Futuristic chunky runner with breathable circular-knit mesh and hyper-rebound dual density foam.',
    price: 3799,
    originalPrice: 4599,
    imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-lime-950/60 via-zinc-900 to-zinc-950 border-lime-500/40',
    accentColor: 'text-lime-400'
  },
  {
    id: 'hero-slide-5',
    productId: 'prod-food-02',
    tag: 'CLAY POT SPECIAL',
    tagColor: 'bg-orange-600/30 border-orange-500/40 text-orange-300',
    title: 'KuKu Village Special Handi Curry & Basmati',
    subtitle: 'Slow-simmered earthen pot curry prepared with whole roasted spices, cashew reduction & aged rice.',
    price: 399,
    originalPrice: 480,
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-orange-950/60 via-zinc-900 to-zinc-950 border-orange-500/40',
    accentColor: 'text-orange-400'
  }
];

const SLIDES_COUNT = HERO_SLIDES.length;
const EXTENDED_SLIDES = [
  HERO_SLIDES[SLIDES_COUNT - 1],
  ...HERO_SLIDES,
  HERO_SLIDES[0]
];

export const HomeScreen: React.FC = () => {
  const { 
    setSelectedProduct, 
    addToCart, 
    buyNow,
    toggleWishlist, 
    isWishlisted, 
    selectedCategory, 
    setSelectedCategory, 
    setActiveTab, 
    isCloudSynced,
    user,
    openAuthModal,
    showToast,
    t
  } = useApp();

  const [slideIndex, setSlideIndex] = useState(1);
  const [withTransition, setWithTransition] = useState(true);
  const [isBannerPaused, setIsBannerPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  // Active slide index in original array (0 to SLIDES_COUNT - 1)
  const activeDotIndex = ((slideIndex - 1 + SLIDES_COUNT) % SLIDES_COUNT);

  // Automatic image slider timer: smoothly slides to next image every two seconds
  useEffect(() => {
    if (isBannerPaused) return;

    const timer = setInterval(() => {
      setWithTransition(true);
      setSlideIndex((prev) => prev + 1);
    }, 2000); // 2000ms = exactly every 2 seconds

    return () => clearInterval(timer);
  }, [isBannerPaused]);

  // Seamless infinite loop handler when sliding transition finishes
  const handleTransitionEnd = () => {
    if (slideIndex === EXTENDED_SLIDES.length - 1) {
      // Reached cloned first slide -> silently reset to real first slide (index 1) without animation
      setWithTransition(false);
      setSlideIndex(1);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setWithTransition(true);
        });
      });
    } else if (slideIndex === 0) {
      // Reached cloned last slide -> silently reset to real last slide (index SLIDES_COUNT) without animation
      setWithTransition(false);
      setSlideIndex(SLIDES_COUNT);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setWithTransition(true);
        });
      });
    }
  };

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setWithTransition(true);
    setSlideIndex((prev) => prev - 1);
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setWithTransition(true);
    setSlideIndex((prev) => prev + 1);
  };

  const handleDotClick = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    setWithTransition(true);
    setSlideIndex(idx + 1);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsBannerPaused(true);
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
    }
  };

  const handleTouchEnd = () => {
    setIsBannerPaused(false);
    if (touchStartX.current !== null) {
      if (touchDeltaX.current < -40) {
        // Swiped left
        setWithTransition(true);
        setSlideIndex((prev) => prev + 1);
      } else if (touchDeltaX.current > 40) {
        // Swiped right
        setWithTransition(true);
        setSlideIndex((prev) => prev - 1);
      }
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  const [villageFilter, setVillageFilter] = useState<'All' | 'Traditional Clothing' | 'Fresh Vegetables' | 'Village Foods'>('All');
  const villageCarouselRef = useRef<HTMLDivElement>(null);

  const scrollVillageCarousel = (direction: 'left' | 'right') => {
    if (villageCarouselRef.current) {
      const scrollAmount = 300;
      villageCarouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const filteredVillageItems = villageFilter === 'All'
    ? VILLAGE_SHOWCASE_ITEMS
    : VILLAGE_SHOWCASE_ITEMS.filter(item => item.categoryLabel === villageFilter);

  const filteredProducts = selectedCategory === 'all' 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === selectedCategory);

  return (
    <div className="pb-24 pt-1 space-y-6">
      {/* Cloud Sync Status Indicator */}
      <div className="px-4">
        <div className={`flex items-center justify-between py-1.5 px-3 rounded-xl border text-[11px] font-medium transition-colors ${
          isCloudSynced && user 
            ? 'bg-emerald-950/40 border-emerald-800/40 text-emerald-300' 
            : 'bg-zinc-900/60 border-zinc-800/80 text-zinc-400'
        }`}>
          <div className="flex items-center gap-1.5 truncate">
            <CloudLightning className={`w-3.5 h-3.5 shrink-0 ${isCloudSynced ? 'text-emerald-400 animate-pulse' : 'text-orange-400'}`} />
            <span className="truncate">
              {user ? `Cloud Bag Synced • ${user.email}` : `Order on ${DOMAIN_NAME} • Cloud bag enabled`}
            </span>
          </div>
          {!user && (
            <button
              onClick={() => openAuthModal('signup')}
              className="text-orange-400 font-bold hover:underline shrink-0 ml-2"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Stories / Drops Reels */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <span>KuKu Village Drops</span>
          </div>
          <span className="text-[11px] text-orange-400 font-semibold cursor-pointer hover:underline" onClick={() => setActiveTab('catalog')}>
            Explore All
          </span>
        </div>

        <div className="flex gap-3 px-4 overflow-x-auto no-scrollbar py-1">
          {FEATURED_STORIES.map((story, i) => (
            <div
              key={story.id}
              onClick={() => {
                const target = story.id === 'story-bundle' 
                  ? PRODUCTS.find(p => p.id === 'prod-bundle-10-items') || PRODUCTS[0]
                  : PRODUCTS[i % PRODUCTS.length];
                setSelectedProduct(target);
              }}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
            >
              <div className={`p-0.5 rounded-full bg-gradient-to-tr ${story.gradient} group-hover:scale-105 transition-transform shadow-md`}>
                <div className="w-16 h-16 rounded-full overflow-hidden p-0.5 bg-zinc-950">
                  <img
                    src={story.imageUrl}
                    alt={story.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover group-hover:rotate-3 transition-transform"
                  />
                </div>
              </div>
              <span className="text-[11px] font-semibold text-zinc-300 group-hover:text-white truncate max-w-[70px]">
                {story.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Banner Image Slider (Smooth sliding animation every two seconds) */}
      <div className="px-4">
        <div 
          onMouseEnter={() => setIsBannerPaused(true)}
          onMouseLeave={() => setIsBannerPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative rounded-2xl overflow-hidden shadow-2xl border border-zinc-800/80 select-none group"
        >
          {/* Top Info Bar Overlay: Badge & 2s Auto Timer Indicator */}
          <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between z-30 pointer-events-none">
            <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md transition-all duration-300 pointer-events-auto ${HERO_SLIDES[activeDotIndex].tagColor}`}>
              <Sparkles className="w-3 h-3" />
              <span>{HERO_SLIDES[activeDotIndex].tag}</span>
            </div>

            <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-zinc-700/60 text-[10px] text-zinc-300 font-mono shadow-md pointer-events-auto">
              <span className={`w-1.5 h-1.5 rounded-full ${isBannerPaused ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
              <span>{isBannerPaused ? 'Paused' : 'Auto 2s'}</span>
              <span className="text-zinc-500">•</span>
              <span className="text-orange-400 font-bold">{activeDotIndex + 1}/{SLIDES_COUNT}</span>
            </div>
          </div>

          {/* Smooth Sliding Track Container (Smooth sliding animation instead of abrupt change) */}
          <div 
            className="flex w-full will-change-transform"
            style={{
              transform: `translateX(-${slideIndex * 100}%)`,
              transition: withTransition ? 'transform 600ms cubic-bezier(0.25, 1, 0.5, 1)' : 'none'
            }}
            onTransitionEnd={handleTransitionEnd}
          >
            {EXTENDED_SLIDES.map((slide, idx) => {
              const prod = PRODUCTS.find(p => p.id === slide.productId) || PRODUCTS[0];
              return (
                <div
                  key={`${slide.id}-${idx}`}
                  onClick={() => setSelectedProduct(prod)}
                  className={`w-full shrink-0 relative bg-gradient-to-br ${slide.gradient} p-4 sm:p-5 pt-11 sm:pt-12 min-h-[195px] sm:min-h-[220px] flex flex-col justify-between cursor-pointer overflow-hidden`}
                >
                  {/* Slide Text Content */}
                  <div className="relative z-10 max-w-[60%] sm:max-w-[65%] space-y-1.5 sm:space-y-2 pt-1 pb-3">
                    <h2 className="text-base sm:text-2xl font-black text-white leading-tight tracking-tight group-hover:text-orange-400 transition-colors line-clamp-2">
                      {slide.title}
                    </h2>

                    <p className="text-[11px] sm:text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                      {slide.subtitle}
                    </p>

                    <div className="pt-1 sm:pt-2 flex items-center gap-2 sm:gap-3">
                      <div className="flex items-baseline gap-1 sm:gap-1.5">
                        <span className="text-base sm:text-xl font-black text-white">{formatINR(slide.price)}</span>
                        {slide.originalPrice && (
                          <span className="text-[10px] sm:text-xs text-zinc-400 line-through">{formatINR(slide.originalPrice)}</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(prod);
                          }}
                          className="py-1 sm:py-1.5 px-2 sm:px-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-[10px] sm:text-xs font-bold flex items-center gap-1 shadow-md transition-all cursor-pointer active:scale-95 shrink-0"
                          title={t('addToBag')}
                        >
                          <Plus className="w-3 h-3 text-orange-400" /> 
                          <span>{t('bag')}</span>
                        </button>

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            buyNow(prod);
                          }}
                          className="py-1 sm:py-1.5 px-2.5 sm:px-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white text-[10px] sm:text-xs font-black flex items-center gap-1 shadow-lg shadow-orange-600/30 transition-all cursor-pointer active:scale-95 shrink-0 whitespace-nowrap"
                          title={t('buyNow')}
                        >
                          <Zap className="w-3 h-3 fill-amber-300 text-amber-300" />
                          <span>{t('buyNow')}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Slide Product Image with High Quality Presentation */}
                  <div className="absolute -right-4 -bottom-4 sm:-right-2 sm:-bottom-2 w-44 h-44 sm:w-56 sm:h-56 rounded-full overflow-hidden shadow-2xl border-2 border-white/10 group-hover:scale-105 transition-transform duration-500 bg-zinc-950">
                    <img
                      src={slide.imageUrl}
                      alt={slide.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Left Arrow Button */}
          <button
            onClick={handlePrevSlide}
            aria-label="Previous slide"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white border border-zinc-700/60 transition-all opacity-80 hover:opacity-100 z-30 cursor-pointer shadow-lg active:scale-95"
            title="Previous Slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={handleNextSlide}
            aria-label="Next slide"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white border border-zinc-700/60 transition-all opacity-80 hover:opacity-100 z-30 cursor-pointer shadow-lg active:scale-95"
            title="Next Slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Slide Indicator Dots */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-30 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-zinc-800">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                onClick={(e) => handleDotClick(e, idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeDotIndex === idx ? 'w-5 bg-orange-500 shadow-sm' : 'w-1.5 bg-zinc-600 hover:bg-zinc-400'
                }`}
                title={`Jump to slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Continuous 2-Second Linear Progress Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-800/80 overflow-hidden z-30">
            <div
              key={activeDotIndex}
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-orange-400"
              style={{
                animation: isBannerPaused ? 'none' : 'bannerProgress 2s linear forwards'
              }}
            />
          </div>
        </div>
      </div>

      {/* 10-Item Kitchen Pantry Super-Bundle Spotlight Showcase */}
      {(() => {
        const bundleProduct = PRODUCTS.find(p => p.id === 'prod-bundle-10-items');
        if (!bundleProduct) return null;
        return (
          <div className="px-4">
            <div 
              onClick={() => setSelectedProduct(bundleProduct)}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-950/50 via-zinc-900 to-zinc-950 border border-orange-500/40 p-4 shadow-xl cursor-pointer group hover:border-orange-500/70 transition-all"
            >
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="sm:w-44 h-40 sm:h-auto rounded-xl overflow-hidden shrink-0 relative bg-zinc-950">
                  <img
                    src={bundleProduct.imageUrl}
                    alt={bundleProduct.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-orange-600 text-white shadow">
                    10-in-1 Pack
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-orange-400">
                        Pantry Super-Bundle • All 10 Items in One Photo
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        Save ₹500
                      </span>
                    </div>

                    <h3 className="text-sm font-extrabold text-white mt-0.5 group-hover:text-orange-400 transition-colors">
                      {bundleProduct.title}
                    </h3>

                    {/* All 10 Item Badges */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {[
                        'Green Gram',
                        'Green Peas',
                        'Chickpea',
                        'Lentils',
                        'Cooking Oil',
                        'Flat Beans',
                        'Turmeric',
                        'Cinnamon',
                        'Pepper',
                        'Chili Powder'
                      ].map((item, idx) => (
                        <span 
                          key={idx} 
                          className="px-1.5 py-0.5 text-[9px] font-semibold bg-zinc-950/80 text-zinc-300 rounded border border-zinc-800"
                        >
                          ✓ {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-zinc-800/80">
                    <div>
                      <span className="text-[9px] text-zinc-400 block">Single Total Pack Price</span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-black text-white">{formatINR(bundleProduct.price)}</span>
                        {bundleProduct.originalPrice && (
                          <span className="text-xs text-zinc-500 line-through">{formatINR(bundleProduct.originalPrice)}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(bundleProduct);
                        }}
                        className="py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-bold flex items-center gap-1 shadow-md transition-all cursor-pointer active:scale-95"
                        title={t('addToBag')}
                      >
                        <Plus className="w-3.5 h-3.5 text-orange-400" />
                        <span>{t('addToBag')}</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          buyNow(bundleProduct);
                        }}
                        className="py-1.5 sm:py-2 px-3 sm:px-3.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white text-xs font-black flex items-center gap-1 shadow-md shadow-orange-600/30 transition-all cursor-pointer active:scale-95 whitespace-nowrap"
                        title={t('buyNow')}
                      >
                        <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                        <span>{t('buyNow')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Promo Code Marquee / Flash Banner */}
      <div className="px-4">
        <div 
          onClick={() => {
            navigator.clipboard?.writeText('KUKU20');
            showToast('Code "KUKU20" copied to clipboard!', 'success');
          }}
          className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-orange-950/50 via-zinc-900 to-amber-950/40 border border-orange-800/40 cursor-pointer hover:border-orange-500/60 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center font-black text-xs shrink-0">
              ₹
            </div>
            <div>
              <div className="text-xs font-extrabold text-white">
                Get 20% OFF Your First Order on {DOMAIN_NAME}
              </div>
              <div className="text-[11px] text-zinc-400">
                Use code <span className="font-mono text-orange-400 font-bold">KUKU20</span> at checkout
              </div>
            </div>
          </div>
          <span className="text-[11px] font-bold text-orange-400 bg-orange-500/10 px-2 py-1 rounded-md shrink-0">
            Copy Code
          </span>
        </div>
      </div>

      {/* Village Products Showcase Image Carousel (Traditional Clothing, Fresh Vegetables, Village Foods) */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
              <Store className="w-4 h-4 text-orange-400" />
              <span>Village Products & Heritage Carousel</span>
              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30">
                Authentic
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Traditional clothing, fresh farm vegetables & authentic village foods with direct artisan pricing
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            {/* Category Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {(['All', 'Traditional Clothing', 'Fresh Vegetables', 'Village Foods'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setVillageFilter(cat)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition-all whitespace-nowrap cursor-pointer ${
                    villageFilter === cat
                      ? 'bg-orange-600 text-white shadow-sm'
                      : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                  }`}
                >
                  {cat === 'All' ? `All (${VILLAGE_SHOWCASE_ITEMS.length})` : cat}
                </button>
              ))}
            </div>

            {/* Carousel Navigation Arrow Controls */}
            <div className="flex items-center gap-1 shrink-0 ml-1">
              <button
                onClick={() => scrollVillageCarousel('left')}
                aria-label="Previous village products"
                className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 shadow-sm transition-all cursor-pointer active:scale-95"
                title="Scroll Left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollVillageCarousel('right')}
                aria-label="Next village products"
                className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 shadow-sm transition-all cursor-pointer active:scale-95"
                title="Scroll Right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Image Slider Track */}
        <div 
          ref={villageCarouselRef}
          className="flex gap-2.5 sm:gap-3.5 px-4 overflow-x-auto no-scrollbar scroll-smooth py-1 snap-x"
        >
          {filteredVillageItems.map((item) => {
            const product = PRODUCTS.find(p => p.id === item.productId) || PRODUCTS[0];
            return (
              <div
                key={item.id}
                onClick={() => setSelectedProduct(product)}
                className="w-[200px] sm:w-[275px] shrink-0 rounded-xl sm:rounded-2xl bg-zinc-900/90 border border-zinc-800/90 hover:border-orange-500/50 p-2.5 sm:p-3 flex flex-col justify-between group cursor-pointer transition-all duration-300 shadow-lg snap-start select-none hover:-translate-y-0.5"
              >
                <div>
                  {/* Product Image with Category Label Badge & Rating */}
                  <div className="relative aspect-[4/3] w-full rounded-lg sm:rounded-xl overflow-hidden bg-zinc-950 mb-2">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    {/* Category Label Pill */}
                    <span className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[8px] sm:text-[9px] font-black uppercase tracking-wider backdrop-blur-md border shadow-md ${item.badgeColor}`}>
                      {item.categoryLabel}
                    </span>

                    {/* Rating Pill */}
                    <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/70 backdrop-blur-md px-1.5 py-0.5 rounded-full border border-zinc-800 text-[9px] text-amber-400 font-bold">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      <span>{item.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  {/* Name Label & Details */}
                  <div className="space-y-0.5 px-0.5">
                    <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-semibold text-orange-400">
                      <span className="truncate max-w-[120px]">{item.producerOrigin}</span>
                      {item.originalPrice && (
                        <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-1 py-0.2 rounded border border-emerald-500/20 shrink-0 ml-1">
                          Save {formatINR(item.originalPrice - item.price)}
                        </span>
                      )}
                    </div>

                    {/* Name Label */}
                    <h4 className="text-xs sm:text-sm font-extrabold text-white group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug min-h-[2rem]">
                      {item.title}
                    </h4>

                    <p className="text-[10px] sm:text-[11px] text-zinc-400 line-clamp-1 leading-relaxed">
                      {item.highlights}
                    </p>
                  </div>
                </div>

                {/* Price Label & Quick Bag Action */}
                <div className="mt-2 pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-1 px-0.5">
                  <div className="min-w-0">
                    <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-zinc-500 font-bold block leading-none mb-0.5">
                      Direct Price
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs sm:text-base font-black text-white">{formatINR(item.price)}</span>
                      {item.originalPrice && (
                        <span className="text-[9px] sm:text-[11px] text-zinc-500 line-through truncate">{formatINR(item.originalPrice)}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      className="py-1 px-1.5 sm:px-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/70 text-[10px] sm:text-xs font-bold flex items-center gap-0.5 shadow-sm transition-all cursor-pointer active:scale-95"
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
            );
          })}
        </div>
      </div>

      {/* Direct Logistics Dispatch Banner */}
      <div className="px-4">
        <div 
          onClick={() => setActiveTab('orders')}
          className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800/90 flex items-center justify-between cursor-pointer hover:border-orange-500/50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-600/15 border border-orange-500/30 flex items-center justify-center text-orange-400 group-hover:scale-105 transition-transform">
              <Warehouse className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-white">Dispatched from Ramapura Facility</span>
                <span className="px-1.5 py-0.2 rounded text-[8px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Live
                </span>
              </div>
              <div className="text-[10px] text-zinc-400 mt-0.5">
                Chamarajanagar Dist ➔ Regional Drivers ➔ Customer Doorstep
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-orange-400 group-hover:translate-x-0.5 transition-transform">
            <span>Track</span>
            <Navigation className="w-3 h-3" />
          </div>
        </div>
      </div>

      {/* 25+ Individual Village Products Section (Heritage Rice, Fresh Vegetables & Daily Essentials) */}
      <VillageEssentialsSection />

      {/* Category Pills Carousel */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-4">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Categories
          </span>
          <span 
            onClick={() => setActiveTab('catalog')}
            className="text-[11px] text-orange-400 font-semibold cursor-pointer hover:underline"
          >
            See Catalog
          </span>
        </div>

        <div className="flex gap-2 px-4 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 py-2 px-3.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isSelected 
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30' 
                    : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                }`}
              >
                <span>{cat.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-orange-700/60 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      <div className="px-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Trending Drops ({filteredProducts.length})
            </span>
          </div>
          <button 
            onClick={() => setActiveTab('catalog')} 
            className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1"
          >
            <span>Filter</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          {filteredProducts.map((product) => {
            const isFav = isWishlisted(product.id);

            return (
              <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className="group relative flex flex-col justify-between bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800/80 hover:border-orange-500/50 rounded-xl sm:rounded-2xl overflow-hidden p-2 sm:p-3 transition-all duration-200 cursor-pointer shadow-lg select-none hover:-translate-y-0.5"
              >
                {/* Image & Badges with Explicit Name and Price Label */}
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
      </div>
    </div>
  );
};
