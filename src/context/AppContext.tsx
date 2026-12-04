import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  auth, 
  db, 
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  updateProfile,
  doc,
  setDoc,
  getDoc,
  collection,
  deleteDoc,
  onSnapshot,
  User,
  cleanFirestoreData
} from '../lib/firebase';
import { Product, CartItem, Order, UserProfile, ShippingAddress, ShippingPartner } from '../types';
import { PRODUCTS, VALID_PROMO_CODES } from '../data/products';
import { DOMAIN_NAME, APP_NAME, formatINR } from '../lib/currency';
import { 
  SHIPPING_PARTNERS, 
  getRandomShippingPartner, 
  generateTrackingCheckpoints, 
  getNextOrderStatus,
  RAMAPURA_FULFILLMENT_FACILITY,
  getExecutiveForLocation,
  generateRouteMilestones,
  REGIONAL_CUSTOMER_PRESETS
} from '../lib/tracking';
import { 
  SupportedLanguage, 
  SUPPORTED_LANGUAGES, 
  getTranslation 
} from '../lib/i18n';
import confetti from 'canvas-confetti';
import {
  apiRegisterCustomer,
  apiLoginCustomer,
  apiLogoutCustomer,
  apiGetMe,
  apiUpdateCustomerProfile,
  apiUpdateCustomerAddress
} from '../lib/customerApi';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

export interface SmsAlert {
  id: string;
  toPhone: string;
  orderNumber: string;
  otp: string;
  executiveName: string;
  sentAt: string;
}

interface AppContextType {
  // Navigation & View
  activeTab: 'home' | 'catalog' | 'cart' | 'orders' | 'profile' | 'checkout';
  setActiveTab: (tab: 'home' | 'catalog' | 'cart' | 'orders' | 'profile' | 'checkout') => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isMobileFrame: boolean;
  toggleMobileFrame: () => void;
  domainName: string;
  fulfillmentFacility: typeof RAMAPURA_FULFILLMENT_FACILITY;
  regionalPresets: typeof REGIONAL_CUSTOMER_PRESETS;
  
  // Language & Multi-language Localization
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  supportedLanguages: typeof SUPPORTED_LANGUAGES;
  t: (key: string, params?: Record<string, string | number>) => string;
  
  // Real-time Live Order Tracking Modal
  selectedTrackingOrder: Order | null;
  setSelectedTrackingOrder: (order: Order | null) => void;
  updateOrderStatus: (orderId: string, newStatus: Order['status']) => Promise<void>;
  advanceOrderStatusLive: (orderId: string) => Promise<void>;

  // Delivery Handshake & OTP Verification
  verifyDeliveryOtp: (orderId: string, enteredOtp: string) => Promise<{ success: boolean; message: string }>;
  resendDeliveryOtp: (orderId: string) => Promise<{ success: boolean; message: string }>;
  executiveOtpModalOrder: Order | null;
  setExecutiveOtpModalOrder: (order: Order | null) => void;
  smsAlert: SmsAlert | null;
  dismissSmsAlert: () => void;

