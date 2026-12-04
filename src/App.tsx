import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './screens/HomeScreen';
import { CatalogScreen } from './screens/CatalogScreen';
import { CartScreen } from './screens/CartScreen';
import { OrdersScreen } from './screens/OrdersScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';
import { ProductDetailScreen } from './screens/ProductDetailScreen';
import { SearchModal } from './components/SearchModal';
import { AuthModal } from './components/AuthModal';
import { ToastContainer } from './components/ToastContainer';
import { LiveOrderTrackingModal } from './components/LiveOrderTrackingModal';
import { ExecutiveOtpVerificationModal } from './components/ExecutiveOtpVerificationModal';
import { SmsNotificationBanner } from './components/SmsNotificationBanner';
import { DOMAIN_NAME } from './lib/currency';
import { Wifi, Battery, Signal, Globe, ShieldCheck, Heart } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab,
    selectedProduct, 
    setSelectedProduct, 
    isMobileFrame,
    selectedTrackingOrder,
    setSelectedTrackingOrder,
    executiveOtpModalOrder,
    setExecutiveOtpModalOrder
  } = useApp();

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen />;
      case 'catalog':
        return <CatalogScreen />;
      case 'cart':
        return <CartScreen />;
      case 'orders':
        return <OrdersScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'checkout':
        return <CheckoutScreen />;
      default:
        return <HomeScreen />;
    }
  };

  const appContent = (
    <div className="min-h-full flex flex-col bg-zinc-950 text-zinc-100 relative">
      {/* Top Bar */}
      <TopBar />

      {/* Main Screen Content */}
      <main className="flex-1 w-full max-w-xl mx-auto overflow-x-hidden">
        {renderActiveScreen()}
      </main>

      {/* Bottom Bar for Mobile & Quick Access */}
      <BottomNav />

      {/* Overlays */}
      <SmsNotificationBanner />
      {selectedProduct && (
        <ProductDetailScreen
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
      {selectedTrackingOrder && (
        <LiveOrderTrackingModal
          order={selectedTrackingOrder}
          onClose={() => setSelectedTrackingOrder(null)}
        />
      )}
      {executiveOtpModalOrder && (
        <ExecutiveOtpVerificationModal
          order={executiveOtpModalOrder}
          onClose={() => setExecutiveOtpModalOrder(null)}
        />
      )}
      <SearchModal />
      <AuthModal />
      <ToastContainer />
    </div>
  );

  if (isMobileFrame) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-3 sm:p-6 antialiased selection:bg-orange-500 selection:text-white">
        {/* Subtle Ambient Glow */}
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-[500px] h-[500px] rounded-full bg-orange-600/10 blur-[120px]" />
        </div>

        {/* Top helper indicator */}
        <div className="mb-3 flex items-center gap-2 text-xs text-zinc-400">
          <Globe className="w-3.5 h-3.5 text-orange-400" />
          <span>Mobile Device View for <strong className="text-white font-mono">{DOMAIN_NAME}</strong></span>
        </div>

        {/* Smartphone Bezel Chassis */}
        <div className="relative w-full max-w-[410px] h-[844px] max-h-[94vh] bg-black rounded-[48px] p-3 shadow-[0_0_50px_rgba(0,0,0,0.8),0_20px_50px_rgba(249,115,22,0.15)] border-[6px] border-zinc-800 ring-1 ring-zinc-700/50 flex flex-col overflow-hidden z-10">
          {/* Top Speaker / Dynamic Island Bezel */}
          <div className="w-full flex items-center justify-between px-6 pt-2 pb-1 bg-zinc-950 shrink-0 select-none z-30">
            <span className="text-[11px] font-bold text-zinc-300">9:41</span>
            
            {/* Dynamic Island Capsule */}
            <div className="w-20 h-4 bg-black rounded-full flex items-center justify-center gap-1.5 px-2 border border-zinc-900">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-900" />
              <div className="w-2 h-2 rounded-full bg-zinc-800" />
            </div>

            <div className="flex items-center gap-1.5 text-zinc-300">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Internal Screen Viewport */}
          <div className="relative flex-1 bg-zinc-950 overflow-y-auto no-scrollbar rounded-b-[38px]">
            {appContent}
          </div>

          {/* iOS / Android Home Indicator Pill */}
          <div className="w-full py-1.5 bg-zinc-950 flex justify-center shrink-0 z-30">
            <div className="w-32 h-1 bg-zinc-700 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  // Cross-platform Responsive Website & Mobile App Mode
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-between selection:bg-orange-500 selection:text-white">
      <div className="w-full max-w-xl mx-auto min-h-screen flex flex-col border-x border-zinc-900/80 shadow-2xl relative bg-zinc-950">
        {appContent}
      </div>

      {/* Web Footer */}
      <footer className="w-full border-t border-zinc-900 bg-zinc-950/80 py-4 text-center text-xs text-zinc-500 max-w-xl mx-auto pb-20">
        <div className="flex items-center justify-center gap-2 mb-1 text-zinc-400 font-mono">
          <Globe className="w-3 h-3 text-orange-400" />
          <span>{DOMAIN_NAME}</span>
          <span>•</span>
          <span>Prices in INR (₹)</span>
        </div>
        <p className="text-[11px] text-zinc-600">
          KuKu Village Order — Authenticated with Firebase Cloud & ABAC Security Rules.
        </p>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
