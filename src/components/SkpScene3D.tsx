import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BUILDINGS } from '../data/skpData';
import { buildAllSkpBuildings } from '../three/buildingModels';
import { buildSkpEnvironment } from '../three/environment';
import { createGistdaBasemap } from '../three/gistdaBasemap';
import { createProceduralTextures } from '../three/textures';
import { getBuildingText, UI_TEXT } from '../i18n/translations';
import {
  BasemapMode,
  BuildingInfo,
  CameraMode,
  ComputedRoute,
  Language,
  LayerVisibility,
  UserLocationState,
} from '../types/map';

interface SkpScene3DProps {
  lang: Language;
  selectedBuildingId: number | null;
  onSelectBuilding: (id: number | null) => void;
  cameraMode: CameraMode;
  cameraTrigger: number; // incremented when user clicks view preset or zoom controls
  zoomDeltaRequest: { delta: number; seq: number };
  northRequest: number; // incremented when the compass is clicked: rotate to face north
  timeOfDay: number; // 6.0 to 24.0
  basemapMode: BasemapMode;
  layers: LayerVisibility;
  activeRoute: ComputedRoute | null;
  userLocation: UserLocationState;
  onCompassAngleChange: (deg: number) => void;
}

// Reusable math objects outside render loop (Zero GC)
const _projVec = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _skyColor = new THREE.Color();
const _northOffset = new THREE.Vector3();
const _northSph = new THREE.Spherical();
const _daySky = new THREE.Color(0x87cefa);
const _sunsetSky = new THREE.Color(0xf97316);
const _nightSky = new THREE.Color(0x0b1224);
const _sunColor = new THREE.Color();
const _daySun = new THREE.Color(0xfff7e6);
const _sunsetSun = new THREE.Color(0xff9e5e);
const _moonLight = new THREE.Color(0x93c5fd);

