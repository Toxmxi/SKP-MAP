import React, { useMemo, useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Navigation,
  Route,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { BUILDINGS, ROUTE_LOCATIONS, ZONES } from '../data/skpData';
import {
  BasemapMode,
  ComputedRoute,
  GistdaProjectMeta,
  LayerVisibility,
  ZoneId,
} from '../types/map';

interface LeftSidebarProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  selectedBuildingId: number | null;
  onSelectBuilding: (id: number) => void;
  layers: LayerVisibility;
  onUpdateLayers: (next: LayerVisibility) => void;
  basemapMode: BasemapMode;
  onChangeBasemapMode: (mode: BasemapMode) => void;
  gistdaProject: GistdaProjectMeta | null;
  routeFrom: string;
  routeTo: string;
  onChangeRouteFrom: (id: string) => void;
  onChangeRouteTo: (id: string) => void;
  activeRoute: ComputedRoute | null;
  onClearRoute: () => void;
  activeTab: 'buildings' | 'routing' | 'layers';
  onChangeTab: (tab: 'buildings' | 'routing' | 'layers') => void;
  isNightMode: boolean;
}

const QUICK_ROUTES: { label: string; from: string; to: string }[] = [
  { label: 'ทางเข้าเหนือ → อาคาร 3 (สภ.)', from: 'north_gate', to: 'bldg_3' },
  { label: 'ทางเข้าเหนือ → อาคาร 4 (SI)', from: 'north_gate', to: 'bldg_4' },
  { label: 'อาคาร 1 → อาคาร 2 (THEOS)', from: 'bldg_1', to: 'bldg_2' },
  { label: 'อาคาร 5 → อาคาร 7', from: 'bldg_5', to: 'bldg_7' },
  { label: 'อาคาร 10 → อาคาร 11 (NAIT)', from: 'bldg_10', to: 'bldg_11' },
];

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  isOpen,
  onToggleOpen,
  selectedBuildingId,
  onSelectBuilding,
  layers,
  onUpdateLayers,
  basemapMode,
  onChangeBasemapMode,
  gistdaProject,
  routeFrom,
  routeTo,
  onChangeRouteFrom,
  onChangeRouteTo,
  activeRoute,
  onClearRoute,
  activeTab,
  onChangeTab,
  isNightMode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState<ZoneId | 'ALL'>('ALL');

  const filteredBuildings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BUILDINGS.filter((b) => {
      const matchesZone = zoneFilter === 'ALL' || b.zones.includes(zoneFilter);
      if (!matchesZone) return false;
      if (!q) return true;
      return (
        b.nameTh.toLowerCase().includes(q) ||
        b.nameEn.toLowerCase().includes(q) ||
        String(b.id) === q
      );
    });
  }, [searchQuery, zoneFilter]);

  const panelBg = isNightMode
    ? 'bg-slate-900/95 text-slate-100 border-slate-700'
    : 'bg-white/95 text-slate-900 border-slate-200';
  const subText = isNightMode ? 'text-slate-400' : 'text-slate-500';
  const borderHairline = isNightMode ? 'border-slate-800' : 'border-slate-200';

  if (!isOpen) {
    return (
      <div className="fixed top-4 left-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleOpen}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border shadow-lg text-sm font-semibold transition-colors min-h-[44px] ${panelBg} hover:border-orange-500`}
          aria-label="เปิดเมนูสำรวจอาคาร SKP"
        >
          <span
            className="inline-flex items-center justify-center w-6 h-6 text-[11px] font-bold text-white shrink-0"
            style={{
              backgroundColor: '#f97316',
              clipPath: 'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)',
            }}
          >
            SKP
          </span>
          <span className="whitespace-nowrap">เมนูอาคารและนำทาง</span>
          <ChevronRight className="w-4 h-4 text-orange-500" />
        </button>
      </div>
    );
  }

  return (
    <aside
      className={`fixed top-3 left-3 bottom-3 w-[320px] sm:w-[348px] max-w-[calc(100vw-24px)] z-20 flex flex-col rounded-2xl border shadow-2xl overflow-hidden transition-colors duration-200 ${panelBg}`}
    >
      {/* Header */}
      <div className={`px-4 pt-3.5 pb-3 border-b ${borderHairline} flex items-start justify-between gap-2`}>
        <div className="min-w-0">
          <h1 className="text-sm font-bold leading-snug tracking-tight">
            อุทยานรังสรรค์นวัตกรรมอวกาศ (SKP)
          </h1>
          <p className={`text-xs mt-0.5 truncate ${subText}`}>
            GISTDA ต.ทุ่งสุขลา อ.ศรีราชา จ.ชลบุรี
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleOpen}
          className={`p-2 rounded-lg border min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 transition-colors ${
            isNightMode
              ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
              : 'border-slate-200 hover:bg-slate-100 text-slate-600'
          }`}
          title="พับเมนูด้านซ้าย"
          aria-label="พับเมนูด้านซ้าย"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className={`grid grid-cols-3 gap-1 p-1.5 border-b ${borderHairline} ${isNightMode ? 'bg-slate-950/60' : 'bg-slate-100/80'}`}>
        <button
          type="button"
          onClick={() => onChangeTab('buildings')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] ${
            activeTab === 'buildings'
              ? isNightMode
                ? 'bg-slate-800 text-white shadow-sm'
                : 'bg-white text-slate-900 shadow-sm'
              : `${subText} hover:text-orange-500`
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span>อาคาร 1–11</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeTab('routing')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] ${
            activeTab === 'routing'
              ? isNightMode
                ? 'bg-slate-800 text-white shadow-sm'
                : 'bg-white text-slate-900 shadow-sm'
              : `${subText} hover:text-orange-500`
          }`}
        >
          <Route className="w-3.5 h-3.5 shrink-0" />
          <span>นำทาง / รปภ.</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeTab('layers')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] ${
            activeTab === 'layers'
              ? isNightMode
                ? 'bg-slate-800 text-white shadow-sm'
                : 'bg-white text-slate-900 shadow-sm'
              : `${subText} hover:text-orange-500`
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span>โซนและชั้นข้อมูล</span>
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto skp-scroll p-3 space-y-3">
        {activeTab === 'buildings' && (
          <>
            {/* Search Input */}
            <div className="relative">
              <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${subText}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่ออาคาร หรือหมายเลข 1–11..."
                className={`w-full pl-9 pr-8 py-2 rounded-lg border text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[40px] ${
                  isNightMode
                    ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-400'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                  aria-label="ล้างคำค้นหา"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Zone Quick Filter */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {(['ALL', 'A', 'B', 'C', 'D', 'E'] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoneFilter(z)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    zoneFilter === z
                      ? 'bg-orange-500 text-white'
                      : isNightMode
                        ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {z === 'ALL' ? 'ทั้งหมด' : `Zone ${z}`}
                </button>
              ))}
            </div>

            {/* Building List */}
            <div className="space-y-1.5">
              {filteredBuildings.length === 0 ? (
                <div className={`text-center py-8 text-xs ${subText}`}>
                  ไม่พบอาคารที่ตรงกับคำค้นหา
                </div>
              ) : (
                filteredBuildings.map((b) => {
                  const isSel = selectedBuildingId === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onSelectBuilding(b.id)}
                      className={`w-full text-left flex items-center gap-2.5 p-2.5 rounded-xl border transition-colors min-h-[48px] ${
                        isSel
                          ? isNightMode
                            ? 'bg-orange-500/15 border-orange-500 text-white'
                            : 'bg-orange-50 border-orange-400 text-slate-900'
                          : isNightMode
                            ? 'bg-slate-800/60 border-slate-800 hover:border-slate-600'
                            : 'bg-white border-slate-200/80 hover:border-orange-300 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="inline-flex items-center justify-center w-7 h-7 text-xs font-bold text-white shrink-0 font-mono-tabular"
                        style={{
                          backgroundColor: '#f97316',
                          clipPath:
                            'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)',
                        }}
                      >
                        {b.id}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold truncate">{b.nameTh}</div>
                        <div className={`text-[11px] truncate ${subText}`}>
                          {b.nameEn} · Zone {b.zones.join(', ')}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeTab === 'routing' && (
          <div className="space-y-3">
            <div className="space-y-2">
              <div>
                <label className={`block text-[11px] font-semibold mb-1 ${subText}`}>
                  จุดเริ่มต้น (Start)
                </label>
                <select
                  value={routeFrom}
                  onChange={(e) => onChangeRouteFrom(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-xs min-h-[40px] ${
                    isNightMode
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  {ROUTE_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={`block text-[11px] font-semibold mb-1 ${subText}`}>
                  จุดหมายปลายทาง (Destination)
                </label>
                <select
                  value={routeTo}
                  onChange={(e) => onChangeRouteTo(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-xs min-h-[40px] ${
                    isNightMode
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="">-- เลือกจุดหมายปลายทาง --</option>
                  {ROUTE_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </div>

              {activeRoute && (
                <button
                  type="button"
                  onClick={onClearRoute}
                  className={`w-full py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                    isNightMode
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  ล้างเส้นทางที่แสดงอยู่
                </button>
              )}
            </div>

            {/* Quick Route Presets */}
            <div>
              <div className={`text-[11px] font-semibold mb-1.5 ${subText}`}>
                เส้นทางแนะนำภายในโครงการ
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ROUTES.map((qr) => (
                  <button
                    key={qr.label}
                    type="button"
                    onClick={() => {
                      onChangeRouteFrom(qr.from);
                      onChangeRouteTo(qr.to);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                      isNightMode
                        ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-cyan-400'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-cyan-500'
                    }`}
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Security Guard Turn-by-Turn Instructions */}
            {activeRoute ? (
              <div className={`pt-3 border-t ${borderHairline} space-y-2.5`}>
                <div
                  className={`flex items-center gap-1.5 text-xs font-bold ${
                    isNightMode ? 'text-cyan-400' : 'text-cyan-700'
                  }`}
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span>คำอธิบายเส้นทางสำหรับเจ้าหน้าที่ รปภ.</span>
                </div>

                {activeRoute.hasUnverifiedSegment && (
                  <div
                    className={`p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-[11px] flex gap-2 ${
                      isNightMode ? 'text-amber-300' : 'text-amber-800'
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      หมายเหตุ: มีบางช่วงเชื่อมที่ระบุว่า &ldquo;รอตรวจสอบข้อมูลเส้นทางจริง&rdquo; จากการสำรวจภาคสนาม
                    </span>
                  </div>
                )}

                <ol className="space-y-2">
                  {activeRoute.steps.map((step, idx) => (
                    <li
                      key={`${step.nodeId}-${idx}`}
                      className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                        isNightMode
                          ? 'bg-slate-800/70 border-slate-700'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="font-semibold leading-snug">
                        {idx + 1}. {step.instructionTh}
                      </div>
                      {step.landmarkTh && (
                        <div className={`text-[11px] ${subText}`}>
                          จุดสังเกต: {step.landmarkTh}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              <div className={`p-3 rounded-xl border text-xs ${borderHairline} ${subText}`}>
                เลือกจุดเริ่มต้นและจุดหมายปลายทาง เพื่อแสดงเส้นทาง 3 มิติและคำแนะนำสำหรับเจ้าหน้าที่รักษาความปลอดภัย (อ้างอิงแนวถนนจากภาพถ่ายทางอากาศ)
              </div>
            )}
          </div>
        )}

        {activeTab === 'layers' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className={`text-xs font-bold ${subText}`}>แผนที่ฐาน (3d.gistda.or.th Base Map)</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'satellite', label: 'Satellite' },
                    { id: 'light', label: 'Light' },
                    { id: 'cartoon', label: '3D Cartoon' },
                  ] as const
                ).map((bm) => (
                  <button
                    key={bm.id}
                    type="button"
                    onClick={() => onChangeBasemapMode(bm.id)}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                      basemapMode === bm.id
                        ? 'bg-orange-500 border-orange-500 text-white'
                        : isNightMode
                          ? 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {bm.label}
                  </button>
                ))}
              </div>
              {gistdaProject && (
                <div className={`text-[11px] leading-relaxed ${subText}`}>
                  เชื่อมต่อ 3d.gistda.or.th · พิกัดโครงการ{' '}
                  <span className="font-mono-tabular">
                    {gistdaProject.viewState?.latitude.toFixed(5)}°N,{' '}
                    {gistdaProject.viewState?.longitude.toFixed(5)}°E
                  </span>
                </div>
              )}
            </div>

            <div className={`pt-3 border-t ${borderHairline} space-y-2`}>
              <div className={`text-xs font-bold ${subText}`}>ชั้นข้อมูลบนแผนที่ 3 มิติ</div>
              {[
                { key: 'showNumbers' as const, label: 'หมายเลขอาคาร (1–11 สีส้ม)' },
                { key: 'showLabels' as const, label: 'ป้ายชื่ออาคาร (ภาษาไทย)' },
                { key: 'showBoundary' as const, label: 'เส้นขอบเขตโครงการ (เส้นสีแดง)' },
                { key: 'showRoads' as const, label: 'โครงข่ายถนน 3 มิติทับแผนที่ฐาน' },
              ].map((item) => (
                <label
                  key={item.key}
                  className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer min-h-[44px] ${
                    isNightMode
                      ? 'bg-slate-800/60 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xs font-medium">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={layers[item.key]}
                    onChange={(e) =>
                      onUpdateLayers({
                        ...layers,
                        [item.key]: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-orange-500 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <div className={`pt-3 border-t ${borderHairline} space-y-2`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${subText}`}>โซนพื้นที่ (Zone A–E)</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateLayers({
                      ...layers,
                      activeZones: { A: true, B: true, C: true, D: true, E: true },
                    })
                  }
                  className="text-[11px] font-semibold text-orange-500 hover:underline"
                >
                  เปิดทั้งหมด
                </button>
              </div>
              {ZONES.map((z) => {
                const active = layers.activeZones[z.id];
                return (
                  <label
                    key={z.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer ${
                      isNightMode
                        ? 'bg-slate-800/60 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={(e) =>
                        onUpdateLayers({
                          ...layers,
                          activeZones: {
                            ...layers.activeZones,
                            [z.id]: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 mt-0.5 accent-orange-500 rounded cursor-pointer shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: z.color }}
                        />
                        <span className="truncate">{z.nameTh}</span>
                      </div>
                      <p className={`text-[11px] mt-0.5 leading-relaxed ${subText}`}>
                        {z.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer note per Section 4 */}
      <div className={`px-3.5 py-2 border-t ${borderHairline} text-[11px] ${subText}`}>
        ฐานแผนที่จาก 3d.gistda.or.th · แบบจำลองอาคาร 3 มิติอ้างอิงจากภาพถ่ายทางอากาศ
      </div>
    </aside>
  );
};
