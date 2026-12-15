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
  Sun,
  Sunset,
} from 'lucide-react';
import { BasemapMode, CameraMode, UserLocationState } from '../types/map';

interface RightControlsProps {
  timeOfDay: number;
  onChangeTimeOfDay: (hour: number) => void;
  basemapMode: BasemapMode;
  onChangeBasemapMode: (mode: BasemapMode) => void;
  cameraMode: CameraMode;
  onSelectCameraMode: (mode: CameraMode) => void;
  onResetView: () => void;
  onZoom: (factor: number) => void;
  compassAngleDeg: number;
  userLocation: UserLocationState;
  onRequestLocation: () => void;
  isNightMode: boolean;
}

function formatTimeLabel(hour: number): string {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour - Math.floor(hour)) * 60);
  const hh = String(h).padStart(2, '0');
  const mm = String(m === 60 ? 0 : m).padStart(2, '0');
  return `${hh}:${mm} น.`;
}

function getPeriodLabel(hour: number): string {
  if (hour < 8) return 'ยามเช้า';
  if (hour < 16.5) return 'กลางวัน';
  if (hour < 19.2) return 'พลบค่ำ';
  return 'กลางคืน (เปิดไฟอาคารและถนน)';
}

export const RightControls: React.FC<RightControlsProps> = ({
  timeOfDay,
  onChangeTimeOfDay,
  basemapMode,
  onChangeBasemapMode,
  cameraMode,
  onSelectCameraMode,
  onResetView,
  onZoom,
  compassAngleDeg,
  userLocation,
  onRequestLocation,
  isNightMode,
}) => {
  const cardBg = isNightMode
    ? 'bg-slate-900/95 text-slate-100 border-slate-700'
    : 'bg-white/95 text-slate-900 border-slate-200';
  const subText = isNightMode ? 'text-slate-400' : 'text-slate-500';
  const btnHover = isNightMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100';

  return (
    <div className="fixed top-3 right-3 z-20 flex flex-col items-end gap-2.5 max-w-[230px]">
      {/* Compass Rose synced to Camera Azimuth (North = Top of SKP Plan) */}
      <div
        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border shadow-lg ${cardBg}`}
        title="ทิศเหนือ (North) ยึดตามด้านบนของแผนผัง SKP"
      >
        <div
          className="relative w-8 h-8 rounded-full border border-slate-400/40 flex items-center justify-center shrink-0"
          style={{ transform: `rotate(${-compassAngleDeg}deg)` }}
        >
          <span className="absolute -top-1 text-[9px] font-bold text-red-500">N</span>
          <Compass className="w-5 h-5 text-orange-500" />
        </div>
        <div className="text-left leading-tight">
          <div className="text-[11px] font-bold">ทิศเหนือ (N)</div>
          <div className={`text-[10px] font-mono-tabular ${subText}`}>
            {((compassAngleDeg % 360) + 360) % 360}°
          </div>
        </div>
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
            <span>เวลา กลางวัน/กลางคืน</span>
          </div>
        </div>

        <div className="flex items-baseline justify-between">
          <span className="text-sm font-bold font-mono-tabular">{formatTimeLabel(timeOfDay)}</span>
          <span className={`text-[10px] ${subText}`}>{getPeriodLabel(timeOfDay)}</span>
        </div>

        <input
          type="range"
          min={6}
          max={23.5}
          step={0.25}
          value={timeOfDay}
          onChange={(e) => onChangeTimeOfDay(parseFloat(e.target.value))}
          aria-label="ปรับเวลา กลางวัน และกลางคืน"
          className="skp-slider w-full h-2 rounded-full bg-gradient-to-r from-amber-300 via-sky-400 via-60% to-indigo-950"
        />

        <div className="grid grid-cols-3 gap-1">
          {[
            { label: 'กลางวัน', hour: 13.0 },
            { label: 'เย็น', hour: 18.0 },
            { label: 'กลางคืน', hour: 21.5 },
          ].map((preset) => {
            const active = Math.abs(timeOfDay - preset.hour) < 0.8;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeTimeOfDay(preset.hour)}
                className={`py-1.5 px-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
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
        <div className={`flex items-center gap-1.5 text-[11px] font-bold px-0.5 ${subText}`}>
          <Eye className="w-3.5 h-3.5" />
          <span>มุมมองกล้อง 3 มิติ</span>
        </div>

        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { id: 'birdseye', label: 'มุมเฉียง' },
              { id: 'top', label: 'Top View' },
              { id: 'ground', label: 'ระดับสายตา' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onSelectCameraMode(mode.id)}
              className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors min-h-[34px] ${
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
            className={`flex items-center justify-center py-2 rounded-lg border min-h-[38px] transition-colors ${
              isNightMode ? 'border-slate-700' : 'border-slate-200'
            } ${btnHover}`}
            title="ซูมเข้า"
            aria-label="ซูมเข้า"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onZoom(1.3)}
            className={`flex items-center justify-center py-2 rounded-lg border min-h-[38px] transition-colors ${
              isNightMode ? 'border-slate-700' : 'border-slate-200'
            } ${btnHover}`}
            title="ซูมออก"
            aria-label="ซูมออก"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onResetView}
            className={`flex items-center justify-center py-2 rounded-lg border min-h-[38px] transition-colors ${
              isNightMode ? 'border-slate-700' : 'border-slate-200'
            } ${btnHover}`}
            title="รีเซ็ตมุมมองภาพรวม"
            aria-label="รีเซ็ตมุมมองภาพรวม"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3d.gistda.or.th Base Map Switcher */}
      <div className={`w-full p-2.5 rounded-2xl border shadow-xl space-y-2 ${cardBg}`}>
        <div className={`flex items-center gap-1.5 text-[11px] font-bold px-0.5 ${subText}`}>
          <MapIcon className="w-3.5 h-3.5" />
          <span>แผนที่ฐาน (3d.gistda.or.th)</span>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { id: 'satellite', label: 'Satellite' },
              { id: 'light', label: 'Light' },
              { id: 'cartoon', label: 'Cartoon' },
            ] as const
          ).map((bm) => (
            <button
              key={bm.id}
              type="button"
              onClick={() => onChangeBasemapMode(bm.id)}
              className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors min-h-[34px] ${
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
      </div>

      {/* Device Geolocation Button */}
      <div className={`w-full p-2.5 rounded-2xl border shadow-lg space-y-1.5 ${cardBg}`}>
        <button
          type="button"
          onClick={onRequestLocation}
          className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-colors min-h-[40px] ${
            userLocation.status === 'inside'
              ? 'bg-cyan-600 text-white'
              : 'bg-slate-800 text-white hover:bg-slate-700'
          }`}
        >
          <LocateFixed className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">
            {userLocation.status === 'requesting' ? 'กำลังค้นหาตำแหน่ง...' : 'ตำแหน่งปัจจุบัน'}
          </span>
        </button>

        {userLocation.messageTh && (
          <div className={`flex items-start gap-1.5 text-[11px] leading-snug px-1 ${subText}`}>
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-cyan-500" />
            <span>{userLocation.messageTh}</span>
          </div>
        )}
      </div>
    </div>
  );
};
