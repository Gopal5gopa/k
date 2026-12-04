import { 
  ShippingPartner, 
  TrackingCheckpoint, 
  ShippingAddress, 
  Order, 
  FulfillmentFacility, 
  DeliveryExecutive, 
  RouteMilestone 
} from '../types';

/**
 * KuKu Village Central Fulfillment Facility Configuration
 * Located in Ramapura, Chamarajanagar District, Karnataka
 */
export const RAMAPURA_FULFILLMENT_FACILITY: FulfillmentFacility = {
  id: 'KUKU-FAC-RAMAPURA-KA10',
  name: 'KuKu Village Central Fulfillment & Logistics Facility',
  shortName: 'Ramapura Fulfillment Center',
  village: 'Ramapura',
  taluk: 'Hanur / Kollegal',
  district: 'Chamarajanagar District',
  state: 'Karnataka',
  pincode: '571444',
  address: 'Survey No. 42/1, MM Hills Expressway, Ramapura, Chamarajanagar District, Karnataka - 571444',
  coordinates: { lat: 12.0089, lng: 77.4042 },
  dispatchDock: 'Bay 03 (South India Fast Logistics)',
  status: 'operational',
  facilityPhone: '+91 8225 294821'
};

/**
 * Regional Delivery Executives roster mapped to regional delivery zones
 */
export const REGIONAL_DELIVERY_EXECUTIVES: Record<string, DeliveryExecutive> = {
  chamarajanagar: {
    name: 'Basavaraju M.',
    phone: '+91 94812 63821',
    vehicleNumber: 'KA-10-Q-4921',
    vehicleType: 'Tata Ace Electric Cargo (Chamarajanagar RTO)',
    badge: 'Chamarajanagar Star Executive',
    rating: 4.94,
    deliveriesCount: 428,
    currentLocationName: 'Ramapura to Chamarajanagar Main Highway SH-79',
    coordinates: { lat: 11.9261, lng: 76.9437 }
  },
  mysuru: {
    name: 'Kumar Swamy N.',
    phone: '+91 98451 77123',
    vehicleNumber: 'KA-09-EA-3120',
    vehicleType: 'Mahindra Zor Grand Cargo EV (Mysuru RTO)',
    badge: 'Mysuru Heritage Route Specialist',
    rating: 4.88,
    deliveriesCount: 395,
    currentLocationName: 'T. Narasipura - Mysuru Ring Road Gateway',
    coordinates: { lat: 12.2958, lng: 76.6394 }
  },
  bengaluru: {
    name: 'Suresh Gowda',
    phone: '+91 97410 88219',
    vehicleNumber: 'KA-05-EV-8842',
    vehicleType: 'Ashok Leyland Bada Dost Express (Bengaluru South RTO)',
    badge: 'Expressway Highway Linehaul Lead',
    rating: 4.96,
    deliveriesCount: 642,
    currentLocationName: 'Kanakapura Expressway to Bengaluru Hub',
    coordinates: { lat: 12.9716, lng: 77.5946 }
  },
  coimbatore: {
    name: 'M. Vignesh',
    phone: '+91 98422 66311',
    vehicleNumber: 'TN-38-BZ-2109',
    vehicleType: 'Force Urbania Express Van',
    badge: 'Interstate Ghats Delivery Pro',
    rating: 4.91,
    deliveriesCount: 310,
    currentLocationName: 'Sathyamangalam - Chamarajanagar Border Gate',
    coordinates: { lat: 11.5034, lng: 77.2411 }
  },
  mumbai_metro: {
    name: 'Vikram Singh',
    phone: '+91 98201 98765',
    vehicleNumber: 'MH-02-CB-4821',
    vehicleType: 'Blue Dart Aviation Connector Van',
    badge: 'Air Cargo Express Lead',
    rating: 4.85,
    deliveriesCount: 512,
    currentLocationName: 'Bhiwandi Sorting Hub, Mumbai Metro',
    coordinates: { lat: 19.2969, lng: 73.0631 }
  },
  delhi_ncr: {
    name: 'Amit Verma',
    phone: '+91 98112 34567',
    vehicleNumber: 'DL-01-AX-9912',
    vehicleType: 'Delhivery Smart Express Cargo',
    badge: 'North Metro Fleet Pro',
    rating: 4.82,
    deliveriesCount: 470,
    currentLocationName: 'Aerocity Air Cargo Terminal, New Delhi',
    coordinates: { lat: 28.5562, lng: 77.1000 }
  }
};

