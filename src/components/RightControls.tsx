import React from 'react';
import {
  Compass,
  Eye,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import { formatTimeLabel, UI_TEXT } from '../i18n/translations';
import { BasemapMode, CameraMode, Language, UserLocationState } from '../types/map';

interface RightControlsProps {
  lang: Language;
  timeOfDay: number;
  onChangeTimeOfDay: (hour: number) => void;
  basemapMode: BasemapMode;
  onChangeBasemapMode: (mode: BasemapMode) => void;
  /** False when the GISTDA tile proxy is missing (static hosting): Satellite/Light off. */
  basemapAvailable: boolean;
  cameraMode: CameraMode;
  onSelectCameraMode: (mode: CameraMode) => void;
  onResetView: () => void;
  onZoom: (factor: number) => void;
  compassAngleDeg: number;
  userLocation: UserLocationState;
  onRequestLocation: () => void;
  isNightMode: boolean;
  /** Full settings panel when true; compact icon rail when false. */
  expanded: boolean;
  onToggleExpanded: () => void;
  /** Rotate the camera to face north (compass click). */
  onFaceNorth: () => void;
}

export const RightControls: React.FC<RightControlsProps> = ({
  lang,
  timeOfDay,
  onChangeTimeOfDay,
  basemapMode,
  onChangeBasemapMode,
  basemapAvailable,
  cameraMode,
  onSelectCameraMode,
  onResetView,
  onZoom,
  compassAngleDeg,
  userLocation,
  onRequestLocation,
  isNightMode,
  expanded,
  onToggleExpanded,
  onFaceNorth,
}) => {
  const t = UI_TEXT[lang];
  const cardBg = isNightMode
    ? 'bg-slate-900/95 text-slate-100 border-slate-700'
    : 'bg-white/95 text-slate-900 border-slate-200';
  const subText = isNightMode ? 'text-slate-400' : 'text-slate-500';
  const btnHover = isNightMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100';

  const getPeriodLabel = (hour: number): string => {
    if (hour < 8) return t.periodMorning;
    if (hour < 16.5) return t.periodDay;
    if (hour < 19.2) return t.periodDusk;
    return t.periodNight;
  };

  const locationMessage = userLocation.messageKey
    ? t.locMessages[userLocation.messageKey]
    : userLocation.messageTh;

  const compassDial = (
    <div
      className="relative w-8 h-8 rounded-full border border-slate-400/40 flex items-center justify-center shrink-0"
      style={{ transform: `rotate(${-compassAngleDeg}deg)` }}
    >
      <span className="absolute -top-1 text-[9px] font-bold text-red-500">N</span>
      <Compass className="w-5 h-5 text-orange-500" />
    </div>
  );

  const railBtn = `flex items-center justify-center w-11 h-11 transition-colors ${btnHover}`;
  const railDivider = isNightMode ? 'divide-slate-700' : 'divide-slate-200';

  // Phones / tablets: compact icon rail that leaves the map visible
  if (!expanded) {
    return (
      <div className="fixed top-1 right-1 z-20 p-2 flex flex-col items-end gap-2 max-h-dvh overflow-y-auto skp-scroll">
        <button
          type="button"
          onClick={onFaceNorth}
          className={`flex items-center justify-center w-11 h-11 rounded-xl border shadow-lg transition-colors ${cardBg} hover:border-orange-500`}
          title={t.faceNorthTitle}
          aria-label={t.faceNorthTitle}
        >
          {compassDial}
        </button>

        <button
          type="button"
          onClick={onToggleExpanded}
          className={`flex items-center justify-center w-11 h-11 rounded-xl border shadow-lg transition-colors ${cardBg} hover:border-orange-500`}
          title={t.controlsShowTitle}
          aria-label={t.controlsShowTitle}
          aria-expanded={false}
        >
          <SlidersHorizontal className="w-4.5 h-4.5 text-orange-500" />
        </button>

        <div className={`flex flex-col rounded-xl border shadow-lg overflow-hidden divide-y ${railDivider} ${cardBg}`}>
          <button type="button" onClick={() => onZoom(0.75)} className={railBtn} title={t.zoomInTitle} aria-label={t.zoomInTitle}>
            <Plus className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => onZoom(1.3)} className={railBtn} title={t.zoomOutTitle} aria-label={t.zoomOutTitle}>
            <Minus className="w-4 h-4" />
          </button>
          <button type="button" onClick={onResetView} className={railBtn} title={t.resetViewTitle} aria-label={t.resetViewTitle}>
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onRequestLocation}
          className={`flex items-center justify-center w-11 h-11 rounded-xl shadow-lg transition-colors ${
            userLocation.status === 'inside'
              ? 'bg-cyan-600 text-white'
              : 'bg-slate-800 text-white hover:bg-slate-700'
          }`}
          title={userLocation.status === 'requesting' ? t.locSearching : t.locCurrent}
          aria-label={userLocation.status === 'requesting' ? t.locSearching : t.locCurrent}
        >
          <LocateFixed className={`w-4 h-4 ${userLocation.status === 'requesting' ? 'animate-pulse' : ''}`} />
        </button>

        {locationMessage && (
          <div
            className={`flex items-start gap-1.5 max-w-[200px] p-2 rounded-xl border shadow-lg text-xs leading-snug ${cardBg}`}
            role="status"
          >
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-cyan-500" />
            <span>{locationMessage}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    // On phones, start below the menu/language row so it stays reachable
    <div className="fixed top-[52px] sm:top-1 right-1 z-30 p-2 flex flex-col items-end gap-2.5 w-[min(251px,100vw)] max-h-[calc(100dvh-52px)] sm:max-h-dvh overflow-y-auto skp-scroll">
      {/* Compass Rose synced to Camera Azimuth (North = Top of SKP Plan) + collapse */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onFaceNorth}
          className={`flex items-center gap-2.5 px-3 py-1.5 min-h-11 rounded-xl border shadow-lg transition-colors ${cardBg} hover:border-orange-500`}
          title={t.faceNorthTitle}
          aria-label={t.faceNorthTitle}
        >
          {compassDial}
          <div className="text-left leading-tight">
            <div className="text-xs font-bold">{t.compassLabel}</div>
            <div className={`text-[11px] font-mono-tabular ${subText}`}>
              {((compassAngleDeg % 360) + 360) % 360}°
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={onToggleExpanded}
          className={`flex items-center justify-center w-11 h-11 rounded-xl border shadow-lg transition-colors shrink-0 ${cardBg} hover:border-orange-500`}
          title={t.controlsHideTitle}
          aria-label={t.controlsHideTitle}
          aria-expanded={true}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Day / Night Time Control Slider */}
      <div className={`w-full p-3 rounded-2xl border shadow-xl space-y-2.5 ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold">
            {timeOfDay >= 19 ? (
              <Moon className="w-4 h-4 text-amber-400" />
            ) : timeOfDay >= 16.5 ? (
              <Sunset className="w-4 h-4 text-orange-500" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <span>{t.timeHeading}</span>
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-bold font-mono-tabular whitespace-nowrap">
            {formatTimeLabel(timeOfDay, lang)}
          </span>
          <span className={`text-[11px] text-right truncate ${subText}`}>
            {getPeriodLabel(timeOfDay)}
          </span>
        </div>

        <input
          type="range"
          min={6}
          max={23.5}
          step={0.25}
          value={timeOfDay}
          onChange={(e) => onChangeTimeOfDay(parseFloat(e.target.value))}
          aria-label={t.timeSliderAria}
          className="skp-slider w-full"
        />

        <div className="grid grid-cols-3 gap-1">
          {[
            { label: t.presetDay, hour: 13.0 },
            { label: t.presetDusk, hour: 18.0 },
            { label: t.presetNight, hour: 21.5 },
          ].map((preset) => {
            const active = Math.abs(timeOfDay - preset.hour) < 0.8;
            return (
              <button
                key={preset.hour}
                type="button"
                onClick={() => onChangeTimeOfDay(preset.hour)}
                className={`py-1.5 px-1.5 min-h-9 pointer-coarse:min-h-11 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-orange-500 text-white'
                    : isNightMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Camera View Presets & Zoom Controls */}
      <div className={`w-full p-2.5 rounded-2xl border shadow-xl space-y-2 ${cardBg}`}>
        <div className={`flex items-center gap-1.5 text-xs font-bold px-0.5 ${subText}`}>
          <Eye className="w-3.5 h-3.5" />
          <span>{t.cameraHeading}</span>
        </div>

        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { id: 'birdseye', label: t.camBirdseye },
              { id: 'top', label: t.camTop },
              { id: 'ground', label: t.camGround },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onSelectCameraMode(mode.id)}
              className={`py-1.5 px-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-9 pointer-coarse:min-h-11 ${
                cameraMode === mode.id
                  ? isNightMode
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-900 text-white'
                  : isNightMode
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1 pt-0.5">
          <button
            type="button"
            onClick={() => onZoom(0.75)}
            className={`flex items-center justify-center py-2 rounded-lg border min-h-10 pointer-coarse:min-h-11 transition-colors ${
              isNightMode ? 'border-slate-700' : 'border-slate-200'
            } ${btnHover}`}
            title={t.zoomInTitle}
            aria-label={t.zoomInTitle}
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onZoom(1.3)}
            className={`flex items-center justify-center py-2 rounded-lg border min-h-10 pointer-coarse:min-h-11 transition-colors ${
              isNightMode ? 'border-slate-700' : 'border-slate-200'
            } ${btnHover}`}
            title={t.zoomOutTitle}
            aria-label={t.zoomOutTitle}
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onResetView}
            className={`flex items-center justify-center py-2 rounded-lg border min-h-10 pointer-coarse:min-h-11 transition-colors ${
              isNightMode ? 'border-slate-700' : 'border-slate-200'
            } ${btnHover}`}
            title={t.resetViewTitle}
            aria-label={t.resetViewTitle}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3d.gistda.or.th Base Map Switcher */}
      <div className={`w-full p-2.5 rounded-2xl border shadow-xl space-y-2 ${cardBg}`}>
        <div className={`flex items-center gap-1.5 text-xs font-bold px-0.5 ${subText}`}>
          <MapIcon className="w-3.5 h-3.5" />
          <span>{t.basemapRightHeading}</span>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { id: 'satellite', label: t.basemapSatellite },
              { id: 'light', label: t.basemapLight },
              { id: 'cartoon', label: t.basemapCartoonShort },
            ] as const
          ).map((bm) => (
            <button
              key={bm.id}
              type="button"
              onClick={() => onChangeBasemapMode(bm.id)}
              disabled={!basemapAvailable && bm.id !== 'cartoon'}
              title={!basemapAvailable && bm.id !== 'cartoon' ? t.basemapUnavailableNote : undefined}
              className={`py-1.5 px-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-9 pointer-coarse:min-h-11 disabled:opacity-40 disabled:cursor-not-allowed ${
                basemapMode === bm.id
                  ? isNightMode
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-900 text-white'
                  : isNightMode
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {bm.label}
            </button>
          ))}
        </div>
        {!basemapAvailable && (
          <p className={`text-xs leading-snug px-0.5 ${subText}`}>{t.basemapUnavailableNote}</p>
        )}
      </div>

      {/* Device Geolocation Button */}
      <div className={`w-full p-2.5 rounded-2xl border shadow-lg space-y-1.5 ${cardBg}`}>
        <button
          type="button"
          onClick={onRequestLocation}
          className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-colors min-h-10 pointer-coarse:min-h-11 ${
            userLocation.status === 'inside'
              ? 'bg-cyan-600 text-white'
              : 'bg-slate-800 text-white hover:bg-slate-700'
          }`}
        >
          <LocateFixed className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">
            {userLocation.status === 'requesting' ? t.locSearching : t.locCurrent}
          </span>
        </button>

        {locationMessage && (
          <div className={`flex items-start gap-1.5 text-xs leading-snug px-1 ${subText}`}>
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-cyan-500" />
            <span>{locationMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
