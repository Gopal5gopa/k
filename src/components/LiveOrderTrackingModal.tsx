import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order, ShippingAddress } from '../types';
import { formatINR, DOMAIN_NAME } from '../lib/currency';
import { 
  RAMAPURA_FULFILLMENT_FACILITY, 
  REGIONAL_CUSTOMER_PRESETS,
  getExecutiveForLocation,
  generateRouteMilestones,
  generateTrackingCheckpoints
} from '../lib/tracking';
import { 
  X, 
  Truck, 
  Package, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  ExternalLink, 
  ShieldCheck, 
  Copy, 
  Navigation, 
  RotateCw, 
  KeyRound, 
  ChevronRight,
  Warehouse,
  UserCheck,
  Compass,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';

interface Props {
  order: Order;
  onClose: () => void;
}

export const LiveOrderTrackingModal: React.FC<Props> = ({ order, onClose }) => {
  const { advanceOrderStatusLive, updateOrderStatus, setExecutiveOtpModalOrder, showToast } = useApp();
  const [selectedRoutePresetIndex, setSelectedRoutePresetIndex] = useState<number | null>(null);

  const copyTracking = (code: string) => {
    navigator.clipboard?.writeText(code);
    showToast(`Copied tracking number: ${code}`, 'success');
  };

  const partner = order.partner;
  const isDelivered = order.status === 'delivered';
  const isOutForDelivery = order.status === 'out_for_delivery';
  const isShipped = order.status === 'shipped';

  const facility = order.fulfillmentFacility || RAMAPURA_FULFILLMENT_FACILITY;
  const activeDestination: ShippingAddress = selectedRoutePresetIndex !== null 
    ? REGIONAL_CUSTOMER_PRESETS[selectedRoutePresetIndex].address 
    : order.shippingAddress;

  const executive = order.deliveryExecutive || getExecutiveForLocation(activeDestination.city, activeDestination.state);

  // Compute percentage progress along delivery path
  const progressMap = {
    confirmed: 15,
    processing: 38,
    shipped: 65,
    out_for_delivery: 88,
    delivered: 100
  };
  const currentProgress = progressMap[order.status] || 15;

  // Active route milestones
  const milestones = order.routeMilestones && selectedRoutePresetIndex === null
    ? order.routeMilestones
    : generateRouteMilestones(facility, executive, activeDestination, order.status, new Date(order.createdAt));

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-6 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black tracking-wider text-white">
                #{order.orderNumber}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-orange-600/20 text-orange-400 border border-orange-500/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
                Live Logistics Tracker
              </span>
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5 flex items-center gap-1.5">
              <span>Dispatched from <strong className="text-zinc-200">Ramapura, Chamarajanagar Dist</strong></span>
              <span>•</span>
              <span>{DOMAIN_NAME}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">

          {/* Fulfillment Facility Origin Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-orange-950/40 via-zinc-900 to-zinc-900 border border-orange-500/30">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-orange-600/20 border border-orange-500/40 flex items-center justify-center text-orange-400">
                  <Warehouse className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white">{facility.shortName}</span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Active Dispatch Hub
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">
                    {facility.village}, {facility.district}, {facility.state} - {facility.pincode}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[9px] font-bold text-orange-400 block font-mono">{facility.dispatchDock}</span>
                <span className="text-[9px] text-zinc-500">24x7 High-Speed Node</span>
              </div>
            </div>
          </div>

          {/* Schematic Route Visualization & Interactive Stage Tracker */}
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-zinc-950 to-zinc-900 border border-zinc-800 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-bold text-white">
                <Compass className="w-3.5 h-3.5 text-orange-400 animate-spin" />
                <span>Facility-to-Doorstep Transit Route</span>
              </div>
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                ETA: {order.estimatedDelivery}
              </span>
            </div>

            {/* 4-Node Visual Pathway */}
            <div className="bg-zinc-950/90 rounded-xl border border-zinc-800/80 p-3 space-y-3">
              {/* Graphic Progress Track */}
              <div className="relative h-2 bg-zinc-800 rounded-full mx-2 my-3">
                <div 
                  className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-700 relative"
                  style={{ width: `${currentProgress}%` }}
                >
                  {/* Delivery Van / Courier Pin */}
                  <div className="absolute -right-3 -top-2.5 w-7 h-7 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-lg shadow-orange-600/50 border-2 border-white animate-bounce">
                    <Truck className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>

              {/* 4 Multi-node Route Markers */}
              <div className="grid grid-cols-4 gap-1 text-center">
                {/* Node 1: Ramapura Facility */}
                <div className="flex flex-col items-center">
                  <div className="w-5 h-5 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-orange-500/30">
                    1
                  </div>
                  <span className="text-[10px] font-bold text-white mt-1 leading-tight">Ramapura Hub</span>
                  <span className="text-[8px] text-zinc-500 leading-tight">Chamarajanagar</span>
                </div>

                {/* Node 2: Transit Gateway */}
                <div className="flex flex-col items-center">
                  <div className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    ['shipped', 'out_for_delivery', 'delivered'].includes(order.status)
                      ? 'bg-amber-500 text-black'
                      : 'bg-zinc-800 text-zinc-500'
                  }`}>
                    2
                  </div>
                  <span className="text-[10px] font-bold text-zinc-200 mt-1 leading-tight">Kollegal NH-948</span>
                  <span className="text-[8px] text-zinc-500 leading-tight">Linehaul Transit</span>
                </div>

                {/* Node 3: Delivery Executive */}
                <div className="flex flex-col items-center">
                  <div className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    ['out_for_delivery', 'delivered'].includes(order.status)
                      ? 'bg-orange-500 text-white'
                      : 'bg-zinc-800 text-zinc-500'
                  }`}>
                    3
                  </div>
                  <span className="text-[10px] font-bold text-zinc-200 mt-1 leading-tight">{executive.name.split(' ')[0]}</span>
                  <span className="text-[8px] text-zinc-500 leading-tight">Assigned Executive</span>
                </div>

                {/* Node 4: Regional Customer Destination */}
                <div className="flex flex-col items-center">
                  <div className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    isDelivered ? 'bg-emerald-500 text-white' : 'bg-zinc-800 text-zinc-500'
                  }`}>
                    4
                  </div>
                  <span className="text-[10px] font-bold text-zinc-200 mt-1 leading-tight">{activeDestination.city}</span>
                  <span className="text-[8px] text-zinc-500 leading-tight">Customer Doorstep</span>
                </div>
              </div>

              {/* Status Banner in Map Box */}
              <div className="p-2 bg-zinc-900/80 rounded-lg text-center text-xs font-semibold text-zinc-300 border border-zinc-800/60">
                {isDelivered 
                  ? '✅ Package successfully handed over & OTP verified at doorstep' 
                  : isOutForDelivery 
                  ? `🛵 Out for delivery with ${executive.name} in ${activeDestination.city}` 
                  : isShipped
                  ? `🚚 In transit on regional linehaul from Ramapura, Chamarajanagar`
                  : `📦 Picked & packed at Ramapura Central Facility, Chamarajanagar District`}
              </div>
            </div>

            {/* OTP Security Verification & Handshake Box */}
            {isDelivered || order.isOtpVerified ? (
              <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs font-black text-white">Delivery Handshake Verified</div>
                    <div className="text-[10px] text-zinc-400">
                      OTP matched & confirmed by {order.otpVerifiedBy || executive.name}
                    </div>
                  </div>
                </div>
                <div className="px-2.5 py-1 bg-zinc-950 border border-emerald-500/50 rounded-lg text-xs font-mono font-black text-emerald-400">
                  OTP {order.deliveryOtp} ✓
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-orange-950/30 border border-orange-800/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-orange-400 shrink-0" />
                    <div>
                      <div className="text-[11px] font-extrabold text-white">Delivery Verification Handshake OTP</div>
                      <div className="text-[10px] text-zinc-400">Sent via SMS to registered mobile: {activeDestination.phone}</div>
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-zinc-950 border border-orange-500/50 rounded-lg text-sm font-mono font-black text-orange-400 tracking-widest shadow-inner shrink-0">
                    {order.deliveryOtp || '4829'}
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-zinc-400">Executive must verify code to complete handover</span>
                  <button
                    onClick={() => setExecutiveOtpModalOrder(order)}
                    className="py-1.5 px-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Executive Input OTP</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Assigned Delivery Executive Card */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white font-black text-sm shadow-md">
                  {executive.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-extrabold text-white">{executive.name}</h4>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
                      ★ {executive.rating} ({executive.deliveriesCount} drops)
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-400">{executive.badge} • Last-Mile Courier</p>
                </div>
              </div>

              <a
                href={`tel:${executive.phone}`}
                className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl hover:bg-emerald-500/20 transition-all cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Executive</span>
              </a>
            </div>

            {/* Vehicle & Live GPS Coordinates */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-zinc-800/80">
              <div className="p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-800/60">
                <span className="text-[10px] text-zinc-500 block">Assigned Vehicle</span>
                <span className="font-mono text-zinc-200 font-bold text-[11px] block mt-0.5">
                  {executive.vehicleNumber}
                </span>
                <span className="text-[9px] text-zinc-400 truncate block">{executive.vehicleType}</span>
              </div>

              <div className="p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-800/60">
                <span className="text-[10px] text-zinc-500 block">Carrier Waybill (AWB)</span>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="font-mono text-zinc-200 font-bold text-[11px] truncate">
                    {order.trackingNumber}
                  </span>
                  <button
                    onClick={() => copyTracking(order.trackingNumber)}
                    className="text-orange-400 hover:text-white p-0.5"
                    title="Copy AWB"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
                <span className="text-[9px] text-zinc-400">{partner?.name || 'Blue Dart Express'}</span>
              </div>
            </div>
          </div>

          {/* Regional Route Selector Simulator: View routes to various customer locations */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
                <Navigation className="w-3.5 h-3.5 text-orange-400" />
                <span>Regional Customer Destinations (from Ramapura Hub)</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">Karnataka & Interstate</span>
            </div>

            <p className="text-[11px] text-zinc-400">
              Simulate logistics delivery routes from the Ramapura, Chamarajanagar facility to regional customer locations:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {REGIONAL_CUSTOMER_PRESETS.map((preset, idx) => {
                const isSelected = selectedRoutePresetIndex === idx || (selectedRoutePresetIndex === null && order.shippingAddress.city.toLowerCase() === preset.address.city.toLowerCase());
                return (
                  <button
                    key={preset.name}
                    onClick={() => {
                      setSelectedRoutePresetIndex(idx);
                      showToast(`Viewing route: Ramapura Facility ➔ ${preset.name} (${preset.distanceFromRamapura})`, 'info');
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-orange-600/15 border-orange-500 text-white shadow-md' 
                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                    }`}
                  >
                    <div className="text-[11px] font-bold leading-tight">{preset.name.split(' (')[0]}</div>
                    <div className="text-[9px] text-orange-400 font-mono mt-0.5">{preset.distanceFromRamapura} • {preset.travelTime}</div>
                  </button>
                );
              })}
            </div>

            {selectedRoutePresetIndex !== null && (
              <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 flex items-start gap-2">
                <Info className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">
                    Simulated Route: {REGIONAL_CUSTOMER_PRESETS[selectedRoutePresetIndex].routePath}
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">
                    Customer: {activeDestination.fullName} • {activeDestination.street}, {activeDestination.city} ({activeDestination.postalCode})
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Live Status Simulator Controls (Demo Feature) */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-900 to-orange-950/20 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
                <RotateCw className="w-3.5 h-3.5 text-orange-400" />
                <span>Simulate Logistics Movement</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">Syncs with Cloud</span>
            </div>

            <p className="text-[11px] text-zinc-400">
              Advance through the 5 real-time delivery milestones from Ramapura facility to customer doorstep:
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => advanceOrderStatusLive(order.id)}
                className="flex-1 py-2 px-3 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
              >
                <span>Advance to Next Stage</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <select
                value={order.status}
                onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                className="px-2 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-300 font-medium focus:outline-none focus:border-orange-500"
              >
                <option value="confirmed">1. Confirmed at Ramapura</option>
                <option value="processing">2. Packed at Ramapura</option>
                <option value="shipped">3. Shipped (In Transit)</option>
                <option value="out_for_delivery">4. Out for Delivery</option>
                <option value="delivered">5. Delivered at Doorstep</option>
              </select>
            </div>
          </div>

          {/* Detailed 4-Phase Logistics Route Milestones */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
              <span>Logistics Route Checkpoints</span>
              <span className="text-[10px] text-orange-400 normal-case font-normal">Dispatched from Ramapura Facility</span>
            </h4>

            <div className="space-y-4 relative pl-3 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-800">
              {milestones.map((m) => {
                const isCompleted = m.status === 'completed';
                const isActive = m.status === 'active';

                return (
                  <div key={m.id} className="relative flex gap-3 items-start">
                    {/* Checkpoint Dot */}
                    <div className={`relative z-10 w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      isCompleted 
                        ? 'bg-emerald-500 text-white shadow-md' 
                        : isActive 
                        ? 'bg-orange-600 text-white ring-4 ring-orange-500/30 animate-pulse' 
                        : 'bg-zinc-800 text-zinc-600 border border-zinc-700'
                    }`}>
                      {isCompleted ? <CheckCircle2 className="w-3 h-3" /> : <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>

                    {/* Milestone details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h5 className={`text-xs font-bold ${isActive ? 'text-orange-400' : isCompleted ? 'text-zinc-100' : 'text-zinc-500'}`}>
                          {m.name}
                        </h5>
                        <span className="text-[10px] text-zinc-500 font-mono">
                          {m.timestamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        {m.description}
                      </p>
                      {m.executiveInfo && (
                        <div className="text-[10px] text-zinc-400 font-medium mt-1 bg-zinc-900/60 px-2 py-1 rounded-md border border-zinc-800/60 inline-block">
                          {m.executiveInfo}
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-[10px] text-zinc-500 mt-1">
                        <MapPin className="w-2.5 h-2.5 text-orange-400" />
                        <span>{m.location}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Package Contents & Regional Destination Summary */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-400 uppercase text-[10px] tracking-wider">
                Regional Customer Address
              </span>
              <span className="text-zinc-300 font-semibold">{activeDestination.fullName}</span>
            </div>
            <p className="text-zinc-300">
              {activeDestination.street}, {activeDestination.city}, {activeDestination.state} - {activeDestination.postalCode}
            </p>
            <div className="text-zinc-400 flex justify-between pt-1 border-t border-zinc-800">
              <span>Total Paid ({order.paymentMethod?.toUpperCase()}):</span>
              <span className="font-extrabold text-white">{formatINR(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1 text-[11px] text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Fulfillment Hub: Ramapura (Chamarajanagar Dist)</span>
          </div>
          <button
            onClick={onClose}
            className="py-2 px-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
