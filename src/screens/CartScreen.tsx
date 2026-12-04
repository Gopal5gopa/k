import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, DOMAIN_NAME } from '../lib/currency';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  Tag, 
  Check, 
  ArrowRight, 
  CloudLightning, 
  ShieldCheck, 
  CreditCard, 
  Truck, 
  X, 
  Sparkles,
  Smartphone,
  Building,
  Lock,
  Globe,
  Warehouse
} from 'lucide-react';
import { ShippingAddress } from '../types';
import { REGIONAL_CUSTOMER_PRESETS, RAMAPURA_FULFILLMENT_FACILITY } from '../lib/tracking';

export const CartScreen: React.FC = () => {
  const { 
    cart, 
    updateQuantity, 
    removeFromCart, 
    clearCart, 
    cartSubtotal, 
    discountAmount, 
    shippingCost, 
    taxAmount, 
    cartTotal, 
    promoCode, 
    applyPromoCode, 
    removePromoCode, 
    isCloudSynced, 
    user, 
    userProfile,
    openAuthModal, 
    setActiveTab, 
    placeOrder,
    t
  } = useApp();

  const [inputCode, setInputCode] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Indian Shipping Address
  const [shippingForm, setShippingForm] = useState<ShippingAddress>({
    fullName: userProfile?.displayName || user?.displayName || 'Aarav Patel',
    street: userProfile?.address?.street || 'Flat 402, Lotus Residency, MG Road',
    city: userProfile?.address?.city || 'Mumbai',
    state: userProfile?.address?.state || 'Maharashtra',
    postalCode: userProfile?.address?.postalCode || '400053',
    country: 'India',
    phone: userProfile?.phone || '+91 98201 54321'
  });

  const [shippingSpeed, setShippingSpeed] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod' | 'netbanking'>('upi');

  const handleApplyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const res = applyPromoCode(inputCode);
    if (res.success) {
      setInputCode('');
    }
  };

  const handleStartCheckout = () => {
    setActiveTab('checkout');
  };

  const handleFinalPlaceOrder = async () => {
    setIsSubmitting(true);
    try {
      await placeOrder(shippingForm, paymentMethod);
      setIsCheckingOut(false);
      setActiveTab('orders');
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
          <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
        </div>
        <h2 className="text-lg font-extrabold text-white">{t('emptyBag')}</h2>
        <p className="text-xs text-zinc-400 max-w-xs mt-1 mb-6">
          {t('emptyBagSubtitle')}
        </p>
        <button
          onClick={() => setActiveTab('catalog')}
          className="py-3 px-6 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer active:scale-95"
        >
          {t('exploreDrops')}
        </button>
      </div>
    );
  }

  const expressExtra = shippingSpeed === 'express' ? 149 : 0;
  const finalPayable = cartTotal + expressExtra;

  return (
    <div className="pb-32 pt-2 px-4 space-y-4 max-w-lg mx-auto">
      {/* Cloud Sync Status Banner */}
      <div className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
        isCloudSynced && user 
          ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300' 
          : 'bg-zinc-900 border-zinc-800 text-zinc-300'
      }`}>
        <div className="flex items-center gap-2">
          <CloudLightning className={`w-4 h-4 ${isCloudSynced ? 'text-emerald-400 animate-pulse' : 'text-orange-400'}`} />
          <div>
            <div className="font-bold text-white leading-tight">
              {isCloudSynced ? 'Firestore Cloud Bag Active' : 'Local Guest Bag'}
            </div>
            <div className="text-[10px] text-zinc-400">
              {user ? `Synced across devices on ${DOMAIN_NAME}` : 'Sign in to access your bag across all devices'}
            </div>
          </div>
        </div>

        {!user ? (
          <button
            onClick={() => openAuthModal('signup')}
            className="text-xs font-bold text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-lg hover:bg-orange-500/20 transition-colors"
          >
            Connect Cloud
          </button>
        ) : (
          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
            LIVE
          </span>
        )}
      </div>

      {/* Cart Items List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold px-1">
          <span>Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
          <button
            onClick={clearCart}
            className="text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
          >
            Clear Bag
          </button>
        </div>

        {cart.map((item) => (
          <div
            key={item.id}
            className="flex gap-3 p-3 rounded-2xl bg-zinc-900 border border-zinc-800/80 shadow-sm"
          >
            {/* Thumbnail */}
            <img
              src={item.imageUrl}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-xl object-cover bg-zinc-950 shrink-0"
            />

            {/* Info */}
            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div>
                <div className="flex items-start justify-between gap-1">
                  <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider truncate">
                    {item.brand}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-zinc-500 hover:text-rose-400 p-0.5 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h3 className="text-xs font-bold text-white truncate">
                  {item.title}
                </h3>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-medium">
                    {item.size}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-medium">
                    {item.color}
                  </span>
                </div>
              </div>

              {/* Price and Stepper */}
              <div className="flex items-center justify-between mt-2 pt-1 border-t border-zinc-800/60">
                <span className="text-sm font-extrabold text-white">
                  {formatINR(item.price * item.quantity)}
                </span>

                <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-lg p-0.5">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    className="p-1 text-zinc-400 hover:text-white rounded hover:bg-zinc-800 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-bold text-white min-w-[16px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    className="p-1 text-zinc-400 hover:text-white rounded hover:bg-zinc-800 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Promo Code Input */}
      <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800/80">
        <form onSubmit={handleApplyCode} className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="Promo code (e.g. KUKU20)"
              className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white uppercase placeholder-zinc-500 focus:outline-none focus:border-orange-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Apply
          </button>
        </form>

        {promoCode && (
          <div className="mt-2.5 flex items-center justify-between p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-emerald-400 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>Applied "{promoCode}"</span>
            </div>
            <button
              onClick={removePromoCode}
              className="text-zinc-400 hover:text-white text-[11px] underline cursor-pointer"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      {/* Order Cost Breakdown in INR */}
      <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800/80 space-y-2.5 text-xs">
        <div className="flex justify-between text-zinc-400">
          <span>Subtotal</span>
          <span className="text-zinc-200 font-semibold">{formatINR(cartSubtotal)}</span>
        </div>

        {discountAmount > 0 && (
          <div className="flex justify-between text-emerald-400">
            <span>Promo Discount</span>
            <span className="font-semibold">-{formatINR(discountAmount)}</span>
          </div>
        )}

        <div className="flex justify-between text-zinc-400">
          <span>Shipping (India)</span>
          <span className="text-zinc-200 font-semibold">
            {shippingCost === 0 ? 'FREE' : formatINR(shippingCost)}
          </span>
        </div>

        <div className="flex justify-between text-zinc-400">
          <span>Estimated GST (5%)</span>
          <span className="text-zinc-200 font-semibold">{formatINR(taxAmount)}</span>
        </div>

        <div className="pt-2 border-t border-zinc-800 flex justify-between items-baseline">
          <span className="text-sm font-bold text-white">Total Payable</span>
          <span className="text-xl font-black text-white">{formatINR(cartTotal)}</span>
        </div>
      </div>

      {/* Sticky Bottom Checkout Bar */}
      <div className="fixed bottom-14 left-0 right-0 z-30 p-3 bg-zinc-950/95 backdrop-blur-lg border-t border-zinc-800/80 max-w-lg mx-auto">
        <button
          onClick={handleStartCheckout}
          className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-extrabold text-xs flex items-center justify-between shadow-xl shadow-orange-600/30 transition-all cursor-pointer active:scale-95"
        >
          <span>Proceed to Pay</span>
          <div className="flex items-center gap-1.5">
            <span>{formatINR(cartTotal)}</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Multi-step Checkout Modal */}
      {isCheckingOut && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto space-y-5 animate-in slide-in-from-bottom-6">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider">
                  Step {checkoutStep} of 3 • {DOMAIN_NAME}
                </span>
                <h3 className="text-base font-extrabold text-white">
                  {checkoutStep === 1 && 'Delivery Address (India)'}
                  {checkoutStep === 2 && 'Shipping Speed'}
                  {checkoutStep === 3 && 'Payment via UPI / Card / COD'}
                </h3>
              </div>
              <button
                onClick={() => setIsCheckingOut(false)}
                className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step 1: Address */}
            {checkoutStep === 1 && (
              <div className="space-y-3">
                {/* Ramapura Fulfillment Facility Dispatch Alert */}
                <div className="p-3 rounded-xl bg-orange-950/30 border border-orange-500/30 flex items-start gap-2.5 text-xs">
                  <Warehouse className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-extrabold text-white">Dispatches from Ramapura Central Facility</div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">
                      Chamarajanagar District, Karnataka (571444) • Direct linehaul dispatch with live executive tracking
                    </div>
                  </div>
                </div>

                {/* Quick Regional Presets */}
                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1.5">
                    Fast Regional Address Presets (South India & Metros)
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {REGIONAL_CUSTOMER_PRESETS.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => setShippingForm(p.address)}
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-orange-500 text-left text-[11px] text-zinc-300 hover:text-white transition-all cursor-pointer"
                      >
                        <span className="font-bold block truncate">{p.name.split(' (')[0]}</span>
                        <span className="text-[9px] text-orange-400 font-mono">{p.distanceFromRamapura} from hub</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={shippingForm.fullName}
                    onChange={(e) => setShippingForm({ ...shippingForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Flat / House No. / Street</label>
                  <input
                    type="text"
                    value={shippingForm.street}
                    onChange={(e) => setShippingForm({ ...shippingForm, street: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">City</label>
                    <input
                      type="text"
                      value={shippingForm.city}
                      onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">State</label>
                    <input
                      type="text"
                      value={shippingForm.state}
                      onChange={(e) => setShippingForm({ ...shippingForm, state: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">PIN Code (6 digits)</label>
                    <input
                      type="text"
                      value={shippingForm.postalCode}
                      onChange={(e) => setShippingForm({ ...shippingForm, postalCode: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">Mobile (+91)</label>
                    <input
                      type="text"
                      value={shippingForm.phone}
                      onChange={(e) => setShippingForm({ ...shippingForm, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCheckoutStep(2)}
                  className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer mt-4"
                >
                  Continue to Shipping
                </button>
              </div>
            )}

            {/* Step 2: Shipping Method */}
            {checkoutStep === 2 && (
              <div className="space-y-3">
                <div
                  onClick={() => setShippingSpeed('standard')}
                  className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                    shippingSpeed === 'standard' 
                      ? 'bg-orange-950/20 border-orange-500/80 text-white' 
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Truck className="w-5 h-5 text-orange-400" />
                    <div>
                      <div className="text-xs font-bold text-white">Standard Delivery (2-4 Days)</div>
                      <div className="text-[10px] text-zinc-400">Doorstep tracking via Blue Dart / Delhivery</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-400">
                    {shippingCost === 0 ? 'FREE' : formatINR(shippingCost)}
                  </span>
                </div>

                <div
                  onClick={() => setShippingSpeed('express')}
                  className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                    shippingSpeed === 'express' 
                      ? 'bg-orange-950/20 border-orange-500/80 text-white' 
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <div>
                      <div className="text-xs font-bold text-white">KuKu Priority Express (Same-Day / Next-Day)</div>
                      <div className="text-[10px] text-zinc-400">Priority packing and express air cargo</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-white">+{formatINR(149)}</span>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(1)}
                    className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(3)}
                    className="flex-1 py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl"
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Payment */}
            {checkoutStep === 3 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  {[
                    { 
                      id: 'upi', 
                      label: 'UPI (Google Pay, PhonePe, Paytm, BHIM)', 
                      desc: 'Instant zero-fee biometric checkout via Indian UPI QR/App', 
                      icon: Smartphone 
                    },
                    { 
                      id: 'card', 
                      label: 'Credit or Debit Card (RuPay, Visa, Mastercard)', 
                      desc: 'Encrypted via RBI compliant tokenized payment gateway', 
                      icon: CreditCard 
                    },
                    { 
                      id: 'netbanking', 
                      label: 'Net Banking (All Indian Banks)', 
                      desc: 'HDFC, SBI, ICICI, Axis, Kotak, PNB & 50+ Banks', 
                      icon: Building 
                    },
                    { 
                      id: 'cod', 
                      label: 'Cash on Delivery (COD)', 
                      desc: 'Pay cash upon delivery verification at your door', 
                      icon: Truck 
                    }
                  ].map((method) => {
                    const Icon = method.icon;
                    const isSelected = paymentMethod === method.id;
                    return (
                      <div
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id as any)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                          isSelected 
                            ? 'bg-orange-950/30 border-orange-500/80 text-white' 
                            : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${isSelected ? 'text-orange-400' : 'text-zinc-500'}`} />
                          <div>
                            <div className="text-xs font-bold text-white">{method.label}</div>
                            <div className="text-[10px] text-zinc-400">{method.desc}</div>
                          </div>
                        </div>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-2 ${
                          isSelected ? 'border-orange-500 bg-orange-500 text-white' : 'border-zinc-700'
                        }`}>
                          {isSelected && <Check className="w-2.5 h-2.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Final Order Review Summary */}
                <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs space-y-1">
                  <div className="flex justify-between text-zinc-400">
                    <span>Items Total</span>
                    <span>{formatINR(cartSubtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-400">
                    <span>Shipping Speed</span>
                    <span>{shippingSpeed === 'express' ? formatINR(149) : 'Standard (FREE)'}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Total Due in INR</span>
                    <span className="text-white font-extrabold text-sm">
                      {formatINR(finalPayable)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
                  <Lock className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Secure 256-bit Firestore Cloud Order on {DOMAIN_NAME}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(2)}
                    className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleFinalPlaceOrder}
                    className="flex-2 py-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-600/30 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'Securing Transaction...' : `Pay ${formatINR(finalPayable)}`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