  // Auth
  user: User | null;
  userProfile: UserProfile | null;
  authLoading: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'signup';
  openAuthModal: (tab?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signupWithEmail: (email: string, pass: string, name: string, phone?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginGuest: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfileData: (data: Partial<UserProfile>) => Promise<void>;
  updateCustomerAddressData: (address: ShippingAddress) => Promise<void>;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, size?: string | number, color?: string, quantity?: number) => void;
  buyNow: (product: Product, size?: string | number, color?: string, quantity?: number) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  promoCode: string | null;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  cartTotal: number;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  removePromoCode: () => void;
  isCloudSynced: boolean;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Orders
  orders: Order[];
  placeOrder: (shipping: ShippingAddress, paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking') => Promise<Order>;
  activeOrder: Order | null;
  setActiveOrder: (order: Order | null) => void;

  // Feedback
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_CART_KEY = 'kukuvillage_local_cart_v2';
const LOCAL_STORAGE_WISHLIST_KEY = 'kukuvillage_local_wishlist_v2';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation
  const [activeTab, setActiveTab] = useState<'home' | 'catalog' | 'cart' | 'orders' | 'profile' | 'checkout'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isMobileFrame, setIsMobileFrame] = useState<boolean>(false);

  // Multi-language State (Persisted in localStorage & Firestore)
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    try {
      const saved = localStorage.getItem('kukuvillage_lang_v1');
      if (saved && ['en', 'ta', 'hi', 'kn', 'te', 'ml', 'mr', 'bn'].includes(saved)) {
        return saved as SupportedLanguage;
      }
    } catch (e) {}
    return 'en';
  });

  const t = useCallback((key: string, params?: Record<string, string | number>) => {
    return getTranslation(key, language, params);
  }, [language]);

  // Live Tracking Modal State
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState<Order | null>(null);

  // Executive OTP Handshake Modal & Mobile SMS Alert State
  const [executiveOtpModalOrder, setExecutiveOtpModalOrder] = useState<Order | null>(null);
  const [smsAlert, setSmsAlert] = useState<SmsAlert | null>({
    id: 'sms-demo-init',
    toPhone: '+91 98451 44221',
    orderNumber: 'KUKU-884920',
    otp: '7429',
    executiveName: 'Kumar Swamy N.',
    sentAt: 'Just now'
  });

  const dismissSmsAlert = useCallback(() => {
    setSmsAlert(null);
  }, []);

  // Auth
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'signup'>('login');

  // Cart & Cloud state
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCloudSynced, setIsCloudSynced] = useState<boolean>(false);
  const [promoCode, setPromoCode] = useState<string | null>(null);

  // Wishlist
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_WISHLIST_KEY);
      return saved ? JSON.parse(saved) : ['prod-sneaker-01', 'prod-food-01'];
    } catch {
      return ['prod-sneaker-01'];
    }
  });

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3200);
  }, []);

  const toggleMobileFrame = useCallback(() => {
    setIsMobileFrame(prev => !prev);
  }, []);

  // Listen to Auth State - Priority given to secure server-side customer session
  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        const serverCustomer = await apiGetMe();
        if (serverCustomer && isMounted) {
          const profile: UserProfile = {
            uid: serverCustomer.customer_id,
            email: serverCustomer.email,
            displayName: serverCustomer.name,
            phone: serverCustomer.phone || undefined,
            rewardPoints: 500,
            tier: 'Silver',
            createdAt: serverCustomer.created_at,
            address: serverCustomer.address ? {
              fullName: serverCustomer.address.fullName,
              phone: serverCustomer.address.phone,
              street: serverCustomer.address.street,
              city: serverCustomer.address.city,
              state: serverCustomer.address.state,
              postalCode: serverCustomer.address.postalCode,
              country: serverCustomer.address.country
            } : undefined
          };
          setUserProfile(profile);
          setUser({ uid: serverCustomer.customer_id, email: serverCustomer.email, displayName: serverCustomer.name } as any);
          setIsCloudSynced(true);
          setAuthLoading(false);
          return;
        }
      } catch (err) {
        console.warn('[Server Session] Notice:', err);
      }

      // If no server session, listen to Firebase auth
      const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        if (!isMounted) return;
        setAuthLoading(false);

        if (currentUser) {
          setUser(currentUser);
          try {
            const userDocRef = doc(db, 'users', currentUser.uid);
            const snap = await getDoc(userDocRef);
            if (snap.exists()) {
              setUserProfile(snap.data() as UserProfile);
            } else {
              const initialProfile: UserProfile = {
                uid: currentUser.uid,
                email: currentUser.email || 'customer@kuku.village.order',
                displayName: currentUser.displayName || (currentUser.isAnonymous ? 'Guest Customer' : 'KuKu Member'),
                photoURL: currentUser.photoURL || undefined,
                rewardPoints: 500,
                tier: 'Silver',
                createdAt: new Date().toISOString(),
                address: {
                  fullName: currentUser.displayName || 'Aarav Patel',
                  street: 'Flat 402, Lotus Residency, MG Road',
                  city: 'Mumbai',
                  state: 'Maharashtra',
                  postalCode: '400053',
                  country: 'India',
                  phone: '+91 98201 54321'
                }
              };
              await setDoc(userDocRef, cleanFirestoreData(initialProfile), { merge: true });
              setUserProfile(initialProfile);
            }
          } catch (err) {
            console.warn('[Firestore] Profile sync notice:', err);
            setUserProfile({
              uid: currentUser.uid,
              email: currentUser.email || 'user@kuku.village.order',
              displayName: currentUser.displayName || 'KuKu Member',
              rewardPoints: 500,
              tier: 'Silver'
            });
          }
        }
      });

      return unsubscribe;
    }

    const unsubPromise = initAuth();
    return () => {
      isMounted = false;
      unsubPromise.then(unsub => { if (typeof unsub === 'function') unsub(); });
    };
  }, []);

  // Sync Cart with Firestore when user is authenticated
  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(cart));
      } catch (e) {
        console.error(e);
      }
      setIsCloudSynced(false);
      return;
    }

    const cartColRef = collection(db, 'users', user.uid, 'cart');

    const mergeLocalCart = async () => {
      try {
        const localItems = cart;
        if (localItems.length > 0) {
          for (const item of localItems) {
            const itemRef = doc(cartColRef, item.id);
            await setDoc(itemRef, cleanFirestoreData({ ...item, updatedAt: Date.now() }), { merge: true });
          }
        }
      } catch (err) {
        console.warn('[Cart Sync] Error pushing local items:', err);
      }
    };
    mergeLocalCart();

    const unsub = onSnapshot(cartColRef, (snapshot) => {
      const items: CartItem[] = [];
      snapshot.forEach(docSnap => {
        items.push(docSnap.data() as CartItem);
      });
      setCart(items);
      setIsCloudSynced(true);
      try {
        localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(items));
      } catch (e) {
        console.error(e);
      }
    }, (error) => {
      console.warn('[Cart Sync] Snapshot listener notice:', error);
      setIsCloudSynced(false);
    });

    return () => unsub();
  }, [user]);

  // Sync Orders from Firestore
  useEffect(() => {
    if (!user) {
      if (orders.length === 0) {
        const demoPartner = SHIPPING_PARTNERS.bluedart;
        const demoAddress = REGIONAL_CUSTOMER_PRESETS[0].address; // Mysuru
        const demoExecutive = getExecutiveForLocation(demoAddress.city, demoAddress.state);
        const demoCreated = new Date(Date.now() - 86400000 * 1);
        const demoCheckpoints = generateTrackingCheckpoints(demoCreated, 'out_for_delivery', demoPartner, demoAddress);
        const demoMilestones = generateRouteMilestones(
          RAMAPURA_FULFILLMENT_FACILITY,
          demoExecutive,
          demoAddress,
          'out_for_delivery',
          demoCreated
        );

        const demoOrder1: Order = {
          id: 'ord-demo-01',
          orderNumber: 'KUKU-884920',
          userId: 'guest',
          userEmail: 'member@kuku.village.order',
          domain: DOMAIN_NAME,
          items: [
            {
              productId: PRODUCTS[0].id,
              title: PRODUCTS[0].title,
              brand: PRODUCTS[0].brand,
              price: PRODUCTS[0].price,
              quantity: 1,
              size: 'UK/IND 9',
              color: 'Crimson Red',
              imageUrl: PRODUCTS[0].imageUrl
            },
            {
              productId: PRODUCTS[1].id,
              title: PRODUCTS[1].title,
              brand: PRODUCTS[1].brand,
              price: PRODUCTS[1].price,
              quantity: 1,
              size: 'Box of 6 Pcs',
              color: 'Golden Brown',
              imageUrl: PRODUCTS[1].imageUrl
            }
          ],
          subtotal: 5248,
          discount: 0,
          shippingCost: 0,
          tax: 262, // 5% GST
          total: 5510,
          status: 'out_for_delivery',
          trackingNumber: 'IN-KUKU-994827104',
          shippingAddress: demoAddress,
          paymentMethod: 'upi',
          createdAt: demoCreated.toISOString(),
          estimatedDelivery: 'Today by 3:45 PM (Mysuru)',
          partner: demoPartner,
          fulfillmentFacility: RAMAPURA_FULFILLMENT_FACILITY,
          deliveryExecutive: demoExecutive,
          routeMilestones: demoMilestones,
          checkpoints: demoCheckpoints,
          deliveryOtp: '7429',
          lastUpdated: new Date().toISOString()
        };

        const demoAddress2 = REGIONAL_CUSTOMER_PRESETS[1].address; // Bengaluru
        const demoPartner2 = SHIPPING_PARTNERS.delhivery;
        const demoExecutive2 = getExecutiveForLocation(demoAddress2.city, demoAddress2.state);
        const demoCreated2 = new Date(Date.now() - 3600000 * 5); // 5 hrs ago
        const demoCheckpoints2 = generateTrackingCheckpoints(demoCreated2, 'shipped', demoPartner2, demoAddress2);
        const demoMilestones2 = generateRouteMilestones(
          RAMAPURA_FULFILLMENT_FACILITY,
          demoExecutive2,
          demoAddress2,
          'shipped',
          demoCreated2
        );

        const demoOrder2: Order = {
          id: 'ord-demo-02',
          orderNumber: 'KUKU-552190',
          userId: 'guest',
          userEmail: 'member@kuku.village.order',
          domain: DOMAIN_NAME,
          items: [
            {
              productId: PRODUCTS[2]?.id || PRODUCTS[0].id,
              title: PRODUCTS[2]?.title || 'KuKu Signature Drop',
              brand: PRODUCTS[2]?.brand || 'KuKu Village',
              price: PRODUCTS[2]?.price || 2499,
              quantity: 1,
              size: 'L',
              color: 'Forest Green',
              imageUrl: PRODUCTS[2]?.imageUrl || PRODUCTS[0].imageUrl
            }
          ],
          subtotal: 2499,
          discount: 250,
          discountCode: 'KUKU10',
          shippingCost: 0,
          tax: 112,
          total: 2361,
          status: 'shipped',
          trackingNumber: 'IN-KUKU-441829031',
          shippingAddress: demoAddress2,
          paymentMethod: 'card',
          createdAt: demoCreated2.toISOString(),
          estimatedDelivery: 'Tomorrow by 11:30 AM (Bengaluru)',
          partner: demoPartner2,
          fulfillmentFacility: RAMAPURA_FULFILLMENT_FACILITY,
          deliveryExecutive: demoExecutive2,
          routeMilestones: demoMilestones2,
          checkpoints: demoCheckpoints2,
          deliveryOtp: '3184',
          lastUpdated: new Date().toISOString()
        };

        setOrders([demoOrder1, demoOrder2]);
      }
      return;
    }

    const ordersColRef = collection(db, 'users', user.uid, 'orders');
    const unsub = onSnapshot(ordersColRef, (snapshot) => {
      const ords: Order[] = [];
      const seenIds = new Set<string>();
      snapshot.forEach(docSnap => {
        const orderData = docSnap.data() as Order;
        if (orderData && orderData.id && !seenIds.has(orderData.id)) {
          seenIds.add(orderData.id);
          ords.push(orderData);
        }
      });
      ords.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(ords);

      // Keep active tracking order in sync if currently viewed
      setSelectedTrackingOrder(prev => {
        if (!prev) return null;
        const matching = ords.find(o => o.id === prev.id);
        return matching || prev;
      });
    }, (err) => {
      console.warn('[Orders Sync] Listener notice:', err);
    });

    return () => unsub();
  }, [user]);

  // Live order status updater & simulator
  const updateOrderStatus = useCallback(async (orderId: string, newStatus: Order['status']) => {
    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder) return;

    // Delivery Completion Protection: OTP verification is mandatory!
    if (newStatus === 'delivered' && !targetOrder.isOtpVerified) {
      setExecutiveOtpModalOrder(targetOrder);
      showToast(`🔒 Delivery Handshake OTP required for Order #${targetOrder.orderNumber}!`, 'info');
      return;
    }

    const partner = targetOrder.partner || SHIPPING_PARTNERS.bluedart;
    const executive = targetOrder.deliveryExecutive || getExecutiveForLocation(targetOrder.shippingAddress.city, targetOrder.shippingAddress.state);
    const facility = targetOrder.fulfillmentFacility || RAMAPURA_FULFILLMENT_FACILITY;

    // Delivery Initiation: dispatch OTP to customer's mobile number
    let otpSentAt = targetOrder.otpSentAt;
    if (newStatus === 'out_for_delivery') {
      otpSentAt = new Date().toISOString();
      const activeOtp = targetOrder.deliveryOtp || String(Math.floor(1000 + Math.random() * 9000));
      setSmsAlert({
        id: `sms-${Date.now()}`,
        toPhone: targetOrder.shippingAddress.phone,
        orderNumber: targetOrder.orderNumber,
        otp: activeOtp,
        executiveName: executive.name,
        sentAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
      });
      showToast(`📱 Delivery OTP sent to customer (${targetOrder.shippingAddress.phone}) upon delivery initiation`, 'info');
    }

    const updatedCheckpoints = generateTrackingCheckpoints(
      new Date(targetOrder.createdAt),
      newStatus,
      partner,
      targetOrder.shippingAddress
    );

    const updatedMilestones = generateRouteMilestones(
      facility,
      executive,
      targetOrder.shippingAddress,
      newStatus,
      new Date(targetOrder.createdAt)
    );

    const updatedOrder: Order = {
      ...targetOrder,
      status: newStatus,
      checkpoints: updatedCheckpoints,
      routeMilestones: updatedMilestones,
      fulfillmentFacility: facility,
      deliveryExecutive: executive,
      otpSentAt: otpSentAt || targetOrder.otpSentAt,
      lastUpdated: new Date().toISOString(),
      estimatedDelivery: newStatus === 'delivered' ? 'Delivered' : targetOrder.estimatedDelivery
    };

    // Update state immediately
    setOrders(prev => prev.map(o => o.id === orderId ? updatedOrder : o));
    if (selectedTrackingOrder?.id === orderId) {
      setSelectedTrackingOrder(updatedOrder);
    }

    const readableStatus = newStatus.replace(/_/g, ' ').toUpperCase();
    showToast(`Order #${targetOrder.orderNumber} status updated: ${readableStatus}`, 'success');

    if (newStatus === 'delivered') {
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
      } catch (e) {
        console.warn(e);
      }
    }

    // Persist to Cloud Firestore if logged in
    if (user) {
      try {
        const orderRef = doc(db, 'users', user.uid, 'orders', orderId);
        await setDoc(orderRef, cleanFirestoreData(updatedOrder), { merge: true });
      } catch (err) {
        console.warn('[Orders Status] Firestore error:', err);
      }
    }
  }, [orders, selectedTrackingOrder, user, showToast]);

  const advanceOrderStatusLive = useCallback(async (orderId: string) => {
    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder) return;
    const nextStatus = getNextOrderStatus(targetOrder.status);
    if (nextStatus === 'delivered' && !targetOrder.isOtpVerified) {
      setExecutiveOtpModalOrder(targetOrder);
      showToast(`🔒 Delivery Handshake OTP required to complete delivery of #${targetOrder.orderNumber}!`, 'info');
      return;
    }
    await updateOrderStatus(orderId, nextStatus);
  }, [orders, updateOrderStatus, showToast]);

  // Executive OTP Handshake Verification
  const verifyDeliveryOtp = useCallback(async (orderId: string, enteredOtp: string): Promise<{ success: boolean; message: string }> => {
    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder) {
      return { success: false, message: 'Order not found' };
    }

    const cleanedEntered = enteredOtp.trim();
    const correctOtp = (targetOrder.deliveryOtp || '').trim();

    if (cleanedEntered !== correctOtp) {
      showToast('❌ Invalid OTP! Code does not match customer registered OTP.', 'error');
      return { 
        success: false, 
        message: `Incorrect OTP. Please ask customer (${targetOrder.shippingAddress.fullName}) for the 4-digit code sent to ${targetOrder.shippingAddress.phone}.` 
      };
    }

    const partner = targetOrder.partner || SHIPPING_PARTNERS.bluedart;
    const executive = targetOrder.deliveryExecutive || getExecutiveForLocation(targetOrder.shippingAddress.city, targetOrder.shippingAddress.state);
    const facility = targetOrder.fulfillmentFacility || RAMAPURA_FULFILLMENT_FACILITY;

    const updatedCheckpoints = generateTrackingCheckpoints(
      new Date(targetOrder.createdAt),
      'delivered',
      partner,
      targetOrder.shippingAddress
    );

    const updatedMilestones = generateRouteMilestones(
      facility,
      executive,
      targetOrder.shippingAddress,
      'delivered',
      new Date(targetOrder.createdAt)
    );

    const completedOrder: Order = {
      ...targetOrder,
      status: 'delivered',
      isOtpVerified: true,
      otpVerifiedAt: new Date().toISOString(),
      otpVerifiedBy: executive.name,
      checkpoints: updatedCheckpoints,
      routeMilestones: updatedMilestones,
      fulfillmentFacility: facility,
      deliveryExecutive: executive,
      lastUpdated: new Date().toISOString(),
      estimatedDelivery: 'Delivered at Doorstep'
    };

    setOrders(prev => prev.map(o => o.id === orderId ? completedOrder : o));
    if (selectedTrackingOrder?.id === orderId) {
      setSelectedTrackingOrder(completedOrder);
    }
    if (executiveOtpModalOrder?.id === orderId) {
      setExecutiveOtpModalOrder(completedOrder);
    }

    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    } catch (e) {
      console.warn(e);
    }

    showToast(`✅ Handshake Verified! Order #${targetOrder.orderNumber} successfully delivered by ${executive.name}.`, 'success');

    if (user) {
      try {
        const orderRef = doc(db, 'users', user.uid, 'orders', orderId);
        await setDoc(orderRef, cleanFirestoreData(completedOrder), { merge: true });
      } catch (err) {
        console.warn('[Orders Handshake] Firestore error:', err);
      }
    }

    return { success: true, message: 'OTP verified successfully' };
  }, [orders, selectedTrackingOrder, executiveOtpModalOrder, user, showToast]);

  // Resend OTP to customer mobile number
  const resendDeliveryOtp = useCallback(async (orderId: string): Promise<{ success: boolean; message: string }> => {
    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder) {
      return { success: false, message: 'Order not found' };
    }

    const executive = targetOrder.deliveryExecutive || getExecutiveForLocation(targetOrder.shippingAddress.city, targetOrder.shippingAddress.state);
    const newOtp = String(Math.floor(1000 + Math.random() * 9000));
    const nowIso = new Date().toISOString();

    const updatedOrder: Order = {
      ...targetOrder,
      deliveryOtp: newOtp,
      otpSentAt: nowIso,
      lastUpdated: nowIso
    };

    setOrders(prev => prev.map(o => o.id === orderId ? updatedOrder : o));
    if (selectedTrackingOrder?.id === orderId) {
      setSelectedTrackingOrder(updatedOrder);
    }
    if (executiveOtpModalOrder?.id === orderId) {
      setExecutiveOtpModalOrder(updatedOrder);
    }

    setSmsAlert({
      id: `sms-${Date.now()}`,
      toPhone: targetOrder.shippingAddress.phone,
      orderNumber: targetOrder.orderNumber,
      otp: newOtp,
      executiveName: executive.name,
      sentAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    });

    showToast(`📱 Fresh OTP (${newOtp}) sent to ${targetOrder.shippingAddress.phone} via SMS`, 'info');

    if (user) {
      try {
        const orderRef = doc(db, 'users', user.uid, 'orders', orderId);
        await setDoc(orderRef, cleanFirestoreData(updatedOrder), { merge: true });
      } catch (err) {
        console.warn('[Resend OTP] Firestore error:', err);
      }
    }

    return { success: true, message: `New OTP dispatched to ${targetOrder.shippingAddress.phone}` };
  }, [orders, selectedTrackingOrder, executiveOtpModalOrder, user, showToast]);

  // Wishlist sync
  const toggleWishlist = useCallback(async (productId: string) => {
    setWishlist(prev => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter(id => id !== productId) : [...prev, productId];
      try {
        localStorage.setItem(LOCAL_STORAGE_WISHLIST_KEY, JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });

    const isAdded = !wishlist.includes(productId);
    showToast(isAdded ? 'Saved to your favorites' : 'Removed from favorites', 'info');

    if (user) {
      try {
        const itemRef = doc(db, 'users', user.uid, 'wishlist', productId);
        if (isAdded) {
          await setDoc(itemRef, cleanFirestoreData({ productId, addedAt: new Date().toISOString() }));
        } else {
          await deleteDoc(itemRef);
        }
      } catch (err) {
        console.warn('[Wishlist] Firestore sync error:', err);
      }
    }
  }, [user, wishlist, showToast]);

  const isWishlisted = useCallback((productId: string) => {
    return wishlist.includes(productId);
  }, [wishlist]);

  // Cart operations
  const addToCart = useCallback(async (product: Product, size?: string | number, color?: string, quantity: number = 1) => {
    const chosenSize = size || (product.sizes?.[0] ?? 'Standard');
    const chosenColor = color || (product.colors?.[0]?.name ?? 'Standard');
    const itemId = `${product.id}_${String(chosenSize).replace(/\s+/g, '')}_${chosenColor.replace(/\s+/g, '')}`;

    const existingIndex = cart.findIndex(i => i.id === itemId);
    let updatedCart: CartItem[];

    if (existingIndex > -1) {
      updatedCart = cart.map((item, idx) => 
        idx === existingIndex ? { ...item, quantity: item.quantity + quantity, updatedAt: Date.now() } : item
      );
    } else {
      const newItem: CartItem = {
        id: itemId,
        productId: product.id,
        title: product.title,
        brand: product.brand,
        price: product.price,
        originalPrice: product.originalPrice ?? undefined,
        quantity,
        size: chosenSize,
        color: chosenColor,
        imageUrl: product.imageUrl,
        updatedAt: Date.now()
      };
      updatedCart = [...cart, newItem];
    }

    setCart(updatedCart);
    showToast(`Added ${product.title} to bag! (${formatINR(product.price)})`, 'success');

    if (user) {
      try {
        const targetItem = updatedCart.find(i => i.id === itemId);
        if (targetItem) {
          const itemRef = doc(db, 'users', user.uid, 'cart', itemId);
          await setDoc(itemRef, cleanFirestoreData(targetItem), { merge: true });
        }
      } catch (err) {
        console.warn('[Cart] Firestore sync notice:', err);
      }
    } else {
      try {
        localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(updatedCart));
      } catch (e) {
        console.error(e);
      }
    }
  }, [cart, user, showToast]);

  const buyNow = useCallback((product: Product, size?: string | number, color?: string, quantity: number = 1) => {
    // Add product to bag
    addToCart(product, size, color, quantity);
    // Close any open product detail modal
    setSelectedProduct(null);
    // Directly navigate the user to Checkout screen
    setActiveTab('checkout');
  }, [addToCart]);

  const setLanguage = useCallback(async (newLang: SupportedLanguage) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem('kukuvillage_lang_v1', newLang);
    } catch (e) {}

    const langName = SUPPORTED_LANGUAGES.find(l => l.code === newLang)?.nativeName || newLang;
    const msg = getTranslation('languageChangedToast', newLang) || `Language updated to ${langName}`;
    showToast(msg, 'success');

    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        await setDoc(userDocRef, cleanFirestoreData({ preferredLanguage: newLang }), { merge: true });
        setUserProfile(prev => prev ? { ...prev, preferredLanguage: newLang } : null);
      } catch (err) {
        console.warn('[Language Sync] Notice:', err);
      }
    }
  }, [user, showToast]);

  const updateQuantity = useCallback(async (itemId: string, delta: number) => {
    const item = cart.find(i => i.id === itemId);
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      removeFromCart(itemId);
      return;
    }

    const updated = cart.map(i => i.id === itemId ? { ...i, quantity: newQty, updatedAt: Date.now() } : i);
    setCart(updated);

    if (user) {
      try {
        const itemRef = doc(db, 'users', user.uid, 'cart', itemId);
        await setDoc(itemRef, cleanFirestoreData({ ...item, quantity: newQty, updatedAt: Date.now() }), { merge: true });
      } catch (err) {
        console.warn('[Cart Update] Firestore error:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(updated));
    }
  }, [cart, user]);

  const removeFromCart = useCallback(async (itemId: string) => {
    const updated = cart.filter(i => i.id !== itemId);
    setCart(updated);
    showToast('Item removed from bag', 'info');

    if (user) {
      try {
        const itemRef = doc(db, 'users', user.uid, 'cart', itemId);
        await deleteDoc(itemRef);
      } catch (err) {
        console.warn('[Cart Remove] Firestore error:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(updated));
    }
  }, [cart, user, showToast]);

  const clearCart = useCallback(async () => {
    const itemsToDelete = [...cart];
    setCart([]);
    setPromoCode(null);
    localStorage.removeItem(LOCAL_STORAGE_CART_KEY);

    if (user) {
      try {
        for (const item of itemsToDelete) {
          const itemRef = doc(db, 'users', user.uid, 'cart', item.id);
          await deleteDoc(itemRef);
        }
      } catch (err) {
        console.warn('[Clear Cart] Firestore error:', err);
      }
    }
  }, [cart, user]);

  // INR Cart financial calculations
  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  const applyPromoCode = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    const config = VALID_PROMO_CODES[clean];

    if (!config) {
      showToast('Invalid or expired promo code', 'error');
      return { success: false, message: 'Invalid promo code' };
    }

    if (config.minOrder && cartSubtotal < config.minOrder) {
      showToast(`Minimum order of ${formatINR(config.minOrder)} required for ${clean}`, 'error');
      return { success: false, message: `Min order ${formatINR(config.minOrder)}` };
    }

    setPromoCode(clean);
    showToast(`Code "${clean}" applied: ${config.label}!`, 'success');
    return { success: true, message: config.label };
  }, [cartSubtotal, showToast]);

  const removePromoCode = useCallback(() => {
    setPromoCode(null);
    showToast('Promo code removed', 'info');
  }, [showToast]);

  const discountAmount = useMemo(() => {
    if (!promoCode || !VALID_PROMO_CODES[promoCode]) return 0;
    const config = VALID_PROMO_CODES[promoCode];
    if (config.percent > 0) {
      return Math.round((cartSubtotal * config.percent) / 100);
    }
    return 0;
  }, [cartSubtotal, promoCode]);

  const shippingCost = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    if (promoCode === 'FREESHIP' || cartSubtotal >= 999) return 0;
    return 79;
  }, [cartSubtotal, promoCode]);

  const taxAmount = useMemo(() => {
    const taxable = Math.max(0, cartSubtotal - discountAmount);
    return Math.round(taxable * 0.05); // 5% GST
  }, [cartSubtotal, discountAmount]);

  const cartTotal = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return Math.max(0, cartSubtotal - discountAmount + shippingCost + taxAmount);
  }, [cartSubtotal, discountAmount, shippingCost, taxAmount]);

  // Auth Operations
  const openAuthModal = useCallback((tab: 'login' | 'signup' = 'login') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    try {
      const serverCustomer = await apiLoginCustomer(email, pass);
      const prof: UserProfile = {
        uid: serverCustomer.customer_id,
        email: serverCustomer.email,
        displayName: serverCustomer.name,
        phone: serverCustomer.phone || undefined,
        rewardPoints: 500,
        tier: 'Silver',
        createdAt: serverCustomer.created_at,
        address: serverCustomer.address ? {
          fullName: serverCustomer.address.fullName,
          phone: serverCustomer.address.phone,
          street: serverCustomer.address.street,
          city: serverCustomer.address.city,
          state: serverCustomer.address.state,
          postalCode: serverCustomer.address.postalCode,
          country: serverCustomer.address.country
        } : undefined
      };
      setUserProfile(prof);
      setUser({ uid: serverCustomer.customer_id, email: serverCustomer.email, displayName: serverCustomer.name } as any);
      setIsCloudSynced(true);
      closeAuthModal();
      showToast(`Welcome back, ${serverCustomer.name}! Verified securely via server backend.`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to sign in', 'error');
      throw err;
    }
  };

  const signupWithEmail = async (email: string, pass: string, name: string, phone?: string) => {
    try {
      const serverCustomer = await apiRegisterCustomer({
        email,
        password: pass,
        name,
        phone: phone || '+91 98201 54321',
        address: {
          street: 'Flat 402, Lotus Residency, MG Road',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400053',
          country: 'India'
        }
      });

      const prof: UserProfile = {
        uid: serverCustomer.customer_id,
        email: serverCustomer.email,
        displayName: serverCustomer.name,
        phone: serverCustomer.phone || undefined,
        rewardPoints: 500,
        tier: 'Silver',
        createdAt: serverCustomer.created_at,
        address: serverCustomer.address ? {
          fullName: serverCustomer.address.fullName,
          phone: serverCustomer.address.phone,
          street: serverCustomer.address.street,
          city: serverCustomer.address.city,
          state: serverCustomer.address.state,
          postalCode: serverCustomer.address.postalCode,
          country: serverCustomer.address.country
        } : undefined
      };
      setUserProfile(prof);
      setUser({ uid: serverCustomer.customer_id, email: serverCustomer.email, displayName: serverCustomer.name } as any);
      setIsCloudSynced(true);
      closeAuthModal();
      showToast('Account registered! Customer data saved in secure backend SQL database.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Registration failed', 'error');
      throw err;
    }
  };

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      closeAuthModal();
      showToast('Signed in with Google!', 'success');
    } catch (err: any) {
      console.warn('Google sign-in notice:', err);
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/cancelled-popup-request') {
        showToast('Popup blocked by browser. Continuing in guest mode...', 'info');
        await loginGuest();
      } else {
        showToast(err.message || 'Google sign in failed', 'error');
      }
    }
  };

  const loginGuest = async () => {
    try {
      await signInAnonymously(auth);
      closeAuthModal();
      showToast('Welcome Guest! Your cart is cloud synchronized.', 'info');
    } catch (err: any) {
      console.warn('Anonymous auth fallback:', err);
      closeAuthModal();
      showToast('Welcome! Exploring as VIP Guest on kuku.village.order', 'info');
    }
  };

  const logout = async () => {
    try {
      await apiLogoutCustomer();
      try {
        await signOut(auth);
      } catch {}
      setUser(null);
      setUserProfile(null);
      setIsCloudSynced(false);
      showToast('Signed out successfully. Server session terminated.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to sign out', 'error');
    }
  };

  const updateUserProfileData = async (data: Partial<UserProfile>) => {
    if (!user) return;
    try {
      if (data.displayName || data.phone) {
        await apiUpdateCustomerProfile({
          name: data.displayName,
          phone: data.phone
        });
      }
      setUserProfile(prev => prev ? { ...prev, ...data } : null);
      showToast('Profile updated in secure SQL database', 'success');
    } catch (err: any) {
      setUserProfile(prev => prev ? { ...prev, ...data } : null);
      showToast(err.message || 'Could not save profile changes', 'info');
    }
  };

  const updateCustomerAddressData = async (addr: ShippingAddress) => {
    try {
      await apiUpdateCustomerAddress({
        fullName: addr.fullName,
        phone: addr.phone,
        street: addr.street || addr.streetVillage || '',
        city: addr.city,
        state: addr.state,
        postalCode: addr.postalCode,
        country: addr.country || 'India'
      });
      setUserProfile(prev => prev ? { ...prev, address: addr } : null);
      showToast('Delivery address saved to secure SQL database', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update address', 'error');
      throw err;
    }
  };

  // Place Order & Multi-step Checkout in INR with Real-time Logistics Linking
  const placeOrder = async (shipping: ShippingAddress, paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking'): Promise<Order> => {
    if (cart.length === 0) {
      throw new Error('Your bag is empty');
    }

    const orderNum = `KUKU-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const estDelivery = new Date(now.getTime() + 86400000 * 2).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    const assignedPartner = getRandomShippingPartner();
    const assignedExecutive = getExecutiveForLocation(shipping.city, shipping.state);
    const deliveryOtp = String(Math.floor(1000 + Math.random() * 9000));
    const checkpoints = generateTrackingCheckpoints(now, 'confirmed', assignedPartner, shipping);
    const routeMilestones = generateRouteMilestones(
      RAMAPURA_FULFILLMENT_FACILITY,
      assignedExecutive,
      shipping,
      'confirmed',
      now
    );

    const newOrder: Order = {
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      orderNumber: orderNum,
      userId: user?.uid || 'guest-user',
      userEmail: user?.email || 'customer@kuku.village.order',
      domain: DOMAIN_NAME,
      items: cart.map(item => ({
        productId: item.productId,
        title: item.title,
        brand: item.brand,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        imageUrl: item.imageUrl
      })),
      subtotal: cartSubtotal,
      discount: discountAmount,
      discountCode: promoCode || undefined,
      shippingCost,
      tax: taxAmount,
      total: cartTotal,
      status: 'confirmed',
      trackingNumber: `IN-KUKU-${Math.floor(100000000 + Math.random() * 900000000)}`,
      shippingAddress: shipping,
      paymentMethod,
      createdAt: now.toISOString(),
      estimatedDelivery: estDelivery,
      partner: assignedPartner,
      fulfillmentFacility: RAMAPURA_FULFILLMENT_FACILITY,
      deliveryExecutive: assignedExecutive,
      routeMilestones,
      checkpoints,
      deliveryOtp,
      lastUpdated: now.toISOString()
    };

    if (user) {
      try {
        const orderRef = doc(db, 'users', user.uid, 'orders', newOrder.id);
        await setDoc(orderRef, cleanFirestoreData(newOrder));

        const pointsEarned = Math.floor(cartTotal / 10);
        const userDocRef = doc(db, 'users', user.uid);
        await setDoc(userDocRef, cleanFirestoreData({
          rewardPoints: (userProfile?.rewardPoints || 0) + pointsEarned
        }), { merge: true });
        setUserProfile(prev => prev ? { ...prev, rewardPoints: prev.rewardPoints + pointsEarned } : null);
      } catch (err) {
        console.warn('[Orders] Error persisting order to Firestore:', err);
      }
    }

    setOrders(prev => {
      const filtered = prev.filter(o => o.id !== newOrder.id);
      return [newOrder, ...filtered];
    });
    setActiveOrder(newOrder);
    setSelectedTrackingOrder(newOrder);

    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.warn(e);
    }

    await clearCart();
    return newOrder;
  };

  const contextValue: AppContextType = {
    activeTab,
    setActiveTab,
    selectedProduct,
    setSelectedProduct,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    isSearchOpen,
    setIsSearchOpen,
    isMobileFrame,
    toggleMobileFrame,
    domainName: DOMAIN_NAME,
    fulfillmentFacility: RAMAPURA_FULFILLMENT_FACILITY,
    regionalPresets: REGIONAL_CUSTOMER_PRESETS,

    language,
    setLanguage,
    supportedLanguages: SUPPORTED_LANGUAGES,
    t,

    selectedTrackingOrder,
    setSelectedTrackingOrder,
    updateOrderStatus,
    advanceOrderStatusLive,

    verifyDeliveryOtp,
    resendDeliveryOtp,
    executiveOtpModalOrder,
    setExecutiveOtpModalOrder,
    smsAlert,
    dismissSmsAlert,

    user,
    userProfile,
    authLoading,
    isAuthModalOpen,
    authModalTab,
    openAuthModal,
    closeAuthModal,
    loginWithEmail,
    signupWithEmail,
    loginWithGoogle,
    loginGuest,
    logout,
    updateUserProfileData,
    updateCustomerAddressData,

    cart,
    addToCart,
    buyNow,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    promoCode,
    discountAmount,
    shippingCost,
    taxAmount,
    cartTotal,
    applyPromoCode,
    removePromoCode,
    isCloudSynced,

    wishlist,
    toggleWishlist,
    isWishlisted,

    orders,
    placeOrder,
    activeOrder,
    setActiveOrder,

    toasts,
    showToast
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
