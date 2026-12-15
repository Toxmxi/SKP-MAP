import * as THREE from 'three';
import {
  BUILDINGS,
  ROAD_EDGES,
  ROAD_NODES,
  SKP_BOUNDARY_POLYGON,
  ZONES,
} from '../data/skpData';
import { ZoneId } from '../types/map';
import { ProceduralTextureSet } from './textures';

export interface EnvironmentBuildResult {
  group: THREE.Group;
  roadGroup: THREE.Group;
  boundaryGroup: THREE.Group;
  zoneGroups: Map<ZoneId, THREE.Group>;
  lampBulbMat: THREE.MeshStandardMaterial;
  nightEmissiveMaterials: THREE.MeshStandardMaterial[];
  streetLights: THREE.PointLight[];
  satelliteGroup: THREE.Group;
  starPoints: THREE.Points;
}

function createRoadRibbon(
  points: [number, number][],
  width: number,
  yOffset: number,
  material: THREE.Material,
): THREE.Mesh {
  const curvePts = points.map(([x, z]) => new THREE.Vector3(x, yOffset, z));
  // Subdivide smoothly for curves when >2 points
  let finalPts = curvePts;
  if (curvePts.length >= 3) {
    const curve = new THREE.CatmullRomCurve3(curvePts, false, 'catmullrom', 0.35);
    finalPts = curve.getPoints(curvePts.length * 10);
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const halfW = width / 2;
  let accumLen = 0;

  for (let i = 0; i < finalPts.length; i++) {
    const curr = finalPts[i];
    if (i > 0) accumLen += curr.distanceTo(finalPts[i - 1]);

    const prev = finalPts[Math.max(0, i - 1)];
    const next = finalPts[Math.min(finalPts.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const tz = next.z - prev.z;
    const len = Math.hypot(tx, tz) || 1;
    // Perpendicular vector in XZ
    const nx = -tz / len;
    const nz = tx / len;

    positions.push(curr.x - nx * halfW, yOffset, curr.z - nz * halfW);
    positions.push(curr.x + nx * halfW, yOffset, curr.z + nz * halfW);

    const vCoord = accumLen / (width * 2.2);
    uvs.push(0, vCoord, 1, vCoord);

    if (i < finalPts.length - 1) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2);
      indices.push(base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

function distToSegmentSq(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq === 0) return wx * wx + wz * wz;
  const t = Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq));
  const cx = ax + t * vx;
  const cz = az + t * vz;
  return (px - cx) * (px - cx) + (pz - cz) * (pz - cz);
}

function isNearRoadOrBuilding(x: number, z: number): boolean {
  for (const b of BUILDINGS) {
    const dx = x - b.position[0];
    const dz = z - b.position[1];
    if (dx * dx + dz * dz < 14 * 14) return true;
  }
  for (const node of Object.values(ROAD_NODES)) {
    const dx = x - node.position[0];
    const dz = z - node.position[1];
    if (dx * dx + dz * dz < 5.5 * 5.5) return true;
  }
  // Keep every verified road corridor clear of trees
  for (const edge of ROAD_EDGES) {
    if (!edge.verified) continue;
    const pts: [number, number][] = [
      ROAD_NODES[edge.from].position,
      ...(edge.waypoints ?? []),
      ROAD_NODES[edge.to].position,
    ];
    for (let i = 1; i < pts.length; i++) {
      if (distToSegmentSq(x, z, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) < 4.2 * 4.2) {
        return true;
      }
    }
  }
  // Keep roundabout, Gate 1/2 boulevard & palms, Gatehouse, Flagpole island, Visionarium stairs/sidewalk, solar carports & ponds clear
  if (Math.hypot(x + 22, z + 56) < 14.0) return true;
  // Project onto entrance axis (from [-22,-56] along u = [0.307, -0.9517]) to keep entire Gate 1/2 corridor clear
  {
    const ex = x + 22;
    const ez = z + 56;
    const sEnt = ex * 0.307 + ez * -0.9517;
    const wEnt = ex * 0.9517 + ez * 0.307;
    if (sEnt > 10 && sEnt < 62 && Math.abs(wEnt) < 13.5) return true;
  }
  if (x > -34 && x < -12 && z > -47 && z < -32) return true;
  if (x > -52 && x < -31 && z > -45 && z < -10) return true;
  if (x > -46 && x < -20 && z > 32 && z < 50) return true;
  // Keep NAIT turquoise pool & both 13m satellite dish mounds/paths clear
  if (x > -2 && x < 24 && z > 30 && z < 46) return true;
  // Keep Dormitory complex (Vertical View, Vertex View, Horizon) & shared courtyard/roundabouts clear
  if (x > -56 && x < -8 && z > 51 && z < 73) return true;
  if (Math.hypot(x + 29, z - 15) < 8.5) return true;
  if (x > -31.8 && x < -26.2 && z > -2 && z < 16) return true;
  if (Math.hypot(x - 43, z - 16) < 8.5) return true;
  return false;
}

export function buildSkpEnvironment(textures: ProceduralTextureSet): EnvironmentBuildResult {
  const group = new THREE.Group();
  const nightEmissiveMaterials: THREE.MeshStandardMaterial[] = [];

  // 1. Extended Ground Terrain (no floating box in empty void)
  const groundMat = new THREE.MeshStandardMaterial({
    map: textures.terrainColor,
    roughness: 0.92,
    metalness: 0.0,
  });
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), groundMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = 0;
  groundPlane.receiveShadow = true;
  group.add(groundPlane);

  // Subtle exterior Sukhumvit Road along far South (+Z ≈ 84) matching Image 2
  const sukhumvitMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltRoad,
    roughness: 0.72,
    metalness: 0.05,
  });
  const sukhumvit = createRoadRibbon(
    [
      [-150, 86],
      [0, 85],
      [150, 84],
    ],
    7.2,
    0.04,
    sukhumvitMat,
  );
  group.add(sukhumvit);

  // 2. Internal Road Network (Group toggleable)
  const roadGroup = new THREE.Group();
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltRoad,
    roughness: 0.7,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 });

  const roundaboutRingIds = new Set(['roundabout', 'roundabout_e', 'bldg_1', 'roundabout_w']);

  for (const edge of ROAD_EDGES) {
    if (!edge.verified) continue; // Do not draw unverified road pavement
    // Gate 1/2 divided boulevard & 360-degree circular roundabout are drawn with dedicated geometry below
    if (edge.from === 'north_gate' && edge.to === 'roundabout') continue;
    if (roundaboutRingIds.has(edge.from) && roundaboutRingIds.has(edge.to)) continue;

    const pts: [number, number][] = [
      ROAD_NODES[edge.from].position,
      ...(edge.waypoints ?? []),
      ROAD_NODES[edge.to].position,
    ];
    const width = edge.category === 'entrance' || edge.category === 'main' ? 3.4 : 2.8;
    const curb = createRoadRibbon(pts, width + 0.55, 0.04, curbMat);
    const road = createRoadRibbon(pts, width, 0.08, roadMat);
    roadGroup.add(curb);
    roadGroup.add(road);
  }

  // Divided Gate 1 (Entrance) & Gate 2 (Exit) Boulevard:
  // Spans continuously from Roundabout (s=10.5) -> Interior Flagpole Garden (s=13..27) -> Gatehouse (s=30.2) -> Front S-Curve Boulevard (s=32..58)
  const entOriginX = -22;
  const entOriginZ = -56;
  const entUx = 0.307;
  const entUz = -0.9517;
  const entRx = 0.9517;
  const entRz = 0.307;
  const toGateWorld = (s: number, w: number): [number, number] => [
    entOriginX + s * entUx + w * entRx,
    entOriginZ + s * entUz + w * entRz,
  ];

  // Gate 1 (West / -w side = Entrance, right side from outside) & Gate 2 (East / +w side = Exit, left side from outside)
  const gate1Pts: [number, number][] = [
    toGateWorld(58.0, -5.6),
    toGateWorld(38.0, -5.6),
    toGateWorld(24.0, -5.6),
    toGateWorld(16.0, -5.2),
    toGateWorld(10.5, -4.4),
  ];
  const gate2Pts: [number, number][] = [
    toGateWorld(58.0, 5.6),
    toGateWorld(38.0, 5.6),
    toGateWorld(24.0, 5.6),
    toGateWorld(16.0, 5.2),
    toGateWorld(10.5, 4.4),
  ];

  roadGroup.add(
    createRoadRibbon(gate1Pts, 3.85, 0.04, curbMat),
    createRoadRibbon(gate1Pts, 3.35, 0.08, roadMat),
    createRoadRibbon(gate2Pts, 3.85, 0.04, curbMat),
    createRoadRibbon(gate2Pts, 3.35, 0.08, roadMat),
  );

  // Exterior Approach Crossroad at s = 58 meeting the Gate 1/2 Boulevard (Image 5)
  roadGroup.add(
    createRoadRibbon(
      [
        [-66, -98],
        toGateWorld(58.0, 0),
        [56, -96],
      ],
      4.4,
      0.06,
      roadMat,
    ),
  );

  // Gatehouse Complex, Interior Flagpole Garden Island & Front Divided Median Group
  // Origin at Gatehouse threshold s = 30.2, w = 0:
  // Local +Z = Outward (+s toward front boulevard), Local -Z = Inward (-s toward flagpole & roundabout)
  // Local +X = West (-w = Gate 1 Entrance), Local -X = East (+w = Gate 2 Exit)
  const gateCenter = toGateWorld(30.2, 0);
  const gateComplex = new THREE.Group();
  gateComplex.position.set(gateCenter[0], 0, gateCenter[1]);
  gateComplex.rotation.y = Math.atan2(entUx, entUz);

  const gateWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 });
  const gateConcreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
  const gateSlateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
  const gateGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    roughness: 0.12,
    metalness: 0.25,
    clearcoat: 0.85,
  });
  const gateBoothGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    emissive: new THREE.Color(0xfde68a),
    emissiveIntensity: 0,
    roughness: 0.14,
    metalness: 0.2,
    clearcoat: 0.85,
  });
  nightEmissiveMaterials.push(gateBoothGlassMat);

  const gateWallSignMat = new THREE.MeshStandardMaterial({
    map: textures.gateWallFront,
    emissiveMap: textures.gateWallFrontEmissive,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0,
    roughness: 0.38,
    metalness: 0.22,
  });
  nightEmissiveMaterials.push(gateWallSignMat);

  const hedgeDarkMat = new THREE.MeshStandardMaterial({ color: 0x256320, roughness: 0.86 });
  const hedgeLimeMat = new THREE.MeshStandardMaterial({ color: 0x84b527, roughness: 0.84 });
  const lawnGreenMat = new THREE.MeshStandardMaterial({ color: 0x52a840, roughness: 0.88 });
  const silverMetalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.26, metalness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.75 });
  const yellowLineMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });

  // --- A. Central Masonry Sign Wall Building (กำแพงปูนตรงกลาง, Image 2 & Image 4) ---
  const wallPlinth = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.22, 2.75), gateConcreteMat);
  wallPlinth.position.set(0, 0.11, 0);
  wallPlinth.receiveShadow = true;
  gateComplex.add(wallPlinth);

  const wallCore = new THREE.Mesh(new THREE.BoxGeometry(7.1, 3.2, 2.3), gateConcreteMat);
  wallCore.position.set(0, 1.82, 0);
  wallCore.castShadow = true;
  wallCore.receiveShadow = true;
  gateComplex.add(wallCore);

  const wallFascia = new THREE.Mesh(new THREE.BoxGeometry(7.55, 0.34, 2.65), gateWhiteMat);
  wallFascia.position.set(0, 3.52, 0);
  wallFascia.castShadow = true;
  gateComplex.add(wallFascia);

  const wallRoofCap = new THREE.Mesh(new THREE.BoxGeometry(7.15, 0.08, 2.35), gateSlateMat);
  wallRoofCap.position.set(0, 3.72, 0);
  gateComplex.add(wallRoofCap);

  // Corner pilasters framing front ACP panel
  for (const px of [-3.44, 3.44]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.24, 0.14), gateWhiteMat);
    pil.position.set(px, 1.82, 1.18);
    gateComplex.add(pil);
  }

  // Front ACP Cladding + GISTDA Signboard (facing +Z outward)
  const frontSignBoard = new THREE.Mesh(new THREE.PlaneGeometry(5.05, 2.75), gateWallSignMat);
  frontSignBoard.position.set(0, 1.86, 1.17);
  gateComplex.add(frontSignBoard);

  // Side multi-pane glass windows on Left & Right ends of front wall (Image 2)
  for (const wx of [-2.96, 2.96]) {
    const winOuter = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.48, 0.08), gateWhiteMat);
    winOuter.position.set(wx, 1.96, 1.16);
    gateComplex.add(winOuter);

    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.38), gateGlassMat);
    winPane.position.set(wx, 1.96, 1.21);
    gateComplex.add(winPane);

    // 2x3 aluminum mullions
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.38, 0.03), gateWhiteMat);
    vBar.position.set(wx, 1.96, 1.22);
    gateComplex.add(vBar);
    for (const wy of [1.73, 2.19]) {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.035, 0.03), gateWhiteMat);
      hBar.position.set(wx, wy, 1.22);
      gateComplex.add(hBar);
    }
  }

  // Back facade windows facing Flagpole inside (-Z, Image 4: ด้านหน้าประตู 1 มองจากด้านใน)
  for (const bx of [-2.25, -0.78, 0.78, 2.25]) {
    const bWinFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.15, 0.08), gateWhiteMat);
    bWinFrame.position.set(bx, 1.98, -1.16);
    gateComplex.add(bWinFrame);

    const bWinGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 1.02), gateBoothGlassMat);
    bWinGlass.rotation.y = Math.PI;
    bWinGlass.position.set(bx, 1.98, -1.21);
    gateComplex.add(bWinGlass);

    const bMull = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.02, 0.03), gateWhiteMat);
    bMull.position.set(bx, 1.98, -1.22);
    gateComplex.add(bMull);
  }

  // Roof Crown: Ceremonial Royal Portrait Pedestal + Gold Frame + 5 Roof Flagpoles (Image 2 & 4)
  const roofPed = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.56, 0.75), gateWhiteMat);
  roofPed.position.set(0, 4.02, 0);
  roofPed.castShadow = true;
  gateComplex.add(roofPed);

  const portraitFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.76, 0.14), goldMat);
  portraitFrame.position.set(0, 5.18, 0);
  portraitFrame.castShadow = true;
  gateComplex.add(portraitFrame);

  const portraitMat = new THREE.MeshStandardMaterial({ map: textures.gateRoyalPortrait, roughness: 0.4 });
  const portraitFront = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.62), portraitMat);
  portraitFront.position.set(0, 5.18, 0.08);
  gateComplex.add(portraitFront);
  const portraitBack = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.62), portraitMat);
  portraitBack.rotation.y = Math.PI;
  portraitBack.position.set(0, 5.18, -0.08);
  gateComplex.add(portraitBack);

  for (const rx of [-1.52, -1.02, 1.02, 1.52]) {
    const rPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 2.75, 8), silverMetalMat);
    rPole.position.set(rx, 5.1, 0);
    gateComplex.add(rPole);
  }
  // Tall single mast pole on left roof end (Image 2)
  const tallRoofPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 4.25, 8), silverMetalMat);
  tallRoofPole.position.set(2.82, 5.85, 0.35);
  gateComplex.add(tallRoofPole);

  // Curved U-shaped dark-green clipped hedge & grass border in front of the GISTDA wall (Image 2 foreground)
  const frontWallLawn = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.12, 2.4), lawnGreenMat);
  frontWallLawn.position.set(0, 0.06, 2.55);
  frontWallLawn.receiveShadow = true;
  gateComplex.add(frontWallLawn);

  const uHedgeShape = new THREE.Shape();
  uHedgeShape.absarc(0, 0, 2.55, 0, Math.PI, false);
  uHedgeShape.absarc(0, 0, 1.85, Math.PI, 0, true);
  uHedgeShape.closePath();
  const uHedgeGeo = new THREE.ExtrudeGeometry(uHedgeShape, { depth: 0.68, bevelEnabled: false });
  uHedgeGeo.rotateX(Math.PI / 2);
  const uHedgeMesh = new THREE.Mesh(uHedgeGeo, hedgeDarkMat);
  uHedgeMesh.scale.set(1.12, 1, 0.72);
  uHedgeMesh.position.set(0, 0.8, 1.65);
  uHedgeMesh.castShadow = true;
  uHedgeMesh.receiveShadow = true;
  gateComplex.add(uHedgeMesh);

  // White louvered screen wing & Gate Hours sign on Gate 2 side of central wall (Image 2)
  const louverWingR = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.68, 0.14), gateWhiteMat);
  louverWingR.position.set(-3.78, 0.84, 0.45);
  gateComplex.add(louverWingR);
  for (let sl = 0; sl < 7; sl++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.18), gateSlateMat);
    slat.position.set(-3.78, 0.25 + sl * 0.22, 0.45);
    gateComplex.add(slat);
  }
  const hoursBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.46),
    new THREE.MeshStandardMaterial({ map: textures.gateHoursSign, roughness: 0.45 }),
  );
  hoursBoard.position.set(-3.78, 0.92, 0.56);
  gateComplex.add(hoursBoard);

  // --- B. Flanking Guardhouse Pavilions (ประตู 2 ข้าง: Gate 1 at +X, Gate 2 at -X, Image 2 & 4) ---
  for (const side of [-1, 1]) {
    // side = +1 => Gate 1 Entrance (+X = -w), side = -1 => Gate 2 Exit (-X = +w)
    const gx = side * 8.9;
    const guardGroup = new THREE.Group();
    guardGroup.position.set(gx, 0, 0);

    const gPad = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.16, 3.85), gateConcreteMat);
    gPad.position.y = 0.08;
    gPad.receiveShadow = true;
    guardGroup.add(gPad);

    // 4 Square Concrete Canopy Pillars
    for (const px of [-1.42, 1.42]) {
      for (const pz of [-1.58, 1.58]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.88, 0.24), gateWhiteMat);
        col.position.set(px, 1.54, pz);
        col.castShadow = true;
        guardGroup.add(col);
      }
    }

    // Thick Overhanging Flat Concrete Roof Canopy (Image 2 right & Image 4)
    const canopyMain = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.34, 3.95), gateWhiteMat);
    canopyMain.position.y = 3.08;
    canopyMain.castShadow = true;
    guardGroup.add(canopyMain);

    const canopyCornice = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.14, 4.15), gateConcreteMat);
    canopyCornice.position.y = 3.31;
    canopyCornice.castShadow = true;
    guardGroup.add(canopyCornice);

    // Enclosed Security Guard Booth inside columns
    const boothBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.65, 2.45), gateConcreteMat);
    boothBody.position.set(side * 0.18, 1.48, 0);
    boothBody.castShadow = true;
    guardGroup.add(boothBody);

    const boothWinBand = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.92, 2.5), gateBoothGlassMat);
    boothWinBand.position.set(side * 0.18, 1.88, 0);
    guardGroup.add(boothWinBand);

    // Outer white louvered screen + perimeter green wing hedge (Image 4 outer sides)
    const outerScreen = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.55, 0.16), gateWhiteMat);
    outerScreen.position.set(side * 2.3, 0.85, 0);
    guardGroup.add(outerScreen);

    const outerHedgeWing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.88, 0.72), hedgeDarkMat);
    outerHedgeWing.position.set(side * 4.8, 0.44, 0);
    outerHedgeWing.castShadow = true;
    guardGroup.add(outerHedgeWing);

    // Security Barrier Pedestal & Raised Red/White Striped Boom Arm at Gate 1 & Gate 2 Lanes
    const barrierPed = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.96, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42 }),
    );
    barrierPed.position.set(-side * 1.45, 0.56, 0.7);
    barrierPed.castShadow = true;
    guardGroup.add(barrierPed);

    const pedCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.08, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }),
    );
    pedCap.position.set(-side * 1.45, 1.07, 0.7);
    guardGroup.add(pedCap);

    const boomPivot = new THREE.Group();
    boomPivot.position.set(-side * 1.45, 0.92, 0.7);
    boomPivot.rotation.z = -side * 1.05; // Raised ~60 deg upward over entrance/exit lane

    const boomHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12),
      silverMetalMat,
    );
    boomHub.rotation.x = Math.PI / 2;
    boomPivot.add(boomHub);

    const boomRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 });
    const boomWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38 });
    const boomSegCount = 8;
    const boomSegLen = 0.4;
    for (let bs = 0; bs < boomSegCount; bs++) {
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(boomSegLen, 0.09, 0.075),
        bs % 2 === 0 ? boomRedMat : boomWhiteMat,
      );
      seg.position.set(-side * (bs + 0.5) * boomSegLen, 0, 0);
      seg.castShadow = true;
      boomPivot.add(seg);
    }
    const boomTail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.085), boomRedMat);
    boomTail.position.set(side * 0.22, 0, 0);
    boomPivot.add(boomTail);

    guardGroup.add(boomPivot);

    gateComplex.add(guardGroup);
  }

  // Gate 1 Entrance Portable "หยุด ตรวจ" Barrier & White Transverse Stop Bars (Image 2 & 5)
  const stopBarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  for (let sb = 0; sb < 4; sb++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 0.22), stopBarMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(5.6, 0.095, 2.6 + sb * 0.62);
    gateComplex.add(stripe);
  }

  const stopStand = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.85, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }),
  );
  stopStand.position.set(6.95, 0.52, 2.2);
  gateComplex.add(stopStand);
  const stopFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.58),
    new THREE.MeshStandardMaterial({ map: textures.gateStopSign, roughness: 0.45 }),
  );
  stopFace.position.set(6.95, 0.55, 2.25);
  gateComplex.add(stopFace);

  const trafficCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.58, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }),
  );
  trafficCone.position.set(6.95, 0.32, 1.35);
  gateComplex.add(trafficCone);

  // --- C. Interior Flagpole & Golden-Yellow Ixora Garden Island (ภายในด้านหลังกำแพง, Image 3 & 4) ---
  // Spans local Z = -2.2 down to -16.8 between Central Gate Wall and Fountain Roundabout
  const innerLawnShape = new THREE.Shape();
  innerLawnShape.moveTo(-3.4, -2.0);
  innerLawnShape.lineTo(3.4, -2.0);
  innerLawnShape.lineTo(4.6, -16.6);
  innerLawnShape.lineTo(-4.6, -16.6);
  innerLawnShape.closePath();
  const innerLawnGeo = new THREE.ExtrudeGeometry(innerLawnShape, { depth: 0.12, bevelEnabled: false });
  innerLawnGeo.rotateX(Math.PI / 2);
  const innerLawn = new THREE.Mesh(innerLawnGeo, lawnGreenMat);
  innerLawn.position.y = 0.12;
  innerLawn.receiveShadow = true;
  gateComplex.add(innerLawn);

  // Framing V-Shaped / Triangular Clipped Green Hedges (Image 4: ด้านหน้าประตู 1 มองจากด้านใน)
  const buildHedgeBeam = (x1: number, z1: number, x2: number, z2: number, w = 0.52, h = 0.52) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), hedgeDarkMat);
    beam.position.set((x1 + x2) / 2, h / 2 + 0.1, (z1 + z2) / 2);
    beam.rotation.y = Math.atan2(x2 - x1, z2 - z1);
    beam.castShadow = true;
    beam.receiveShadow = true;
    gateComplex.add(beam);
  };
  buildHedgeBeam(-3.3, -2.4, -4.45, -16.3, 0.54, 0.52);
  buildHedgeBeam(3.3, -2.4, 4.45, -16.3, 0.54, 0.52);
  buildHedgeBeam(-4.45, -16.3, 4.45, -16.3, 0.58, 0.52);

  const ixoraYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 });

  // Outer Oval/Teardrop Green-and-Yellow Ixora Ring around Flagpole (Image 3 & 4)
  const ixoraRingShape = new THREE.Shape();
  ixoraRingShape.absarc(0, 0, 2.25, 0, Math.PI * 2, false);
  const ixoraHole = new THREE.Path();
  ixoraHole.absarc(0, 0, 1.62, 0, Math.PI * 2, true);
  ixoraRingShape.holes.push(ixoraHole);
  const ixoraRingGeo = new THREE.ExtrudeGeometry(ixoraRingShape, { depth: 0.42, bevelEnabled: false });
  ixoraRingGeo.rotateX(Math.PI / 2);
  const ixoraRingGreen = new THREE.Mesh(ixoraRingGeo, hedgeDarkMat);
  ixoraRingGreen.scale.set(1.0, 1, 1.38);
  ixoraRingGreen.position.set(0, 0.52, -10.6);
  ixoraRingGreen.castShadow = true;
  gateComplex.add(ixoraRingGreen);

  const ixoraRingTop = new THREE.Mesh(ixoraRingGeo, ixoraYellowMat);
  ixoraRingTop.scale.set(0.96, 0.25, 1.34);
  ixoraRingTop.position.set(0, 0.56, -10.6);
  gateComplex.add(ixoraRingTop);

  // Inner Circular Yellow Ixora Bed inside ring (Image 3 middle)
  const innerIxoraBase = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.36, 20), hedgeDarkMat);
  innerIxoraBase.position.set(0, 0.26, -11.6);
  gateComplex.add(innerIxoraBase);
  const innerIxoraTop = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.14, 20), ixoraYellowMat);
  innerIxoraTop.position.set(0, 0.46, -11.6);
  gateComplex.add(innerIxoraTop);

  // Foreground Circular Yellow Ixora Mound facing Roundabout/Visionarium (Image 3 foreground)
  const frontIxoraBase = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.56, 0.38, 22), hedgeDarkMat);
  frontIxoraBase.scale.set(1.15, 1, 0.92);
  frontIxoraBase.position.set(0, 0.27, -14.7);
  gateComplex.add(frontIxoraBase);
  const frontIxoraTop = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.44, 0.16, 22), ixoraYellowMat);
  frontIxoraTop.scale.set(1.12, 1, 0.9);
  frontIxoraTop.position.set(0, 0.48, -14.7);
  gateComplex.add(frontIxoraTop);

  // 2-Stepped Circular Gray Concrete Plinth & Tall Main Thai Flagpole (Image 3 & 4)
  const plinthStep1 = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.14, 24), gateConcreteMat);
  plinthStep1.position.set(0, 0.18, -8.35);
  gateComplex.add(plinthStep1);
  const plinthStep2 = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.9, 0.14, 24), gateWhiteMat);
  plinthStep2.position.set(0, 0.3, -8.35);
  gateComplex.add(plinthStep2);

  const mainFlagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 13.4, 12), silverMetalMat);
  mainFlagPole.position.set(0, 6.8, -8.35);
  mainFlagPole.castShadow = true;
  gateComplex.add(mainFlagPole);

  const flagRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.58 });
  const flagWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.58 });
  const flagBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.58 });
  for (const [fy, fh, fmat] of [
    [13.25, 0.24, flagRedMat],
    [13.01, 0.24, flagWhiteMat],
    [12.65, 0.48, flagBlueMat],
    [12.29, 0.24, flagWhiteMat],
    [12.05, 0.24, flagRedMat],
  ] as const) {
    const fStripe = new THREE.Mesh(new THREE.BoxGeometry(2.1, fh, 0.06), fmat);
    fStripe.position.set(1.08, fy, -8.35);
    gateComplex.add(fStripe);
  }

  // Flanking Interior Ceremonial White Flagpoles (4 each side along inner drives, Image 4)
  for (const side of [-1, 1]) {
    for (let p = 0; p < 4; p++) {
      const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 5.4, 6), silverMetalMat);
      fPole.position.set(side * 9.5, 2.7, -5.8 - p * 2.8);
      gateComplex.add(fPole);
    }
  }

  // --- D. Front Approach Boulevard: 2 Roads + S-Curve Garden Median + Arching Palms (Image 5) ---
  // Central green median lawn + raised concrete curbs (local Z = +3.9 to +27.5)
  const frontMedianLawn = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 23.6), lawnGreenMat);
  frontMedianLawn.position.set(0, 0.06, 15.7);
  frontMedianLawn.receiveShadow = true;
  gateComplex.add(frontMedianLawn);

  for (const cx of [-3.7, 3.7]) {
    const mCurb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 23.8), gateConcreteMat);
    mCurb.position.set(cx, 0.08, 15.7);
    gateComplex.add(mCurb);

    // Yellow inner lane edge lines along both front roads (Image 5)
    const yLine = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 24.4), yellowLineMat);
    yLine.rotation.x = -Math.PI / 2;
    yLine.position.set(cx + (cx > 0 ? 0.34 : -0.34), 0.095, 15.6);
    gateComplex.add(yLine);
  }

  // Flat-Topped Extruded Interlocking S-Curve Topiary Hedges down Front Median (Image 5)
  const cHedgeShape = new THREE.Shape();
  cHedgeShape.absarc(0, 0, 1.52, -Math.PI * 0.56, Math.PI * 0.56, false);
  cHedgeShape.absarc(0, 0, 1.02, Math.PI * 0.56, -Math.PI * 0.56, true);
  cHedgeShape.closePath();
  const cHedgeGeo = new THREE.ExtrudeGeometry(cHedgeShape, { depth: 0.56, bevelEnabled: false });
  cHedgeGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 8; i++) {
    const sHedge = new THREE.Mesh(cHedgeGeo, i % 2 === 0 ? hedgeDarkMat : hedgeLimeMat);
    sHedge.scale.set(1.18, 1, 1.05);
    sHedge.rotation.y = i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
    sHedge.position.set(i % 2 === 0 ? 0.55 : -0.55, 0.66, 5.6 + i * 2.75);
    sHedge.castShadow = true;
    sHedge.receiveShadow = true;
    gateComplex.add(sHedge);
  }

  // Painted White Directional Lane Arrows on Asphalt + Blue "เข้า" / "ออก" Signs (Image 5)
  for (const [ax, dir] of [
    [5.6, -1], // Gate 1 Entrance points inward (-Z)
    [-5.6, 1], // Gate 2 Exit points outward (+Z)
  ] as const) {
    for (const az of [10.5, 21.0]) {
      const stem = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.6), stopBarMat);
      stem.rotation.x = -Math.PI / 2;
      stem.position.set(ax, 0.095, az);
      gateComplex.add(stem);

      const head = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.72, 3), stopBarMat);
      head.rotation.x = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      head.position.set(ax, 0.098, az + dir * 1.05);
      gateComplex.add(head);
    }
  }

  for (const [sx, sTex] of [
    [8.0, textures.gateDirInSign],
    [-8.0, textures.gateDirOutSign],
  ] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8), silverMetalMat);
    post.position.set(sx, 0.8, 7.2);
    gateComplex.add(post);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.48, 0.05),
      new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.4 }),
    );
    board.position.set(sx, 1.55, 7.2);
    gateComplex.add(board);
  }

  // Outer Concrete Sidewalks, Clipped Border Hedges & Arching Royal Palm Tree Alleys (Image 5)
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x7c6855, roughness: 0.9 });
  const palmCrownShaftMat = new THREE.MeshStandardMaterial({ color: 0x4d9c38, roughness: 0.72 });
  const palmFrondMat = new THREE.MeshStandardMaterial({
    color: 0x3b8f30,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });

  for (const side of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 24.4), gateConcreteMat);
    sw.position.set(side * 8.15, 0.07, 15.6);
    sw.receiveShadow = true;
    gateComplex.add(sw);

    const sideHedge = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 23.6), hedgeDarkMat);
    sideHedge.position.set(side * 9.3, 0.28, 15.8);
    sideHedge.castShadow = true;
    gateComplex.add(sideHedge);

    // 6 Arching Royal Palms per side
    for (let i = 0; i < 6; i++) {
      const pz = 5.4 + i * 4.0;
      const palm = new THREE.Group();
      palm.position.set(side * 9.6, 0, pz);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 4.1, 8), palmTrunkMat);
      trunk.position.y = 2.05;
      trunk.castShadow = true;
      palm.add(trunk);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.75, 8), palmCrownShaftMat);
      shaft.position.y = 4.35;
      palm.add(shaft);

      // 10 Softly arching/drooping fronds across upper & lower whorls
      for (let f = 0; f < 10; f++) {
        const ang = (f / 10) * Math.PI * 2 + i * 0.35;
        const upperTier = f % 2 === 0;
        const frondPivot = new THREE.Group();
        frondPivot.position.set(0, 4.65, 0);
        frondPivot.rotation.y = ang;

        const innerSeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 1.15), palmFrondMat);
        innerSeg.position.set(0, upperTier ? 0.18 : 0.02, 0.56);
        innerSeg.rotation.x = upperTier ? -0.28 : 0.05;
        innerSeg.castShadow = true;
        frondPivot.add(innerSeg);

        const outerTip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.95), palmFrondMat);
        outerTip.position.set(0, upperTier ? 0.06 : -0.26, 1.48);
        outerTip.rotation.x = upperTier ? 0.36 : 0.62;
        outerTip.castShadow = true;
        frondPivot.add(outerTip);

        palm.add(frondPivot);
      }

      gateComplex.add(palm);
    }
  }

  roadGroup.add(gateComplex);

  // Speed bumps along moved Gate 3 Exit Road (west of shifted X = -59 intersection)
  const speedBumpMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
  for (const [sbx, sbz] of [
    [-64, -2],
    [-69, -2],
  ]) {
    const bump = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.7), speedBumpMat);
    bump.position.set(sbx, 0.11, sbz);
    roadGroup.add(bump);
  }

  // Western perimeter tree-lined road & NE perimeter road (stop cleanly outside the Gate 1/2 forecourt)
  roadGroup.add(
    createRoadRibbon(
      [
        [5, -80],
        [24, -71],
        [68, -48],
      ],
      2.6,
      0.06,
      roadMat,
    ),
  );
  roadGroup.add(
    createRoadRibbon(
      [
        [-62, -78],
        [-64, -44],
        [-75, 8],
        [-90, 62],
        [-88, 78],
      ],
      2.6,
      0.06,
      roadMat,
    ),
  );

  // Main Circular Fountain Roundabout (วงเวียนน้ำพุใหญ่) at (-22, -56) (Photos 4, 5, 6, 7)
  const rbGroup = new THREE.Group();
  rbGroup.position.set(-22, 0, -56);

  // Outer concrete curb ring & full 360-degree circular asphalt ring road
  const rbOuterCurb = new THREE.Mesh(
    new THREE.RingGeometry(11.9, 12.25, 64),
    curbMat,
  );
  rbOuterCurb.rotation.x = -Math.PI / 2;
  rbOuterCurb.position.y = 0.06;
  rbOuterCurb.receiveShadow = true;
  rbGroup.add(rbOuterCurb);

  const rbRingRoad = new THREE.Mesh(
    new THREE.RingGeometry(8.5, 11.9, 64),
    new THREE.MeshStandardMaterial({ color: 0x424957, roughness: 0.72 }),
  );
  rbRingRoad.rotation.x = -Math.PI / 2;
  rbRingRoad.position.y = 0.08;
  rbRingRoad.receiveShadow = true;
  rbGroup.add(rbRingRoad);

  // Raised white inner curb wall around the central plaza
  const rbInnerWall = new THREE.Mesh(new THREE.CylinderGeometry(8.45, 8.55, 0.36, 48), curbMat);
  rbInnerWall.position.y = 0.18;
  rbInnerWall.receiveShadow = true;
  rbGroup.add(rbInnerWall);

  // Outer dense green ring hedge (Photos 4 & 5)
  const hedgeRing = new THREE.Mesh(
    new THREE.TorusGeometry(7.9, 0.42, 8, 48),
    new THREE.MeshStandardMaterial({ color: 0x2f7d28, roughness: 0.88 }),
  );
  hedgeRing.rotation.x = Math.PI / 2;
  hedgeRing.scale.set(1, 1, 1.3);
  hedgeRing.position.y = 0.56;
  hedgeRing.castShadow = true;
  rbGroup.add(hedgeRing);

  // Reddish-brick circular pedestrian ring path (Photos 4 & 5)
  const rbBrickRing = new THREE.Mesh(
    new THREE.RingGeometry(5.5, 7.35, 48),
    new THREE.MeshStandardMaterial({ color: 0xb8745c, roughness: 0.88 }),
  );
  rbBrickRing.rotation.x = -Math.PI / 2;
  rbBrickRing.position.y = 0.37;
  rbBrickRing.receiveShadow = true;
  rbGroup.add(rbBrickRing);

  // 2 concentric dark slate stone stepped tiers
  const tier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(5.45, 5.6, 0.16, 44),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 }),
  );
  tier1.position.y = 0.44;
  rbGroup.add(tier1);

  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(4.75, 4.9, 0.18, 44),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.62 }),
  );
  tier2.position.y = 0.58;
  rbGroup.add(tier2);

  // Inner green lawn ring
  const rbCenterGrass = new THREE.Mesh(
    new THREE.CylinderGeometry(4.05, 4.1, 0.2, 40),
    new THREE.MeshStandardMaterial({ color: 0x45ad43, roughness: 0.85 }),
  );
  rbCenterGrass.position.y = 0.66;
  rbCenterGrass.receiveShadow = true;
  rbGroup.add(rbCenterGrass);

  // Turquoise circular fountain water pool + white rim
  const rbFountainRim = new THREE.Mesh(
    new THREE.TorusGeometry(3.25, 0.14, 10, 40),
    curbMat,
  );
  rbFountainRim.rotation.x = Math.PI / 2;
  rbFountainRim.position.y = 0.78;
  rbGroup.add(rbFountainRim);

  const rbFountainBasin = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.2, 0.22, 36),
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.14,
      metalness: 0.12,
    }),
  );
  rbFountainBasin.position.y = 0.74;
  rbGroup.add(rbFountainBasin);

  // Signature Stylized Orange-Red & Silver Sculpture in Pool Center (Photos 4, 5, 7)
  const sculptOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.35,
    metalness: 0.35,
  });
  const sculptSilverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.7,
  });
  const arcOrange = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.16, 10, 24, Math.PI * 1.25),
    sculptOrangeMat,
  );
  arcOrange.position.set(0, 1.75, 0);
  arcOrange.rotation.z = 0.4;
  arcOrange.castShadow = true;
  rbGroup.add(arcOrange);

  const finSilver = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.14, 10, 24, Math.PI * 0.9),
    sculptSilverMat,
  );
  finSilver.position.set(0.1, 1.8, 0);
  finSilver.rotation.y = Math.PI / 2;
  finSilver.rotation.z = -0.3;
  finSilver.castShadow = true;
  rbGroup.add(finSilver);

  // 12 White Perimeter Flagpoles flanking the Roundabout edge (Photos 2, 4, 5)
  for (let i = 0; i < 12; i++) {
    const ang = -Math.PI * 0.85 + (i / 11) * (Math.PI * 1.7);
    const fx = Math.cos(ang) * 12.9;
    const fz = Math.sin(ang) * 12.9;
    // Skip doorway opening directly facing Visionarium stairs & north median opening
    if (fz > 9.5 && Math.abs(fx) < 7.0) continue;
    if (fz < -10.5 && Math.abs(fx) < 5.5) continue;
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 5.2, 6), sculptSilverMat);
    fp.position.set(fx, 2.6, fz);
    rbGroup.add(fp);
  }

  // Blue Circular Roundabout Traffic Sign (Photos 6 & 7)
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), sculptSilverMat);
  signPost.position.set(3.2, 1.3, -12.6);
  rbGroup.add(signPost);
  const signDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 }),
  );
  signDisc.rotation.x = Math.PI / 2;
  signDisc.position.set(3.2, 2.55, -12.6);
  rbGroup.add(signDisc);

  roadGroup.add(rbGroup);

  // Drop-off widening bay directly in front of Space Inspirium entrance arch
  const loop4 = createRoadRibbon(
    [
      [29.8, -32.2],
      [31.5, -35.5],
      [33.2, -39.5],
    ],
    4.0,
    0.08,
    roadMat,
  );
  roadGroup.add(loop4);

  // Sweeping Forecourt Driveway West of Building 10 (Space Centarium)
  const loop10 = createRoadRibbon(
    [
      [26, 20],
      [28.5, 30],
      [28.5, 39],
      [26.5, 48],
    ],
    3.2,
    0.09,
    roadMat,
  );
  roadGroup.add(loop10);

  group.add(roadGroup);

  // 3. Distinctive Campus Landmarks from Aerial Orthophoto (Image 1 & 3)
  const landmarkMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });

  // 3a. Geometric Criss-Cross Lawn Plaza between Roundabout & Solar Carport (-38.5, -43.8)
  const geoPlaza = new THREE.Group();
  geoPlaza.position.set(-38.5, 0.06, -43.8);
  geoPlaza.rotation.y = -0.22;
  const plazaBase = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.1, 8.6),
    new THREE.MeshStandardMaterial({ color: 0x62b94e, roughness: 0.88 }),
  );
  plazaBase.receiveShadow = true;
  geoPlaza.add(plazaBase);
  const cross1 = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.14, 0.6), landmarkMat);
  cross1.rotation.y = 0.68;
  geoPlaza.add(cross1);
  const cross2 = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.14, 0.6), landmarkMat);
  cross2.rotation.y = -0.68;
  geoPlaza.add(cross2);
  group.add(geoPlaza);

  // 3b. Elongated 3-Column Solar Parking Building (อาคารจอดรถ) West of Visionarium–THEOS (-41.2, -24.5)
  // Spans along left side of the Gate 3 / West road from Visionarium down to THEOS,
  // directly connecting the Fountain Roundabout corridor and the Gate 3 exit road.
  const carportGroup = new THREE.Group();
  carportGroup.position.set(-41.2, 0, -24.5);
  carportGroup.rotation.y = -0.18;
  const carportAsphalt = new THREE.Mesh(
    new THREE.BoxGeometry(13.2, 0.09, 23.0),
    new THREE.MeshStandardMaterial({ color: 0x475060, roughness: 0.8 }),
  );
  carportAsphalt.position.y = 0.045;
  carportAsphalt.receiveShadow = true;
  carportGroup.add(carportAsphalt);

  // Clean paved connector from gate3_jct (-48.5, -35.5) into NW entrance of the Solar Parking lot
  roadGroup.add(
    createRoadRibbon(
      [
        [-48.5, -35.5],
        [-45.2, -35.5],
      ],
      2.6,
      0.08,
      roadMat,
    ),
  );

  const carportRoofMat = new THREE.MeshStandardMaterial({
    map: textures.solarPanel,
    roughness: 0.28,
    metalness: 0.45,
  });
  const carportPostMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.4 });
  for (let col = -1; col <= 1; col++) {
    const shed = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.2, 20.6), carportRoofMat);
    shed.position.set(col * 3.9, 2.25, 0);
    shed.castShadow = true;
    carportGroup.add(shed);
    for (let p = -8.5; p <= 8.5; p += 4.25) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 2.25, 8),
        carportPostMat,
      );
      post.position.set(col * 3.9, 1.12, p);
      carportGroup.add(post);
    }
  }
  group.add(carportGroup);

  // 3c. Long Covered Walkway / Carport NE of Building 3 (+26, -54)
  const northCarport = new THREE.Mesh(
    new THREE.BoxGeometry(15.5, 0.22, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45 }),
  );
  northCarport.position.set(27, 2.1, -53);
  northCarport.rotation.y = -0.3;
  northCarport.castShadow = true;
  group.add(northCarport);

  // 3d. Rectangular Utility Yard NNE of Building 3 (-2, -67)
  const utilityYard = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.12, 18),
    new THREE.MeshStandardMaterial({ color: 0xd8c7af, roughness: 0.92 }),
  );
  utilityYard.position.set(-1, 0.06, -67);
  utilityYard.rotation.y = -0.3;
  utilityYard.receiveShadow = true;
  group.add(utilityYard);

  // 3e. Two 13-Meter Satellite Ground Station Receiving Dishes (จานรับสัญญาณดาวเทียมขนาด 13 ม.)
  // Position 1 (-29, +15): Blue Circle 1 south of THEOS (matching "จานดาวเทียมหน้าอาคารสถานีดาวเทียม THEOS.jpg")
  // Position 2 (+43, +16): Blue Circle 2 north of Space Centarium (matching "ถนนเข้าอาคาร Centrarium.jpg")
  const dishWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.1 });
  const dishReflectorMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.36,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
  const dishTrussMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.46, metalness: 0.45 });
  const dishDoorMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.48, metalness: 0.3 });
  const dishMoundGrassMat = new THREE.MeshStandardMaterial({ color: 0x56ab43, roughness: 0.88 });
  const dishConcreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82 });
  const dishStairMat = new THREE.MeshStandardMaterial({ color: 0x9c7b65, roughness: 0.85 });

  // Parabolic profile for 13m reflector (radius = 4.2 units)
  const parabolicPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const r = t * 4.2;
    const y = 0.08 * r * r;
    parabolicPts.push(new THREE.Vector2(r, y));
  }
  const parabolicGeo = new THREE.LatheGeometry(parabolicPts, 28);

  const buildSatelliteDish13m = (
    posX: number,
    posZ: number,
    pedestalRotY: number,
    dishAzimuthY: number,
    withNorthPath: boolean,
  ) => {
    const dishSite = new THREE.Group();
    dishSite.position.set(posX, 0, posZ);

    // Circular sloped green grass mound + concrete top collar
    const grassMound = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 6.2, 0.85, 28),
      dishMoundGrassMat,
    );
    grassMound.position.y = 0.425;
    grassMound.receiveShadow = true;
    dishSite.add(grassMound);

    const concretePad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.6, 0.14, 24),
      dishConcreteMat,
    );
    concretePad.position.y = 0.88;
    concretePad.receiveShadow = true;
    dishSite.add(concretePad);

    // Pedestal group (door, window, stairs oriented cleanly toward access side)
    const pedGroup = new THREE.Group();
    pedGroup.rotation.y = pedestalRotY;

    // Front stairs climbing up the mound to the door (-Z local of pedestal)
    for (let s = 0; s < 5; s++) {
      const t = s / 4;
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.18, 0.4), dishStairMat);
      step.position.set(0, 0.12 + t * 0.72, -5.65 + t * 1.45);
      step.receiveShadow = true;
      pedGroup.add(step);
    }

    // Flared 4-sided trapezoidal white concrete tower base
    const towerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 2.55, 2.75, 4),
      dishWhiteMat,
    );
    towerBase.rotation.y = Math.PI / 4;
    towerBase.position.y = 2.22;
    towerBase.castShadow = true;
    towerBase.receiveShadow = true;
    pedGroup.add(towerBase);

    // Upper tower neck
    const towerNeck = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.35, 2.3), dishWhiteMat);
    towerNeck.position.y = 4.25;
    towerNeck.castShadow = true;
    pedGroup.add(towerNeck);

    // Steel equipment door + upper louvered window on front (-Z) face
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.28, 0.12), dishDoorMat);
    doorMesh.position.set(0, 1.56, -1.68);
    doorMesh.rotation.x = 0.22;
    pedGroup.add(doorMesh);

    const winMesh = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.56, 0.12), dishDoorMat);
    winMesh.position.set(0, 3.85, -1.16);
    pedGroup.add(winMesh);

    // Octagonal cantilevered maintenance balcony deck + perimeter safety railing
    const balDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 2.05, 0.34, 8),
      dishWhiteMat,
    );
    balDeck.position.y = 5.05;
    balDeck.castShadow = true;
    pedGroup.add(balDeck);

    for (let i = 0; i < 8; i++) {
      const a1 = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const a2 = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      const rRail = 3.02;
      const x1 = Math.cos(a1) * rRail;
      const z1 = Math.sin(a1) * rRail;
      const x2 = Math.cos(a2) * rRail;
      const z2 = Math.sin(a2) * rRail;

      const rPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6), dishTrussMat);
      rPost.position.set(x1, 5.62, z1);
      pedGroup.add(rPost);

      const segLen = Math.hypot(x2 - x1, z2 - z1);
      const railBar = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.05, 0.05), dishTrussMat);
      railBar.position.set((x1 + x2) / 2, 6.02, (z1 + z2) / 2);
      railBar.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      pedGroup.add(railBar);
    }

    dishSite.add(pedGroup);

    // Azimuth-Elevation Pedestal Drum & Tilted Parabolic Reflector Assembly
    const azGroup = new THREE.Group();
    azGroup.position.y = 5.22;
    azGroup.rotation.y = dishAzimuthY;

    const azDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.05, 1.15, 14), dishWhiteMat);
    azDrum.position.y = 0.58;
    azDrum.castShadow = true;
    azGroup.add(azDrum);

    const elYoke = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.35, 1.15), dishWhiteMat);
    elYoke.position.set(0, 2.1, -0.15);
    elYoke.rotation.x = 0.2;
    elYoke.castShadow = true;
    azGroup.add(elYoke);

    // Tilted 13m Dish Pivot (pointed skyward ~52 deg elevation)
    const dishPivot = new THREE.Group();
    dishPivot.position.set(0, 3.25, 0.15);
    dishPivot.rotation.x = 0.68;

    // White concave parabolic dish reflector
    const dishBowl = new THREE.Mesh(parabolicGeo, dishReflectorMat);
    dishBowl.castShadow = true;
    dishBowl.receiveShadow = true;
    dishPivot.add(dishBowl);

    // Outer white dish rim torus
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.1, 8, 28), dishWhiteMat);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.08 * 4.2 * 4.2;
    dishPivot.add(rimRing);

    // Rear Steel Space-Frame Truss Lattice (12 radial ribs + 2 concentric rings)
    for (let r = 0; r < 12; r++) {
      const ang = (r / 12) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 3.9), dishTrussMat);
      rib.position.set(Math.sin(ang) * 2.05, 0.42, Math.cos(ang) * 2.05);
      rib.rotation.y = ang;
      rib.rotation.x = -0.28;
      dishPivot.add(rib);
    }
    for (const [ringR, ringY] of [
      [1.8, -0.05],
      [3.15, 0.48],
    ]) {
      const backRing = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.065, 6, 24), dishTrussMat);
      backRing.rotation.x = Math.PI / 2;
      backRing.position.y = ringY;
      dishPivot.add(backRing);
    }

    // Center hub + Tripod Feed Struts + Cassegrain Subreflector
    const feedCone = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.72, 12), dishWhiteMat);
    feedCone.position.y = 0.36;
    dishPivot.add(feedCone);

    const subReflector = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.32, 16), dishWhiteMat);
    subReflector.rotation.x = Math.PI;
    subReflector.position.y = 2.65;
    dishPivot.add(subReflector);

    for (let s = 0; s < 3; s++) {
      const ang = (s / 3) * Math.PI * 2;
      const pStart = new THREE.Vector3(Math.cos(ang) * 2.65, 0.56, Math.sin(ang) * 2.65);
      const pEnd = new THREE.Vector3(0, 2.62, 0);
      const strutLen = pStart.distanceTo(pEnd);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, strutLen, 6), dishWhiteMat);
      strut.position.copy(pStart).lerp(pEnd, 0.5);
      strut.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        pEnd.clone().sub(pStart).normalize(),
      );
      dishPivot.add(strut);
    }

    azGroup.add(dishPivot);
    dishSite.add(azGroup);

    // Concrete approach walkway, palms & sculpted shrubs toward THEOS road (Photo 2)
    if (withNorthPath) {
      const walkPath = createRoadRibbon(
        [
          [0, -5.8],
          [0, -16.8],
        ],
        2.5,
        0.07,
        dishConcreteMat,
      );
      dishSite.add(walkPath);

      const shrubMat = new THREE.MeshStandardMaterial({ color: 0x3b9631, roughness: 0.85 });
      for (const side of [-1, 1]) {
        for (const pz of [-8.2, -12.6]) {
          const palm = new THREE.Group();
          palm.position.set(side * 3.1, 0, pz);
          const pTr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 3.8, 7), palmTrunkMat);
          pTr.position.y = 1.9;
          pTr.castShadow = true;
          palm.add(pTr);
          for (let f = 0; f < 6; f++) {
            const ang = (f / 6) * Math.PI * 2;
            const fr = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 1.45), palmFrondMat);
            fr.position.set(Math.sin(ang) * 0.62, 3.72, Math.cos(ang) * 0.62);
            fr.rotation.y = ang;
            fr.rotation.x = 0.3;
            palm.add(fr);
          }
          dishSite.add(palm);

          const coneBush = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.35, 10), shrubMat);
          coneBush.position.set(side * 2.1, 0.68, pz + 1.2);
          coneBush.castShadow = true;
          dishSite.add(coneBush);
        }
      }
    }

    group.add(dishSite);
  };

  // Dish #1 (Circle 1): South of Building 2 (THEOS) with approach walkway facing Gate 3/THEOS road
  buildSatelliteDish13m(-29, 15, 0.0, 2.3, true);
  // Dish #2 (Circle 2): North of Building 10 (Space Centarium)
  buildSatelliteDish13m(43, 16, Math.PI / 2, -1.9, false);

  // 3f. Ponds Verified in Aerial Orthophoto
  // Pond 1: Small Koi Pond SE of Roundabout (-10, -45)
  const koiPond = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.1, 0.15, 20),
    new THREE.MeshStandardMaterial({ color: 0x1e5c45, roughness: 0.25, metalness: 0.1 }),
  );
  koiPond.scale.set(1.25, 1, 0.85);
  koiPond.position.set(-10, 0.08, -45);
  group.add(koiPond);

  // Pond 2: SW Botanical L-Shaped Green Pond (-34, +43)
  const pondShape = new THREE.Shape();
  pondShape.moveTo(-11, -3.5);
  pondShape.lineTo(-4, -2.5);
  pondShape.lineTo(1, 0.5);
  pondShape.lineTo(11, 1.5);
  pondShape.lineTo(10, 5.2);
  pondShape.lineTo(-2, 4.0);
  pondShape.lineTo(-12, 0.5);
  pondShape.closePath();

  const pondGeo = new THREE.ExtrudeGeometry(pondShape, { depth: 0.12, bevelEnabled: false });
  pondGeo.rotateX(Math.PI / 2);
  const swPond = new THREE.Mesh(
    pondGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0x65a30d,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.85,
      map: textures.waterRipple,
    }),
  );
  swPond.position.set(-34, 0.14, 42);
  swPond.receiveShadow = true;
  group.add(swPond);

  // Concrete boardwalk north of SW Pond
  const boardwalk = createRoadRibbon(
    [
      [-47.5, 34],
      [-37, 36],
      [-23, 39],
    ],
    1.5,
    0.09,
    landmarkMat,
  );
  group.add(boardwalk);

  // Pond 3: Small square pond east of Building 9 (-62, +68)
  const b9Pond = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.14, 4.6),
    new THREE.MeshStandardMaterial({ color: 0x2f6b3c, roughness: 0.2 }),
  );
  b9Pond.position.set(-62, 0.08, 68);
  group.add(b9Pond);

  // Garden pavilion south-east of Building 5 seen in Aerial Orthophoto
  const gazeboMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  for (const [gx, gz] of [[-19, 22]]) {
    const gzBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.25, 8), landmarkMat);
    gzBase.position.set(gx, 0.12, gz);
    group.add(gzBase);
    const gzRoof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.2, 8), gazeboMat);
    gzRoof.position.set(gx, 2.0, gz);
    gzRoof.castShadow = true;
    group.add(gzRoof);
  }

  // 3g. Dormitory Parking Courtyard, Terracotta Roundabout & Cobalt-Blue Reed Pond (หอพัก Vertex View - Horizon)
  const dormAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x3b424e, roughness: 0.82 });
  const dormLineMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const dormApron = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.08, 15.8), dormAsphaltMat);
  dormApron.position.set(-22.4, 0.045, 64.5);
  dormApron.receiveShadow = true;
  group.add(dormApron);

  // Parking bay lines flanking Vertex View & Horizon
  for (let pz = 58.2; pz <= 66.2; pz += 1.6) {
    const slotH = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 0.08), dormLineMat);
    slotH.position.set(-16.2, 0.055, pz);
    group.add(slotH);
  }
  const arrowStem = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.09, 1.5),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 }),
  );
  arrowStem.position.set(-19.2, 0.055, 69.2);
  group.add(arrowStem);

  // Cobalt-Blue Stepped Circular Reed Pond Fountain in front of Vertex View (moved to blue circle position)
  const pondX = -26.2;
  const pondZ = 65.6;
  const blueRimMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65 });
  const blueRingLine = new THREE.Mesh(new THREE.RingGeometry(2.68, 2.82, 32), dormLineMat);
  blueRingLine.rotation.x = -Math.PI / 2;
  blueRingLine.position.set(pondX, 0.335, pondZ);
  group.add(blueRingLine);

  const blueStep1 = new THREE.Mesh(new THREE.CylinderGeometry(2.42, 2.5, 0.48, 28), blueRimMat);
  blueStep1.position.set(pondX, 0.32, pondZ);
  group.add(blueStep1);
  const blueStep2 = new THREE.Mesh(new THREE.CylinderGeometry(2.12, 2.18, 0.26, 28), blueRimMat);
  blueStep2.position.set(pondX, 0.67, pondZ);
  group.add(blueStep2);
  const blueWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.86, 1.86, 0.14, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x0f5e6e, roughness: 0.18, clearcoat: 0.8 }),
  );
  blueWater.position.set(pondX, 0.76, pondZ);
  group.add(blueWater);

  // Lush tall green reed / Canna foliage ring inside the blue pond
  const reedGreenMat = new THREE.MeshStandardMaterial({ color: 0x56a832, roughness: 0.8 });
  const reedTipMat = new THREE.MeshStandardMaterial({ color: 0xa3c938, roughness: 0.78 });
  for (let r = 0; r < 18; r++) {
    const ang = (r / 18) * Math.PI * 2;
    const rx = pondX + Math.cos(ang) * 1.48;
    const rz = pondZ + Math.sin(ang) * 1.48;
    const clump = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.27, 0.85, 7), reedGreenMat);
    clump.position.set(rx, 1.17, rz);
    group.add(clump);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), reedTipMat);
    tip.position.set(rx, 1.7, rz);
    group.add(tip);
  }

  // 4. Perimeter Security Fence (แนวรั้วกั้นบริเวณพื้นที่ - Open across Gate 1 & Gate 2 entrance)
  const boundaryGroup = new THREE.Group();
  const gateEastEdge = toGateWorld(30.2, 15.8);
  const gateWestEdge = toGateWorld(30.2, -15.8);
  const fencePolygon: [number, number][] = [
    gateEastEdge,
    ...SKP_BOUNDARY_POLYGON.slice(2), // [22,-72] ... [-63,-46] -> [-60,-78]
    gateWestEdge,
  ];

  const fenceCurbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
  const fencePostMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
    roughness: 0.32,
    metalness: 0.65,
  });
  const fenceCapMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55 });
  const postPositions: [number, number][] = [];

  for (let i = 0; i < fencePolygon.length - 1; i++) {
    const [x1, z1] = fencePolygon[i];
    const [x2, z2] = fencePolygon[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 0.5) continue;

    const midX = (x1 + x2) / 2;
    const midZ = (z1 + z2) / 2;
    const angleY = Math.atan2(-dz, dx);

    // Low concrete curb footing along fence base
    const curb = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.26, 0.28), fenceCurbMat);
    curb.position.set(midX, 0.13, midZ);
    curb.rotation.y = angleY;
    curb.receiveShadow = true;
    boundaryGroup.add(curb);

    // See-through galvanized wire mesh fence panel (3D welded + chain-link texture)
    const panelTex = textures.fenceMeshPanel.clone();
    panelTex.repeat.set(Math.max(1, Math.round(segLen / 2.3)), 1);
    panelTex.needsUpdate = true;
    const panelMat = new THREE.MeshStandardMaterial({
      map: panelTex,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.35,
      metalness: 0.55,
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(segLen, 1.92), panelMat);
    panel.position.set(midX, 1.22, midZ);
    panel.rotation.y = angleY;
    panel.castShadow = true;
    boundaryGroup.add(panel);

    // Top galvanized tubular rail & 3D V-bend horizontal stiffener ribs
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.08, 0.08), fencePostMat);
    topRail.position.set(midX, 2.18, midZ);
    topRail.rotation.y = angleY;
    boundaryGroup.add(topRail);

    for (const ribY of [0.95, 1.65]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.04, 0.06), fencePostMat);
      rib.position.set(midX, ribY, midZ);
      rib.rotation.y = angleY;
      boundaryGroup.add(rib);
    }

    // Collect fence post coordinates along segment (every ~4.5 world units)
    const steps = Math.max(1, Math.round(segLen / 4.5));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      postPositions.push([x1 + dx * t, z1 + dz * t]);
    }
  }
  postPositions.push(fencePolygon[fencePolygon.length - 1]);

  // Instanced galvanized posts, black top caps, and black bracket clips
  const postCount = postPositions.length;
  const postInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.085, 0.095, 2.26, 8),
    fencePostMat,
    postCount,
  );
  const capInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.105, 0.105, 0.12, 8),
    fenceCapMat,
    postCount,
  );
  const clipInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.22, 0.12, 0.22),
    fenceCapMat,
    postCount * 2,
  );
  postInst.castShadow = true;

  const fenceDummy = new THREE.Object3D();
  postPositions.forEach(([px, pz], idx) => {
    fenceDummy.position.set(px, 1.13, pz);
    fenceDummy.rotation.set(0, 0, 0);
    fenceDummy.scale.set(1, 1, 1);
    fenceDummy.updateMatrix();
    postInst.setMatrixAt(idx, fenceDummy.matrix);

    fenceDummy.position.set(px, 2.28, pz);
    fenceDummy.updateMatrix();
    capInst.setMatrixAt(idx, fenceDummy.matrix);

    fenceDummy.position.set(px, 0.95, pz);
    fenceDummy.updateMatrix();
    clipInst.setMatrixAt(idx * 2, fenceDummy.matrix);

    fenceDummy.position.set(px, 1.65, pz);
    fenceDummy.updateMatrix();
    clipInst.setMatrixAt(idx * 2 + 1, fenceDummy.matrix);
  });
  postInst.instanceMatrix.needsUpdate = true;
  capInst.instanceMatrix.needsUpdate = true;
  clipInst.instanceMatrix.needsUpdate = true;

  boundaryGroup.add(postInst, capInst, clipInst);
  group.add(boundaryGroup);

  // 5. Zone Overlay Polygons (A–E)
  const zoneGroups = new Map<ZoneId, THREE.Group>();
  for (const zInfo of ZONES) {
    const zGroup = new THREE.Group();
    const shape = new THREE.Shape();
    zInfo.polygon.forEach(([px, pz], idx) => {
      if (idx === 0) shape.moveTo(px, pz);
      else shape.lineTo(px, pz);
    });
    shape.closePath();

    const fillGeo = new THREE.ShapeGeometry(shape);
    fillGeo.rotateX(Math.PI / 2);
    const fillMesh = new THREE.Mesh(
      fillGeo,
      new THREE.MeshBasicMaterial({
        color: zInfo.color,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    fillMesh.position.y = 0.07;
    zGroup.add(fillMesh);

    const outlinePts = [...zInfo.polygon, zInfo.polygon[0]].map(
      ([px, pz]) => new THREE.Vector3(px, 0.2, pz),
    );
    const outlineGeo = new THREE.BufferGeometry().setFromPoints(outlinePts);
    const outline = new THREE.Line(
      outlineGeo,
      new THREE.LineBasicMaterial({ color: zInfo.color, transparent: true, opacity: 0.75 }),
    );
    zGroup.add(outline);

    zGroup.visible = false; // Show when user activates zone highlight
    group.add(zGroup);
    zoneGroups.set(zInfo.id, zGroup);
  }

  // 6. InstancedMesh Tropical Trees (Ultrarealistic 3D Cartoon style matching Image 1 & 2)
  const treeCoords: [number, number, number][] = []; // [x, z, scale]
  const addTreeBelt = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    count: number,
    jitter = 1.6,
    scaleBase = 1.0,
  ) => {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const x = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
      const z = z1 + (z2 - z1) * t + (Math.random() - 0.5) * jitter;
      if (!isNearRoadOrBuilding(x, z)) {
        treeCoords.push([x, z, scaleBase * (0.82 + Math.random() * 0.42)]);
      }
    }
  };

  // Western perimeter tree avenue (Image 1 & 3)
  addTreeBelt(-61, -70, -64, -42, 10, 1.5, 1.05);
  addTreeBelt(-65, -36, -73, 6, 16, 1.8, 1.1);
  addTreeBelt(-74, 14, -85, 55, 15, 2.0, 1.15);

  // Central green belt between Buildings 1/2/5 and Buildings 10/11 flanking the straight central spine
  addTreeBelt(-7.5, -35, -7.8, -10, 9, 1.5, 1.15);
  addTreeBelt(3.5, 22, 0.5, 56, 12, 2.2, 1.25);

  // Botanical park groves (around SW L-shaped pond)
  addTreeBelt(-50, 12, -25, 18, 12, 4.5, 1.0);
  addTreeBelt(-52, 24, -18, 31, 14, 4.0, 0.95);
  addTreeBelt(-52, 48, -16, 52, 12, 3.5, 1.0);

  // North entrance flank groves outside Gate 1/2 wings & moved Gate 3 avenue rain-tree canopy (Z = -2)
  const [gwL1x, gwL1z] = toGateWorld(28, -17.5);
  const [gwL2x, gwL2z] = toGateWorld(16, -18.5);
  const [gwR1x, gwR1z] = toGateWorld(28, 17.5);
  const [gwR2x, gwR2z] = toGateWorld(16, 18.5);
  addTreeBelt(gwL1x, gwL1z, gwL2x, gwL2z, 6, 1.4, 1.0);
  addTreeBelt(gwR1x, gwR1z, gwR2x, gwR2z, 6, 1.4, 1.0);
  addTreeBelt(-64, 2.5, -72, 2.5, 4, 1.0, 1.1);
  addTreeBelt(-64, -6.5, -72, -6.5, 4, 1.0, 1.1);

  // Dense Southeast Tropical Forest Grove behind Building 10 (Image 1 & 2)
  for (let i = 0; i < 95; i++) {
    const x = 44 + Math.random() * 26;
    const z = 28 + Math.random() * 34;
    if (Math.hypot(x - 35, z - 39) > 16 && !isNearRoadOrBuilding(x, z)) {
      treeCoords.push([x, z, 0.95 + Math.random() * 0.55]);
    }
  }

  // Scattered trees in Northeast open parkland & outer surroundings
  for (let i = 0; i < 65; i++) {
    const x = 18 + Math.random() * 52;
    const z = -66 + Math.random() * 40;
    if (!isNearRoadOrBuilding(x, z)) {
      treeCoords.push([x, z, 0.85 + Math.random() * 0.45]);
    }
  }
  // West exterior village trees (subtle context outside red boundary)
  for (let i = 0; i < 45; i++) {
    const x = -112 + Math.random() * 24;
    const z = -65 + Math.random() * 130;
    treeCoords.push([x, z, 0.9 + Math.random() * 0.45]);
  }

  const treeCount = treeCoords.length;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 1.8, 7);
  trunkGeo.translate(0, 0.9, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  // Multi-lobe stylized cartoon crown geometry
  const crownGeo = new THREE.DodecahedronGeometry(1.55, 1);
  crownGeo.translate(0, 2.75, 0);
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.0,
  });
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const palette = [
    new THREE.Color(0x3ba832),
    new THREE.Color(0x4fc43e),
    new THREE.Color(0x2d8a2d),
    new THREE.Color(0x6ad145),
  ];

  for (let i = 0; i < treeCount; i++) {
    const [tx, tz, sc] = treeCoords[i];
    dummy.position.set(tx, 0, tz);
    dummy.rotation.set(0, (i * 1.37) % (Math.PI * 2), 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    crownInst.setMatrixAt(i, dummy.matrix);
    crownInst.setColorAt(i, palette[i % palette.length]);
  }
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  group.add(trunkInst);
  group.add(crownInst);

  // 7. Street Lamps along internal roads (illuminated at night!)
  const lampPositions: [number, number][] = [
    toGateWorld(52, -8.3),
    toGateWorld(52, 8.3),
    toGateWorld(41, -8.3),
    toGateWorld(41, 8.3),
    [-19, -66],
    [-33, -55],
    [-46, -47],
    [-48.5, -35.5],
    [-52, -14.5],
    [-59, -34],
    [-59, -18],
    [-59, -2],
    [-67, -4],
    [-11, -55],
    [-3, -38],
    [12, -37],
    [21, -31],
    [27.5, -28],
    [31.5, -35.5],
    [34.5, -45],
    [28.5, -19.5],
    [36.5, -15.5],
    [47.5, -12.5],
    [-2.0, -17],
    [-0.8, 5],
    [-2.0, 22],
    [-3.5, 42],
    [-6.2, 66],
    [-35, -2],
    [-25, -1],
    [-14, 2],
    [8, 5.5],
    [16, 7.5],
    [23.5, 13],
    [26, 20],
    [27, 29],
    [26, 44],
    [-59, 14],
    [-59, 32],
    [-59, 50],
    [-59, 64],
    [-47, 64],
    [-36.5, 62],
    [-47, 72],
    [-27, 73],
    [-14, 73],
    [-6.8, 73],
  ];

  const poleGeo = new THREE.CylinderGeometry(0.08, 0.12, 3.6, 8);
  poleGeo.translate(0, 1.8, 0);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.4 });
  const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);

  const bulbGeo = new THREE.SphereGeometry(0.28, 10, 10);
  bulbGeo.translate(0, 3.7, 0);
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: new THREE.Color(0xfbbf24),
    emissiveIntensity: 0.0,
    roughness: 0.2,
  });
  const bulbInst = new THREE.InstancedMesh(bulbGeo, lampBulbMat, lampPositions.length);

  const streetLights: THREE.PointLight[] = [];
  for (let i = 0; i < lampPositions.length; i++) {
    const [lx, lz] = lampPositions[i];
    dummy.position.set(lx, 0, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);
    bulbInst.setMatrixAt(i, dummy.matrix);

    // Add real PointLights on every second lamp for crisp night road pools without GPU overload
    if (i % 2 === 0) {
      const pl = new THREE.PointLight(0xffcf70, 0, 26, 1.6);
      pl.position.set(lx, 4.2, lz);
      group.add(pl);
      streetLights.push(pl);
    }
  }
  poleInst.computeBoundingSphere();
  bulbInst.computeBoundingSphere();
  group.add(poleInst);
  group.add(bulbInst);

  // 8. Stylized Orbiting Earth-Observation Satellite (inspired by Image 2 & GISTDA THEOS)
  const satelliteGroup = new THREE.Group();
  satelliteGroup.position.set(0, 48, -30);
  const satBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.0, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 }),
  );
  satBody.rotation.z = Math.PI / 2;
  satelliteGroup.add(satBody);

  const satPanelMat = new THREE.MeshStandardMaterial({
    map: textures.solarPanel,
    metalness: 0.65,
    roughness: 0.22,
  });
  const satWingL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 4.8), satPanelMat);
  satWingL.position.set(0, 0, -3.5);
  satelliteGroup.add(satWingL);
  const satWingR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 4.8), satPanelMat);
  satWingR.position.set(0, 0, 3.5);
  satelliteGroup.add(satWingR);
  const satDish = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, 0.7, 14, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, side: THREE.DoubleSide }),
  );
  satDish.position.set(0, -1.2, 0);
  satelliteGroup.add(satDish);
  group.add(satelliteGroup);

  // 9. Night Sky Stars (fade in at night)
  const starCount = 450;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 210 + Math.random() * 40;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 15;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.4,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const starPoints = new THREE.Points(starGeo, starMat);
  group.add(starPoints);

  return {
    group,
    roadGroup,
    boundaryGroup,
    zoneGroups,
    lampBulbMat,
    nightEmissiveMaterials,
    streetLights,
    satelliteGroup,
    starPoints,
  };
}
