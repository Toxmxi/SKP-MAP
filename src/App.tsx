import { useCallback, useEffect, useMemo, useState } from 'react';
import { BuildingDetailModal } from './components/BuildingDetailModal';
import { LeftSidebar } from './components/LeftSidebar';
import { RightControls } from './components/RightControls';
import { SkpScene3D } from './components/SkpScene3D';
import { BUILDINGS, computeRoute } from './data/skpData';
import { UI_TEXT } from './i18n/translations';
import { loadGistdaProject, STATIC_HOSTING } from './lib/gistdaApi';
import {
  matchesMediaQuery,
  MQ_BELOW_MD,
  MQ_MOBILE,
  MQ_ROOMY,
  useMediaQuery,
} from './hooks/useMediaQuery';
import { isInsideSkpWorld, latLngToWorld } from './three/gistdaBasemap';
import {
  BasemapMode,
  BuildingInfo,
  CameraMode,
  GistdaProjectMeta,
  Language,
  LayerVisibility,
  UserLocationState,
} from './types/map';

const LANG_STORAGE_KEY = 'skp_map_lang';

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'th' || saved === 'en' || saved === 'zh') return saved;
  } catch {
    // Ignore storage errors in restricted environments
  }
  return 'th';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const isMobile = useMediaQuery(MQ_MOBILE);
  const isBelowMd = useMediaQuery(MQ_BELOW_MD);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => !matchesMediaQuery(MQ_BELOW_MD));
  // Full map-settings panel on roomy screens; icon-only rail on phones and tablets
  const [controlsExpanded, setControlsExpanded] = useState<boolean>(() =>
    matchesMediaQuery(MQ_ROOMY),
  );
  const [activeTab, setActiveTab] = useState<'buildings' | 'routing' | 'layers'>('buildings');
  const [selectedBuildingId, setSelectedBuildingId] = useState<number | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('birdseye');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [zoomDeltaRequest, setZoomDeltaRequest] = useState({ delta: 1, seq: 0 });
  const [northRequest, setNorthRequest] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState<number>(13.0);
  const [compassAngleDeg, setCompassAngleDeg] = useState<number>(0);

  // Default to 3d.gistda.or.th Satellite basemap, synced with project metadata API
  // On static hosting (GitHub Pages) there is no tile proxy: start on Cartoon
  const [basemapMode, setBasemapMode] = useState<BasemapMode>(STATIC_HOSTING ? 'cartoon' : 'satellite');
  // null = still checking; false = no server proxy, Satellite/Light unavailable
  const [basemapAvailable, setBasemapAvailable] = useState<boolean | null>(
    STATIC_HOSTING ? false : null,
  );
  const [gistdaProject, setGistdaProject] = useState<GistdaProjectMeta | null>(null);

  const [layers, setLayers] = useState<LayerVisibility>({
    showNumbers: true,
    showLabels: true,
    showBoundary: true,
    showRoads: true,
    activeZones: {
      A: true,
      B: true,
      C: true,
      D: true,
      E: true,
    },
  });

  const [routeFrom, setRouteFrom] = useState<string>('north_gate');
  const [routeTo, setRouteTo] = useState<string>('');
  const [userLocation, setUserLocation] = useState<UserLocationState>({ status: 'idle' });

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = UI_TEXT[lang].pageTitle;
  }, [lang]);

  useEffect(() => {
    let active = true;
    void loadGistdaProject().then((data) => {
      if (!active) return;
      if (!data) {
        // No server proxy: GISTDA tiles cannot load, fall back to the Cartoon map
        setBasemapAvailable(false);
        setBasemapMode('cartoon');
        return;
      }
      setBasemapAvailable(true);
      setGistdaProject(data);
      if (data.basemap === 'light' || data.basemap === 'satellite') {
        setBasemapMode(data.basemap);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const isNightMode = timeOfDay >= 18.5;

  const selectedBuilding = useMemo(
    () => BUILDINGS.find((b) => b.id === selectedBuildingId) ?? null,
    [selectedBuildingId],
  );

  const activeRoute = useMemo(() => {
    if (!routeFrom || !routeTo) return null;
    return computeRoute(routeFrom, routeTo, lang);
  }, [routeFrom, routeTo, lang]);

  const handleSelectBuilding = useCallback(
    (id: number | null) => {
      setSelectedBuildingId(id);
      if (id !== null) {
        setCameraMode((prev) => (prev === 'top' ? 'top' : 'birdseye'));
        setCameraTrigger((t) => t + 1);
        // On narrow screens, get the menu and settings out of the way so the
        // building and its detail card are visible.
        if (isBelowMd) {
          setSidebarOpen(false);
          setControlsExpanded(false);
        }
      }
    },
    [isBelowMd],
  );

  // Menu and settings panel would cover each other on narrow screens: one at a time.
  const handleToggleSidebar = useCallback(() => {
    const next = !sidebarOpen;
    setSidebarOpen(next);
    if (next && isBelowMd) setControlsExpanded(false);
  }, [sidebarOpen, isBelowMd]);

  const handleToggleControls = useCallback(() => {
    const next = !controlsExpanded;
    setControlsExpanded(next);
    if (next && isBelowMd) setSidebarOpen(false);
  }, [controlsExpanded, isBelowMd]);

  const handleSelectCameraMode = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    setCameraTrigger((t) => t + 1);
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedBuildingId(null);
    setCameraMode('birdseye');
    setCameraTrigger((t) => t + 1);
  }, []);

  const handleFaceNorth = useCallback(() => setNorthRequest((n) => n + 1), []);

  const handleZoom = useCallback((factor: number) => {
    setZoomDeltaRequest((prev) => ({ delta: factor, seq: prev.seq + 1 }));
  }, []);

  const handleRouteToBuilding = useCallback((building: BuildingInfo) => {
    setRouteTo(building.routeNodeId);
    setActiveTab('routing');
    setSidebarOpen(true);
    if (matchesMediaQuery(MQ_BELOW_MD)) setControlsExpanded(false);
  }, []);

  const handleRequestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setUserLocation({
        status: 'unavailable',
        messageKey: 'unavailable',
      });
      return;
    }

    setUserLocation({ status: 'requesting', messageKey: 'requesting' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const [worldX, worldZ] = latLngToWorld(latitude, longitude);

        if (isInsideSkpWorld(worldX, worldZ)) {
          setUserLocation({
            status: 'inside',
            worldPos: [worldX, worldZ],
            messageKey: 'inside',
          });
        } else {
          setUserLocation({
            status: 'outside',
            messageKey: 'outside',
          });
        }
      },
      () => {
        setUserLocation({
          status: 'denied',
          messageKey: 'denied',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);

  return (
    <main className="relative w-screen h-dvh overflow-hidden">
      {/* Full-Screen 3D Interactive Map Viewport */}
      <SkpScene3D
        lang={lang}
        selectedBuildingId={selectedBuildingId}
        onSelectBuilding={handleSelectBuilding}
        cameraMode={cameraMode}
        cameraTrigger={cameraTrigger}
        zoomDeltaRequest={zoomDeltaRequest}
        northRequest={northRequest}
        timeOfDay={timeOfDay}
        basemapMode={basemapMode}
        layers={layers}
        activeRoute={activeRoute}
        userLocation={userLocation}
        onCompassAngleChange={setCompassAngleDeg}
      />

      {/* Left Collapsible Building & Routing Sidebar */}
      <LeftSidebar
        lang={lang}
        onChangeLang={setLang}
        isOpen={sidebarOpen}
        onToggleOpen={handleToggleSidebar}
        selectedBuildingId={selectedBuildingId}
        onSelectBuilding={handleSelectBuilding}
        layers={layers}
        onUpdateLayers={setLayers}
        basemapMode={basemapMode}
        basemapAvailable={basemapAvailable !== false}
        onChangeBasemapMode={setBasemapMode}
        gistdaProject={gistdaProject}
        routeFrom={routeFrom}
        routeTo={routeTo}
        onChangeRouteFrom={setRouteFrom}
        onChangeRouteTo={setRouteTo}
        activeRoute={activeRoute}
        onClearRoute={() => setRouteTo('')}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        isNightMode={isNightMode}
      />

      {/* Right Day/Night Slider, Base Map, Camera Controls, Compass & Geolocation */}
      <RightControls
        lang={lang}
        timeOfDay={timeOfDay}
        onChangeTimeOfDay={setTimeOfDay}
        basemapMode={basemapMode}
        basemapAvailable={basemapAvailable !== false}
        onChangeBasemapMode={setBasemapMode}
        cameraMode={cameraMode}
        onSelectCameraMode={handleSelectCameraMode}
        onResetView={handleResetView}
        onZoom={handleZoom}
        compassAngleDeg={compassAngleDeg}
        userLocation={userLocation}
        onRequestLocation={handleRequestLocation}
        isNightMode={isNightMode}
        expanded={controlsExpanded}
        onToggleExpanded={handleToggleControls}
        onFaceNorth={handleFaceNorth}
      />

      {/* Selected Building Detail Card */}
      <BuildingDetailModal
        lang={lang}
        // The mobile menu is a bottom sheet that would sit on top of the card
        building={isMobile && sidebarOpen ? null : selectedBuilding}
        onClose={() => setSelectedBuildingId(null)}
        onRouteHere={handleRouteToBuilding}
        onGroundViewHere={() => handleSelectCameraMode('ground')}
        isNightMode={isNightMode}
        controlsExpanded={controlsExpanded}
      />
    </main>
  );
}
