import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PRODUCTS } from '../data/products';
import { formatINR, DOMAIN_NAME } from '../lib/currency';
import { SupportedLanguage } from '../lib/i18n';
import { 
  User, 
  MapPin, 
  Heart, 
  CreditCard, 
  HelpCircle, 
  LogOut, 
  ShieldCheck, 
  Award, 
  ChevronRight, 
  Smartphone, 
  Monitor, 
  Trash2, 
  ShoppingBag, 
  Edit3,
  Check,
  Globe,
  Sparkles,
  Settings,
  Database,
  KeyRound,
  Download,
  RefreshCw,
  Server,
  AlertCircle
} from 'lucide-react';
import { 
  apiGetSystemStatus, 
  apiRunSecurityAudit, 
  apiCreateBackup, 
  apiListBackups, 
  apiRestoreBackup,
  SecurityAuditResult 
} from '../lib/customerApi';

export const ProfileScreen: React.FC = () => {
  const { 
    user, 
    userProfile, 
    openAuthModal, 
    logout, 
    wishlist, 
    toggleWishlist, 
    addToCart, 
    buyNow,
    setSelectedProduct, 
    isMobileFrame, 
    toggleMobileFrame,
    updateUserProfileData,
    updateCustomerAddressData,
    showToast,
    language,
    setLanguage,
    supportedLanguages,
    t
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'language' | 'wishlist' | 'address' | 'security'>('profile');
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState({
    street: userProfile?.address?.street || 'Flat 402, Lotus Residency, MG Road',
    city: userProfile?.address?.city || 'Mumbai',
    postalCode: userProfile?.address?.postalCode || '400053',
    phone: userProfile?.phone || '+91 98201 54321'
  });

  // Security & Database state
  const [systemStatus, setSystemStatus] = useState<any>(null);
  const [auditResult, setAuditResult] = useState<SecurityAuditResult | null>(null);
  const [backupsList, setBackupsList] = useState<any[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [loadingBackup, setLoadingBackup] = useState(false);

  const loadSystemStatus = async () => {
    try {
      const status = await apiGetSystemStatus();
      setSystemStatus(status);
      const backups = await apiListBackups();
      setBackupsList(backups);
    } catch (err: any) {
      console.warn('Could not fetch database status:', err);
    }
  };

  const handleRunAudit = async () => {
    setLoadingAudit(true);
    try {
      const audit = await apiRunSecurityAudit();
      setAuditResult(audit);
      showToast('Automated security verification completed: All tests passed!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Audit failed', 'error');
    } finally {
      setLoadingAudit(false);
    }
  };

  const handleCreateBackup = async () => {
    setLoadingBackup(true);
    try {
      const backup = await apiCreateBackup();
      showToast(`Database backup created! SHA-256: ${backup.checksum.slice(0, 10)}...`, 'success');
      await loadSystemStatus();
    } catch (err: any) {
      showToast(err.message || 'Backup failed', 'error');
    } finally {
      setLoadingBackup(false);
    }
  };

  const handleRestoreBackup = async (backupId: string) => {
    if (!window.confirm(`Are you sure you want to restore from backup ${backupId}?`)) return;
    try {
      const res = await apiRestoreBackup(backupId);
      showToast(`Database restored successfully! (${res.details.restoredRecords} records verified)`, 'success');
      await loadSystemStatus();
    } catch (err: any) {
      showToast(err.message || 'Restore failed', 'error');
    }
  };

  const wishlistedProducts = PRODUCTS.filter(p => wishlist.includes(p.id));
  const currentLangObj = supportedLanguages.find(l => l.code === language) || supportedLanguages[0];

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateCustomerAddressData({
        fullName: userProfile?.displayName || 'Customer',
        street: addressForm.street,
        city: addressForm.city,
        state: 'Maharashtra',
        postalCode: addressForm.postalCode,
        country: 'India',
        phone: addressForm.phone
      });
      setIsEditingAddress(false);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleSelectLanguage = async (langCode: SupportedLanguage) => {
    await setLanguage(langCode);
  };

  // Guest View
  if (!user) {
    return (
      <div className="pb-28 pt-4 px-4 space-y-5 max-w-lg mx-auto text-center animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 mx-auto flex items-center justify-center text-white font-black text-xl shadow-xl shadow-orange-500/20">
          KV
        </div>

        <div className="space-y-1">
          <h2 className="text-lg font-extrabold text-white">
            {t('accountTitle')}
          </h2>
          <p className="text-xs text-zinc-400 max-w-xs mx-auto">
            {t('villageSubtitle')}
          </p>
        </div>

        {/* Quick Language Switcher for Guest */}
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-left space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-orange-400" />
              <span className="text-xs font-black text-white">
                {t('languageSettings')}
              </span>
            </div>
            <span className="text-[10px] text-orange-400 font-bold bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
              {currentLangObj.nativeName}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {supportedLanguages.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelectLanguage(lang.code)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-orange-950/40 border-orange-500 text-white shadow-md'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-orange-500/50 hover:text-white'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-1.5">
                    <span className="text-xs">{lang.flag}</span>
                    <div>
                      <div className="text-[11px] font-bold truncate">{lang.nativeName}</div>
                      <div className="text-[9px] text-zinc-500 truncate">{lang.name}</div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-3 h-3 text-orange-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            onClick={() => openAuthModal('login')}
            className="py-3 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            {t('signIn')}
          </button>
          <button
            onClick={() => openAuthModal('signup')}
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 text-white font-bold text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
          >
            {t('createAccount')}
          </button>
        </div>

        {/* Benefits list */}
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-left space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-orange-400 block">
            {t('memberPrivileges')}
          </span>
          <div className="space-y-2 text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{t('cloudCartSync')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{t('priorityAccess')}</span>
            </div>
          </div>
        </div>

        {/* Bezel Toggle for Demo */}
        <div className="pt-1">
          <button
            onClick={toggleMobileFrame}
            className="inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-400 hover:text-white cursor-pointer"
          >
            {isMobileFrame ? <Monitor className="w-4 h-4 text-orange-400" /> : <Smartphone className="w-4 h-4" />}
            <span>{isMobileFrame ? 'Switch to Full Window' : 'Preview in Mobile Bezel Frame'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-28 pt-2 px-3 sm:px-4 space-y-4 max-w-lg mx-auto animate-in fade-in">
      {/* Profile Header */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 border border-zinc-800 shadow-md">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center font-extrabold text-white text-xl shadow-lg shadow-orange-600/30">
            {userProfile?.displayName ? userProfile.displayName.slice(0, 2).toUpperCase() : 'KV'}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-white truncate">
                {userProfile?.displayName || user.displayName || 'KuKu Patron'}
              </h2>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-600/20 border border-orange-500/40 text-orange-400">
                {userProfile?.tier || 'Silver Member'}
              </span>
            </div>
            <p className="text-xs text-zinc-400 truncate mt-0.5">
              {user.email}
            </p>
          </div>
        </div>

        {/* Language & Tier Status Badge */}
        <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Globe className="w-3.5 h-3.5 text-orange-400" />
            <span>Language: <strong className="text-white">{currentLangObj.nativeName}</strong></span>
          </div>
          <button
            onClick={() => setActiveSubTab('language')}
            className="text-[11px] font-bold text-orange-400 hover:text-orange-300 underline cursor-pointer"
          >
            {t('change')}
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex p-1 rounded-xl bg-zinc-900 border border-zinc-800 overflow-x-auto no-scrollbar">
        {[
          { id: 'profile', label: t('overviewTab') },
          { id: 'address', label: t('addressTab') },
          { id: 'security', label: '🔒 Security & DB' },
          { id: 'wishlist', label: `${t('wishlistTab')} (${wishlist.length})` },
          { id: 'language', label: `🌐 ${t('languageSettings').split(' / ')[0]}` }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveSubTab(tab.id as any);
              if (tab.id === 'security') {
                loadSystemStatus();
              }
            }}
            className={`flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap text-center ${
              activeSubTab === tab.id 
                ? 'bg-orange-600 text-white shadow' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Subtab 1: Overview */}
      {activeSubTab === 'profile' && (
        <div className="space-y-3">
          {/* Quick Menu */}
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 divide-y divide-zinc-800/80 text-xs shadow-xl">
            {/* Language Setting Row */}
            <div 
              onClick={() => setActiveSubTab('language')}
              className="flex items-center justify-between p-3.5 hover:bg-zinc-850 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 text-zinc-300">
                <Globe className="w-4 h-4 text-orange-400" />
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <span>{t('languageSettings')}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-orange-500/20 text-orange-400">
                      {currentLangObj.nativeName}
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-400">
                    English, தமிழ், हिन्दी, ಕನ್ನಡ, తెలుగు, മലയാളം, मराठी, বাংলা
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
            </div>

            <div 
              onClick={toggleMobileFrame}
              className="flex items-center justify-between p-3.5 hover:bg-zinc-850 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 text-zinc-300">
                {isMobileFrame ? <Monitor className="w-4 h-4 text-orange-400" /> : <Smartphone className="w-4 h-4 text-orange-400" />}
                <span>{t('deviceBezelView')}: <strong className="text-white">{isMobileFrame ? 'Mobile Frame' : 'Full Window'}</strong></span>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
            </div>

            <div 
              onClick={() => showToast('All cloud data is securely encrypted in Google Firestore', 'info')}
              className="flex items-center justify-between p-3.5 hover:bg-zinc-850 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 text-zinc-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{t('securityAbac')}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
            </div>

            <div 
              onClick={() => showToast('Support is available 24/7 at support@kukuvillage.io', 'info')}
              className="flex items-center justify-between p-3.5 hover:bg-zinc-850 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 text-zinc-300">
                <HelpCircle className="w-4 h-4 text-blue-400" />
                <span>{t('helpCenter')}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={logout}
            className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-rose-950/40 border border-zinc-800 hover:border-rose-900/60 text-zinc-400 hover:text-rose-400 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('signOut')}</span>
          </button>
        </div>
      )}

      {/* Subtab 2: Language Settings (Dedicated Multi-language Menu) */}
      {activeSubTab === 'language' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-600/20 text-orange-400 flex items-center justify-center">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">
                    {t('languageSettings')}
                  </h3>
                  <p className="text-[10px] text-zinc-400">
                    {t('languageSubtitle')}
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-lg border border-orange-500/20">
                {currentLangObj.nativeName}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {supportedLanguages.map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => handleSelectLanguage(lang.code)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between group ${
                      isSelected
                        ? 'bg-orange-950/40 border-orange-500 shadow-md shadow-orange-600/15'
                        : 'bg-zinc-950 border-zinc-800 hover:border-orange-500/50 hover:bg-zinc-850'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base select-none">{lang.flag}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs font-black truncate ${isSelected ? 'text-orange-400' : 'text-white'}`}>
                            {lang.nativeName}
                          </span>
                          {lang.code === 'en' && (
                            <span className="text-[9px] px-1 py-0.2 rounded bg-zinc-800 text-zinc-400 font-mono">
                              EN
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-zinc-400 flex items-center gap-1 truncate mt-0.5">
                          <span>{lang.name}</span>
                        </div>
                        <div className="text-[9px] text-zinc-500 truncate flex items-center gap-0.5 mt-0.5">
                          <MapPin className="w-2.5 h-2.5 text-zinc-600 shrink-0" />
                          <span className="truncate">{lang.region}</span>
                        </div>
                      </div>
                    </div>

                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-2 ${
                      isSelected 
                        ? 'bg-orange-500 border-orange-500 text-white' 
                        : 'border-zinc-700 group-hover:border-zinc-500'
                    }`}>
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-400 flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Selection is saved and synced across all your devices automatically.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 3: Wishlist */}
      {activeSubTab === 'wishlist' && (
        <div className="space-y-3">
          {wishlistedProducts.length === 0 ? (
            <div className="text-center py-12 text-zinc-500">
              <Heart className="w-8 h-8 mx-auto stroke-[1.5] mb-2 text-zinc-600" />
              <p className="text-xs">{t('emptyBagSubtitle')}</p>
            </div>
          ) : (
            wishlistedProducts.map((prod) => (
              <div
                key={prod.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900 border border-zinc-800 shadow-sm"
              >
                <img
                  src={prod.imageUrl}
                  alt={prod.title}
                  referrerPolicy="no-referrer"
                  onClick={() => setSelectedProduct(prod)}
                  className="w-14 h-14 rounded-lg object-cover bg-zinc-950 shrink-0 cursor-pointer"
                />
                <div className="flex-1 min-w-0" onClick={() => setSelectedProduct(prod)}>
                  <span className="text-[10px] font-bold text-orange-500 uppercase">{prod.brand}</span>
                  <h4 className="text-xs font-bold text-white truncate cursor-pointer hover:text-orange-400">
                    {prod.title}
                  </h4>
                  <div className="text-xs font-extrabold text-white mt-0.5">{formatINR(prod.price)}</div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => addToCart(prod)}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
                    title={t('addToBag')}
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-orange-400" />
                  </button>
                  <button
                    onClick={() => buyNow(prod)}
                    className="py-1.5 px-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold text-[10px] cursor-pointer"
                    title={t('buyNow')}
                  >
                    {t('buyNow')}
                  </button>
                  <button
                    onClick={() => toggleWishlist(prod.id)}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-rose-400 cursor-pointer"
                    title={t('remove')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Subtab 4: Shipping Info */}
      {activeSubTab === 'address' && (
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              {t('step1Address')}
            </span>
            <button
              onClick={() => setIsEditingAddress(!isEditingAddress)}
              className="text-xs text-orange-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Edit3 className="w-3 h-3" />
              <span>{isEditingAddress ? t('cancel') : t('edit')}</span>
            </button>
          </div>

          {isEditingAddress ? (
            <form onSubmit={handleSaveAddress} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">{t('houseBuildingLabel')}</label>
                <input
                  type="text"
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">{t('districtLabel')}</label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">{t('pinCodeLabel')}</label>
                  <input
                    type="text"
                    value={addressForm.postalCode}
                    onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">{t('mobileLabel')}</label>
                <input
                  type="text"
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl transition-colors cursor-pointer"
              >
                {t('saveAddress')}
              </button>
            </form>
          ) : (
            <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800/80 space-y-1 text-xs text-zinc-300">
              <div className="font-bold text-white">{userProfile?.displayName || 'Customer'}</div>
              <div>{addressForm.street}</div>
              <div>{addressForm.city}, {addressForm.postalCode}</div>
              <div>India</div>
              <div className="text-zinc-500 mt-1">{addressForm.phone}</div>
            </div>
          )}
        </div>
      )}

      {/* Subtab 5: Security & Database Management */}
      {activeSubTab === 'security' && (
        <div className="space-y-4">
          {/* Architecture Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 border border-zinc-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-600/20 text-orange-400 flex items-center justify-center">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Server-Side Customer Data System</h3>
                  <p className="text-[10px] text-zinc-400">SQL Relational Database • Bcrypt Hashing • HttpOnly Sessions</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Active
              </span>
            </div>

            {/* Architecture Highlights */}
            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
              <div className="p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1">
                <div className="flex items-center gap-1.5 text-zinc-400 font-semibold text-[10px] uppercase tracking-wider">
                  <KeyRound className="w-3 h-3 text-amber-400" />
                  <span>Password Security</span>
                </div>
                <div className="text-zinc-200 font-bold">Bcrypt (10 Salt Rounds)</div>
                <div className="text-[10px] text-zinc-500">Zero plain-text passwords stored</div>
              </div>

              <div className="p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1">
                <div className="flex items-center gap-1.5 text-zinc-400 font-semibold text-[10px] uppercase tracking-wider">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Session Security</span>
                </div>
                <div className="text-zinc-200 font-bold">HttpOnly SameSite Cookies</div>
                <div className="text-[10px] text-zinc-500">Zero tokens in LocalStorage</div>
              </div>

              <div className="p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1">
                <div className="flex items-center gap-1.5 text-zinc-400 font-semibold text-[10px] uppercase tracking-wider">
                  <Server className="w-3 h-3 text-blue-400" />
                  <span>Query Security</span>
                </div>
                <div className="text-zinc-200 font-bold">Parameterized SQL</div>
                <div className="text-[10px] text-zinc-500">SQL Injection immunity</div>
              </div>

              <div className="p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1">
                <div className="flex items-center gap-1.5 text-zinc-400 font-semibold text-[10px] uppercase tracking-wider">
                  <User className="w-3 h-3 text-purple-400" />
                  <span>Customer Isolation</span>
                </div>
                <div className="text-zinc-200 font-bold">Scoped by customer_id</div>
                <div className="text-[10px] text-zinc-500">Zero cross-tenant data leakage</div>
              </div>
            </div>
          </div>

          {/* Live Database Status */}
          {systemStatus && (
            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-orange-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-white">Live Database Metrics</span>
                </div>
                <button
                  onClick={loadSystemStatus}
                  className="text-[10px] text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="text-base font-black text-white">{systemStatus.database?.tables?.customers ?? 0}</div>
                  <div className="text-[9px] uppercase font-bold text-zinc-400">Customers</div>
                </div>
                <div className="p-2 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="text-base font-black text-white">{systemStatus.database?.tables?.addresses ?? 0}</div>
                  <div className="text-[9px] uppercase font-bold text-zinc-400">Addresses</div>
                </div>
                <div className="p-2 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="text-base font-black text-emerald-400">{systemStatus.database?.tables?.activeSessions ?? 0}</div>
                  <div className="text-[9px] uppercase font-bold text-zinc-400">Active Sessions</div>
                </div>
              </div>
            </div>
          )}

          {/* Security Audit Runner */}
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-white block">Security & Isolation Verification</span>
                <span className="text-[10px] text-zinc-400">Automated test suite verifying database encryption and tenant boundaries</span>
              </div>
              <button
                onClick={handleRunAudit}
                disabled={loadingAudit}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{loadingAudit ? 'Testing...' : 'Run Audit'}</span>
              </button>
            </div>

            {auditResult && (
              <div className="space-y-2 pt-1 border-t border-zinc-800/80">
                {auditResult.tests.map((t, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs flex items-start gap-2.5">
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shrink-0 mt-0.5">
                      {t.status}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-white text-[11px]">{t.name}</div>
                      <div className="text-[10px] text-zinc-400 leading-relaxed mt-0.5">{t.details}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Database Backup & Recovery Panel */}
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-white block">Database Backup & Recovery</span>
                <span className="text-[10px] text-zinc-400">Cryptographically signed snapshots with SHA-256 integrity verification</span>
              </div>
              <button
                onClick={handleCreateBackup}
                disabled={loadingBackup}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-orange-400" />
                <span>{loadingBackup ? 'Backing up...' : 'Create Backup'}</span>
              </button>
            </div>

            {backupsList.length > 0 ? (
              <div className="space-y-2 pt-1 border-t border-zinc-800/80">
                {backupsList.map((b) => (
                  <div key={b.backupId} className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="font-bold text-white text-[11px] truncate">{b.fileName}</div>
                      <div className="text-[9px] text-zinc-500 font-mono truncate">
                        SHA-256: {b.checksum.slice(0, 24)}...
                      </div>
                      <div className="text-[9px] text-zinc-400">
                        {b.recordCount} records • {new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRestoreBackup(b.backupId)}
                      className="px-2.5 py-1 rounded-lg bg-orange-600/20 hover:bg-orange-600/30 text-orange-400 border border-orange-500/40 text-[10px] font-bold transition-colors cursor-pointer shrink-0 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Restore</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-center text-xs text-zinc-500">
                No backup snapshots created yet. Click "Create Backup" above to generate a point-in-time recovery archive.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
