import { Product, Review } from '../types';

export const CATEGORIES = [
  { id: 'all', name: 'All Items', icon: 'Sparkles', count: 18 },
  { id: 'food', name: 'Village Pantry & Food', icon: 'UtensilsCrossed', count: 8 },
  { id: 'streetwear', name: 'Village Apparel & Fits', icon: 'Shirt', count: 4 },
  { id: 'sneakers', name: 'Sneakers & Shoes', icon: 'Footprints', count: 4 },
  { id: 'accessories', name: 'Accessories', icon: 'Watch', count: 2 }
] as const;

export interface VillageShowcaseItem {
  id: string;
  productId: string;
  title: string;
  categoryLabel: 'Traditional Clothing' | 'Fresh Vegetables' | 'Village Foods';
  badgeColor: string;
  accentGradient: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  highlights: string;
  producerOrigin: string;
}

export const VILLAGE_SHOWCASE_ITEMS: VillageShowcaseItem[] = [
  {
    id: 'village-item-1',
    productId: 'prod-trad-01',
    title: 'Handcrafted Village Khadi Kurta & Angavastram Set',
    categoryLabel: 'Traditional Clothing',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    accentGradient: 'from-amber-950/70 via-zinc-900 to-zinc-950',
    price: 1299,
    originalPrice: 1799,
    imageUrl: '/src/assets/images/village_traditional_clothing_1790992046230.jpg',
    rating: 4.9,
    reviewsCount: 168,
    highlights: 'Hand-spun unbleached khadi cotton woven on wooden pit looms',
    producerOrigin: 'Ramapura Master Weavers Guild'
  },
  {
    id: 'village-item-2',
    productId: 'prod-veg-01',
    title: 'Farm-Fresh Organic Village Vegetables Harvest Basket (5 kg)',
    categoryLabel: 'Fresh Vegetables',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    accentGradient: 'from-emerald-950/70 via-zinc-900 to-zinc-950',
    price: 349,
    originalPrice: 450,
    imageUrl: '/src/assets/images/village_fresh_vegetables_1790992061863.jpg',
    rating: 5.0,
    reviewsCount: 254,
    highlights: 'Sunrise harvest: country tomatoes, okra, eggplants, chillies & coriander',
    producerOrigin: 'Ramapura Natural Green Farms'
  },
  {
    id: 'village-item-3',
    productId: 'prod-bundle-10-items',
    title: '10-in-1 Village Kitchen Pantry Super-Bundle Pack',
    categoryLabel: 'Village Foods',
    badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    accentGradient: 'from-orange-950/70 via-zinc-900 to-zinc-950',
    price: 1499,
    originalPrice: 1999,
    imageUrl: '/src/assets/images/village_essentials_bundle_1790990161294.jpg',
    rating: 5.0,
    reviewsCount: 388,
    highlights: 'All 10 authentic staples: gram, peas, chickpeas, masoor, oil & spices',
    producerOrigin: 'Village Central Harvest Hub'
  },
  {
    id: 'village-item-4',
    productId: 'prod-food-ghee-jaggery',
    title: 'Pure Village A2 Bilona Cow Ghee & Organic Jaggery Duo',
    categoryLabel: 'Village Foods',
    badgeColor: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
    accentGradient: 'from-yellow-950/70 via-zinc-900 to-zinc-950',
    price: 899,
    originalPrice: 1150,
    imageUrl: '/src/assets/images/village_organic_ghee_jaggery_1790992077961.jpg',
    rating: 5.0,
    reviewsCount: 198,
    highlights: 'Traditional Ayurvedic 5-step bilona ghee & unbleached solid jaggery',
    producerOrigin: 'Vedic Village Dairy & Sugarcane Mills'
  },
  {
    id: 'village-item-5',
    productId: 'prod-food-02',
    title: 'KuKu Village Special Handi Curry with Aged Basmati',
    categoryLabel: 'Village Foods',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    accentGradient: 'from-rose-950/70 via-zinc-900 to-zinc-950',
    price: 399,
    originalPrice: 480,
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    reviewsCount: 189,
    highlights: 'Slow earthen-pot simmered curry with desi spices & fragrant rice',
    producerOrigin: 'Village Earthen Pot Kitchen'
  },
  {
    id: 'village-item-6',
    productId: 'prod-food-01',
    title: 'Authentic Village Golden Samosas (Pack of 6)',
    categoryLabel: 'Village Foods',
    badgeColor: 'bg-amber-600/20 text-amber-400 border-amber-600/40',
    accentGradient: 'from-amber-950/70 via-zinc-900 to-zinc-950',
    price: 249,
    originalPrice: 320,
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    rating: 5.0,
    reviewsCount: 310,
    highlights: 'Hand-rolled ghee pastry stuffed with spiced potatoes and garden peas',
    producerOrigin: 'Village Halwai Confectionery'
  }
];

