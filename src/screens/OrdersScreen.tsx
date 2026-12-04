import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, DOMAIN_NAME } from '../lib/currency';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Copy, 
  RotateCw,
  Navigation,
  KeyRound,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Warehouse
} from 'lucide-react';

export const OrdersScreen: React.FC = () => {
  const { 
    orders, 
    setActiveTab, 
    showToast, 
    addToCart, 
    setSelectedTrackingOrder,
    advanceOrderStatusLive,
    setExecutiveOtpModalOrder,
    updateOrderStatus
  } = useApp();

  const copyTracking = (code: string) => {
    navigator.clipboard?.writeText(code);
    showToast(`Copied tracking number: ${code}`, 'success');
  };

  // Guarantee strictly unique orders to prevent duplicate key errors
  const uniqueOrders = useMemo(() => {
    const seen = new Set<string>();
    return orders.filter(order => {
      if (!order.id) return false;
      if (seen.has(order.id)) return false;
      seen.add(order.id);
      return true;
    });
  }, [orders]);

  if (uniqueOrders.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
          <Package className="w-10 h-10 stroke-[1.5]" />
        </div>
        <h2 className="text-lg font-extrabold text-white">No Orders Yet</h2>
        <p className="text-xs text-zinc-400 max-w-xs mt-1 mb-6">
          When you place an order on {DOMAIN_NAME}, its live carrier status, transit logs, and delivery OTP will appear here.
        </p>
        <button
          onClick={() => setActiveTab('catalog')}
          className="py-3 px-6 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer active:scale-95"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="pb-28 pt-2 px-4 space-y-4 max-w-lg mx-auto">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-extrabold text-white">Order Tracking</h1>
          <p className="text-[11px] text-zinc-400">Real-time status linked with Indian shipping partners</p>
        </div>
        <span className="text-xs font-bold text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/20">
          {uniqueOrders.length} Active {uniqueOrders.length === 1 ? 'Order' : 'Orders'}
        </span>
      </div>

      {/* Central Logistics Facility Banner */}
      <div className="p-3 rounded-2xl bg-gradient-to-r from-orange-950/40 via-zinc-900 to-zinc-900 border border-orange-500/30 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-orange-600/20 border border-orange-500/40 flex items-center justify-center text-orange-400 shrink-0">
            <Warehouse className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
              <span>Ramapura Central Fulfillment Facility</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            </div>
            <div className="text-[10px] text-zinc-400">
              Chamarajanagar District, Karnataka (571444) • Direct Regional Dispatch
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {uniqueOrders.map((order, idx) => {
          const partner = order.partner;
          const executive = order.deliveryExecutive;
          const statusOrder = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
          const stepIndex = statusOrder.indexOf(order.status) + 1;

          return (
            <div
              key={`${order.id}-${idx}`}
              className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800/80 shadow-md space-y-4"
            >
              {/* Header: Order Number, Partner & Status */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white">Order #{order.orderNumber}</span>
                    {partner && (
                      <span className="text-[10px] font-bold text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded-md border border-zinc-700/60">
                        {partner.name.split(' ')[0]}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5">
                    Placed {new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    order.status === 'delivered' 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                      : order.status === 'out_for_delivery'
                      ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30 animate-pulse'
                      : order.status === 'shipped' 
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Route Indicator: Ramapura Facility -> Customer Location */}
              <div className="p-2.5 bg-zinc-950 rounded-xl border border-zinc-800/80 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-zinc-300 font-semibold truncate">
                  <span className="text-orange-400 font-bold">Ramapura Hub</span>
                  <span className="text-zinc-600">➔</span>
                  <span className="text-white font-bold">{order.shippingAddress.city}</span>
                  <span className="text-zinc-500 text-[10px]">({order.shippingAddress.state})</span>
                </div>
                {executive && (
                  <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 shrink-0">
                    {executive.vehicleNumber}
                  </span>
                )}
              </div>

              {/* Real-time Visual Tracking Timeline */}
              <div className="p-3.5 bg-zinc-950/80 rounded-xl border border-zinc-800/80 space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 font-bold text-white">
                    <Truck className="w-3.5 h-3.5 text-orange-400" />
                    <span>{partner?.name || 'Logistics Partner'}</span>
                  </div>
                  <span className="text-orange-400 font-extrabold">
                    {order.status === 'delivered' ? 'Delivered' : `Est: ${order.estimatedDelivery}`}
                  </span>
                </div>

                {/* 5-Step Interactive Tracking Bar */}
                <div className="relative flex items-center justify-between pt-1 pb-1 px-1">
                  {/* Progress Line Background */}
                  <div className="absolute top-1/2 left-4 right-4 -translate-y-1/2 h-0.5 bg-zinc-800 z-0" />
                  <div 
                    className="absolute top-1/2 left-4 -translate-y-1/2 h-0.5 bg-orange-500 z-0 transition-all duration-700" 
                    style={{ width: `${((stepIndex - 1) / 4) * 100}%` }}
                  />

                  {/* 5 Stages */}
                  {[
                    { label: 'Placed', icon: Clock },
                    { label: 'Packed', icon: Package },
                    { label: 'Shipped', icon: Truck },
                    { label: 'Out', icon: Navigation },
                    { label: 'Delivered', icon: CheckCircle2 }
                  ].map((step, idx) => {
                    const isDone = idx + 1 <= stepIndex;
                    const isCurrent = idx + 1 === stepIndex;
                    const Icon = step.icon;

                    return (
                      <div key={step.label} className="relative z-10 flex flex-col items-center">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                          isDone 
                            ? 'bg-orange-600 text-white shadow-md shadow-orange-600/40' 
                            : 'bg-zinc-800 text-zinc-500'
                        } ${isCurrent ? 'ring-2 ring-orange-400 scale-110' : ''}`}>
                          <Icon className="w-3 h-3" />
                        </div>
                        <span className={`text-[9px] mt-1 font-semibold ${isDone ? 'text-zinc-200' : 'text-zinc-600'}`}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Tracking AWB & Delivery OTP */}
                <div className="pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1 font-mono text-zinc-400">
                    <span className="text-[10px] text-zinc-500">AWB:</span>
                    <span className="text-zinc-200 font-bold">{order.trackingNumber}</span>
                    <button
                      onClick={() => copyTracking(order.trackingNumber)}
                      className="text-orange-400 hover:text-white p-0.5 ml-1"
                      title="Copy Tracking Number"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>

                  {order.deliveryOtp && (
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-zinc-300">
                      <KeyRound className="w-3 h-3 text-orange-400" />
                      <span>OTP: <strong className="text-orange-400 font-mono">{order.deliveryOtp}</strong></span>
                    </div>
                  )}
                </div>

                {/* Primary Action: Open Live Tracking Map Modal */}
                <div className="pt-1 flex gap-2">
                  <button
                    onClick={() => setSelectedTrackingOrder(order)}
                    className="flex-1 py-2 px-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Live Track on Map & Route</span>
                  </button>

                  {/* Simulator button */}
                  <button
                    onClick={() => advanceOrderStatusLive(order.id)}
                    className="py-2 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white font-semibold text-[11px] rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
                    title="Simulate advancing to next transit stage"
                  >
                    <RotateCw className="w-3 h-3 text-orange-400" />
                    <span className="hidden sm:inline">Next Stage</span>
                  </button>
                </div>
              </div>

              {/* Items Summary */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  Purchased Items ({order.items.length})
                </div>

                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover bg-zinc-950 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-zinc-200 truncate">{item.title}</h4>
                        <div className="text-[10px] text-zinc-400 mt-0.5">
                          {item.size} • {item.color} • Qty {item.quantity}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-white shrink-0">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order total & Shipping Carrier Link */}
              <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-zinc-400">Total Paid ({order.paymentMethod?.toUpperCase()}): </span>
                  <span className="font-extrabold text-white text-sm">{formatINR(order.total)}</span>
                </div>

                <div className="flex items-center gap-2">
                  {partner?.website && (
                    <a
                      href={partner.website}
                      target="_blank"
                      rel="noreferrer"
                      className="py-1.5 px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-[11px] flex items-center gap-1 transition-colors"
                    >
                      <span>{partner.id.toUpperCase()}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}

                  <button
                    onClick={() => {
                      order.items.forEach(it => {
                        addToCart({
                          id: it.productId,
                          title: it.title,
                          brand: it.brand,
                          price: it.price,
                          category: 'sneakers',
                          description: '',
                          details: [],
                          imageUrl: it.imageUrl,
                          images: [it.imageUrl],
                          sizes: [it.size],
                          colors: [{ name: it.color, hex: '#18181b' }],
                          rating: 5,
                          reviewsCount: 1,
                          inStock: true
                        }, it.size, it.color, it.quantity);
                      });
                      setActiveTab('cart');
                    }}
                    className="py-1.5 px-3 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>Reorder</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