/**
 * Pick an appropriate delivery executive based on delivery destination city/state
 */
export const getExecutiveForLocation = (city: string, state: string): DeliveryExecutive => {
  const c = (city || '').toLowerCase();
  const s = (state || '').toLowerCase();

  if (c.includes('chamarajanagar') || c.includes('ramapura') || c.includes('hanur') || c.includes('kollegal') || c.includes('gundlupet')) {
    return REGIONAL_DELIVERY_EXECUTIVES.chamarajanagar;
  }
  if (c.includes('mysuru') || c.includes('mysore') || c.includes('mandya') || c.includes('nanjangud') || c.includes('t narasipura')) {
    return REGIONAL_DELIVERY_EXECUTIVES.mysuru;
  }
  if (c.includes('bengaluru') || c.includes('bangalore') || c.includes('ramanagara') || c.includes('hosur') || c.includes('tumkur')) {
    return REGIONAL_DELIVERY_EXECUTIVES.bengaluru;
  }
  if (c.includes('coimbatore') || c.includes('ooty') || c.includes('nilgiris') || c.includes('erode') || s.includes('tamil')) {
    return REGIONAL_DELIVERY_EXECUTIVES.coimbatore;
  }
  if (c.includes('mumbai') || c.includes('pune') || c.includes('thane') || s.includes('maharashtra')) {
    return REGIONAL_DELIVERY_EXECUTIVES.mumbai_metro;
  }
  if (c.includes('delhi') || c.includes('noida') || c.includes('gurugram') || c.includes('gurgaon')) {
    return REGIONAL_DELIVERY_EXECUTIVES.delhi_ncr;
  }
  // Default to Chamarajanagar/Mysuru/Bengaluru corridor executive
  return REGIONAL_DELIVERY_EXECUTIVES.bengaluru;
};

/**
 * Official Indian Carrier Partners integrated with KuKu Logistics
 */
export const SHIPPING_PARTNERS: Record<string, ShippingPartner> = {
  bluedart: {
    id: 'bluedart',
    name: 'Blue Dart Apex Express',
    badgeColor: 'bg-blue-600',
    website: 'https://www.bluedart.com',
    trackingUrl: 'https://www.bluedart.com/tracking',
    vehicleNumber: 'KA-10-Q-4921',
    riderName: 'Basavaraju M.',
    riderPhone: '+91 94812 63821',
    currentLocation: 'Ramapura Dispatch Facility, Chamarajanagar Dist',
    hubName: 'KuKu Ramapura Central Facility, Chamarajanagar Dist',
    supportPhone: '1860 233 1234'
  },
  delhivery: {
    id: 'delhivery',
    name: 'Delhivery Surface & Express Air',
    badgeColor: 'bg-red-600',
    website: 'https://www.delhivery.com',
    trackingUrl: 'https://www.delhivery.com/tracking',
    vehicleNumber: 'KA-05-EV-8842',
    riderName: 'Suresh Gowda',
    riderPhone: '+91 97410 88219',
    currentLocation: 'Kollegal NH-948 Gateway, Chamarajanagar',
    hubName: 'Delhivery South Karnataka Node, Mysuru Road',
    supportPhone: '0124 671 9500'
  },
  shadowfax: {
    id: 'shadowfax',
    name: 'Shadowfax Regional Fleet',
    badgeColor: 'bg-amber-600',
    website: 'https://www.shadowfax.in',
    trackingUrl: 'https://tracker.shadowfax.in',
    vehicleNumber: 'KA-09-EA-3120',
    riderName: 'Kumar Swamy N.',
    riderPhone: '+91 98451 77123',
    currentLocation: 'T. Narasipura - Mysuru Corridor',
    hubName: 'Shadowfax Chamarajanagar Feeder Station',
    supportPhone: '080 6817 2518'
  },
  ekart: {
    id: 'ekart',
    name: 'Ekart Pan-India Logistics',
    badgeColor: 'bg-emerald-600',
    website: 'https://ekartlogistics.com',
    trackingUrl: 'https://ekartlogistics.com/shipmenttrack',
    vehicleNumber: 'KA-10-T-3120',
    riderName: 'Chethan Kumar',
    riderPhone: '+91 94480 55192',
    currentLocation: 'Hanur Logistics Park, Chamarajanagar',
    hubName: 'Ekart Ramapura Facility Hub',
    supportPhone: '1800 208 9898'
  }
};