export const FEATURED_STORIES = [
  {
    id: 'story-bundle',
    title: '10-in-1 Pantry',
    subtitle: 'All 10 Essentials Bundle',
    tag: 'BUNDLE',
    gradient: 'from-amber-600 via-orange-500 to-emerald-600',
    imageUrl: '/src/assets/images/village_essentials_bundle_1790990161294.jpg'
  },
  {
    id: 'story-1',
    title: 'Hot Kicks',
    subtitle: 'Limited Editions',
    tag: 'NEW',
    gradient: 'from-amber-500 to-red-600',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'story-2',
    title: 'Village Feast',
    subtitle: 'Hot Samosas & Curry',
    tag: 'FRESH',
    gradient: 'from-emerald-500 to-teal-700',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'story-3',
    title: 'Streetwear',
    subtitle: 'Oversized Fits',
    tag: 'DROP',
    gradient: 'from-orange-500 to-rose-600',
    imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'story-4',
    title: 'Cafe Cold Brew',
    subtitle: 'Slow Steeps',
    tag: 'CHILL',
    gradient: 'from-blue-600 to-indigo-800',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80'
  }
];

export const PRODUCTS: Product[] = [
  {
    id: 'prod-bundle-10-items',
    title: '10-in-1 Village Kitchen Pantry Super-Bundle Pack',
    brand: 'KUKU HARVEST',
    price: 1499,
    originalPrice: 1999,
    category: 'food',
    badge: 'BUNDLE',
    rating: 5.0,
    reviewsCount: 388,
    inStock: true,
    featured: true,
    description: 'The ultimate village kitchen grocery pack featuring all 10 essential pantry staples collected in one authentic harvest photo bundle: whole green gram, tender green peas, chickpeas, protein-rich red lentils, pure cold-pressed cooking oil, fresh flat beans, stone-ground golden turmeric, fragrant Ceylon cinnamon, whole black pepper, and sun-dried red chili powder. Direct from Ramapura village growers at a single consolidated bundle price.',
    details: [
      '1. Whole Green Gram (Moong Dal) - 1 kg farm-fresh high-protein harvest',
      '2. Tender Green Peas - 500g naturally sun-dried sweet garden peas',
      '3. Premium Chickpeas (Desi Kabuli Chana) - 1 kg unpolished rich grains',
      '4. Red Lentils (Masoor Dal) - 1 kg traditional stone-sorted staples',
      '5. Cold-Pressed Pure Cooking Oil - 1 Litre traditional wood-pressed glass bottle',
      '6. Farm Flat Beans (Broad Beans) - 500g fresh tender whole beans',
      '7. Organic Golden Turmeric - 250g stone-ground high-curcumin powder & whole root',
      '8. Fragrant Ceylon Cinnamon - 100g aromatic quills and bark',
      '9. Whole Black Pepper - 150g bold aromatic Malabar peppercorns',
      '10. Sun-Dried Chili Powder - 250g rich red Byadgi authentic ground chili',
      'Single consolidated total price for the complete 10-item set (Save ₹500)',
      'Packed with tamper-evident seal and eco-friendly burlap tote bag included'
    ],
    imageUrl: '/src/assets/images/village_essentials_bundle_1790990161294.jpg',
    images: [
      '/src/assets/images/village_essentials_bundle_1790990161294.jpg'
    ],
    sizes: ['10-Item Complete Hamper (Standard 5.5 kg)', '10-Item Family Jumbo Hamper (10 kg)'],
    colors: [
      { name: 'Harvest Natural Pack', hex: '#ca8a04' }
    ],
    specs: {
      'Bundle Contents': 'All 10 Essential Grocery Items in One Photo Pack',
      'Items Included': 'Green Gram, Green Peas, Chickpea, Lentils, Cooking Oil, Flat Beans, Turmeric, Cinnamon, Pepper, Chili Powder',
      'Pricing Model': 'Single Total Pack Price (Save ₹500 vs. individual purchases)',
      'Total Net Weight': 'Approx. 5.5 kg total pack weight',
      'Dispatch Origin': 'Central Fulfillment Facility, Ramapura, Chamarajanagar District',
      'Packaging': 'Aroma-locked vacuum pouches in sustainable jute carry tote'
    }
  },
  {
    id: 'prod-trad-01',
    title: 'Handcrafted Village Khadi Kurta & Angavastram Set',
    brand: 'RAMAPURA WEAVERS',
    price: 1299,
    originalPrice: 1799,
    category: 'streetwear',
    badge: 'EXCLUSIVE',
    rating: 4.9,
    reviewsCount: 168,
    inStock: true,
    featured: true,
    description: 'Authentic village handloom khadi cotton kurta tailored by artisanal weavers in Ramapura village. Woven on traditional wooden pit looms with breathable unbleached natural cotton fibers, subtle gold-thread selvedge detailing, carved coconut-shell buttons, and paired with an authentic ceremonial angavastram shoulder drape.',
    details: [
      '100% Pure Village Handloom Khadi Cotton',
      'Hand-woven on traditional wooden pit looms',
      'Naturally breathable, hypoallergenic, and skin-friendly for all seasons',
      'Includes matching woven border angavastram stole',
      'Finished with natural carved coconut-shell buttons',
      'Direct artisan fair-trade from Ramapura village weavers guild'
    ],
    imageUrl: '/src/assets/images/village_traditional_clothing_1790992046230.jpg',
    images: [
      '/src/assets/images/village_traditional_clothing_1790992046230.jpg'
    ],
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)', '46 (XXL)'],
    colors: [
      { name: 'Natural Earth Khadi', hex: '#d6c7a1' },
      { name: 'Warm Ochre', hex: '#b45309' }
    ],
    specs: {
      'Craft Type': 'Traditional Indian Village Handloom',
      'Fabric': '100% Hand-Spun Khadi Cotton',
      'Fit': 'Classic Relaxed Traditional Comfort Fit',
      'Weaving Region': 'Ramapura Handloom Cluster, Karnataka',
      'Care Instructions': 'Hand wash with gentle eco-friendly detergent'
    }
  },
  {
    id: 'prod-veg-01',
    title: 'Farm-Fresh Organic Village Vegetables Harvest Basket (5 kg)',
    brand: 'RAMAPURA FARMS',
    price: 349,
    originalPrice: 450,
    category: 'food',
    badge: 'FRESH',
    rating: 5.0,
    reviewsCount: 254,
    inStock: true,
    featured: true,
    description: 'Daily sunrise harvest basket picked fresh from certified chemical-free organic farms in Ramapura village. Packed in a reusable bamboo harvest basket containing vine-ripened country tomatoes, tender crisp okra (ladyfinger), shiny purple round eggplants, aromatic cluster beans, fiery fresh green chillies, aromatic hill ginger root, and fragrant tender coriander leaves.',
    details: [
      '1 kg Vine-Ripened Village Country Tomatoes (Desi Tamatar)',
      '500g Tender Young Okra / Bhindi',
      '500g Fresh Farm Round Purple Eggplants (Baingan)',
      '500g Crisp Village Cluster Beans (Gawar Phali)',
      '250g Pungent Green Chillies & Mountain Fresh Ginger',
      '2 Large Bunches Fresh Fragrant Coriander & Mint',
      'Harvested at sunrise on morning of dispatch',
      '100% pesticide-free, natural bio-compost fertilized'
    ],
    imageUrl: '/src/assets/images/village_fresh_vegetables_1790992061863.jpg',
    images: [
      '/src/assets/images/village_fresh_vegetables_1790992061863.jpg'
    ],
    sizes: ['Daily Harvest Crate (5 kg)', 'Family Harvest Jumbo Crate (10 kg)'],
    colors: [
      { name: 'Farm Harvest Green', hex: '#16a34a' }
    ],
    specs: {
      'Harvest Time': 'Harvested daily between 5:00 AM - 7:00 AM',
      'Farming Practice': 'Zero-Chemical Organic Natural Farming',
      'Packaging': 'Aerated bamboo basket with moisture-retaining banana leaves',
      'Net Weight': '5 kg farm-fresh weight guaranteed'
    }
  },
  {
    id: 'prod-food-ghee-jaggery',
    title: 'Pure Village A2 Bilona Cow Ghee & Organic Jaggery Duo',
    brand: 'VILLAGE AMRIT',
    price: 899,
    originalPrice: 1150,
    category: 'food',
    badge: 'EXCLUSIVE',
    rating: 5.0,
    reviewsCount: 198,
    inStock: true,
    featured: true,
    description: 'The golden jewel of village culinary traditions: 500ml of pure Vedic bilona-churned A2 desi cow ghee in a premium airtight glass jar, alongside 1 kg of handcrafted chemical-free solid sugarcane jaggery (gud) prepared in open village iron pans over natural sugarcane bagasse fires.',
    details: [
      '500ml Pure A2 Gir Cow Desi Ghee (Traditional Bilona Hand-Churned)',
      '1 kg Pure Organic Solid Sugarcane Jaggery Blocks (No chemical bleaching)',
      'Rich in natural minerals, iron, antioxidants, and digestive enzymes',
      'Packed in food-safe airtight glass jar and earthen clay-lined wrapper',
      'Lab tested for zero adulteration, zero palm oil, zero synthetic additives'
    ],
    imageUrl: '/src/assets/images/village_organic_ghee_jaggery_1790992077961.jpg',
    images: [
      '/src/assets/images/village_organic_ghee_jaggery_1790992077961.jpg'
    ],
    sizes: ['Starter Duo (500ml Ghee + 1kg Gud)', 'Grand Pantry Hamper (1L Ghee + 2kg Gud)'],
    colors: [
      { name: 'Golden Amber', hex: '#d97706' }
    ],
    specs: {
      'Ghee Process': 'Traditional 5-Step Ayurvedic Bilona Curd Churning',
      'Jaggery Origin': 'Ramapura Village Riverbank Sugarcane Estates',
      'Shelf Life': '12 Months (Store in cool, dry place)',
      'Aroma': 'Nutty, granular, and naturally sweet caramel notes'
    }
  },
  {
    id: 'prod-sneaker-01',
    title: 'KuKu Air Retro High "Crimson Shadow"',
    brand: 'KUKU KICKS',
    price: 4999,
    originalPrice: 6499,
    category: 'sneakers',
    badge: 'HOT',
    rating: 4.9,
    reviewsCount: 142,
    inStock: true,
    featured: true,
    description: 'Iconic high-top silhouette crafted from premium tumble grain leather with perforated toe caps and responsive encapsulated Air cushioning for all-day urban movement.',
    details: [
      'Full-grain leather and soft nubuck upper',
      'Encapsulated Air-Sole cushioning in heel',
      'Solid rubber outsole with deep flex grooves',
      'Contrasting padded collar for ankle lock-in'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['UK/IND 7', 'UK/IND 8', 'UK/IND 8.5', 'UK/IND 9', 'UK/IND 9.5', 'UK/IND 10', 'UK/IND 11'],
    colors: [
      { name: 'Crimson Red', hex: '#e11d48' },
      { name: 'Obsidian Black', hex: '#18181b' },
      { name: 'Sail White', hex: '#f4f4f5' }
    ],
    specs: {
      'Style Code': 'KUKU-2026-CR8',
      'Weight': '420g',
      'Delivery': 'Express delivery across India (2-4 days)',
      'Closure': 'Lace-Up with Metal Eyelets'
    }
  },
  {
    id: 'prod-food-01',
    title: 'Authentic Village Golden Samosas (Pack of 6)',
    brand: 'KUKU PANTRY',
    price: 249,
    originalPrice: 320,
    category: 'food',
    badge: 'HOT',
    rating: 5.0,
    reviewsCount: 310,
    inStock: true,
    featured: true,
    description: 'Crisp, handcrafted golden triangular pastries filled with spiced crushed potatoes, green peas, roasted cumin, and fragrant ginger. Served with fresh mint-coriander and sweet tamarind dips.',
    details: [
      'Hand-rolled flaky ghee pastry shell',
      '100% vegetarian, prepared in fresh cold-pressed groundnut oil',
      'Includes 2 artisanal dipping chutneys (Mint & Sweet Tamarind)',
      'Packed in eco-friendly steam-insulated hot packaging'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['Box of 6 Pcs', 'Box of 12 Party Pack'],
    colors: [
      { name: 'Golden Brown', hex: '#d97706' }
    ],
    specs: {
      'Dietary': '100% Pure Vegetarian',
      'Spice Level': 'Medium Spiced',
      'Serving Size': 'Serves 2-3 people',
      'Shelf Life': 'Best enjoyed fresh within 24 hours'
    }
  },
  {
    id: 'prod-food-02',
    title: 'KuKu Village Special Handi Curry with Basmati',
    brand: 'KUKU PANTRY',
    price: 399,
    originalPrice: 480,
    category: 'food',
    badge: 'EXCLUSIVE',
    rating: 4.9,
    reviewsCount: 189,
    inStock: true,
    featured: true,
    description: 'Rich, slow-simmered earthen pot curry prepared with whole roasted spices, rich tomato-cashew reduction, and fresh seasonal ingredients. Served alongside aromatic aged basmati rice.',
    details: [
      'Simmered for 4 hours in traditional clay pots',
      'Made with pure desi ghee and fragrant whole spices',
      'Accompanied by aged long-grain steamed Basmati rice and spiced onion salad',
      'Tamper-proof sealed clay handi delivery container'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['Regular (Serves 1-2)', 'Family Handi (Serves 3-4)'],
    colors: [
      { name: 'Rich Amber', hex: '#b45309' }
    ],
    specs: {
      'Serving': 'Single Meal Kit (500g + Rice)',
      'Spice Level': 'Authentic Desi Spiced',
      'Preparation': 'Made fresh on order'
    }
  },
  {
    id: 'prod-sneaker-02',
    title: 'KuKu Cyber Runner Matrix V2',
    brand: 'NEXUS KUKU',
    price: 3799,
    originalPrice: 4599,
    category: 'sneakers',
    badge: 'NEW',
    rating: 4.8,
    reviewsCount: 89,
    inStock: true,
    featured: true,
    description: 'Futuristic chunky runner engineered with breathable 3D knit mesh and rebound foam midsole. Delivers cloud-like energy return with avant-garde aesthetics.',
    details: [
      'Seamless engineered circular-knit upper',
      'Hyper-rebound dual density midsole',
      'Modular TPU heel clip for lateral stability',
      'Reflective 3M accents for low-light visibility'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['UK 7', 'UK 8', 'UK 8.5', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Cyber Lime', hex: '#84cc16' },
      { name: 'Ghost Grey', hex: '#71717a' },
      { name: 'Volt Black', hex: '#09090b' }
    ]
  },
  {
    id: 'prod-food-03',
    title: 'KuKu Golden Honey Butter Pancakes Stack',
    brand: 'KUKU CAFE',
    price: 289,
    category: 'food',
    badge: 'NEW',
    rating: 4.9,
    reviewsCount: 76,
    inStock: true,
    featured: false,
    description: 'Thick, fluffy buttermilk pancakes stacked three high, topped with churned butter and organic forest honey drizzle. A beloved KuKu Village breakfast classic.',
    details: [
      'Triple stack of golden soufflé buttermilk pancakes',
      'Served with pure organic forest honey and whipped butter medallion',
      'Sprinkled with toasted nuts and fresh berries'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['Standard Stack (3 Pcs)', 'Grand Stack (5 Pcs)'],
    colors: [
      { name: 'Golden Honey', hex: '#f59e0b' }
    ]
  },
  {
    id: 'prod-food-04',
    title: 'Crispy Spiced Potato Tikki & Chana Side-Dish',
    brand: 'KUKU PANTRY',
    price: 199,
    category: 'food',
    rating: 4.8,
    reviewsCount: 112,
    inStock: true,
    featured: false,
    description: 'Crunchy potato croquettes griddled with herbs, accompanied by tangy spiced chickpeas, pomegranate seeds, and fresh sev.',
    details: [
      'Griddled to crisp perfection on cast iron',
      'Topped with spicy chana masala and roasted cumin yogurt',
      'Garnished with fresh ginger juliennes and crunchy sev'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['Regular Portion', 'Large Sharing Box'],
    colors: [
      { name: 'Spiced Crisp', hex: '#ea580c' }
    ]
  },
  {
    id: 'prod-sneaker-03',
    title: 'KuKu Phantom Low "Vintage Bone"',
    brand: 'KUKU ATELIER',
    price: 3499,
    originalPrice: 4299,
    category: 'sneakers',
    badge: 'EXCLUSIVE',
    rating: 4.9,
    reviewsCount: 215,
    inStock: true,
    featured: true,
    description: 'Minimalist low-cut essential inspired by 1980s basketball courts. Aged off-white midsole with buttery soft nappa calfskin and raw-edge foam tongue.',
    details: [
      'Supple Italian calfskin nappa upper',
      'Vintage off-white vulcanized rubber cupsole',
      'Waxed cotton laces with engraved aglets',
      'Removable cork-lined ergonomic insole'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Bone White', hex: '#fdfbf7' },
      { name: 'Forest Green', hex: '#15803d' }
    ]
  },
  {
    id: 'prod-street-01',
    title: 'Heavyweight Boxy Hoodie (480 GSM)',
    brand: 'KUKU ARCHIVE',
    price: 2499,
    originalPrice: 2999,
    category: 'streetwear',
    badge: 'HOT',
    rating: 4.9,
    reviewsCount: 310,
    inStock: true,
    featured: true,
    description: 'Ultra-plush 480 GSM custom French terry cotton. Drop-shoulder relaxed boxy drape with double-layer hood, hidden kangaroo stash pocket, and garment-washed vintage hand feel.',
    details: [
      '100% Organic combed cotton 480 GSM',
      'Pre-shrunk vintage stone pigment wash',
      'Seamless ribbed cuffs and heavy hem waistband',
      'No drawstrings for clean architectural silhouette'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Washed Charcoal', hex: '#262626' },
      { name: 'Cream Chalk', hex: '#fafaf9' },
      { name: 'Deep Olive', hex: '#3f4f34' }
    ]
  },
  {
    id: 'prod-street-02',
    title: 'Tactical Modular Cargo Pants',
    brand: 'NEXUS KUKU',
    price: 2899,
    originalPrice: 3499,
    category: 'streetwear',
    badge: 'SALE',
    rating: 4.8,
    reviewsCount: 94,
    inStock: true,
    featured: true,
    description: 'Engineered waterproof tech cargo with 8 multi-depth utilitarian pockets, magnetic Fidlock flaps, articulated knee pleats, and adjustable toggle ankles.',
    details: [
      'Stretch DWR water-resistant ripstop fabric',
      'Fidlock magnetic snap closures on main pockets',
      '3D ergonomic articulated knee darts',
      'Built-in webbing belt with quick-release buckle'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['30 (S)', '32 (M)', '34 (L)', '36 (XL)'],
    colors: [
      { name: 'Matte Black', hex: '#121212' },
      { name: 'Desert Sand', hex: '#d4c5b9' }
    ]
  },
  {
    id: 'prod-street-03',
    title: 'Vintage Acid Wash Graphic Tee',
    brand: 'KUKU VILLAGE',
    price: 1199,
    originalPrice: 1499,
    category: 'streetwear',
    badge: 'NEW',
    rating: 4.7,
    reviewsCount: 128,
    inStock: true,
    featured: false,
    description: 'Substantial 260 GSM single-jersey cotton tee featuring distressed screenprinted typography on back and embroidered emblem on chest.',
    details: [
      '100% Ringspun cotton with sun-faded wash effect',
      'Thick 1.25" bound ribbed collar that will not sag',
      'Dropped shoulder relaxed skate cut',
      'Soft plastisol vintage ink print'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Faded Black', hex: '#27272a' },
      { name: 'Heather Grey', hex: '#71717a' }
    ]
  },
  {
    id: 'prod-acc-01',
    title: 'Waterproof Crossbody Utility Bag',
    brand: 'KUKU ARCHIVE',
    price: 1499,
    originalPrice: 1899,
    category: 'accessories',
    badge: 'HOT',
    rating: 4.9,
    reviewsCount: 182,
    inStock: true,
    featured: false,
    description: 'Compact crossbody bag designed to securely hold smartphones, wallet, keys, and accessories. Water-sealed YKK Aquaguard zippers.',
    details: [
      'Weatherproof durable ripstop composite fabric',
      'YKK AquaGuard weather-resistant zipper tracks',
      'Adjustable seatbelt webbing strap with swivel clips',
      'Internal microfiber-lined phone sleeve and key leash'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['One Size (2.5L)'],
    colors: [
      { name: 'Stealth Black', hex: '#18181b' },
      { name: 'Safety Orange', hex: '#ea580c' }
    ]
  },
  {
    id: 'prod-sneaker-05',
    title: 'KuKu Air Court Pro "Triple White"',
    brand: 'KUKU KICKS',
    price: 2999,
    originalPrice: 3799,
    category: 'sneakers',
    rating: 4.8,
    reviewsCount: 198,
    inStock: true,
    featured: false,
    description: 'Crisp monochromatic classic tennis court shoe with soft tumbled leather, metallic aglets, and memory foam arch support.',
    details: [
      'Full grain leather upper with reinforced stitching',
      'Ortholite memory foam insole',
      'Herringbone pattern non-marking rubber outsole'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['UK 7', 'UK 8', 'UK 8.5', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Pure White', hex: '#ffffff' }
    ]
  }
];

export const MOCK_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Aarav Patel',
    rating: 5,
    date: '2 days ago',
    comment: 'Ordered the KuKu Air Retro Highs along with a box of hot samosas! Shoes are premium leather and food was delivered steaming hot. 10/10 service in Mumbai.',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 'rev-2',
    author: 'Priya Sharma',
    rating: 5,
    date: '5 days ago',
    comment: 'The UPI payment with Google Pay was instantaneous. Cloud cart synced seamlessly from my phone to laptop on kuku.village.order!',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 'rev-3',
    author: 'Rohan Deshmukh',
    rating: 5,
    date: '1 week ago',
    comment: 'The Handi Curry with Basmati rice was unbelievably flavorful. The 480 GSM hoodie is the highest quality streetwear I have found in India.',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80'
  }
];

export const VALID_PROMO_CODES: { [code: string]: { percent: number; minOrder?: number; label: string } } = {
  'KUKU20': { percent: 20, minOrder: 499, label: '20% OFF KuKu Village Welcome' },
  'VILLAGE15': { percent: 15, label: '15% OFF All Village Drops' },
  'VIP30': { percent: 30, minOrder: 1999, label: '30% VIP Member Discount' },
  'FREESHIP': { percent: 0, label: 'Free Express Shipping Across India' }
};
