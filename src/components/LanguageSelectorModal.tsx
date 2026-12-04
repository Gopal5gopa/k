import React from 'react';
import { useApp } from '../context/AppContext';
import { SupportedLanguage } from '../lib/i18n';
import { Globe, Check, X, Sparkles, MapPin } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const LanguageSelectorModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { language, setLanguage, supportedLanguages, t } = useApp();

  if (!isOpen) return null;

  const handleSelect = async (langCode: SupportedLanguage) => {
    await setLanguage(langCode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl w-full max-w-md p-5 max-h-[88vh] overflow-y-auto space-y-4 animate-in slide-in-from-bottom-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-600/20 text-orange-400 flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">
                {t('languageSettings')}
              </h3>
              <p className="text-[10px] text-zinc-400">
                {t('languageSubtitle')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Language Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          {supportedLanguages.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => handleSelect(lang.code)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between group ${
                  isSelected
                    ? 'bg-orange-950/30 border-orange-500 shadow-md shadow-orange-600/10'
                    : 'bg-zinc-950/80 border-zinc-800/90 hover:border-orange-500/50 hover:bg-zinc-850'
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

        {/* Info Note */}
        <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 text-[11px] text-zinc-400 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Real-time instant translation across products, checkout & tracking.</span>
        </div>
      </div>
    </div>
  );
};