export const getRandomShippingPartner = (): ShippingPartner => {
  const keys = Object.keys(SHIPPING_PARTNERS);
  const pickedKey = keys[Math.floor(Math.random() * keys.length)];
  return SHIPPING_PARTNERS[pickedKey];
};

/**
 * Generate comprehensive Route Milestones explicitly tracing from:
 * 1. Facility: Ramapura, Chamarajanagar District (Origin)
 * 2. Intermediate Transit Hub: Kollegal / NH-948 Gateway / Regional Sorting
 * 3. Delivery Executive: Assigned local executive with vehicle & contact
 * 4. Regional Customer Destination: Customer doorstep
 */
export const generateRouteMilestones = (
  facility: FulfillmentFacility,
  executive: DeliveryExecutive,
  destination: ShippingAddress,
  status: Order['status'],
  createdAt: Date
): RouteMilestone[] => {
  const t0 = new Date(createdAt);
  const t1 = new Date(t0.getTime() + 1000 * 60 * 45); // +45m
  const t2 = new Date(t0.getTime() + 1000 * 60 * 180); // +3h
  const t3 = new Date(t0.getTime() + 1000 * 60 * 420); // +7h

  const formatTs = (d: Date) => {
    return `${d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}`;
  };

  const statusOrder: Order['status'][] = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
  const currentIndex = statusOrder.indexOf(status);

  return [
    {
      id: 'mile-1',
      stage: 'facility',
      name: 'Fulfillment Facility Dispatch',
      location: `${facility.village}, ${facility.district}`,
      district: facility.district,
      state: facility.state,
      description: `Dispatched from ${facility.name} (Bay 03). Barcode verified, tamper-proof seal affixed, and cleared for regional transit.`,
      timestamp: formatTs(t0),
      status: currentIndex >= 1 ? 'completed' : 'active',
      executiveInfo: `Facility Manager: Basavaraj M. • PIN: ${facility.pincode}`,
      coordinates: facility.coordinates
    },
    {
      id: 'mile-2',
      stage: 'transit_hub',
      name: 'Regional Logistics Transit Gateway',
      location: `Kollegal - NH-948 Gateway, ${facility.district}`,
      district: facility.district,
      state: 'Karnataka',
      description: `In transit via Chamarajanagar District Feeder Route towards ${destination.city} regional sorting corridor.`,
      timestamp: formatTs(t1),
      status: currentIndex >= 2 ? 'completed' : currentIndex === 1 ? 'active' : 'pending',
      executiveInfo: `Transported on High-Speed Feeder Truck • SH-79 / NH-948`,
      coordinates: { lat: 12.1554, lng: 77.1147 }
    },
    {
      id: 'mile-3',
      stage: 'delivery_executive',
      name: 'Handed Over to Delivery Executive',
      location: `${destination.city} Central Delivery Node`,
      district: destination.city,
      state: destination.state,
      description: `Package received by delivery executive ${executive.name}. Loaded into vehicle ${executive.vehicleNumber} for final mile dispatch.`,
      timestamp: formatTs(t2),
      status: currentIndex >= 3 ? 'completed' : currentIndex === 2 ? 'active' : 'pending',
      executiveInfo: `${executive.name} (${executive.phone}) • ${executive.vehicleType}`,
      coordinates: executive.coordinates || { lat: 12.2958, lng: 76.6394 }
    },
    {
      id: 'mile-4',
      stage: 'customer_doorstep',
      name: 'Regional Customer Destination',
      location: `${destination.street}, ${destination.city}`,
      district: destination.city,
      state: destination.state,
      description: currentIndex >= 4 
        ? `Delivered to customer at ${destination.city}. Handover verified with secure customer OTP.`
        : `Final doorstep delivery address in ${destination.city}, ${destination.state} (${destination.postalCode}). OTP required for handover.`,
      timestamp: formatTs(t3),
      status: currentIndex >= 4 ? 'completed' : currentIndex === 3 ? 'active' : 'pending',
      executiveInfo: `Target Address: ${destination.street}, ${destination.city} • PIN: ${destination.postalCode}`,
      coordinates: { lat: 12.3051, lng: 76.6551 }
    }
  ];
};

