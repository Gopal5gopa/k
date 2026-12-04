export interface Product {
  id: string;
  title: string;
  brand: string;
  price: number; // in INR (₹)
  originalPrice?: number;
  category: 'sneakers' | 'streetwear' | 'food' | 'accessories' | 'lifestyle';
  description: string;
  details: string[];
  imageUrl: string;
  images: string[];
  sizes: (string | number)[];
  colors: { name: string; hex: string }[];
  rating: number;
  reviewsCount: number;
  badge?: 'HOT' | 'SALE' | 'NEW' | 'LIMITED' | 'EXCLUSIVE' | 'FRESH' | 'BUNDLE';
  inStock: boolean;
  featured?: boolean;
  specs?: { [key: string]: string };
}

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  brand: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  size: string | number;
  color: string;
  imageUrl: string;
  updatedAt?: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  brand: string;
  price: number;
  quantity: number;
  size: string | number;
  color: string;
  imageUrl: string;
}

export interface ShippingAddress {
  fullName: string; // முழு பெயர்
  phone: string; // மொபைல் எண்
  postalCode: string; // PIN கோடு
  houseBuilding?: string; // வீட்டு/கட்டிட முகவரி
  streetVillage?: string; // தெரு/கிராமம்
  district?: string; // மாவட்டம்
  street: string;
  apt?: string;
  city: string;
  state: string; // மாநிலம்
  country: string;
}

export interface FulfillmentFacility {
  id: string;
  name: string;
  shortName: string;
  village: string;
  taluk: string;
  district: string;
  state: string;
  pincode: string;
  address: string;
  coordinates: { lat: number; lng: number };
  dispatchDock: string;
  status: 'operational' | 'dispatching';
  facilityPhone: string;
}

export interface DeliveryExecutive {
  name: string;
  phone: string;
  vehicleNumber: string;
  vehicleType: string; // e.g. 'Electric Cargo EV' | 'Express Logistics Van'
  badge: string; // e.g. 'Chamarajanagar RTO Certified'
  rating: number;
  deliveriesCount: number;
  currentLocationName: string;
  coordinates?: { lat: number; lng: number };
}

export interface RouteMilestone {
  id: string;
  stage: 'facility' | 'transit_hub' | 'delivery_executive' | 'customer_doorstep';
  name: string;
  location: string;
  district: string;
  state: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'active' | 'pending';
  executiveInfo?: string;
  coordinates?: { lat: number; lng: number };
}

export interface ShippingPartner {
  id: 'bluedart' | 'delhivery' | 'shadowfax' | 'ekart' | 'speedpost';
  name: string;
  badgeColor: string;
  website: string;
  trackingUrl: string;
  vehicleNumber?: string;
  riderName?: string;
  riderPhone?: string;
  currentLocation?: string;
  hubName: string;
  supportPhone: string;
}

export interface TrackingCheckpoint {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  timestamp: string;
  status: 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered';
  completed: boolean;
  current?: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userEmail: string;
  domain: string; // 'kuku.village.order'
  items: OrderItem[];
  subtotal: number;
  discount: number;
  discountCode?: string;
  shippingCost: number;
  tax: number;
  total: number;
  status: 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered';
  trackingNumber: string;
  shippingAddress: ShippingAddress;
  paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking';
  createdAt: string;
  estimatedDelivery: string;
  partner: ShippingPartner;
  checkpoints: TrackingCheckpoint[];
  deliveryOtp: string;
  otpSentAt?: string;
  otpVerifiedAt?: string;
  otpVerifiedBy?: string;
  isOtpVerified?: boolean;
  lastUpdated?: string;
  fulfillmentFacility?: FulfillmentFacility;
  deliveryExecutive?: DeliveryExecutive;
  routeMilestones?: RouteMilestone[];
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phone?: string;
  address?: ShippingAddress;
  rewardPoints: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'VIP Platinum';
  preferredLanguage?: string;
  createdAt?: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  avatar?: string;
}