export const SkpScene3D: React.FC<SkpScene3DProps> = ({
  lang,
  selectedBuildingId,
  onSelectBuilding,
  cameraMode,
  cameraTrigger,
  zoomDeltaRequest,
  northRequest,
  timeOfDay,
  basemapMode,
  layers,
  activeRoute,
  userLocation,
  onCompassAngleChange,
}) => {
  const t = UI_TEXT[lang];
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const turnLabelRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [contextLost, setContextLost] = useState(false);

  // Mutable refs for latest props inside Three.js animation loop without re-creating scene
  const onSelectRef = useRef(onSelectBuilding);
  onSelectRef.current = onSelectBuilding;
  const onCompassRef = useRef(onCompassAngleChange);
  onCompassRef.current = onCompassAngleChange;
  const selectedIdRef = useRef(selectedBuildingId);
  selectedIdRef.current = selectedBuildingId;
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const activeRouteRef = useRef(activeRoute);
  activeRouteRef.current = activeRoute;

  // Scene handles ref for imperative updates
  const sceneApiRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    flyActive: boolean;
    northActive: boolean;
    flyPos: THREE.Vector3;
    flyTarget: THREE.Vector3;
    applyTimeOfDay: (hour: number) => void;
    applyBasemapMode: (mode: BasemapMode) => void;
    applyLayerVisibility: (l: LayerVisibility) => void;
    applySelectedHighlight: (id: number | null) => void;
    updateRouteVisuals: (route: ComputedRoute | null) => void;
    updateUserLocationVisuals: (loc: UserLocationState) => void;
  } | null>(null);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    // 1. Software WebGL Guard (detect from renderer string)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    // PCFSoftShadowMap was removed in recent three.js; PCFShadowMap is now soft
    renderer.shadowMap.type = THREE.PCFShadowMap;
    mount.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87cefa);
    scene.fog = new THREE.FogExp2(0x87cefa, 0.0022);

    // Studio/Outdoor IBL Reflection
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 650);
    camera.position.set(0, 108, 134);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.475;
    controls.minPolarAngle = 0.03;
    controls.minDistance = 12;
    controls.maxDistance = 230;
    controls.target.set(0, 0, -4);
    controls.update();

    // 3-Point + Sky/Ground Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3b6e35, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7e6, 1.85);
    keyLight.position.set(75, 110, 60);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 320;
    const d = 115;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.45);
    fillLight.position.set(-70, 50, -60);
    scene.add(fillLight);

    // Build Procedural Textures, Environment, GISTDA Basemap, and 11 Buildings
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const env = buildSkpEnvironment(textures);
    scene.add(env.group);

    const gistdaBasemap = createGistdaBasemap(maxAniso, basemapMode);
    scene.add(gistdaBasemap.group);

    const bldgs = buildAllSkpBuildings(textures);
    scene.add(bldgs.group);

    // Route & User Location overlay groups
    const routeGroup = new THREE.Group();
    scene.add(routeGroup);
    const routeOrbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    routeOrbMesh.visible = false;
    routeGroup.add(routeOrbMesh);
    let activeRouteCurve: THREE.CatmullRomCurve3 | null = null;

    const userLocGroup = new THREE.Group();
    userLocGroup.visible = false;
    const userPulseRing = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 2.2, 32),
      new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8,
      }),
    );
    userPulseRing.rotation.x = -Math.PI / 2;
    userPulseRing.position.y = 0.25;
    const userPin = new THREE.Mesh(
      new THREE.ConeGeometry(0.9, 2.6, 16),
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: new THREE.Color(0x0891b2),
        emissiveIntensity: 0.7,
      }),
    );
    userPin.rotation.x = Math.PI;
    userPin.position.y = 2.0;
    userLocGroup.add(userPulseRing, userPin);
    scene.add(userLocGroup);

    // State for camera fly-to
    let flyActive = false;
    const flyPos = new THREE.Vector3().copy(camera.position);
    const flyTarget = new THREE.Vector3().copy(controls.target);

    controls.addEventListener('start', () => {
      flyActive = false;
      if (sceneApiRef.current) {
        sceneApiRef.current.flyActive = false;
        sceneApiRef.current.northActive = false;
      }
    });

    // Raycasting for clicking / hovering 3D buildings
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Was a drag/orbit, not a click

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(bldgs.clickableMeshes, false);
      if (hits.length > 0) {
        const bId = hits[0].object.userData.buildingId as number | undefined;
        if (bId) {
          onSelectRef.current(bId);
        }
      }
    };

    let lastHoverTime = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 65) return;
      lastHoverTime = now;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(bldgs.clickableMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // Helper functions exposed to React effect hooks
    const applyTimeOfDay = (hour: number) => {
      // hour in [6 .. 24]
      // Compute sun factor: 1.0 at midday (12-15), sunset around 17.5-19, night >= 19.5
      let nightFactor = 0;
      let sunsetFactor = 0;

      if (hour < 7.5) {
        sunsetFactor = 1 - (hour - 6) / 1.5;
      } else if (hour > 16.5 && hour <= 19.5) {
        sunsetFactor = Math.sin(((hour - 16.5) / 3.0) * Math.PI);
        nightFactor = Math.max(0, (hour - 18.0) / 1.5);
      } else if (hour > 19.5) {
        nightFactor = 1.0;
      }

      if (nightFactor > 0.5) {
        _skyColor.copy(_sunsetSky).lerp(_nightSky, (nightFactor - 0.5) * 2);
      } else if (sunsetFactor > 0.05) {
        _skyColor.copy(_daySky).lerp(_sunsetSky, sunsetFactor * 0.78);
      } else {
        _skyColor.copy(_daySky);
      }

      scene.background = _skyColor;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_skyColor);
        scene.fog.density = THREE.MathUtils.lerp(0.0020, 0.0032, nightFactor);
      }

      // Sun/moon angle
      const sunAngle = ((hour - 6) / 14) * Math.PI;
      keyLight.position.set(
        Math.cos(sunAngle) * 110,
        Math.max(25, Math.sin(sunAngle) * 125),
        55 - nightFactor * 25,
      );

      _sunColor.copy(_daySun).lerp(_sunsetSun, sunsetFactor).lerp(_moonLight, nightFactor);
      keyLight.color.copy(_sunColor);
      keyLight.intensity = THREE.MathUtils.lerp(1.9, 0.42, nightFactor);

      hemiLight.intensity = THREE.MathUtils.lerp(0.85, 0.28, nightFactor);
      hemiLight.color.setHex(nightFactor > 0.5 ? 0x1e3a8a : 0xdbeafe);
      hemiLight.groundColor.setHex(nightFactor > 0.5 ? 0x0f172a : 0x3b6e35);
      fillLight.intensity = THREE.MathUtils.lerp(0.45, 0.22, nightFactor);

      // Building interior window glow & streetlamps at night
      const glow = Math.pow(nightFactor, 1.3);
      for (const mat of bldgs.nightEmissiveMaterials) {
        mat.emissiveIntensity = glow * 1.45;
      }
      for (const mat of env.nightEmissiveMaterials) {
        mat.emissiveIntensity = glow * 1.35;
      }
      env.lampBulbMat.emissiveIntensity = glow * 2.6;
      for (const pl of env.streetLights) {
        pl.intensity = glow * 24;
      }
      const starMat = env.starPoints.material as THREE.PointsMaterial;
      starMat.opacity = Math.max(0, (nightFactor - 0.35) / 0.65) * 0.9;
      gistdaBasemap.setNightDimming(nightFactor);
    };

    const applyBasemapMode = (mode: BasemapMode) => {
      gistdaBasemap.setMode(mode);
    };

    const applyLayerVisibility = (l: LayerVisibility) => {
      env.roadGroup.visible = l.showRoads;
      env.boundaryGroup.visible = l.showBoundary;

      // Zone overlays
      for (const [zId, zGrp] of env.zoneGroups.entries()) {
        zGrp.visible = l.activeZones[zId];
      }

      // Dim buildings outside active zones if any zone filter is specifically toggled off
      const allActive = (Object.values(l.activeZones) as boolean[]).every(Boolean);
      const anyActive = (Object.values(l.activeZones) as boolean[]).some(Boolean);
      for (const b of BUILDINGS) {
        const grp = bldgs.buildingGroups.get(b.id);
        if (!grp) continue;
        if (allActive || !anyActive) {
          grp.visible = true;
        } else {
          grp.visible = b.zones.some((z) => l.activeZones[z]);
        }
      }
    };

    const applySelectedHighlight = (id: number | null) => {
      for (const [bId, ring] of bldgs.selectionRings.entries()) {
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.opacity = bId === id ? 0.92 : 0.0;
      }
    };

    const updateRouteVisuals = (route: ComputedRoute | null) => {
      // Clear previous route children except routeOrbMesh
      for (let i = routeGroup.children.length - 1; i >= 0; i--) {
        const child = routeGroup.children[i];
        if (child !== routeOrbMesh) {
          if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose();
          routeGroup.remove(child);
        }
      }
      activeRouteCurve = null;
      routeOrbMesh.visible = false;

      if (!route || route.points.length < 2) return;

      const pts3 = route.points.map(([x, z]) => new THREE.Vector3(x, 0.45, z));
      const curve = new THREE.CatmullRomCurve3(pts3, false, 'catmullrom', 0.2);
      activeRouteCurve = curve;

      const tubeGeo = new THREE.TubeGeometry(curve, Math.max(40, pts3.length * 14), 0.48, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: route.hasUnverifiedSegment ? 0xf59e0b : 0x06b6d4,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      tubeMesh.renderOrder = 6;
      routeGroup.add(tubeMesh);

      // Start (Green) and End (Orange) Beacons
      const startPt = pts3[0];
      const endPt = pts3[pts3.length - 1];

      const startPin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 0.9, 0.6, 20),
        new THREE.MeshBasicMaterial({ color: 0x10b981 }),
      );
      startPin.position.set(startPt.x, 0.6, startPt.z);
      routeGroup.add(startPin);

      const endPin = new THREE.Mesh(
        new THREE.ConeGeometry(1.1, 3.2, 16),
        new THREE.MeshBasicMaterial({ color: 0xf97316 }),
      );
      endPin.rotation.x = Math.PI;
      endPin.position.set(endPt.x, 2.4, endPt.z);
      routeGroup.add(endPin);

      // Turn markers
      for (const tm of route.turnMarkers) {
        const marker = new THREE.Mesh(
          new THREE.CylinderGeometry(0.65, 0.65, 0.45, 16),
          new THREE.MeshBasicMaterial({ color: 0xfef08a }),
        );
        marker.position.set(tm.position[0], 0.55, tm.position[1]);
        routeGroup.add(marker);
      }

      routeOrbMesh.visible = true;
    };

    const updateUserLocationVisuals = (loc: UserLocationState) => {
      if (loc.status === 'inside' && loc.worldPos) {
        userLocGroup.visible = true;
        userLocGroup.position.set(loc.worldPos[0], 0, loc.worldPos[1]);
      } else {
        userLocGroup.visible = false;
      }
    };

    sceneApiRef.current = {
      scene,
      camera,
      controls,
      flyActive,
      northActive: false,
      flyPos,
      flyTarget,
      applyTimeOfDay,
      applyBasemapMode,
      applyLayerVisibility,
      applySelectedHighlight,
      updateRouteVisuals,
      updateUserLocationVisuals,
    };

    // Initial state sync
    applyTimeOfDay(timeOfDay);
    applyBasemapMode(basemapMode);
    applyLayerVisibility(layers);
    applySelectedHighlight(selectedBuildingId);
    updateRouteVisuals(activeRoute);
    updateUserLocationVisuals(userLocation);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Resize listener
    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop (paced properly on Software WebGL)
    let frameId = 0;
    let disposed = false;
    const timer = new THREE.Timer();
    timer.connect(document);
    let lastCompassDeg = -999;

    const projectOverlayLabels = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      const curLayers = layersRef.current;
      const curZones = curLayers.activeZones;
      const allActive = (Object.values(curZones) as boolean[]).every(Boolean);
      const anyActive = (Object.values(curZones) as boolean[]).some(Boolean);

      for (const b of BUILDINGS) {
        const el = labelRefs.current[b.id];
        if (!el) continue;

        const zoneVisible = allActive || !anyActive || b.zones.some((z) => curZones[z]);
        const showAny = zoneVisible && (curLayers.showNumbers || curLayers.showLabels);

        if (!showAny) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        _projVec.set(b.position[0], b.labelHeight, b.position[1]);
        _projVec.project(camera);

        if (_projVec.z > 1 || _projVec.z < -1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const sx = ((_projVec.x + 1) / 2) * w;
        const sy = ((-_projVec.y + 1) / 2) * h;

        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }

      // Project turn markers for active route
      const route = activeRouteRef.current;
      if (route) {
        route.turnMarkers.forEach((tm, idx) => {
          const tEl = turnLabelRefs.current[idx];
          if (!tEl) return;
          _projVec.set(tm.position[0], 2.2, tm.position[1]);
          _projVec.project(camera);
          if (_projVec.z > 1 || _projVec.z < -1) {
            tEl.style.opacity = '0';
            return;
          }
          const sx = ((_projVec.x + 1) / 2) * w;
          const sy = ((-_projVec.y + 1) / 2) * h;
          tEl.style.opacity = '1';
          tEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        });
      }
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.1);
      const elapsed = timer.getElapsed();

      // Smooth damped camera fly-to
      const api = sceneApiRef.current;
      if (api && api.flyActive) {
        // A newer fly-to (zoom, building, preset) wins over an unfinished north turn
        api.northActive = false;
        const lambda = 5.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, api.flyPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, api.flyPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, api.flyPos.z, lambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, api.flyTarget.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, api.flyTarget.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, api.flyTarget.z, lambda, dt);

        if (
          camera.position.distanceTo(api.flyPos) < 0.35 &&
          controls.target.distanceTo(api.flyTarget) < 0.35
        ) {
          api.flyActive = false;
        }
      }

      // Rotate around the target to face north (azimuth 0), keeping distance
      // and tilt. Interpolating the angle (not the position) avoids cutting
      // through the target on large turns, and damping toward 0 in (-PI, PI]
      // always takes the shorter way round.
      if (api && api.northActive) {
        _northOffset.subVectors(camera.position, controls.target);
        _northSph.setFromVector3(_northOffset);
        const nextTheta = THREE.MathUtils.damp(_northSph.theta, 0, 6, dt);
        if (Math.abs(nextTheta) < 0.002) {
          _northSph.theta = 0;
          api.northActive = false;
        } else {
          _northSph.theta = nextTheta;
        }
        _northOffset.setFromSpherical(_northSph);
        camera.position.copy(controls.target).add(_northOffset);
      }

      controls.update();

      // Orbiting satellite gently glides overhead
      env.satelliteGroup.position.x = Math.sin(elapsed * 0.12) * 58;
      env.satelliteGroup.position.z = -38 + Math.cos(elapsed * 0.12) * 18;
      env.satelliteGroup.rotation.y = elapsed * 0.2;

      // Animate route progress orb along route
      if (activeRouteCurve && routeOrbMesh.visible) {
        const u = (elapsed * 0.18) % 1;
        activeRouteCurve.getPointAt(u, _projVec);
        routeOrbMesh.position.set(_projVec.x, _projVec.y + 0.65, _projVec.z);
      }

      // Pulse user location ring gently
      if (userLocGroup.visible) {
        const s = 1 + 0.25 * Math.sin(elapsed * 3.5);
        userPulseRing.scale.set(s, s, 1);
      }

      // Update compass angle if changed >= 1 deg
      const az = controls.getAzimuthalAngle();
      const deg = Math.round(THREE.MathUtils.radToDeg(az));
      if (Math.abs(deg - lastCompassDeg) >= 1) {
        lastCompassDeg = deg;
        onCompassRef.current(deg);
      }

      renderer.render(scene, camera);
      projectOverlayLabels();

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      timer.dispose();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      gistdaBasemap.dispose();
      textures.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      sceneApiRef.current = null;
    };
  }, []);

  // React to Time of Day
  useEffect(() => {
    sceneApiRef.current?.applyTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  // React to Basemap Mode (3d.gistda.or.th Satellite / Light / 3D Cartoon)
  useEffect(() => {
    sceneApiRef.current?.applyBasemapMode(basemapMode);
  }, [basemapMode]);

  // React to Layer Visibility & Active Zones
  useEffect(() => {
    sceneApiRef.current?.applyLayerVisibility(layers);
  }, [layers]);

  // React to Selected Building + Camera Mode fly-to
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.applySelectedHighlight(selectedBuildingId);

    const bldg: BuildingInfo | undefined = BUILDINGS.find((b) => b.id === selectedBuildingId);

    if (cameraMode === 'top') {
      if (bldg) {
        _targetLookAt.set(bldg.position[0], 0, bldg.position[1]);
        _targetCamPos.set(bldg.position[0], 78, bldg.position[1] + 0.5);
      } else {
        _targetLookAt.set(0, 0, -4);
        _targetCamPos.set(0, 178, 0.5);
      }
      api.flyPos.copy(_targetCamPos);
      api.flyTarget.copy(_targetLookAt);
      api.flyActive = true;
      return;
    }

    if (cameraMode === 'ground') {
      if (bldg) {
        _targetLookAt.set(bldg.position[0], 3.0, bldg.position[1]);
        _targetCamPos.set(bldg.groundViewPos[0], bldg.groundViewPos[1], bldg.groundViewPos[2]);
      } else {
        // Default ground level looking north from central avenue toward Green Office & Roundabout
        _targetLookAt.set(-12, 3.0, -35);
        _targetCamPos.set(-3, 2.4, 8);
      }
      api.flyPos.copy(_targetCamPos);
      api.flyTarget.copy(_targetLookAt);
      api.flyActive = true;
      return;
    }

    // Bird's-eye mode
    if (bldg) {
      _targetLookAt.set(bldg.position[0], 1.5, bldg.position[1]);
      _targetCamPos.set(
        bldg.position[0] + bldg.cameraOffset[0],
        bldg.cameraOffset[1],
        bldg.position[1] + bldg.cameraOffset[2],
      );
    } else {
      _targetLookAt.set(0, 0, -4);
      _targetCamPos.set(0, 108, 134);
    }
    api.flyPos.copy(_targetCamPos);
    api.flyTarget.copy(_targetLookAt);
    api.flyActive = true;
  }, [selectedBuildingId, cameraMode, cameraTrigger]);

  // React to compass click: turn to face north
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api || northRequest === 0) return;
    api.flyActive = false;
    api.northActive = true;
  }, [northRequest]);

  // React to Zoom +/- buttons
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api || zoomDeltaRequest.seq === 0) return;
    const dir = new THREE.Vector3().subVectors(api.camera.position, api.controls.target);
    const len = dir.length();
    const newLen = THREE.MathUtils.clamp(len * zoomDeltaRequest.delta, 14, 220);
    dir.normalize().multiplyScalar(newLen);
    api.flyTarget.copy(api.controls.target);
    api.flyPos.copy(api.controls.target).add(dir);
    api.flyActive = true;
  }, [zoomDeltaRequest]);

  // React to Route changes
  useEffect(() => {
    sceneApiRef.current?.updateRouteVisuals(activeRoute);
  }, [activeRoute]);

  // React to User Geolocation changes
  useEffect(() => {
    sceneApiRef.current?.updateUserLocationVisuals(userLocation);
    if (userLocation.status === 'inside' && userLocation.worldPos && sceneApiRef.current) {
      sceneApiRef.current.flyTarget.set(userLocation.worldPos[0], 0, userLocation.worldPos[1]);
      sceneApiRef.current.flyPos.set(
        userLocation.worldPos[0],
        38,
        userLocation.worldPos[1] + 42,
      );
      sceneApiRef.current.flyActive = true;
    }
  }, [userLocation]);

  const isZoneAllOff = !(Object.values(layers.activeZones) as boolean[]).some(Boolean);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Dedicated WebGL Mount */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Fallback if WebGL Context Lost */}
      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/90 text-white p-6">
          <div className="max-w-md text-center space-y-2">
            <h2 className="text-lg font-semibold">{t.webglLostTitle}</h2>
            <p className="text-sm text-slate-300">{t.webglLostDesc}</p>
          </div>
        </div>
      )}

      {/* Floating 3D Building Markers (Orange Hexagons 1–11 & Localized Names) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {BUILDINGS.map((b) => {
          const isSelected = selectedBuildingId === b.id;
          const bt = getBuildingText(b, lang);
          const altName = lang === 'en' ? b.nameTh : b.nameEn;
          return (
            <button
              key={b.id}
              ref={(el) => {
                labelRefs.current[b.id] = el;
              }}
              type="button"
              onClick={() => onSelectBuilding(b.id)}
              className={`absolute top-0 left-0 flex items-center gap-1 sm:gap-1.5 rounded-lg transition-shadow duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                layers.showLabels
                  ? isSelected
                    ? 'bg-slate-900 text-white px-1.5 py-0.5 sm:px-2.5 sm:py-1 shadow-xl border border-orange-400'
                    : 'bg-white/95 text-slate-900 px-1.5 py-0.5 sm:px-2 sm:py-1 shadow-md border border-slate-300/80 hover:border-orange-500'
                  : 'bg-transparent p-0'
              }`}
              style={{ opacity: 0, willChange: 'transform' }}
              title={`${b.id}. ${bt.name} (${altName})`}
            >
              {layers.showNumbers && (
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 text-[10px] sm:w-6 sm:h-6 sm:text-xs font-bold text-white shrink-0 font-mono-tabular ${
                    isSelected ? 'scale-110' : ''
                  }`}
                  style={{
                    backgroundColor: '#f97316',
                    clipPath:
                      'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)',
                  }}
                >
                  {b.id}
                </span>
              )}
              {layers.showLabels && (
                <span className="text-[10px] sm:text-xs font-semibold whitespace-nowrap leading-tight">
                  {bt.name}
                </span>
              )}
            </button>
          );
        })}

        {/* Route Turn-Point Labels */}
        {activeRoute?.turnMarkers.map((tm, idx) => (
          <div
            key={`${tm.label}-${idx}`}
            ref={(el) => {
              turnLabelRefs.current[idx] = el;
            }}
            className="absolute top-0 left-0 px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[11px] font-bold shadow border border-amber-200 whitespace-nowrap"
            style={{ opacity: 0, willChange: 'transform' }}
          >
            {tm.label}
          </div>
        ))}
      </div>

      {isZoneAllOff && (
        <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 z-20 bg-slate-900/90 text-white text-xs px-3 py-1.5 rounded-lg border border-slate-700">
          {t.allZonesOffBanner}
        </div>
      )}
    </div>
  );
};