/**
 * Generate 5 Tracking checkpoints linking Ramapura fulfillment facility
 */
export const generateTrackingCheckpoints = (
  createdAtDate: Date,
  status: Order['status'],
  partner: ShippingPartner,
  address: ShippingAddress
): TrackingCheckpoint[] => {
  const t0 = new Date(createdAtDate);
  const t1 = new Date(t0.getTime() + 1000 * 60 * 30);
  const t2 = new Date(t0.getTime() + 1000 * 60 * 120);
  const t3 = new Date(t0.getTime() + 1000 * 60 * 360);
  const t4 = new Date(t0.getTime() + 1000 * 60 * 720);

  const formatTime = (d: Date) => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  const formatDate = (d: Date) => d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

  const statusHierarchy: Order['status'][] = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
  const currentIndex = statusHierarchy.indexOf(status);

  const executive = getExecutiveForLocation(address.city, address.state);

  return [
    {
      id: 'cp-1',
      title: 'Order Verified & Queued for Packing',
      subtitle: `Received at Ramapura Facility, Chamarajanagar Dist (PIN 571444)`,
      location: 'Ramapura Fulfillment Center, Chamarajanagar Dist, Karnataka',
      timestamp: `${formatDate(t0)}, ${formatTime(t0)}`,
      status: 'confirmed',
      completed: currentIndex >= 0,
      current: currentIndex === 0
    },
    {
      id: 'cp-2',
      title: 'Packed & Dispatched from Ramapura Facility',
      subtitle: `Scanned at Dispatch Dock Bay 03 • Sealed with tamper-proof seal`,
      location: 'KuKu Central Facility, Ramapura, Chamarajanagar District',
      timestamp: `${formatDate(t1)}, ${formatTime(t1)}`,
      status: 'processing',
      completed: currentIndex >= 1,
      current: currentIndex === 1
    },
    {
      id: 'cp-3',
      title: `Dispatched via ${partner.name}`,
      subtitle: `Linehaul transit via Kollegal NH-948 Gateway • Vehicle #${partner.vehicleNumber || executive.vehicleNumber}`,
      location: `Chamarajanagar District Feeder Corridor to ${address.city}`,
      timestamp: `${formatDate(t2)}, ${formatTime(t2)}`,
      status: 'shipped',
      completed: currentIndex >= 2,
      current: currentIndex === 2
    },
    {
      id: 'cp-4',
      title: 'Out for Delivery with Executive',
      subtitle: `Assigned to delivery executive ${executive.name} (${executive.phone}) on ${executive.vehicleType}`,
      location: `${address.city}, ${address.state}`,
      timestamp: `${formatDate(t3)}, ${formatTime(t3)}`,
      status: 'out_for_delivery',
      completed: currentIndex >= 3,
      current: currentIndex === 3
    },
    {
      id: 'cp-5',
      title: 'Delivered at Doorstep',
      subtitle: `Handover verified with Customer OTP • Origin: Ramapura Facility`,
      location: `${address.street}, ${address.city}, ${address.state} - ${address.postalCode}`,
      timestamp: `${formatDate(t4)}, ${formatTime(t4)}`,
      status: 'delivered',
      completed: currentIndex >= 4,
      current: currentIndex === 4
    }
  ];
};

