import React from 'react';
import { Eye, Navigation, X } from 'lucide-react';
import { getBuildingText, getModelStatusText, UI_TEXT } from '../i18n/translations';
import { BuildingInfo, Language } from '../types/map';

interface BuildingDetailModalProps {
  lang: Language;
  building: BuildingInfo | null;
  onClose: () => void;
  onRouteHere: (building: BuildingInfo) => void;
  onGroundViewHere: () => void;
  isNightMode: boolean;
  /** Whether the full right-hand settings panel is open (card moves left of it). */
  controlsExpanded: boolean;
}

export const BuildingDetailModal: React.FC<BuildingDetailModalProps> = ({
  lang,
  building,
  onClose,
  onRouteHere,
  onGroundViewHere,
  isNightMode,
  controlsExpanded,
}) => {
  if (!building) return null;

  const t = UI_TEXT[lang];
  const bt = getBuildingText(building, lang);
  const statusText = getModelStatusText(building.modelStatus, lang);
  const secondaryName = lang === 'en' ? building.nameTh : building.nameEn;

  const cardBg = isNightMode
    ? 'bg-slate-900/95 text-slate-100 border-slate-700'
    : 'bg-white/95 text-slate-900 border-slate-200';
  const subText = isNightMode ? 'text-slate-400' : 'text-slate-600';

  return (
    <div
      className={`fixed z-20 left-1/2 -translate-x-1/2 bottom-[max(0.75rem,env(safe-area-inset-bottom))] w-[min(420px,calc(100vw-24px))] max-h-[60dvh] overflow-y-auto skp-scroll rounded-2xl border shadow-2xl p-4 space-y-3 transition-colors ${cardBg} md:left-auto md:translate-x-0 md:right-[76px] md:bottom-4 md:w-[min(400px,calc(100vw-448px))] md:max-h-[calc(100dvh-32px)] ${
        controlsExpanded ? 'lg:right-[263px] lg:w-[min(400px,calc(100vw-647px))]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className="inline-flex items-center justify-center w-8 h-8 text-sm font-bold text-white shrink-0 font-mono-tabular mt-0.5"
            style={{
              backgroundColor: '#f97316',
              clipPath: 'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)',
            }}
          >
            {building.id}
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold leading-snug">{bt.name}</h2>
            <p className={`text-xs ${subText}`}>
              {secondaryName} · {statusText}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`p-2 rounded-lg border min-w-10 min-h-10 pointer-coarse:min-w-11 pointer-coarse:min-h-11 flex items-center justify-center shrink-0 ${
            isNightMode
              ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
              : 'border-slate-200 hover:bg-slate-100 text-slate-600'
          }`}
          aria-label={t.modalCloseAria}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className={`text-xs space-y-1.5 leading-relaxed ${subText}`}>
        <div>
          <span className="font-semibold text-orange-500">{t.modalAreaLabel}</span>
          {bt.zoneSummary}
        </div>
        <div>
          <span className="font-semibold text-orange-500">{t.modalArchLabel}</span>
          {bt.architectureNote}
        </div>
        <div>
          <span className="font-semibold text-orange-500">{t.modalFloorsLabel}</span>
          {bt.floorsNote}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          onClick={() => onRouteHere(building)}
          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-colors min-h-[42px] pointer-coarse:min-h-11"
        >
          <Navigation className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">{t.modalRouteHere}</span>
        </button>
        <button
          type="button"
          onClick={onGroundViewHere}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-colors min-h-[42px] pointer-coarse:min-h-11 ${
            isNightMode
              ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-white'
              : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900'
          }`}
        >
          <Eye className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">{t.modalGroundView}</span>
        </button>
      </div>
    </div>
  );
};
