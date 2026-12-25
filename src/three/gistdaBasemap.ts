import * as THREE from 'three';
import { loadGistdaProject } from '../lib/gistdaApi';
import { BasemapMode } from '../types/map';

// Calibrated affine mapping between Web Mercator z=17 tiles and SKP 3D World Coordinates
// Verified directly against 3d.gistda.or.th tiles (17/102282/60723 and 17/102283/60723)
const Z17_ORIGIN_X = 102283;
const Z17_ORIGIN_Y = 60723;
const WORLD_ORIGIN_X = -6.0;
const WORLD_ORIGIN_Z = -72.8;
const UNITS_PER_Z17_TILE = 84.0;

export function latLngToWorld(lat: number, lon: number): [number, number] {
  const n = Math.pow(2, 17);
  const tileX = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const tileY =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  const worldX = WORLD_ORIGIN_X + (tileX - Z17_ORIGIN_X) * UNITS_PER_Z17_TILE;
  const worldZ = WORLD_ORIGIN_Z + (tileY - Z17_ORIGIN_Y) * UNITS_PER_Z17_TILE;
  return [worldX, worldZ];
}

export function isInsideSkpWorld(worldX: number, worldZ: number): boolean {
  return worldX >= -98 && worldX <= 86 && worldZ >= -95 && worldZ <= 86;
}

export interface GistdaBasemapHandle {
  group: THREE.Group;
  setMode: (mode: BasemapMode) => void;
  setNightDimming: (nightFactor: number) => void;
  dispose: () => void;
}

interface TileSpec {
  z: number;
  x: number;
  y: number;
  yOffset: number;
}

function buildTileList(): TileSpec[] {
  const tiles: TileSpec[] = [];

  // Outer context z=16 ring (~1.8km x 1.8km around Sriracha & Sukhumvit)
  for (let x = 51140; x <= 51142; x++) {
    for (let y = 30360; y <= 30362; y++) {
      tiles.push({ z: 16, x, y, yOffset: 0.015 });
    }
  }

  // High-resolution z=18 core grid covering the entire SKP campus & surroundings
  for (let x = 204564; x <= 204568; x++) {
    for (let y = 121445; y <= 121450; y++) {
      tiles.push({ z: 18, x, y, yOffset: 0.025 });
    }
  }

  return tiles;
}

export function createGistdaBasemap(
  maxAnisotropy: number,
  initialMode: BasemapMode = 'satellite',
): GistdaBasemapHandle {
  const group = new THREE.Group();
  const tileSpecs = buildTileList();
  const loader = new THREE.TextureLoader();

  const styleGroups: Record<'satellite' | 'light', THREE.Group> = {
    satellite: new THREE.Group(),
    light: new THREE.Group(),
  };
  const loadedStyles = new Set<'satellite' | 'light'>();
  const allTextures: THREE.Texture[] = [];
  const allMaterials: THREE.MeshStandardMaterial[] = [];
  const allGeometries: THREE.BufferGeometry[] = [];

  let currentNightFactor = 0;
  let disposed = false;

  const ensureStyleLoaded = (style: 'satellite' | 'light') => {
    if (loadedStyles.has(style)) return;
    loadedStyles.add(style);

    const apiStyle = style === 'satellite' ? 'basemap_latest' : '3d_general_basemap';
    const targetGroup = styleGroups[style];
    const pendingLoads: Array<() => void> = [];

    for (const spec of tileSpecs) {
      const tileScaleZ17 = Math.pow(2, 17 - spec.z);
      const size = UNITS_PER_Z17_TILE * tileScaleZ17;
      const centerTileX = (spec.x + 0.5) * tileScaleZ17;
      const centerTileY = (spec.y + 0.5) * tileScaleZ17;

      const worldX = WORLD_ORIGIN_X + (centerTileX - Z17_ORIGIN_X) * UNITS_PER_Z17_TILE;
      const worldZ = WORLD_ORIGIN_Z + (centerTileY - Z17_ORIGIN_Y) * UNITS_PER_Z17_TILE;

      const geo = new THREE.PlaneGeometry(size, size);
      allGeometries.push(geo);

      const mat = new THREE.MeshStandardMaterial({
        color: style === 'satellite' ? 0xf3f6f4 : 0xffffff,
        roughness: 0.92,
        metalness: 0.0,
        transparent: true,
        opacity: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: spec.z === 18 ? -2 : -1,
        polygonOffsetUnits: spec.z === 18 ? -2 : -1,
      });
      allMaterials.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(worldX, spec.yOffset, worldZ);
      mesh.receiveShadow = true;
      mesh.castShadow = false;
      targetGroup.add(mesh);

      const tileUrl = `/api/gistda/tiles/${apiStyle}/${spec.z}/${spec.x}/${spec.y}.png`;
      const loadTile = () =>
        loader.load(
        tileUrl,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAnisotropy;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
          allTextures.push(tex);
          mat.map = tex;
          mat.transparent = false;
          mat.opacity = 1.0;
          mat.needsUpdate = true;
        },
        undefined,
        () => {
          // Keep transparent on transient tile error so fallback ground shows cleanly
        },
      );
      pendingLoads.push(loadTile);
    }

    // Only request tiles when the server proxy exists (not on static hosts such
    // as GitHub Pages); otherwise the meshes stay transparent over the ground.
    void loadGistdaProject().then((project) => {
      if (disposed || !project) return;
      pendingLoads.forEach((load) => load());
    });
  };

  group.add(styleGroups.satellite);
  group.add(styleGroups.light);

  const setMode = (mode: BasemapMode) => {
    if (mode === 'satellite') {
      ensureStyleLoaded('satellite');
      styleGroups.satellite.visible = true;
      styleGroups.light.visible = false;
      group.visible = true;
    } else if (mode === 'light') {
      ensureStyleLoaded('light');
      styleGroups.satellite.visible = false;
      styleGroups.light.visible = true;
      group.visible = true;
    } else {
      styleGroups.satellite.visible = false;
      styleGroups.light.visible = false;
      group.visible = false;
    }
  };

  const setNightDimming = (nightFactor: number) => {
    currentNightFactor = nightFactor;
    const tint = THREE.MathUtils.lerp(1.0, 0.58, currentNightFactor);
    for (const mat of allMaterials) {
      mat.color.setRGB(tint, tint, Math.min(1, tint * 1.04));
    }
  };

  setMode(initialMode);

  return {
    group,
    setMode,
    setNightDimming,
    dispose: () => {
      disposed = true;
      allTextures.forEach((t) => t.dispose());
      allMaterials.forEach((m) => m.dispose());
      allGeometries.forEach((g) => g.dispose());
    },
  };
}