export const getNextOrderStatus = (current: Order['status']): Order['status'] => {
  switch (current) {
    case 'confirmed':
      return 'processing';
    case 'processing':
      return 'shipped';
    case 'shipped':
      return 'out_for_delivery';
    case 'out_for_delivery':
      return 'delivered';
    case 'delivered':
      return 'confirmed';
    default:
      return 'confirmed';
  }
};

/**
 * Regional preset customer addresses for testing route simulation across South India & national locations
 */
export const REGIONAL_CUSTOMER_PRESETS = [
  {
    name: 'Mysuru (Heritage City)',
    distanceFromRamapura: '118 km',
    travelTime: '2 hrs 25 mins',
    routePath: 'Ramapura ➔ Kollegal (NH-948) ➔ T. Narasipura ➔ Mysuru Ring Road',
    address: {
      fullName: 'Ananya Urs',
      street: '14, Saraswathipuram Main Road, Near Fire Brigade',
      city: 'Mysuru',
      state: 'Karnataka',
      postalCode: '570009',
      country: 'India',
      phone: '+91 98451 44221'
    }
  },
  {
    name: 'Bengaluru (Koramangala Tech Hub)',
    distanceFromRamapura: '165 km',
    travelTime: '3 hrs 40 mins',
    routePath: 'Ramapura ➔ Malavalli ➔ Kanakapura Expressway ➔ Bengaluru South',
    address: {
      fullName: 'Rohan Deshmukh',
      street: '42, 80 Feet Road, 4th Block, Koramangala',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560034',
      country: 'India',
      phone: '+91 97410 88219'
    }
  },
  {
    name: 'Chamarajanagar Town (District Center)',
    distanceFromRamapura: '58 km',
    travelTime: '1 hr 15 mins',
    routePath: 'Ramapura ➔ Hanur ➔ Yelandur ➔ Chamarajanagar Town Court Road',
    address: {
      fullName: 'Basavarajappa K.',
      street: 'Near B.R. Hills Road, Gandhinagar Extension',
      city: 'Chamarajanagar',
      state: 'Karnataka',
      postalCode: '571313',
      country: 'India',
      phone: '+91 94812 63821'
    }
  },
  {
    name: 'Gundlupet (Bandipur Gateway)',
    distanceFromRamapura: '82 km',
    travelTime: '1 hr 45 mins',
    routePath: 'Ramapura ➔ Chamarajanagar Bypass ➔ NH-766 Gundlupet',
    address: {
      fullName: 'Pooja Hegde',
      street: 'KSRTC Bus Stand Road, Ward No 3',
      city: 'Gundlupet',
      state: 'Karnataka',
      postalCode: '571111',
      country: 'India',
      phone: '+91 94480 33190'
    }
  },
  {
    name: 'Coimbatore (Interstate South)',
    distanceFromRamapura: '140 km',
    travelTime: '3 hrs 10 mins',
    routePath: 'Ramapura ➔ Hasanur ➔ Sathyamangalam Ghats ➔ Coimbatore RS Puram',
    address: {
      fullName: 'Karthik Subramanian',
      street: '22, DB Road, RS Puram',
      city: 'Coimbatore',
      state: 'Tamil Nadu',
      postalCode: '641002',
      country: 'India',
      phone: '+91 98422 66311'
    }
  },
  {
    name: 'Mumbai (Western Metro Air Cargo)',
    distanceFromRamapura: '1,120 km',
    travelTime: '1 Day 4 hrs',
    routePath: 'Ramapura Facility ➔ Kempegowda BLR Air Cargo ➔ CSIA Mumbai ➔ Andheri',
    address: {
      fullName: 'Aarav Patel',
      street: 'Flat 402, Lotus Residency, MG Road, Andheri West',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400053',
      country: 'India',
      phone: '+91 98201 54321'
    }
  }
];
