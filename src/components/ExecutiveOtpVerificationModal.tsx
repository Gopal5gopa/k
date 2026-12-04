import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';
import { 
  X, 
  KeyRound, 
  ShieldCheck, 
  CheckCircle2, 
  Truck, 
  MapPin, 
  Phone, 
  RotateCw, 
  Sparkles, 
  AlertCircle,
  FileCheck,
  UserCheck,
  Package
} from 'lucide-react';
import { formatINR } from '../lib/currency';

interface Props {
  order: Order;
  onClose: () => void;
}

export const ExecutiveOtpVerificationModal: React.FC<Props> = ({ order, onClose }) => {
  const { verifyDeliveryOtp, resendDeliveryOtp, showToast } = useApp();
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(order.isOtpVerified || order.status === 'delivered');
  const [resendCooldown, setResendCooldown] = useState<number>(0);

  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  const executive = order.deliveryExecutive || {
    name: 'Basavaraju M.',
    phone: '+91 94812 63821',
    vehicleNumber: 'KA-10-Q-4921',
    vehicleType: 'Electric Cargo EV',
    badge: 'Chamarajanagar Star Executive',
    rating: 4.94,
    deliveriesCount: 428,
    currentLocationName: 'Ramapura to Chamarajanagar Route'
  };

  useEffect(() => {
    if (!isSuccess) {
      inputRefs[0]?.current?.focus();
    }
  }, [isSuccess]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => {
      setResendCooldown(prev => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleDigitChange = (index: number, val: string) => {
    setErrorMsg(null);
    const cleaned = val.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    // Single digit input
    const char = cleaned.slice(-1);
    const next = [...digits];
    next[index] = char;
    setDigits(next);

    // Auto-advance to next box
    if (index < 3 && char) {
      inputRefs[index + 1]?.current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs[index - 1]?.current?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;

    const next = ['', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    if (pasted.length === 4) {
      inputRefs[3]?.current?.focus();
    } else {
      inputRefs[pasted.length]?.current?.focus();
    }
  };

  const fullOtp = digits.join('');

  const handleVerify = async () => {
    if (fullOtp.length !== 4) {
      setErrorMsg('Please enter the complete 4-digit OTP provided by customer');
      return;
    }

    setIsVerifying(true);
    setErrorMsg(null);

    try {
      const result = await verifyDeliveryOtp(order.id, fullOtp);
      if (result.success) {
        setIsSuccess(true);
      } else {
        setErrorMsg(result.message);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      await resendDeliveryOtp(order.id);
      setResendCooldown(30);
      setDigits(['', '', '', '']);
      inputRefs[0]?.current?.focus();
    } catch (err: any) {
      showToast('Could not resend OTP', 'error');
    }
  };

  const handleFillDemoOtp = () => {
    const otp = order.deliveryOtp || '7429';
    setDigits(otp.split(''));
    setErrorMsg(null);
    inputRefs[3]?.current?.focus();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-6 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-600/20 border border-orange-500/40 flex items-center justify-center text-orange-400">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-black tracking-wider text-white uppercase">
                Executive Delivery Terminal
              </h3>
              <div className="text-[10px] text-zinc-400">
                Order #{order.orderNumber} • Handshake Protocol
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
          {isSuccess ? (
            /* Success Verification State (Proof of Delivery POD) */
            <div className="space-y-4 py-2 text-center animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h4 className="text-base font-black text-white">Delivery Handshake Verified!</h4>
                <p className="text-xs text-zinc-400 max-w-xs mx-auto mt-1">
                  Customer OTP code verified by delivery executive. Parcel officially marked as delivered.
                </p>
              </div>

              {/* Digital POD Certificate Box */}
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800/90 text-left space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                  <span className="font-mono text-[10px] font-bold text-orange-400 flex items-center gap-1">
                    <FileCheck className="w-3.5 h-3.5" />
                    DIGITAL PROOF OF DELIVERY
                  </span>
                  <span className="text-[10px] text-zinc-400">
                    {order.otpVerifiedAt ? new Date(order.otpVerifiedAt).toLocaleTimeString('en-IN') : 'Just now'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-zinc-500 block text-[10px]">Verified By Executive:</span>
                    <span className="font-bold text-zinc-200">{executive.name}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px]">Vehicle ID:</span>
                    <span className="font-mono font-bold text-zinc-200">{executive.vehicleNumber}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px]">Customer Recipient:</span>
                    <span className="font-bold text-zinc-200">{order.shippingAddress.fullName}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px]">Verification OTP:</span>
                    <span className="font-mono font-black text-emerald-400 tracking-wider">
                      {order.deliveryOtp} (Matched)
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-800 text-[10px] text-zinc-500 flex items-center justify-between">
                  <span>Dispatch Origin: Ramapura Facility (Chamarajanagar)</span>
                  <span className="text-emerald-400 font-bold">256-bit Cloud Stamp</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
              >
                Close & View Order History
              </button>
            </div>
          ) : (
            /* Active Handshake OTP Form */
            <div className="space-y-4">
              {/* Executive Identification Card */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-orange-950/30 via-zinc-950 to-zinc-950 border border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white font-black text-xs shadow-md">
                    {executive.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-white">{executive.name}</span>
                      <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                        ★ {executive.rating}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-400 font-mono mt-0.5">
                      {executive.vehicleNumber} • {executive.vehicleType}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[9px] uppercase tracking-wider font-extrabold text-orange-400 block">
                    Assigned Driver
                  </span>
                  <span className="text-[9px] text-zinc-500">Live At Doorstep</span>
                </div>
              </div>

              {/* Recipient Contact & Address Notice */}
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">
                    Recipient Customer
                  </span>
                  <span className="text-zinc-300 font-semibold">{order.shippingAddress.fullName}</span>
                </div>

                <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                  <Phone className="w-3 h-3 text-orange-400 shrink-0" />
                  <span className="font-mono">{order.shippingAddress.phone}</span>
                  <span className="text-zinc-600">•</span>
                  <span className="text-zinc-400 truncate">{order.shippingAddress.city}</span>
                </div>

                <p className="text-[10px] text-zinc-500">
                  {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.postalCode}
                </p>
              </div>

              {/* Delivery Handshake Instruction */}
              <div className="p-3 rounded-xl bg-orange-950/20 border border-orange-500/30 text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-orange-400 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Mandatory Delivery Handshake</span>
                </div>
                <p className="text-[11px] text-zinc-300 leading-relaxed">
                  Ask the customer for the <strong>4-digit OTP</strong> sent to their registered mobile (<strong>{order.shippingAddress.phone}</strong>) upon delivery initiation.
                </p>
              </div>

              {/* Simulated SMS Helper (Allows instant review/testing) */}
              <div className="p-2.5 rounded-xl bg-zinc-950 border border-dashed border-zinc-700 text-[11px] flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-300">
                  <span className="text-zinc-500">Customer OTP:</span>
                  <span className="font-mono font-black text-orange-400 tracking-widest text-xs">
                    {order.deliveryOtp}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleFillDemoOtp}
                  className="px-2.5 py-1 rounded-lg bg-orange-600/20 hover:bg-orange-600/30 text-orange-400 text-[10px] font-bold border border-orange-500/30 transition-colors cursor-pointer"
                >
                  Auto-Fill OTP
                </button>
              </div>

              {/* 4-Digit Box Input */}
              <div className="space-y-2">
                <label className="block text-center text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Enter 4-Digit Verification Code
                </label>

                <div className="flex justify-center gap-3">
                  {digits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={inputRefs[idx]}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      onPaste={handlePaste}
                      className={`w-14 h-14 rounded-2xl bg-zinc-950 border text-center font-mono text-2xl font-black text-white focus:outline-none transition-all shadow-inner ${
                        errorMsg 
                          ? 'border-rose-500/80 ring-2 ring-rose-500/20' 
                          : digit 
                          ? 'border-orange-500 ring-2 ring-orange-500/30 bg-orange-950/20' 
                          : 'border-zinc-800 focus:border-orange-500'
                      }`}
                    />
                  ))}
                </div>

                {errorMsg && (
                  <div className="flex items-center justify-center gap-1.5 text-rose-400 text-xs font-semibold pt-1 animate-in fade-in">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleVerify}
                  disabled={fullOtp.length !== 4 || isVerifying}
                  className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer ${
                    fullOtp.length === 4 && !isVerifying
                      ? 'bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white shadow-orange-600/30 active:scale-95'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  {isVerifying ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying Handshake...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Verify OTP & Complete Delivery</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between text-[11px] pt-1 px-1">
                  <span className="text-zinc-500">Didn't receive SMS?</span>
                  <button
                    onClick={handleResend}
                    disabled={resendCooldown > 0}
                    className={`font-bold transition-colors cursor-pointer ${
                      resendCooldown > 0 
                        ? 'text-zinc-600 cursor-not-allowed' 
                        : 'text-orange-400 hover:text-orange-300'
                    }`}
                  >
                    {resendCooldown > 0 ? `Resend SMS in ${resendCooldown}s` : 'Resend OTP via SMS'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <Lock className="w-3 h-3 text-orange-400" />
            <span>End-to-end OTP verified delivery handshake</span>
          </div>
          <button
            onClick={onClose}
            className="py-1.5 px-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

function Lock(props: { className?: string }) {
  return (
    <svg className={props.className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );
}
