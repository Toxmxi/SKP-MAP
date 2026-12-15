import { useCallback, useEffect, useMemo, useState } from 'react';
import { BuildingDetailModal } from './components/BuildingDetailModal';
import { LeftSidebar } from './components/LeftSidebar';
import { RightControls } from './components/RightControls';
import { SkpScene3D } from './components/SkpScene3D';
import { BUILDINGS, computeRoute } from './data/skpData';
import { isInsideSkpWorld, latLngToWorld } from './three/gistdaBasemap';
import {
  BasemapMode,
  BuildingInfo,
  CameraMode,
  GistdaProjectMeta,
  LayerVisibility,
  UserLocationState,
} from './types/map';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );
  const [activeTab, setActiveTab] = useState<'buildings' | 'routing' | 'layers'>('buildings');
  const [selectedBuildingId, setSelectedBuildingId] = useState<number | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('birdseye');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [zoomDeltaRequest, setZoomDeltaRequest] = useState({ delta: 1, seq: 0 });
  const [timeOfDay, setTimeOfDay] = useState<number>(13.0);
  const [compassAngleDeg, setCompassAngleDeg] = useState<number>(0);

  // Default to 3d.gistda.or.th Satellite basemap, synced with project metadata API
  const [basemapMode, setBasemapMode] = useState<BasemapMode>('satellite');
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
    let active = true;
    fetch('/api/gistda/project')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GistdaProjectMeta | null) => {
        if (!active || !data?.ok) return;
        setGistdaProject(data);
        if (data.basemap === 'light' || data.basemap === 'satellite') {
          setBasemapMode(data.basemap);
        }
      })
      .catch(() => {
        // Keep default satellite basemap if metadata request fails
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
    return computeRoute(routeFrom, routeTo);
  }, [routeFrom, routeTo]);

  const handleSelectBuilding = useCallback((id: number | null) => {
    setSelectedBuildingId(id);
    if (id !== null) {
      setCameraMode((prev) => (prev === 'top' ? 'top' : 'birdseye'));
      setCameraTrigger((t) => t + 1);
    }
  }, []);

  const handleSelectCameraMode = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    setCameraTrigger((t) => t + 1);
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedBuildingId(null);
    setCameraMode('birdseye');
    setCameraTrigger((t) => t + 1);
  }, []);

  const handleZoom = useCallback((factor: number) => {
    setZoomDeltaRequest((prev) => ({ delta: factor, seq: prev.seq + 1 }));
  }, []);

  const handleRouteToBuilding = useCallback((building: BuildingInfo) => {
    setRouteTo(building.routeNodeId);
    setActiveTab('routing');
    setSidebarOpen(true);
  }, []);

  const handleRequestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setUserLocation({
        status: 'unavailable',
        messageTh: 'อุปกรณ์นี้ไม่รองรับการระบุตำแหน่ง (Geolocation)',
      });
      return;
    }

    setUserLocation({ status: 'requesting', messageTh: 'กำลังขอสิทธิ์เข้าถึงตำแหน่ง...' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const [worldX, worldZ] = latLngToWorld(latitude, longitude);

        if (isInsideSkpWorld(worldX, worldZ)) {
          setUserLocation({
            status: 'inside',
            worldPos: [worldX, worldZ],
            messageTh: 'แสดงตำแหน่งปัจจุบันบนพื้นที่ SKP (เทียบพิกัด Web Mercator กับแผนที่ฐาน GISTDA)',
          });
        } else {
          setUserLocation({
            status: 'outside',
            messageTh:
              'ตำแหน่งอุปกรณ์อยู่นอกขอบเขตพื้นที่โครงการ SKP ศรีราชา',
          });
        }
      },
      () => {
        setUserLocation({
          status: 'denied',
          messageTh: 'ไม่ได้รับอนุญาตเข้าถึงตำแหน่งจากเบราว์เซอร์หรืออุปกรณ์',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      {/* Full-Screen 3D Interactive Map Viewport */}
      <SkpScene3D
        selectedBuildingId={selectedBuildingId}
        onSelectBuilding={handleSelectBuilding}
        cameraMode={cameraMode}
        cameraTrigger={cameraTrigger}
        zoomDeltaRequest={zoomDeltaRequest}
        timeOfDay={timeOfDay}
        basemapMode={basemapMode}
        layers={layers}
        activeRoute={activeRoute}
        userLocation={userLocation}
        onCompassAngleChange={setCompassAngleDeg}
      />

      {/* Left Collapsible Building & Routing Sidebar */}
      <LeftSidebar
        isOpen={sidebarOpen}
        onToggleOpen={() => setSidebarOpen((o) => !o)}
        selectedBuildingId={selectedBuildingId}
        onSelectBuilding={handleSelectBuilding}
        layers={layers}
        onUpdateLayers={setLayers}
        basemapMode={basemapMode}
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
        timeOfDay={timeOfDay}
        onChangeTimeOfDay={setTimeOfDay}
        basemapMode={basemapMode}
        onChangeBasemapMode={setBasemapMode}
        cameraMode={cameraMode}
        onSelectCameraMode={handleSelectCameraMode}
        onResetView={handleResetView}
        onZoom={handleZoom}
        compassAngleDeg={compassAngleDeg}
        userLocation={userLocation}
        onRequestLocation={handleRequestLocation}
        isNightMode={isNightMode}
      />

      {/* Selected Building Detail Card */}
      <BuildingDetailModal
        building={selectedBuilding}
        onClose={() => setSelectedBuildingId(null)}
        onRouteHere={handleRouteToBuilding}
        onGroundViewHere={() => handleSelectCameraMode('ground')}
        isNightMode={isNightMode}
      />
    </main>
  );
}
