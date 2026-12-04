import React from 'react';
import { useApp } from '../context/AppContext';
import { MessageSquare, X, Copy, ShieldCheck, ArrowRight } from 'lucide-react';

export const SmsNotificationBanner: React.FC = () => {
  const { smsAlert, dismissSmsAlert, setExecutiveOtpModalOrder, orders, showToast } = useApp();

  if (!smsAlert) return null;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(smsAlert.otp);
    showToast(`Copied OTP: ${smsAlert.otp}`, 'success');
  };

  const handleOpenHandshake = (e: React.MouseEvent) => {
    e.stopPropagation();
    const order = orders.find(o => o.orderNumber === smsAlert.orderNumber);
    if (order) {
      setExecutiveOtpModalOrder(order);
    }
  };

  return (
    <div className="fixed top-2 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-md z-50 animate-in slide-in-from-top-4 duration-300">
      <div className="bg-zinc-900/95 backdrop-blur-xl border border-orange-500/50 rounded-2xl p-3.5 shadow-2xl shadow-orange-950/50 text-white space-y-2.5">
        {/* Header line */}
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <div className="flex items-center gap-1.5 font-bold text-orange-400">
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="uppercase tracking-wider">SMS • KUKU-LOGISTICS</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping ml-0.5" />
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-zinc-400">{smsAlert.sentAt || 'Just now'}</span>
            <button
              onClick={dismissSmsAlert}
              className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              title="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Message body */}
        <div className="text-xs text-zinc-200 leading-snug">
          <span>Sent to <strong>{smsAlert.toPhone}</strong>: </span>
          <span>Your delivery OTP for Order <strong>#{smsAlert.orderNumber}</strong> is </span>
          <span className="px-2 py-0.5 rounded-md bg-orange-600/30 border border-orange-500 text-orange-300 font-mono font-black tracking-widest text-sm inline-block mx-1">
            {smsAlert.otp}
          </span>
          <span>. Please share this code with executive <strong>{smsAlert.executiveName}</strong> upon parcel receipt.</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1 border-t border-zinc-800/80">
          <button
            onClick={handleCopy}
            className="flex-1 py-1.5 px-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <Copy className="w-3 h-3 text-orange-400" />
            <span>Copy OTP ({smsAlert.otp})</span>
          </button>

          <button
            onClick={handleOpenHandshake}
            className="flex-1 py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-[11px] flex items-center justify-center gap-1 shadow-md transition-all cursor-pointer"
          >
            <ShieldCheck className="w-3 h-3" />
            <span>Executive Handshake</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
