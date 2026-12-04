import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, DOMAIN_NAME } from '../lib/currency';
import { ShippingAddress } from '../types';
import { REGIONAL_CUSTOMER_PRESETS, RAMAPURA_FULFILLMENT_FACILITY } from '../lib/tracking';
import { 
  ArrowLeft, 
  MapPin, 
  ShoppingBag, 
  Check, 
  CreditCard, 
  Smartphone, 
  Building, 
  Truck, 
  ShieldCheck, 
  Lock, 
  Warehouse, 
  AlertCircle,
  Sparkles,
  ChevronRight,
  Edit2
} from 'lucide-react';

export const CheckoutScreen: React.FC = () => {
  const { 
    cart, 
    cartSubtotal, 
    discountAmount, 
    shippingCost, 
    taxAmount, 
    cartTotal, 
    promoCode,
    user, 
    userProfile, 
    placeOrder, 
    setActiveTab, 
    showToast,
    t 
  } = useApp();

  // Multi-step Checkout Flow:
  // Step 1: Delivery Address (டெலிவரி முகவரி)
  // Step 2: Order Summary (ஆர்டர் சுருக்கம்)
  // Step 3: Payment (பணம் செலுத்துதல்)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shippingSpeed, setShippingSpeed] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod' | 'netbanking'>('upi');

  // Delivery Address Form State with all required fields
  const [addressForm, setAddressForm] = useState({
    fullName: userProfile?.displayName || user?.displayName || '',
    phone: userProfile?.phone || '',
    postalCode: userProfile?.address?.postalCode || '',
    houseBuilding: userProfile?.address?.street?.split(',')[0] || '',
    streetVillage: userProfile?.address?.street?.split(',')[1] || '',
    district: userProfile?.address?.city || '',
    state: userProfile?.address?.state || 'Tamil Nadu',
  });

  // Validation Error State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedAddress, setSavedAddress] = useState<ShippingAddress | null>(null);

  // Address validation logic ensuring all required details are provided
  const validateAddress = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!addressForm.fullName.trim()) {
      newErrors.fullName = `${t('fullNameLabel')} is required`;
    }

    const cleanPhone = addressForm.phone.replace(/\D/g, '');
    if (!cleanPhone) {
      newErrors.phone = `${t('mobileLabel')} is required`;
    } else if (cleanPhone.length < 10) {
      newErrors.phone = 'Enter valid 10-digit mobile number';
    }

    const cleanPin = addressForm.postalCode.replace(/\D/g, '');
    if (!cleanPin) {
      newErrors.postalCode = `${t('pinCodeLabel')} is required`;
    } else if (cleanPin.length !== 6) {
      newErrors.postalCode = 'PIN Code must be 6 digits';
    }

    if (!addressForm.houseBuilding.trim()) {
      newErrors.houseBuilding = `${t('houseBuildingLabel')} is required`;
    }

    if (!addressForm.streetVillage.trim()) {
      newErrors.streetVillage = `${t('streetVillageLabel')} is required`;
    }

    if (!addressForm.district.trim()) {
      newErrors.district = `${t('districtLabel')} is required`;
    }

    if (!addressForm.state.trim()) {
      newErrors.state = `${t('stateLabel')} is required`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle 'Save Address / Continue' button click
  const handleSaveAddressAndContinue = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateAddress()) {
      showToast(t('fillAllDetailsWarning'), 'error');
      return;
    }

    const formattedShippingAddress: ShippingAddress = {
      fullName: addressForm.fullName.trim(),
      phone: addressForm.phone.trim(),
      postalCode: addressForm.postalCode.trim(),
      houseBuilding: addressForm.houseBuilding.trim(),
      streetVillage: addressForm.streetVillage.trim(),
      district: addressForm.district.trim(),
      street: `${addressForm.houseBuilding.trim()}, ${addressForm.streetVillage.trim()}`,
      city: addressForm.district.trim(),
      state: addressForm.state.trim(),
      country: 'India',
    };

    setSavedAddress(formattedShippingAddress);
    setErrors({});
    showToast(t('addressSavedSuccess'), 'success');
    setCurrentStep(2); // Proceed directly to Order Summary
  };

  // Quick preset loader helper
  const handleApplyPreset = (preset: typeof REGIONAL_CUSTOMER_PRESETS[0]) => {
    setAddressForm({
      fullName: preset.address.fullName || userProfile?.displayName || 'Thiru Kumar',
      phone: preset.address.phone || '+91 94432 10987',
      postalCode: preset.address.postalCode,
      houseBuilding: preset.address.street.split(',')[0]?.trim() || 'No. 12, Amman Koil Street',
      streetVillage: preset.address.street.split(',')[1]?.trim() || preset.address.city,
      district: preset.address.city,
      state: preset.address.state,
    });
    setErrors({});
    showToast(`Loaded ${preset.name.split(' (')[0]} address preset`, 'info');
  };

  // Final Order Placement
  const handleFinalPayment = async () => {
    if (!savedAddress) {
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    try {
      await placeOrder(savedAddress, paymentMethod);
      showToast(t('orderConfirmedToast'), 'success');
      setActiveTab('orders');
    } catch (err: any) {
      showToast(err.message || 'Payment failed. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
          <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
        </div>
        <h2 className="text-xl font-extrabold text-white">{t('emptyBag')}</h2>
        <p className="text-xs text-zinc-400 max-w-xs mt-1.5 mb-6">
          {t('emptyBagSubtitle')}
        </p>
        <button
          onClick={() => setActiveTab('home')}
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
    <div className="pb-36 pt-3 px-3 sm:px-4 space-y-4 max-w-lg mx-auto">
      {/* Top Header with Back Navigation & Step Progress */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
        <button
          onClick={() => {
            if (currentStep === 3) setCurrentStep(2);
            else if (currentStep === 2) setCurrentStep(1);
            else setActiveTab('cart');
          }}
          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer transition-colors flex items-center gap-1.5 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{currentStep === 1 ? t('backToBag') : t('back')}</span>
        </button>

        <div className="text-right">
          <span className="text-[10px] font-black uppercase tracking-wider text-orange-500 block">
            {t('stepOf', { current: currentStep, total: 3 })}
          </span>
          <span className="text-xs font-bold text-zinc-300">
            {currentStep === 1 && t('step1Address')}
            {currentStep === 2 && t('step2Summary')}
            {currentStep === 3 && t('step3Payment')}
          </span>
        </div>
      </div>

      {/* Visual Step Indicator Bar */}
      <div className="grid grid-cols-3 gap-1.5">
        <div 
          onClick={() => setCurrentStep(1)}
          className={`h-1.5 rounded-full transition-all cursor-pointer ${
            currentStep >= 1 ? 'bg-orange-500' : 'bg-zinc-800'
          }`}
          title={t('step1Address')}
        />
        <div 
          onClick={() => { if (savedAddress) setCurrentStep(2); }}
          className={`h-1.5 rounded-full transition-all ${
            savedAddress ? 'cursor-pointer' : 'cursor-not-allowed opacity-40'
          } ${
            currentStep >= 2 ? 'bg-orange-500' : 'bg-zinc-800'
          }`}
          title={t('step2Summary')}
        />
        <div 
          onClick={() => { if (savedAddress) setCurrentStep(3); }}
          className={`h-1.5 rounded-full transition-all ${
            savedAddress ? 'cursor-pointer' : 'cursor-not-allowed opacity-40'
          } ${
            currentStep === 3 ? 'bg-orange-500' : 'bg-zinc-800'
          }`}
          title={t('step3Payment')}
        />
      </div>

      {/* Dispatches Alert */}
      <div className="p-3 rounded-2xl bg-orange-950/20 border border-orange-500/30 flex items-start gap-2.5 text-xs">
        <Warehouse className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
        <div className="flex-1">
          <div className="font-extrabold text-white flex items-center justify-between">
            <span>{t('dispatchesFromRamapura')}</span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 font-mono font-bold">
              PIN {RAMAPURA_FULFILLMENT_FACILITY.pincode}
            </span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-0.5">
            {t('dispatchesDesc')}
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* STEP 1: DELIVERY ADDRESS SECTION */}
      {/* ========================================================================= */}
      {currentStep === 1 && (
        <form onSubmit={handleSaveAddressAndContinue} className="space-y-4 animate-in fade-in duration-300">
          <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900 border border-zinc-800/90 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">{t('step1Address')}</h3>
                  <p className="text-[10px] text-zinc-400">Enter full delivery address details</p>
                </div>
              </div>
              <span className="text-[10px] text-orange-400 font-bold bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
                {t('requiredField')} *
              </span>
            </div>

            {/* Quick Regional Presets for Faster Entry */}
            <div>
              <label className="block text-[11px] font-bold text-zinc-400 mb-1.5">
                {t('quickPresets')}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {REGIONAL_CUSTOMER_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-orange-500/70 text-left text-[11px] text-zinc-300 hover:text-white transition-all cursor-pointer"
                  >
                    <span className="font-bold block truncate">{preset.name.split(' (')[0]}</span>
                    <span className="text-[9px] text-orange-400 font-mono">{preset.distanceFromRamapura} from hub</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Field 1: Full Name */}
            <div>
              <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                {t('fullNameLabel')} <span className="text-orange-500">*</span>
              </label>
              <input
                type="text"
                value={addressForm.fullName}
                onChange={(e) => {
                  setAddressForm({ ...addressForm, fullName: e.target.value });
                  if (errors.fullName) setErrors({ ...errors, fullName: '' });
                }}
                placeholder={t('fullNamePlaceholder')}
                className={`w-full px-3.5 py-2.5 bg-zinc-950 border rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors ${
                  errors.fullName ? 'border-rose-500 bg-rose-950/10' : 'border-zinc-800 focus:border-orange-500'
                }`}
              />
              {errors.fullName && (
                <p className="text-[10px] text-rose-400 mt-1 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {errors.fullName}
                </p>
              )}
            </div>

            {/* Field 2 & 3: Mobile Number & PIN Code in 2 columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Field 2: Mobile Number */}
              <div>
                <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                  {t('mobileLabel')} <span className="text-orange-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500 font-mono">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={addressForm.phone.replace('+91', '').trim()}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setAddressForm({ ...addressForm, phone: val });
                      if (errors.phone) setErrors({ ...errors, phone: '' });
                    }}
                    placeholder="98765 43210"
                    className={`w-full pl-11 pr-3 py-2.5 bg-zinc-950 border rounded-xl text-xs text-white font-mono placeholder-zinc-500 focus:outline-none transition-colors ${
                      errors.phone ? 'border-rose-500 bg-rose-950/10' : 'border-zinc-800 focus:border-orange-500'
                    }`}
                  />
                </div>
                {errors.phone && (
                  <p className="text-[10px] text-rose-400 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.phone}
                  </p>
                )}
              </div>

              {/* Field 3: PIN Code */}
              <div>
                <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                  {t('pinCodeLabel')} <span className="text-orange-500">*</span>
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={addressForm.postalCode}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setAddressForm({ ...addressForm, postalCode: val });
                    if (errors.postalCode) setErrors({ ...errors, postalCode: '' });
                  }}
                  placeholder="e.g. 641001"
                  className={`w-full px-3.5 py-2.5 bg-zinc-950 border rounded-xl text-xs text-white font-mono placeholder-zinc-500 focus:outline-none transition-colors ${
                    errors.postalCode ? 'border-rose-500 bg-rose-950/10' : 'border-zinc-800 focus:border-orange-500'
                  }`}
                />
                {errors.postalCode && (
                  <p className="text-[10px] text-rose-400 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.postalCode}
                  </p>
                )}
              </div>
            </div>

            {/* Field 4: House / Building Address */}
            <div>
              <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                {t('houseBuildingLabel')} <span className="text-orange-500">*</span>
              </label>
              <input
                type="text"
                value={addressForm.houseBuilding}
                onChange={(e) => {
                  setAddressForm({ ...addressForm, houseBuilding: e.target.value });
                  if (errors.houseBuilding) setErrors({ ...errors, houseBuilding: '' });
                }}
                placeholder="Flat / Door No., Building or Apartment Name"
                className={`w-full px-3.5 py-2.5 bg-zinc-950 border rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors ${
                  errors.houseBuilding ? 'border-rose-500 bg-rose-950/10' : 'border-zinc-800 focus:border-orange-500'
                }`}
              />
              {errors.houseBuilding && (
                <p className="text-[10px] text-rose-400 mt-1 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {errors.houseBuilding}
                </p>
              )}
            </div>

            {/* Field 5: Street / Village */}
            <div>
              <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                {t('streetVillageLabel')} <span className="text-orange-500">*</span>
              </label>
              <input
                type="text"
                value={addressForm.streetVillage}
                onChange={(e) => {
                  setAddressForm({ ...addressForm, streetVillage: e.target.value });
                  if (errors.streetVillage) setErrors({ ...errors, streetVillage: '' });
                }}
                placeholder="Street name, Village or Landmark"
                className={`w-full px-3.5 py-2.5 bg-zinc-950 border rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors ${
                  errors.streetVillage ? 'border-rose-500 bg-rose-950/10' : 'border-zinc-800 focus:border-orange-500'
                }`}
              />
              {errors.streetVillage && (
                <p className="text-[10px] text-rose-400 mt-1 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {errors.streetVillage}
                </p>
              )}
            </div>

            {/* Field 6 & 7: District & State in 2 columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Field 6: District */}
              <div>
                <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                  {t('districtLabel')} <span className="text-orange-500">*</span>
                </label>
                <input
                  type="text"
                  value={addressForm.district}
                  onChange={(e) => {
                    setAddressForm({ ...addressForm, district: e.target.value });
                    if (errors.district) setErrors({ ...errors, district: '' });
                  }}
                  placeholder="e.g. Coimbatore, Chamarajanagar, Chennai"
                  className={`w-full px-3.5 py-2.5 bg-zinc-950 border rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors ${
                    errors.district ? 'border-rose-500 bg-rose-950/10' : 'border-zinc-800 focus:border-orange-500'
                  }`}
                />
                {errors.district && (
                  <p className="text-[10px] text-rose-400 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.district}
                  </p>
                )}
              </div>

              {/* Field 7: State */}
              <div>
                <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                  {t('stateLabel')} <span className="text-orange-500">*</span>
                </label>
                <input
                  type="text"
                  value={addressForm.state}
                  onChange={(e) => {
                    setAddressForm({ ...addressForm, state: e.target.value });
                    if (errors.state) setErrors({ ...errors, state: '' });
                  }}
                  placeholder="e.g. Tamil Nadu, Karnataka, Kerala"
                  className={`w-full px-3.5 py-2.5 bg-zinc-950 border rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors ${
                    errors.state ? 'border-rose-500 bg-rose-950/10' : 'border-zinc-800 focus:border-orange-500'
                  }`}
                />
                {errors.state && (
                  <p className="text-[10px] text-rose-400 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.state}
                  </p>
                )}
              </div>
            </div>

            {/* REQUIRED: Save Address / Continue button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl shadow-orange-600/30 transition-all cursor-pointer active:scale-95"
              >
                <span>{t('saveAndContinue')}</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </button>
              <p className="text-center text-[10px] text-zinc-500 mt-2">
                All fields marked with <span className="text-orange-500 font-bold">*</span> are mandatory for doorstep dispatch.
              </p>
            </div>
          </div>
        </form>
      )}

      {/* ========================================================================= */}
      {/* STEP 2: ORDER SUMMARY SECTION */}
      {/* ========================================================================= */}
      {currentStep === 2 && savedAddress && (
        <div className="space-y-4 animate-in fade-in duration-300">
          {/* Saved Delivery Address Card with Edit button */}
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800/90 shadow-xl space-y-2">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-black text-white uppercase tracking-wider">
                  {t('step1Address')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="text-[11px] font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1 cursor-pointer"
              >
                <Edit2 className="w-3 h-3" />
                <span>{t('change')} / {t('edit')}</span>
              </button>
            </div>

            <div className="text-xs text-zinc-300 leading-relaxed pt-1">
              <div className="font-extrabold text-white text-sm flex items-center gap-2">
                <span>{savedAddress.fullName}</span>
                <span className="text-[11px] font-mono text-zinc-400 font-normal">
                  (+91 {savedAddress.phone.replace('+91', '').trim()})
                </span>
              </div>
              <p className="text-zinc-300 mt-1">
                {savedAddress.houseBuilding || savedAddress.street.split(',')[0]}
              </p>
              <p className="text-zinc-400">
                {savedAddress.streetVillage || savedAddress.street.split(',')[1] || savedAddress.city}
              </p>
              <p className="text-zinc-400 font-medium">
                {savedAddress.district || savedAddress.city}, {savedAddress.state} — <strong className="text-white font-mono">{savedAddress.postalCode}</strong>
              </p>
            </div>
          </div>

          {/* Item Details */}
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800/90 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
              <span className="text-xs font-black text-white uppercase tracking-wider">
                {t('orderItemsCount', { count: cart.reduce((s, i) => s + i.quantity, 0) })}
              </span>
              <span className="text-[10px] text-zinc-400">
                {cart.length} unique products
              </span>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80 items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-lg object-cover bg-zinc-900 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[9px] font-bold text-orange-400 uppercase tracking-wider block truncate">
                        {item.brand}
                      </span>
                      <h4 className="text-xs font-bold text-white truncate max-w-[190px] sm:max-w-xs">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                        <span>Unit: <strong className="text-zinc-200">{item.size}</strong></span>
                        <span>•</span>
                        <span>Qty: <strong className="text-white">{item.quantity}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-white font-mono block">
                      {formatINR(item.price * item.quantity)}
                    </span>
                    <span className="text-[9px] text-zinc-500 font-mono">
                      {formatINR(item.price)} each
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Speed Option */}
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800/90 shadow-xl space-y-2.5">
            <span className="text-xs font-black text-white uppercase tracking-wider block">
              {t('deliverySpeed')}
            </span>

            <div
              onClick={() => setShippingSpeed('standard')}
              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                shippingSpeed === 'standard' 
                  ? 'bg-orange-950/20 border-orange-500/80 text-white' 
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-orange-400" />
                <div>
                  <div className="text-xs font-bold text-white">{t('standardDelivery')}</div>
                  <div className="text-[10px] text-zinc-400">Direct courier linehaul via Blue Dart / Delhivery</div>
                </div>
              </div>
              <span className="text-xs font-black text-emerald-400 font-mono">
                {shippingCost === 0 ? t('freeDelivery') : formatINR(shippingCost)}
              </span>
            </div>

            <div
              onClick={() => setShippingSpeed('express')}
              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                shippingSpeed === 'express' 
                  ? 'bg-orange-950/20 border-orange-500/80 text-white' 
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <div>
                  <div className="text-xs font-bold text-white">{t('priorityExpress')}</div>
                  <div className="text-[10px] text-zinc-400">Priority crate packing & express air cargo</div>
                </div>
              </div>
              <span className="text-xs font-black text-white font-mono">+{formatINR(149)}</span>
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800/90 shadow-xl space-y-2.5 text-xs">
            <div className="flex justify-between text-zinc-400">
              <span>{t('itemsTotal')}</span>
              <span className="text-zinc-200 font-semibold font-mono">{formatINR(cartSubtotal)}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-400 font-medium">
                <span>{t('promoDiscount')} ({promoCode})</span>
                <span className="font-mono">-{formatINR(discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-zinc-400">
              <span>{t('deliveryCharge')}</span>
              <span className="font-semibold font-mono">
                {shippingCost === 0 && shippingSpeed === 'standard' ? (
                  <span className="text-emerald-400 font-bold">{t('freeDelivery')}</span>
                ) : (
                  formatINR(shippingCost + expressExtra)
                )}
              </span>
            </div>

            <div className="flex justify-between text-zinc-400">
              <span>{t('estimatedGst')}</span>
              <span className="text-zinc-200 font-semibold font-mono">{formatINR(taxAmount)}</span>
            </div>

            <div className="pt-2 border-t border-zinc-800 flex justify-between items-baseline">
              <div>
                <span className="text-sm font-extrabold text-white block">{t('grandTotal')}</span>
                <span className="text-[10px] text-zinc-400">{t('includesTaxes')}</span>
              </div>
              <span className="text-xl font-black text-orange-400 font-mono">
                {formatINR(finalPayable)}
              </span>
            </div>
          </div>

          {/* Proceed to Payment button */}
          <button
            type="button"
            onClick={() => setCurrentStep(3)}
            className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black text-sm flex items-center justify-between shadow-xl shadow-orange-600/30 transition-all cursor-pointer active:scale-95"
          >
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-200" />
              <span>{t('proceedToPayment')}</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span>{formatINR(finalPayable)}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 3: PAYMENT & CONFIRMATION SECTION */}
      {/* ========================================================================= */}
      {currentStep === 3 && savedAddress && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800/90 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-orange-400" />
                <h3 className="text-xs font-black text-white uppercase tracking-wider">
                  {t('selectPaymentMethod')}
                </h3>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                100% Secure
              </span>
            </div>

            <div className="space-y-2 pt-1">
              {[
                { 
                  id: 'upi', 
                  label: t('upiLabel'), 
                  desc: t('upiDesc'), 
                  icon: Smartphone 
                },
                { 
                  id: 'card', 
                  label: t('cardLabel'), 
                  desc: t('cardDesc'), 
                  icon: CreditCard 
                },
                { 
                  id: 'netbanking', 
                  label: t('netbankingLabel'), 
                  desc: t('netbankingDesc'), 
                  icon: Building 
                },
                { 
                  id: 'cod', 
                  label: t('codLabel'), 
                  desc: t('codDesc'), 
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
          </div>

          {/* Quick Summary Strip */}
          <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800/80 text-xs space-y-1">
            <div className="flex justify-between text-zinc-400">
              <span>{t('deliveringTo')}:</span>
              <span className="text-white font-semibold truncate max-w-[200px]">
                {savedAddress.fullName} ({savedAddress.district || savedAddress.city})
              </span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>{t('grandTotal')}:</span>
              <span className="text-white font-black text-sm font-mono">{formatINR(finalPayable)}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <span>{t('secure256Bit', { domain: DOMAIN_NAME })}</span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="flex-1 py-3.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              {t('back')}
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleFinalPayment}
              className="flex-2 py-3.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-orange-600/30 cursor-pointer disabled:opacity-50 active:scale-95"
            >
              {isSubmitting ? t('processingOrder') : `${t('pay')} ${formatINR(finalPayable)}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
