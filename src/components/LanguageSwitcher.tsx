import React from 'react';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import { Language } from '../types/map';

interface LanguageSwitcherProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  isNightMode: boolean;
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  lang,
  onChangeLang,
  isNightMode,
  compact = false,
}) => {
  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-lg border shrink-0 ${
        isNightMode
          ? 'bg-slate-800/90 border-slate-700'
          : 'bg-slate-100/95 border-slate-200'
      }`}
      role="group"
      aria-label="Language selector / เลือกภาษา / 选择语言"
    >
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => onChangeLang(opt.code)}
            aria-label={opt.ariaLabel}
            aria-pressed={active}
            className={`${
              'px-2.5 py-1 text-xs min-h-8 min-w-9 pointer-coarse:min-h-11 pointer-coarse:min-w-11'
            } font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              active
                ? 'bg-orange-500 text-white shadow-sm'
                : isNightMode
                  ? 'text-slate-300 hover:text-white hover:bg-slate-700/70'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
