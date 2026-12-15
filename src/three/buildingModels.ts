import * as THREE from 'three';
import { BUILDINGS } from '../data/skpData';
import { BuildingInfo } from '../types/map';
import { ProceduralTextureSet } from './textures';

export interface BuiltBuildingsResult {
  group: THREE.Group;
  buildingGroups: Map<number, THREE.Group>;
  clickableMeshes: THREE.Object3D[];
  nightEmissiveMaterials: THREE.MeshStandardMaterial[];
  selectionRings: Map<number, THREE.Mesh>;
}

function tagBuildingGroup(root: THREE.Object3D, buildingId: number, clickableList: THREE.Object3D[]) {
  root.traverse((child) => {
    child.userData.buildingId = buildingId;
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      clickableList.push(child);
    }
  });
}

function makeWindowMat(
  textures: ProceduralTextureSet,
  tintHex: number,
  repeatX = 2,
  repeatY = 1,
): THREE.MeshStandardMaterial {
  const map = textures.windowFacadeColor.clone();
  map.repeat.set(repeatX, repeatY);
  map.needsUpdate = true;

  const emMap = textures.windowFacadeEmissive.clone();
  emMap.repeat.set(repeatX, repeatY);
  emMap.needsUpdate = true;

  return new THREE.MeshStandardMaterial({
    color: tintHex,
    map,
    emissive: new THREE.Color(0xffdfa0),
    emissiveMap: emMap,
    emissiveIntensity: 0.0,
    roughness: 0.32,
    metalness: 0.15,
  });
}

function makeSolarMat(textures: ProceduralTextureSet, rx = 2, ry = 1): THREE.MeshStandardMaterial {
  const map = textures.solarPanel.clone();
  map.repeat.set(rx, ry);
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.22,
    metalness: 0.65,
  });
}

function addPlinthAndSelectionRing(
  bGroup: THREE.Group,
  width: number,
  depth: number,
  buildingId: number,
): THREE.Mesh {
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.4, 0.32, depth + 1.4),
    new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.78, metalness: 0.05 }),
  );
  plinth.position.y = 0.16;
  plinth.receiveShadow = true;
  plinth.castShadow = false;
  plinth.userData.buildingId = buildingId;
  bGroup.add(plinth);

  const radius = Math.max(width, depth) * 0.62;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.55, radius, 48),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.12;
  ring.renderOrder = 3;
  bGroup.add(ring);
  return ring;
}

export function buildAllSkpBuildings(textures: ProceduralTextureSet): BuiltBuildingsResult {
  const rootGroup = new THREE.Group();
  const buildingGroups = new Map<number, THREE.Group>();
  const clickableMeshes: THREE.Object3D[] = [];
  const nightEmissiveMaterials: THREE.MeshStandardMaterial[] = [];
  const selectionRings = new Map<number, THREE.Mesh>();

  const whiteWall = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.52, metalness: 0.06 });
  const creamWall = new THREE.MeshStandardMaterial({ color: 0xefe7d6, roughness: 0.6, metalness: 0.04 });
  const silverRoof = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.45 });
  const slateRoof = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.48, metalness: 0.25 });
  const terracottaRoof = new THREE.MeshStandardMaterial({ color: 0xc26541, roughness: 0.62, metalness: 0.05 });
  const tealRoof = new THREE.MeshStandardMaterial({ color: 0x1e8896, roughness: 0.42, metalness: 0.25 });
  const glassTrim = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.15,
    metalness: 0.3,
    emissive: new THREE.Color(0x7dd3fc),
    emissiveIntensity: 0.0,
  });
  nightEmissiveMaterials.push(glassTrim);

  const addBuilding = (info: BuildingInfo, builder: (g: THREE.Group) => THREE.Mesh) => {
    const g = new THREE.Group();
    g.position.set(info.position[0], 0, info.position[1]);
    g.rotation.y = info.rotationY;
    g.userData.buildingId = info.id;

    const ring = builder(g);
    tagBuildingGroup(g, info.id, clickableMeshes);
    rootGroup.add(g);
    buildingGroups.set(info.id, g);
    selectionRings.set(info.id, ring);
  };

  // 1. Building 1: Visionarium
  // Detailed model matching reference photos:
  // - Front (-Z facing Fountain Roundabout) brick sidewalk & wide concrete stairs with green planters
  // - Cantilevered trapezoidal silver entrance canopy on twin round columns over recessed glass doors
  // - Curved glazed rotunda drum + thick silver cylindrical crown + faceted geodesic dome
  // - East exhibition wing with horizontal sun louvers, sloped cantilevered silver roof & dual solar arrays
  // - Far-east silver barrel-vaulted wing
  addBuilding(BUILDINGS[0], (g) => {
    const ring = addPlinthAndSelectionRing(g, 22, 16, 1);

    const winMat = makeWindowMat(textures, 0xffffff, 3, 1);
    nightEmissiveMaterials.push(winMat);

    const rotundaGlassMat = new THREE.MeshStandardMaterial({
      color: 0x16324f,
      roughness: 0.16,
      metalness: 0.36,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.0,
    });
    nightEmissiveMaterials.push(rotundaGlassMat);

    const canopySilverMat = new THREE.MeshStandardMaterial({
      color: 0xb8c2cc,
      roughness: 0.34,
      metalness: 0.48,
    });

    const stairTreadMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.78,
      metalness: 0.05,
    });

    const brickWalkMat = new THREE.MeshStandardMaterial({
      color: 0xb86f58,
      roughness: 0.88,
      metalness: 0.02,
    });

    const hedgeMat = new THREE.MeshStandardMaterial({
      color: 0x3b8c30,
      roughness: 0.86,
    });

    // 1a. Front Brick Sidewalk (ฟุตบาทริมวงเวียน) & Wide Entrance Staircase facing -Z (Roundabout)
    const frontSidewalk = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.14, 2.6), brickWalkMat);
    frontSidewalk.position.set(-2.2, 0.07, -13.1);
    g.add(frontSidewalk);

    // Wide stepped staircase (7 steps) climbing from sidewalk (Z=-11.8) up to elevated podium (Z=-8.4)
    const stairSteps = 7;
    for (let s = 0; s < stairSteps; s++) {
      const t = s / (stairSteps - 1);
      const stepH = 0.16 + t * 0.86;
      const stepZ = -11.6 + s * 0.46;
      const stepBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, stepH, 0.52), stairTreadMat);
      stepBase.position.set(-3.8, stepH / 2, stepZ);
      g.add(stepBase);
    }

    // Elevated entry podium landing under the trapezoidal canopy
    const entryLanding = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.08, 3.6), stairTreadMat);
    entryLanding.position.set(-3.8, 0.54, -7.2);
    g.add(entryLanding);

    // Trimmed hedge planters flanking the wide stairs & white banner/solar lamp posts (Photo 1)
    for (const side of [-1, 1]) {
      const hedge = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.72, 2.2), hedgeMat);
      hedge.position.set(-3.8 + side * 5.8, 0.36, -10.6);
      g.add(hedge);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.4, 8), whiteWall);
      post.position.set(-3.8 + side * 4.7, 1.7, -12.3);
      g.add(post);
      const banner = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.1, 0.06), glassTrim);
      banner.position.set(-3.8 + side * 4.7, 2.3, -12.3);
      g.add(banner);
    }

    // 1b. Iconic Trapezoidal Cantilevered Entrance Canopy & Twin Round Silver Columns (Photo 1 & 2)
    const canopyShape = new THREE.Shape();
    canopyShape.moveTo(-4.6, -2.4);
    canopyShape.lineTo(4.6, -2.4);
    canopyShape.lineTo(3.2, 2.2);
    canopyShape.lineTo(-3.2, 2.2);
    canopyShape.closePath();

    const canopyGeo = new THREE.ExtrudeGeometry(canopyShape, {
      depth: 0.48,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 2,
    });
    canopyGeo.rotateX(Math.PI / 2);
    const frontCanopy = new THREE.Mesh(canopyGeo, canopySilverMat);
    frontCanopy.position.set(-3.8, 4.75, -8.0);
    g.add(frontCanopy);

    // Twin cylindrical metallic silver columns supporting front corners of the trapezoidal canopy
    for (const cx of [-6.0, -1.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.35, 14), canopySilverMat);
      col.position.set(cx, 2.75, -8.35);
      g.add(col);
    }

    // Recessed glass lobby portal under canopy
    const frontLobby = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.3, 1.6), rotundaGlassMat);
    frontLobby.position.set(-3.8, 2.7, -6.2);
    g.add(frontLobby);

    // 1c. Circular Glazed Rotunda Drum, Silver Cladding Crown & Faceted Geodesic Dome (Photo 2, 4, 7)
    const drumX = -3.8;
    const drumZ = -2.2;

    const drumGlass = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 4.55, 3.8, 32), rotundaGlassMat);
    drumGlass.position.set(drumX, 2.1, drumZ);
    g.add(drumGlass);

    // Mid-height horizontal silver spandrel band around drum
    const drumMidRing = new THREE.Mesh(new THREE.CylinderGeometry(4.62, 4.62, 0.45, 32), canopySilverMat);
    drumMidRing.position.set(drumX, 2.2, drumZ);
    g.add(drumMidRing);

    // Prominent cylindrical upper silver crown parapet (Photo 2 & 7)
    const drumCrown = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 1.55, 32), canopySilverMat);
    drumCrown.position.set(drumX, 4.7, drumZ);
    g.add(drumCrown);

    // Faceted geodesic dome rising above the silver crown
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.46,
      metalness: 0.28,
      flatShading: true,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(4.25, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.43),
      domeMat,
    );
    dome.scale.set(1, 0.68, 1);
    dome.position.set(drumX, 5.15, drumZ);
    g.add(dome);

    // 1d. Main East Exhibition Wing (Sloped overhanging silver roof + sun louvers + dual solar arrays)
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 4.5, 7.6), winMat);
    mainHall.position.set(2.8, 2.45, 0.5);
    g.add(mainHall);

    // Horizontal architectural sun-shading louver bands along North/Front (-Z) & South facades (Photo 2)
    for (let ly = 1.6; ly <= 4.0; ly += 0.85) {
      const louverN = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 0.45), canopySilverMat);
      louverN.position.set(2.8, ly, -3.4);
      g.add(louverN);
    }

    // Sloped overhanging silver cantilevered roof (Photo 2)
    const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.45, 8.8), canopySilverMat);
    mainRoof.position.set(2.8, 4.95, 0.35);
    mainRoof.rotation.x = 0.06;
    g.add(mainRoof);

    // 2 angled dark-blue solar panel arrays on top (visible in Aerial Orthophoto)
    const solarMat = makeSolarMat(textures, 3, 1);
    for (let i = 0; i < 2; i++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.18, 2.2), solarMat);
      panel.position.set(2.8, 5.38, -1.4 + i * 3.1);
      panel.rotation.x = 0.22;
      g.add(panel);
    }

    // 1e. East Silver Barrel-Vaulted Wing (ExtrudeGeometry arch shell + white base)
    const eastBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.3, 5.0), whiteWall);
    eastBase.position.set(8.9, 1.3, -0.4);
    g.add(eastBase);

    const vaultShape = new THREE.Shape();
    vaultShape.absarc(0, 0, 2.55, 0, Math.PI, false);
    vaultShape.lineTo(-2.55, 0);
    vaultShape.closePath();
    const vaultGeo = new THREE.ExtrudeGeometry(vaultShape, {
      depth: 5.2,
      bevelEnabled: false,
      curveSegments: 20,
    });
    const vault = new THREE.Mesh(vaultGeo, silverRoof);
    vault.rotation.y = Math.PI / 2;
    vault.position.set(6.3, 2.42, -0.4);
    g.add(vault);

    return ring;
  });

  // 2. Building 2: THEOS Satellite Station (Rectangular ops building + 2 solar rows + south annex)
  addBuilding(BUILDINGS[1], (g) => {
    const ring = addPlinthAndSelectionRing(g, 20, 15, 2);
    const winMat = makeWindowMat(textures, 0xf8fafc, 4, 1);
    nightEmissiveMaterials.push(winMat);

    // Main operations block
    const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(18.5, 4.6, 8.8), winMat);
    mainBlock.position.set(0, 2.45, -1.2);
    g.add(mainBlock);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.4, 9.4), silverRoof);
    roof.position.set(0, 4.9, -1.2);
    g.add(roof);

    // Dual large solar arrays visible from orthophoto
    const solarMat = makeSolarMat(textures, 5, 1);
    for (let r = 0; r < 2; r++) {
      const array = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.2, 3.0), solarMat);
      array.position.set(0, 5.35, -3.1 + r * 3.8);
      array.rotation.x = 0.18;
      g.add(array);
    }

    // South annex wing
    const annex = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.4, 5.0), creamWall);
    annex.position.set(2.4, 1.85, 6.2);
    g.add(annex);

    const annexRoof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.35, 5.4), slateRoof);
    annexRoof.position.set(2.4, 3.7, 6.2);
    g.add(annexRoof);

    // Rooftop satellite dish accent
    const dishBase = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 1.1, 12), slateRoof);
    dishBase.position.set(-7.2, 5.5, 1.2);
    g.add(dishBase);
    const dish = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
      whiteWall,
    );
    dish.position.set(-7.2, 6.2, 1.2);
    dish.rotation.x = -0.6;
    g.add(dish);

    return ring;
  });

  // 3. Building 3: SCGI / ศูนย์ภูมิสารสนเทศสิรินธร (สภ.)
  // Detailed architectural model matching front reference photo & aerial orthophoto:
  // - White rectangular courtyard complex (N, W, E wings + outer S wings) with recessed dark ribbon glazing
  // - Open front colonnade portico supported by tall white square columns looking through to courtyard
  // - Signature winged trapezoidal metallic bronze-brown fascia signboard + upper stepped crown + Royal emblem
  // - Twin wide front staircases flanked & separated by 3 sloped green shrub planters, flowerbed curbs & sculpted topiaries
  addBuilding(BUILDINGS[2], (g) => {
    const ring = addPlinthAndSelectionRing(g, 26, 14, 3);
    const winMat = makeWindowMat(textures, 0xf8fafc, 4, 1);
    nightEmissiveMaterials.push(winMat);

    const scgiGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.16,
      metalness: 0.35,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.0,
    });
    nightEmissiveMaterials.push(scgiGlassMat);

    const bronzeFasciaMat = new THREE.MeshStandardMaterial({
      color: 0x7a5c44,
      roughness: 0.36,
      metalness: 0.42,
    });

    const stepStoneMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.78,
      metalness: 0.04,
    });

    const hedgeDarkMat = new THREE.MeshStandardMaterial({ color: 0x2b7524, roughness: 0.88 });
    const hedgeLushMat = new THREE.MeshStandardMaterial({ color: 0x3b9631, roughness: 0.85 });
    const flowerPinkMat = new THREE.MeshStandardMaterial({ color: 0xe879a0, roughness: 0.72 });
    const pylonPurpleMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.45 });
    const goldEmblemMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.22,
      metalness: 0.82,
    });

    const wallH = 5.2;

    // 3a. Courtyard Perimeter Wings (North, West, East + Outer South Flanking Bays)
    const wingN = new THREE.Mesh(new THREE.BoxGeometry(24.2, wallH, 3.6), whiteWall);
    wingN.position.set(0, wallH / 2 + 0.25, -4.4);
    g.add(wingN);
    const wingNGlass = new THREE.Mesh(new THREE.BoxGeometry(22.4, 2.2, 3.72), scgiGlassMat);
    wingNGlass.position.set(0, 3.1, -4.4);
    g.add(wingNGlass);

    const wingW = new THREE.Mesh(new THREE.BoxGeometry(4.2, wallH, 5.4), winMat);
    wingW.position.set(-10.0, wallH / 2 + 0.25, 0);
    g.add(wingW);

    const wingE = new THREE.Mesh(new THREE.BoxGeometry(4.2, wallH, 5.4), winMat);
    wingE.position.set(10.0, wallH / 2 + 0.25, 0);
    g.add(wingE);

    // Front Left & Right flanking solid white wing bays (framing the wide central portico)
    const wingSL = new THREE.Mesh(new THREE.BoxGeometry(3.8, wallH, 3.4), whiteWall);
    wingSL.position.set(-10.2, wallH / 2 + 0.25, 4.2);
    g.add(wingSL);
    const wingSLGlass = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 3.5), scgiGlassMat);
    wingSLGlass.position.set(-10.2, 2.9, 4.2);
    g.add(wingSLGlass);

    const wingSR = new THREE.Mesh(new THREE.BoxGeometry(3.8, wallH, 3.4), whiteWall);
    wingSR.position.set(10.2, wallH / 2 + 0.25, 4.2);
    g.add(wingSR);
    const wingSRGlass = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 3.5), scgiGlassMat);
    wingSRGlass.position.set(10.2, 2.9, 4.2);
    g.add(wingSRGlass);

    // Roof parapets around hollow courtyard
    const roofN = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.45, 4.1), whiteWall);
    roofN.position.set(0, wallH + 0.4, -4.4);
    g.add(roofN);
    const roofW = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.45, 11.4), whiteWall);
    roofW.position.set(-10.0, wallH + 0.4, -0.3);
    g.add(roofW);
    const roofE = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.45, 11.4), whiteWall);
    roofE.position.set(10.0, wallH + 0.4, -0.3);
    g.add(roofE);

    // Green interior courtyard lawn
    const courtGrass = new THREE.Mesh(
      new THREE.BoxGeometry(15.4, 0.28, 4.8),
      new THREE.MeshStandardMaterial({ color: 0x4eab42, roughness: 0.88 }),
    );
    courtGrass.position.set(0, 0.25, -0.2);
    g.add(courtGrass);

    // 3b. Open Front Colonnade Portico & Elevated Terrace Deck (Breezeway to Courtyard)
    const terraceDeck = new THREE.Mesh(new THREE.BoxGeometry(16.8, 1.35, 3.2), whiteWall);
    terraceDeck.position.set(0, 0.92, 3.6);
    g.add(terraceDeck);

    // Recessed dark-glass lobby partitions visible deep inside the portico
    const lobbyLeft = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.55, 0.35), scgiGlassMat);
    lobbyLeft.position.set(-5.8, 2.88, 2.55);
    g.add(lobbyLeft);
    const lobbyRight = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.55, 0.35), scgiGlassMat);
    lobbyRight.position.set(5.8, 2.88, 2.55);
    g.add(lobbyRight);

    // White horizontal portico ceiling / beam spanning across front entrance
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.72, 3.7), whiteWall);
    porticoRoof.position.set(0, 4.65, 4.45);
    g.add(porticoRoof);

    // 5 Tall Square White Columns supporting the portico roof
    for (const cx of [-7.6, -3.9, 0.0, 3.9, 7.6]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.85, 0.46), whiteWall);
      col.position.set(cx, 3.0, 5.75);
      g.add(col);
    }

    // 3c. Signature Winged Bronze-Brown Fascia Signboard & Royal Emblem Crown
    const fasciaShape = new THREE.Shape();
    fasciaShape.moveTo(-8.2, 0);
    fasciaShape.lineTo(8.2, 0);
    fasciaShape.lineTo(9.4, 1.08);
    fasciaShape.lineTo(2.4, 1.08);
    fasciaShape.lineTo(2.1, 1.28);
    fasciaShape.lineTo(-2.1, 1.28);
    fasciaShape.lineTo(-2.4, 1.08);
    fasciaShape.lineTo(-9.4, 1.08);
    fasciaShape.closePath();

    const fasciaGeo = new THREE.ExtrudeGeometry(fasciaShape, {
      depth: 0.28,
      bevelEnabled: false,
    });
    const fasciaPlate = new THREE.Mesh(fasciaGeo, bronzeFasciaMat);
    fasciaPlate.position.set(0, 4.65, 6.18);
    g.add(fasciaPlate);

    // Upper stepped bronze-brown wing backing behind emblem
    const upperCrownShape = new THREE.Shape();
    upperCrownShape.moveTo(-2.6, 0);
    upperCrownShape.lineTo(2.6, 0);
    upperCrownShape.lineTo(3.1, 0.56);
    upperCrownShape.lineTo(-3.1, 0.56);
    upperCrownShape.closePath();
    const upperCrown = new THREE.Mesh(
      new THREE.ExtrudeGeometry(upperCrownShape, { depth: 0.22, bevelEnabled: false }),
      bronzeFasciaMat,
    );
    upperCrown.position.set(0, 5.65, 5.95);
    g.add(upperCrown);

    // CanvasTextured signboard strip across bronze fascia
    const scgiSignMat = new THREE.MeshStandardMaterial({
      map: textures.scgiFrontSign,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textures.scgiFrontSignEmissive,
      emissiveIntensity: 0.35,
      roughness: 0.38,
      metalness: 0.22,
    });
    nightEmissiveMaterials.push(scgiSignMat);
    const scgiSignPlane = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 0.96), scgiSignMat);
    scgiSignPlane.position.set(0, 5.18, 6.47);
    g.add(scgiSignPlane);

    // Central White Triangular Crest Housing & Gold Royal Emblem
    const triShape = new THREE.Shape();
    triShape.moveTo(-0.78, 0);
    triShape.lineTo(0.78, 0);
    triShape.lineTo(0, 1.25);
    triShape.closePath();
    const triHousing = new THREE.Mesh(
      new THREE.ExtrudeGeometry(triShape, { depth: 0.22, bevelEnabled: false }),
      whiteWall,
    );
    triHousing.position.set(0, 4.82, 6.34);
    g.add(triHousing);

    const emblemDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 16), goldEmblemMat);
    emblemDisc.rotation.x = Math.PI / 2;
    emblemDisc.position.set(0, 5.26, 6.56);
    g.add(emblemDisc);

    // 3d. Twin Wide Front Staircases (Left & Right) + White Stepped Stringer Walls
    const buildStaircase = (centerX: number) => {
      const stepsCount = 7;
      for (let s = 0; s < stepsCount; s++) {
        const t = s / (stepsCount - 1);
        const sy = 0.26 + t * 1.32;
        const sz = 7.22 - t * 2.05;
        const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.22, 0.38), stepStoneMat);
        stepMesh.position.set(centerX, sy, sz);
        g.add(stepMesh);
      }
      // Left & right white sloped cheek walls flanking the stair treads
      for (const side of [-1, 1]) {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 2.4), whiteWall);
        cheek.position.set(centerX + side * 1.66, 0.96, 6.18);
        cheek.rotation.x = 0.56;
        g.add(cheek);
      }
    };
    buildStaircase(-3.1);
    buildStaircase(3.1);

    // 3e. Three Sloped Green Shrub Planters & Low Flowerbed Curbs
    const buildSlopedPlanter = (px: number, pw: number) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.34, 0.65), whiteWall);
      curb.position.set(px, 0.34, 7.12);
      g.add(curb);

      const flowers = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.18, 0.14, 0.42), flowerPinkMat);
      flowers.position.set(px, 0.54, 7.12);
      g.add(flowers);

      const slopeBed = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.55, 2.35), hedgeDarkMat);
      slopeBed.position.set(px, 1.05, 6.02);
      slopeBed.rotation.x = 0.5;
      g.add(slopeBed);
    };
    // Center wide shrub island between twin stairs + Left & Right flanking planters
    buildSlopedPlanter(0.0, 2.5);
    buildSlopedPlanter(-6.3, 2.7);
    buildSlopedPlanter(6.3, 2.7);

    // 3f. Sculpted Cylindrical & Conical Topiary Bushes atop Terrace/Planters
    for (const [tx, tz, rad, h] of [
      [-5.5, 5.2, 0.46, 1.35],
      [-0.6, 5.1, 0.48, 1.45],
      [0.6, 5.1, 0.46, 1.45],
      [5.5, 5.2, 0.48, 1.55],
    ]) {
      const cylTopiary = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.05, h, 12), hedgeLushMat);
      cylTopiary.position.set(tx, 1.85 + h / 2, tz);
      g.add(cylTopiary);
    }
    for (const [cx, cz, rad, h] of [
      [-7.0, 5.5, 0.55, 1.6],
      [-1.0, 4.7, 0.45, 1.35],
      [4.7, 5.1, 0.45, 1.35],
    ]) {
      const coneTopiary = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 12), hedgeLushMat);
      coneTopiary.position.set(cx, 1.7 + h / 2, cz);
      g.add(coneTopiary);
    }

    // 3g. Purple-Silver Directory Pylon Sign on Front-Left Entrance Sidewalk
    const pylonBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.45, 0.14), pylonPurpleMat);
    pylonBody.position.set(-9.1, 0.98, 7.05);
    g.add(pylonBody);
    const pylonTrim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.48, 0.16), silverRoof);
    pylonTrim.position.set(-8.82, 0.98, 7.05);
    g.add(pylonTrim);

    return ring;
  });

  // 4. Building 4: Space Inspirium (SI)
  // - Front-Left: cantilevered 4-pane dark-glass corner box + lower glazed bay + 2 rooftop turbine vents
  // - Front-Right: grand arched barrel-vaulted entrance + "SPACE inspirium" signage + glass vestibule
  //   + giant 3D Astronaut with metallic gold visor + colonnade + brick corner stairs
  // - Right Corner (Blue Circle zone): L-shaped curved silver barrel-vaulted walkway turning along +X flank
  // - Back-Right (+X, -Z): faceted cylindrical ISS Space Station airlock module beside corrugated east hall
  addBuilding(BUILDINGS[3], (g) => {
    const ring = addPlinthAndSelectionRing(g, 24, 17, 4);

    // Materials tailored for Space Inspirium
    const corrMap = textures.corrugatedWhite.clone();
    corrMap.repeat.set(6, 1);
    corrMap.needsUpdate = true;
    const corrWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: corrMap,
      roughness: 0.46,
      metalness: 0.08,
    });

    const corrSilverMap = textures.corrugatedWhite.clone();
    corrSilverMap.repeat.set(7, 1);
    corrSilverMap.needsUpdate = true;
    const silverCorrMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      map: corrSilverMap,
      roughness: 0.32,
      metalness: 0.56,
    });

    const darkGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.14,
      metalness: 0.38,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.0,
    });
    nightEmissiveMaterials.push(darkGlassMat);

    const archGridMap = textures.archSoffitGrid.clone();
    archGridMap.repeat.set(4, 2);
    archGridMap.needsUpdate = true;
    const archSoffitMat = new THREE.MeshStandardMaterial({
      map: archGridMap,
      roughness: 0.58,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });

    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.45,
      metalness: 0.52,
    });

    const suitWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.42,
      metalness: 0.06,
    });

    const suitRedMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.45,
      metalness: 0.1,
    });

    const goldVisorMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.1,
      metalness: 0.92,
      emissive: new THREE.Color(0x78350f),
      emissiveIntensity: 0.14,
    });

    const goldLatchMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.24,
      metalness: 0.82,
    });

    const stairBrickMat = new THREE.MeshStandardMaterial({
      color: 0xc79276,
      roughness: 0.86,
      metalness: 0.02,
    });

    // 4a. Main 3-Story White Corrugated Hall
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(12.0, 6.4, 9.2), corrWhiteMat);
    mainHall.position.set(-0.6, 3.52, -1.6);
    g.add(mainHall);

    const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.34, 9.6), silverRoof);
    mainRoof.position.set(-0.6, 6.84, -1.6);
    g.add(mainRoof);

    // Rooftop perimeter safety guardrail along East (+X) roof edge
    for (let z = -5.8; z <= 2.8; z += 1.7) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 6), silverRoof);
      post.position.set(5.4, 7.28, z);
      g.add(post);
    }
    const eastRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 9.0), silverRoof);
    eastRailTop.position.set(5.4, 7.54, -1.6);
    g.add(eastRailTop);

    // Stepped vertical service bay & ribbon windows along East (+X) flank
    const eastBay = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.6, 3.8), corrWhiteMat);
    eastBay.position.set(5.85, 2.62, -3.5);
    g.add(eastBay);

    const eastRibbonWin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 7.8), darkGlassMat);
    eastRibbonWin.position.set(5.46, 5.65, -1.7);
    g.add(eastRibbonWin);

    const eastBayWin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 2.8), darkGlassMat);
    eastBayWin.position.set(6.4, 3.35, -3.5);
    g.add(eastBayWin);

    // Twin white vertical downspouts on East flank wall
    for (const dz of [-0.9, 0.7]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.9, 8), whiteWall);
      pipe.position.set(5.52, 3.3, dz);
      g.add(pipe);
    }

    // 4b. Cantilevered Upper Corner Window Box (Front-Left -X side)
    const boxBody = new THREE.Mesh(new THREE.BoxGeometry(6.9, 2.85, 2.2), corrWhiteMat);
    boxBody.position.set(-3.2, 4.7, 3.6);
    g.add(boxBody);

    // Front 4 dark reflective panes (+Z)
    for (let i = 0; i < 4; i++) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.05, 0.14), darkGlassMat);
      pane.position.set(-5.72 + i * 1.68, 4.68, 4.72);
      g.add(pane);
    }
    // Side 3 wrap-around panes (-X outer corner)
    for (let i = 0; i < 3; i++) {
      const sidePane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.05, 0.56), darkGlassMat);
      sidePane.position.set(-6.66, 4.68, 3.05 + i * 0.68);
      g.add(sidePane);
    }

    // 4c. Lower Glazed Bay, Silver Corrugated Fascia & 2 Rooftop Turbine Vents (Front-Left)
    const lowerBay = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 2.3), darkGlassMat);
    lowerBay.position.set(-3.05, 1.82, 3.85);
    g.add(lowerBay);

    const lowerFascia = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.78, 2.5), silverCorrMat);
    lowerFascia.position.set(-3.05, 3.05, 3.85);
    g.add(lowerFascia);

    // Connecting corrugated bay between window wing and right entrance arch
    const midWing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 2.1), corrWhiteMat);
    midWing.position.set(0.4, 3.85, 3.7);
    g.add(midWing);

    // Two spherical silver rooftop turbine vents
    for (const vx of [-5.0, -2.2]) {
      const ventBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.25, 10), silverRoof);
      ventBase.position.set(vx, 3.56, 4.4);
      g.add(ventBase);
      const ventDome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), silverRoof);
      ventDome.scale.set(1, 0.78, 1);
      ventDome.position.set(vx, 3.76, 4.4);
      g.add(ventDome);
    }

    // 4d. Grand Arched Barrel-Vaulted Entrance (Moved to Front-Right +X side)
    const archCenterX = 3.6;
    const archStartY = 2.95;
    const archZ = 3.15;

    // Arch side support piers
    const pierL = new THREE.Mesh(new THREE.BoxGeometry(0.45, archStartY, 3.3), whiteWall);
    pierL.position.set(archCenterX - 2.48, archStartY / 2 + 0.16, archZ + 1.65);
    g.add(pierL);
    const pierR = new THREE.Mesh(new THREE.BoxGeometry(0.45, archStartY, 3.3), whiteWall);
    pierR.position.set(archCenterX + 2.48, archStartY / 2 + 0.16, archZ + 1.65);
    g.add(pierR);

    // Outer white barrel arch shell
    const archShape = new THREE.Shape();
    archShape.absarc(0, 0, 2.72, 0, Math.PI, false);
    archShape.absarc(0, 0, 2.38, Math.PI, 0, true);
    archShape.closePath();
    const archGeo = new THREE.ExtrudeGeometry(archShape, {
      depth: 3.3,
      bevelEnabled: false,
      curveSegments: 28,
    });
    const archShell = new THREE.Mesh(archGeo, whiteWall);
    archShell.position.set(archCenterX, archStartY, archZ);
    g.add(archShell);

    // Coffered inner soffit liner inside the arch vault
    const soffitShape = new THREE.Shape();
    soffitShape.absarc(0, 0, 2.38, 0, Math.PI, false);
    soffitShape.absarc(0, 0, 2.31, Math.PI, 0, true);
    soffitShape.closePath();
    const soffitGeo = new THREE.ExtrudeGeometry(soffitShape, {
      depth: 3.18,
      bevelEnabled: false,
      curveSegments: 24,
    });
    const soffitMesh = new THREE.Mesh(soffitGeo, archSoffitMat);
    soffitMesh.position.set(archCenterX, archStartY, archZ + 0.06);
    g.add(soffitMesh);

    // Dark recessed arch backdrop wall + glowing "SPACE inspirium" signage
    const backWallShape = new THREE.Shape();
    backWallShape.absarc(0, 0, 2.34, 0, Math.PI, false);
    backWallShape.lineTo(-2.34, -archStartY + 0.32);
    backWallShape.lineTo(2.34, -archStartY + 0.32);
    backWallShape.closePath();
    const backWallGeo = new THREE.ExtrudeGeometry(backWallShape, {
      depth: 0.25,
      bevelEnabled: false,
      curveSegments: 24,
    });
    const backWallMat = new THREE.MeshStandardMaterial({
      color: 0x0b101b,
      roughness: 0.65,
      metalness: 0.15,
    });
    const archBackWall = new THREE.Mesh(backWallGeo, backWallMat);
    archBackWall.position.set(archCenterX, archStartY, archZ + 0.35);
    g.add(archBackWall);

    const signMat = new THREE.MeshStandardMaterial({
      map: textures.spaceInspiriumSign,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textures.spaceInspiriumSignEmissive,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.1,
    });
    nightEmissiveMaterials.push(signMat);
    const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.9), signMat);
    signBoard.position.set(archCenterX - 0.1, 3.45, archZ + 0.64);
    g.add(signBoard);

    // Tinted Glass Entrance Vestibule Box beneath the arch + brick stairs on right (มุนบรรได)
    const entryPad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 2.45), whiteWall);
    entryPad.position.set(archCenterX - 0.15, 0.42, archZ + 2.55);
    g.add(entryPad);

    const stairApron = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 2.2), stairBrickMat);
    stairApron.position.set(archCenterX + 2.5, 0.36, archZ + 2.65);
    g.add(stairApron);

    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.05, 2.05), darkGlassMat);
    glassBox.position.set(archCenterX - 0.25, 1.56, archZ + 2.55);
    g.add(glassBox);

    const glassBoxRoof = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.16, 2.35), silverRoof);
    glassBoxRoof.position.set(archCenterX - 0.15, 2.64, archZ + 2.55);
    g.add(glassBoxRoof);

    // White angled support portal leg on right side of glass vestibule
    const portalLeg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.35, 1.45), whiteWall);
    portalLeg.position.set(archCenterX + 1.52, 1.52, archZ + 2.35);
    portalLeg.rotation.z = 0.14;
    g.add(portalLeg);

    // 4e. Giant 3D Astronaut Sculpture Leaning Over the Glass Entrance Box (Right Side)
    const astro = new THREE.Group();
    astro.position.set(archCenterX - 0.1, 2.68, archZ + 2.15);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.38, 0.92), suitWhiteMat);
    torso.position.set(0, 0.85, 0.05);
    torso.rotation.x = 0.48;
    astro.add(torso);

    const chestPack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.22), darkSteelMat);
    chestPack.position.set(0, 0.78, 0.56);
    chestPack.rotation.x = 0.48;
    astro.add(chestPack);

    const backpack = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.32, 0.58), suitWhiteMat);
    backpack.position.set(0, 1.15, -0.52);
    backpack.rotation.x = 0.48;
    astro.add(backpack);

    const packStripe = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.62), suitRedMat);
    packStripe.position.set(0, 1.52, -0.35);
    packStripe.rotation.x = 0.48;
    astro.add(packStripe);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 16), suitWhiteMat);
    helmet.position.set(0, 1.72, 0.46);
    astro.add(helmet);

    const sunHood = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.3, 0.72), suitWhiteMat);
    sunHood.position.set(0, 2.14, 0.56);
    sunHood.rotation.x = 0.22;
    astro.add(sunHood);

    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 14), goldVisorMat);
    visor.scale.set(1.02, 0.88, 0.9);
    visor.position.set(0, 1.68, 0.62);
    astro.add(visor);

    for (const side of [-1, 1]) {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), suitWhiteMat);
      shoulder.position.set(side * 0.76, 1.24, 0.14);
      astro.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.85, 10), suitWhiteMat);
      upperArm.position.set(side * 0.86, 0.82, 0.42);
      upperArm.rotation.x = 0.78;
      upperArm.rotation.z = side * -0.18;
      astro.add(upperArm);

      const armStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.1, 10), suitRedMat);
      armStripe.position.set(side * 0.88, 0.75, 0.5);
      armStripe.rotation.x = 0.78;
      armStripe.rotation.z = side * -0.18;
      astro.add(armStripe);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.75, 10), suitWhiteMat);
      forearm.position.set(side * 0.82, 0.32, 0.78);
      forearm.rotation.x = 1.05;
      astro.add(forearm);

      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), suitWhiteMat);
      glove.scale.set(1.1, 0.75, 1.35);
      glove.position.set(side * 0.8, 0.08, 1.12);
      astro.add(glove);
    }

    g.add(astro);

    // Approach colonnade extending left of the entrance glass box
    const colonnadeRoof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 1.85), whiteWall);
    colonnadeRoof.position.set(archCenterX - 3.6, 2.38, archZ + 2.55);
    g.add(colonnadeRoof);
    for (let px = -2.2; px >= -4.8; px -= 1.2) {
      const colPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.15, 8), whiteWall);
      colPost.position.set(archCenterX + px, 1.24, archZ + 3.35);
      g.add(colPost);
    }

    // 4f. Curved Silver Barrel-Vaulted Walkway (Moved to Right Side / Blue Circle Corridor)
    const walkwayShape = new THREE.Shape();
    walkwayShape.absarc(0, 0, 1.16, 0, Math.PI, false);
    walkwayShape.absarc(0, 0, 1.04, Math.PI, 0, true);
    walkwayShape.closePath();

    // Front-right connector from entrance stairs (+5.6) to corner (+9.9)
    const walkwayFrontGeo = new THREE.ExtrudeGeometry(walkwayShape, {
      depth: 4.3,
      bevelEnabled: false,
      curveSegments: 18,
    });
    const walkwayFront = new THREE.Mesh(walkwayFrontGeo, silverCorrMat);
    walkwayFront.rotation.y = Math.PI / 2;
    walkwayFront.position.set(5.6, 2.12, 5.5);
    g.add(walkwayFront);

    // Side-flank covered walkway replacing blue circle (+X right side, turning toward rear ISS module)
    const walkwaySideGeo = new THREE.ExtrudeGeometry(walkwayShape, {
      depth: 7.7,
      bevelEnabled: false,
      curveSegments: 18,
    });
    const walkwaySide = new THREE.Mesh(walkwaySideGeo, silverCorrMat);
    walkwaySide.position.set(8.8, 2.12, -1.2);
    g.add(walkwaySide);

    for (let wx = 5.9; wx <= 8.2; wx += 1.15) {
      for (const wz of [4.46, 6.54]) {
        const wPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.95, 8), darkSteelMat);
        wPost.position.set(wx, 1.18, wz);
        g.add(wPost);
      }
    }
    for (let wz = -0.9; wz <= 6.2; wz += 1.42) {
      for (const wx of [7.76, 9.84]) {
        const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.95, 8), darkSteelMat);
        sPost.position.set(wx, 1.18, wz);
        g.add(sPost);
      }
    }

    // 4g. Cylindrical ISS Space Station Module / Airlock Replica (Moved to Back-Right Flank)
    const issGroup = new THREE.Group();
    issGroup.position.set(9.0, 2.25, -4.6);

    for (const cz of [-1.2, 1.2]) {
      const cradle = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 0.32), darkSteelMat);
      cradle.position.set(0, -1.62, cz);
      issGroup.add(cradle);
    }

    const issBody = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.98, 3.6, 16), silverCorrMat);
    issBody.rotation.x = Math.PI / 2;
    issGroup.add(issBody);

    for (const bz of [-1.5, 0, 1.5]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.06, 8, 16), silverRoof);
      band.position.z = bz;
      issGroup.add(band);
    }

    const trussPlate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.45, 2.5), darkSteelMat);
    trussPlate.position.set(1.98, 0.1, 0.2);
    issGroup.add(trussPlate);

    const frontCone = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.98, 1.15, 16), silverRoof);
    frontCone.rotation.x = Math.PI / 2;
    frontCone.position.z = 2.38;
    issGroup.add(frontCone);

    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.13, 10, 18), silverRoof);
    collarRing.position.z = 2.96;
    issGroup.add(collarRing);

    const rearCone = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.42, 1.0, 16), silverRoof);
    rearCone.rotation.x = Math.PI / 2;
    rearCone.position.z = -2.3;
    issGroup.add(rearCone);

    const bulkhead = new THREE.Mesh(
      new THREE.CylinderGeometry(1.36, 1.36, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.5 }),
    );
    bulkhead.rotation.x = Math.PI / 2;
    bulkhead.position.z = 2.15;
    issGroup.add(bulkhead);

    const hatchSquare = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.14), silverRoof);
    hatchSquare.position.z = 2.22;
    issGroup.add(hatchSquare);

    for (let a = 0; a < 4; a++) {
      const ang = (a * Math.PI) / 2 + Math.PI / 4;
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.12), goldLatchMat);
      latch.position.set(Math.cos(ang) * 0.92, Math.sin(ang) * 0.92, 2.24);
      latch.rotation.z = ang;
      issGroup.add(latch);
    }

    g.add(issGroup);

    return ring;
  });

  // 5. Building 5: Green Office (Eco pavilion + terraced planter + east gatehouse canopy)
  addBuilding(BUILDINGS[4], (g) => {
    const ring = addPlinthAndSelectionRing(g, 14, 10, 5);
    const winMat = makeWindowMat(textures, 0xf0fdf4, 3, 1);
    nightEmissiveMaterials.push(winMat);

    const base = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.6, 7.6), winMat);
    base.position.set(0, 1.95, 0);
    g.add(base);

    // Overhanging eco sun-shading roof
    const ecoRoof = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.45, 9.0), whiteWall);
    ecoRoof.position.set(0, 4.0, 0);
    g.add(ecoRoof);

    // Green roof garden patch
    const greenRoof = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.25, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x45a843, roughness: 0.88 }),
    );
    greenRoof.position.set(0, 4.3, 0);
    g.add(greenRoof);

    // Covered gatehouse/walkway extension on east side toward central avenue
    const gateLink = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.4, 3.4), creamWall);
    gateLink.position.set(9.2, 1.3, 0.4);
    g.add(gateLink);
    const gateRoof = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.32, 4.0), slateRoof);
    gateRoof.position.set(9.2, 2.65, 0.4);
    g.add(gateRoof);

    return ring;
  });

  // 6. Building 6: Vertical View (2-story terracotta-pilaster gallery wing + dark-olive 3-story lobby tower + rooftop dish)
  addBuilding(BUILDINGS[5], (g) => {
    const ring = addPlinthAndSelectionRing(g, 17.8, 11.2, 6);
    const winMat = makeWindowMat(textures, 0xe2e8f0, 3, 1);
    nightEmissiveMaterials.push(winMat);

    const vvOliveWall = new THREE.MeshStandardMaterial({ color: 0x4e5850, roughness: 0.72 });
    const vvBrickMat = new THREE.MeshStandardMaterial({ color: 0xb85c38, roughness: 0.82 });
    const vvRoofSlate = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.2 });
    const vvConcreteMat = new THREE.MeshStandardMaterial({ color: 0xdbe1e8, roughness: 0.68 });
    const vvHedgeMat = new THREE.MeshStandardMaterial({ color: 0x266b22, roughness: 0.88 });
    const vvLushMat = new THREE.MeshStandardMaterial({ color: 0x45a838, roughness: 0.85 });
    const vvDarkGlass = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.14,
      metalness: 0.35,
      emissive: new THREE.Color(0xfde68a),
      emissiveIntensity: 0,
    });
    nightEmissiveMaterials.push(vvDarkGlass);

    // Front Asphalt Parking Apron + White Parking Stall Stripes (left/front of wing)
    const vvParking = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 0.08, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x3b424e, roughness: 0.82 }),
    );
    vvParking.position.set(-2.4, 0.25, 3.5);
    g.add(vvParking);
    for (let sx = -7.4; sx <= 2.2; sx += 1.6) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.9), whiteWall);
      stripe.position.set(sx, 0.26, 3.0);
      g.add(stripe);
    }

    // 6a. Main 2-Story Dormitory Gallery Wing (Left X: -8.2 .. +2.2)
    const wingCore = new THREE.Mesh(new THREE.BoxGeometry(10.4, 4.6, 3.3), winMat);
    wingCore.position.set(-3.0, 2.55, -1.2);
    g.add(wingCore);

    // Floor slabs (2nd floor walkway & roof eave)
    for (const sy of [2.45, 4.82]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.22, 4.5), vvConcreteMat);
      slab.position.set(-3.0, sy, -0.7);
      g.add(slab);
    }

    // Alternating orange terracotta brick pilasters & open gallery railings
    for (let i = 0; i < 8; i++) {
      const px = -8.05 + i * 1.44;
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.75, 0.45), vvBrickMat);
      pilaster.position.set(px, 2.6, 1.32);
      g.add(pilaster);
    }
    for (const ry of [0.85, 3.15]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.08, 0.06), vvRoofSlate);
      rail.position.set(-3.0, ry, 1.44);
      g.add(rail);
    }

    // Clerestory dark grille band & dark charcoal sloped roof
    const clerestory = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.52, 4.1), vvRoofSlate);
    clerestory.position.set(-3.0, 5.18, -0.8);
    g.add(clerestory);
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.28, 4.9), vvRoofSlate);
    roofDeck.position.set(-3.0, 5.6, -0.75);
    roofDeck.rotation.x = 0.08;
    g.add(roofDeck);

    // Continuous dark-green base hedge along ground gallery
    const baseHedge = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.65, 0.55), vvHedgeMat);
    baseHedge.position.set(-3.0, 0.58, 1.65);
    g.add(baseHedge);

    // 6b. Front-Right 3-Story Dark-Olive-Gray Lobby Tower (X: +2.4 .. +7.4)
    const towerBody = new THREE.Mesh(new THREE.BoxGeometry(4.9, 6.45, 4.8), vvOliveWall);
    towerBody.position.set(4.9, 3.45, 0.15);
    g.add(towerBody);

    // "Vertical View" Stylized White Logo on Upper-Left of Tower
    const vvLogoMat = new THREE.MeshStandardMaterial({ map: textures.verticalViewSign, roughness: 0.5 });
    const vvLogoPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), vvLogoMat);
    vvLogoPlane.position.set(3.55, 5.85, 2.57);
    g.add(vvLogoPlane);

    // Tall 2-story vertical black-framed window + lower square utility panels
    const tallWin = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.05, 0.1), vvDarkGlass);
    tallWin.position.set(3.55, 4.15, 2.56);
    g.add(tallWin);
    const lowWin = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.1), vvConcreteMat);
    lowWin.position.set(3.55, 1.55, 2.56);
    g.add(lowWin);

    // Front-Right Projecting 2nd-Floor Concrete Balcony Box & Thick Roof Canopy
    const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.25, 1.4), vvDarkGlass);
    lobbyGlass.position.set(6.05, 1.38, 2.2);
    g.add(lobbyGlass);

    const balconyBox = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.95, 1.55), vvConcreteMat);
    balconyBox.position.set(6.15, 3.15, 2.75);
    g.add(balconyBox);
    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.35, 1.15), vvDarkGlass);
    upperGlass.position.set(6.05, 4.25, 2.45);
    g.add(upperGlass);

    const towerCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.36, 2.15), vvConcreteMat);
    towerCanopy.position.set(6.18, 5.62, 2.85);
    g.add(towerCanopy);

    // Rooftop TV/Satellite Dish atop Tower Canopy (Image 2 right)
    const vvDishMast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.8, 8), silverRoof);
    vvDishMast.position.set(6.4, 6.18, 2.65);
    g.add(vvDishMast);
    const vvDishBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.1, 0.28, 16), slateRoof);
    vvDishBowl.position.set(6.4, 6.6, 2.72);
    vvDishBowl.rotation.x = 0.65;
    vvDishBowl.rotation.z = -0.35;
    g.add(vvDishBowl);

    // Curved Green Garden Mound & Topiaries at Tower Front-Right Base
    const towerGarden = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 2.3), vvLushMat);
    towerGarden.position.set(5.1, 0.32, 3.9);
    g.add(towerGarden);
    for (const [bx, bz, r, h] of [
      [2.85, 2.95, 0.42, 1.45],
      [4.55, 3.85, 0.62, 0.95],
      [6.45, 4.15, 0.68, 1.05],
    ]) {
      const bush = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r, h, 10), vvHedgeMat);
      bush.position.set(bx, 0.35 + h / 2, bz);
      g.add(bush);
    }

    return ring;
  });

  // 7. Building 7: Vertex View (L-shaped 4-story cream & brick-red complex + curved black canopy + corrugated ground wall)
  addBuilding(BUILDINGS[6], (g) => {
    const ring = addPlinthAndSelectionRing(g, 14.5, 14.5, 7);
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.72 });
    const brickRedMat = new THREE.MeshStandardMaterial({ color: 0x8e3b2e, roughness: 0.78 });
    const tileRoofMat = new THREE.MeshStandardMaterial({ color: 0xa85d44, roughness: 0.76 });
    const corrMap = textures.corrugatedWhite.clone();
    corrMap.repeat.set(8, 1);
    corrMap.needsUpdate = true;
    const corrSilverMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      map: corrMap,
      roughness: 0.36,
      metalness: 0.52,
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.9 });
    const darkCanopyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.45 });
    const vxGlassMat = new THREE.MeshStandardMaterial({
      color: 0x172554,
      roughness: 0.14,
      metalness: 0.35,
      emissive: new THREE.Color(0xfde68a),
      emissiveIntensity: 0,
    });
    nightEmissiveMaterials.push(vxGlassMat);

    // 7a. North Main Wing (X: -6.2 .. +5.4, Z: -4.4) - 4 stories stepping down to 3 stories on right
    const nMainF1 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.05, 3.6), brickRedMat);
    nMainF1.position.set(-0.4, 1.25, -4.4);
    g.add(nMainF1);
    const nMainF2 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.0, 3.6), brickRedMat);
    nMainF2.position.set(-0.4, 3.25, -4.4);
    g.add(nMainF2);
    const nMainF3 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.0, 3.6), creamMat);
    nMainF3.position.set(-0.4, 5.25, -4.4);
    g.add(nMainF3);
    const nMainF4 = new THREE.Mesh(new THREE.BoxGeometry(9.4, 2.0, 3.6), creamMat);
    nMainF4.position.set(-1.5, 7.25, -4.4);
    g.add(nMainF4);

    // Terracotta hipped/pitched roof atop 4-story & 3-story bays
    const nRoofMain = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.35, 4), tileRoofMat);
    nRoofMain.rotation.y = Math.PI / 4;
    nRoofMain.scale.set(2.05, 1, 0.72);
    nRoofMain.position.set(-1.5, 8.92, -4.4);
    g.add(nRoofMain);
    const nRoofStep = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.0, 4), tileRoofMat);
    nRoofStep.rotation.y = Math.PI / 4;
    nRoofStep.position.set(4.3, 6.72, -4.4);
    g.add(nRoofStep);

    // Alternating dark recessed balconies & twin windows across North Wing front (+Z)
    for (let fl = 0; fl < 3; fl++) {
      const fy = 3.25 + fl * 2.0;
      const maxBay = fl === 2 ? 4 : 5;
      for (let b = 0; b < maxBay; b++) {
        const bx = -4.0 + b * 2.05;
        const winPane = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.05), vxGlassMat);
        winPane.position.set(bx, fy + 0.08, -2.58);
        g.add(winPane);
        const loggia = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.35, 0.25), darkCanopyMat);
        loggia.position.set(bx + 1.02, fy + 0.05, -2.68);
        g.add(loggia);
      }
    }

    // North Wing Ground-Floor Multi-Pane Windows + Open 2-Bay Colonnade & Brick-Red Pergola Eave (Image 3)
    for (const wx of [-0.6, 1.2]) {
      const gWin = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.15), vxGlassMat);
      gWin.position.set(wx, 1.25, -2.58);
      g.add(gWin);
    }
    for (const cx of [2.5, 3.9, 5.2]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.05, 0.24), creamMat);
      col.position.set(cx, 1.25, -2.65);
      g.add(col);
    }
    const pergola = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 0.72), brickRedMat);
    pergola.position.set(1.8, 2.28, -2.28);
    g.add(pergola);

    // 7b. West Wing (X: -4.4, Z: -2.6 .. +5.6) - Corrugated silver ground wall + stepped white balconies (Image 4)
    const wCorrWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.05, 8.2), corrSilverMat);
    wCorrWall.position.set(-4.4, 1.25, 1.5);
    g.add(wCorrWall);
    const wF2 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 8.2), brickRedMat);
    wF2.position.set(-4.4, 3.25, 1.5);
    g.add(wF2);
    const wF3 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 8.2), creamMat);
    wF3.position.set(-4.4, 5.25, 1.5);
    g.add(wF3);
    const wF4 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 6.2), creamMat);
    wF4.position.set(-4.4, 7.25, 0.5);
    g.add(wF4);

    const wRoof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.2, 4), tileRoofMat);
    wRoof.rotation.y = Math.PI / 4;
    wRoof.scale.set(0.85, 1, 1.85);
    wRoof.position.set(-4.4, 8.85, 0.5);
    g.add(wRoof);

    // Sawtooth stepped balcony fronts facing East (+X) into courtyard + white ground pilasters
    for (let bz = -1.6; bz <= 4.8; bz += 1.6) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.05, 0.16), creamMat);
      pil.position.set(-2.68, 1.25, bz);
      g.add(pil);
      for (let fl = 0; fl < 3; fl++) {
        if (fl === 2 && bz > 3.2) continue;
        const bal = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 0.72, 1.36),
          fl === 0 ? brickRedMat : creamMat,
        );
        bal.position.set(-2.54, 2.72 + fl * 2.0, bz);
        bal.rotation.y = 0.14;
        g.add(bal);
        const wGl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 1.15), vxGlassMat);
        wGl.position.set(-2.68, 3.45 + fl * 2.0, bz);
        g.add(wGl);
      }
    }

    // 7c. Semi-Circular Dark-Steel Entrance Canopy & Brushed Chrome Columns at Inner L-Corner (Image 3 & 4)
    const stepBase1 = new THREE.Mesh(
      new THREE.CylinderGeometry(3.45, 3.65, 0.22, 24, 1, false, -Math.PI * 0.1, Math.PI * 0.7),
      creamMat,
    );
    stepBase1.position.set(-2.4, 0.34, -2.3);
    g.add(stepBase1);

    const curvedCanopy = new THREE.Mesh(
      new THREE.CylinderGeometry(3.25, 3.25, 0.18, 24, 1, false, -Math.PI * 0.1, Math.PI * 0.72),
      darkCanopyMat,
    );
    curvedCanopy.position.set(-2.4, 2.48, -2.3);
    g.add(curvedCanopy);

    for (let c = 0; c < 4; c++) {
      const ang = -Math.PI * 0.02 + (c / 3) * (Math.PI * 0.54);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.15, 12), chromeMat);
      col.position.set(-2.4 + Math.sin(ang) * 2.95, 1.4, -2.3 + Math.cos(ang) * 2.95);
      g.add(col);
    }

    const lobbyDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.85, 0.25), vxGlassMat);
    lobbyDoor.position.set(-1.95, 1.32, -2.55);
    g.add(lobbyDoor);

    return ring;
  });

  // 8. Building 8: Horizon (4-story burnt-orange & white louvered wing + tall portal frame & grand stairs + moto shed)
  addBuilding(BUILDINGS[7], (g) => {
    const ring = addPlinthAndSelectionRing(g, 14.8, 9.2, 8);
    const hzOrangeMat = new THREE.MeshStandardMaterial({ color: 0xc84b26, roughness: 0.72 });
    const hzWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52 });
    const hzGrayMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });
    const hzDarkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.3 });
    const hzGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.14,
      metalness: 0.35,
      emissive: new THREE.Color(0xfde68a),
      emissiveIntensity: 0,
    });
    nightEmissiveMaterials.push(hzGlassMat);

    // 8a. Right Side (local X: -1.0 .. +5.8): 4-Story Burnt-Orange & White Louvered Dormitory Wing
    const hzGround = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.1, 5.2), hzGrayMat);
    hzGround.position.set(2.4, 1.25, -0.4);
    g.add(hzGround);

    const hzUpperBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 6.0, 5.2), hzOrangeMat);
    hzUpperBody.position.set(2.4, 5.25, -0.4);
    g.add(hzUpperBody);

    // Crisp White Structural Frame Piers & Horizontal Floor Bands
    for (let px = -1.0; px <= 5.85; px += 1.7) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.1, 5.38), hzWhiteMat);
      pier.position.set(px, 5.25, -0.4);
      g.add(pier);
    }
    for (const sy of [2.32, 4.25, 6.18, 8.22]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.24, 5.45), hzWhiteMat);
      band.position.set(2.4, sy, -0.4);
      g.add(band);
    }

    // 4 Recessed Balcony Bays & Ground Windows
    for (let b = 0; b < 4; b++) {
      const bx = -0.15 + b * 1.7;
      const gWin = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.15, 0.12), hzGlassMat);
      gWin.position.set(bx, 1.28, 2.22);
      g.add(gWin);
      for (let fl = 0; fl < 3; fl++) {
        const fy = 3.25 + fl * 1.94;
        const balHole = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.48, 0.35), hzGlassMat);
        balHole.position.set(bx, fy, 2.12);
        g.add(balHole);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.42, 0.08), hzDarkMat);
        rail.position.set(bx, fy - 0.48, 2.28);
        g.add(rail);
      }
    }

    // Signature Projecting White Louvered Canopy Fins at Roof & Every Floor Corner (Image 5 & 6)
    for (const side of [-1, 1]) {
      const fx = side < 0 ? -1.45 : 6.25;
      for (const fy of [4.25, 6.18, 8.28]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 3.6), hzWhiteMat);
        fin.position.set(fx, fy, 0.2);
        g.add(fin);
      }
    }
    for (let b = 0; b < 4; b++) {
      const roofCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.25), hzWhiteMat);
      roofCanopy.position.set(-0.15 + b * 1.7, 8.32, 2.75);
      g.add(roofCanopy);
    }

    // 8b. Left Side (local X: -4.8 .. -1.2): Tall 4-Story Portal Frame + Grand White Stairs + Glass Lobby
    const portalWallL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 7.2, 3.6), hzGrayMat);
    portalWallL.position.set(-4.65, 3.85, 2.1);
    g.add(portalWallL);
    const portalDarkFlank = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.2, 2.8), hzDarkMat);
    portalDarkFlank.position.set(-4.42, 4.4, 1.85);
    g.add(portalDarkFlank);

    const portalWallR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 7.2, 3.6), hzGrayMat);
    portalWallR.position.set(-1.35, 3.85, 2.1);
    g.add(portalWallR);

    const portalLintel = new THREE.Mesh(new THREE.BoxGeometry(3.66, 0.72, 3.7), hzGrayMat);
    portalLintel.position.set(-3.0, 7.25, 2.1);
    g.add(portalLintel);

    // "Horizon" White Architectural Sign on Portal Fascia
    const hzSignMat = new THREE.MeshStandardMaterial({ map: textures.horizonSign, roughness: 0.4 });
    const hzSignPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.62), hzSignMat);
    hzSignPlane.position.set(-3.0, 7.25, 3.97);
    g.add(hzSignPlane);

    // 2-Story Recessed Glass Lobby Atrium + Wide 6-Step White Grand Staircase
    const lobbyAtrium = new THREE.Mesh(new THREE.BoxGeometry(2.9, 4.5, 2.6), hzGlassMat);
    lobbyAtrium.position.set(-3.0, 3.85, 0.75);
    g.add(lobbyAtrium);

    for (let s = 0; s < 6; s++) {
      const t = s / 5;
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.22, 2.2 - t * 1.4), hzWhiteMat);
      step.position.set(-3.0, 0.3 + t * 1.1, 2.4 - t * 0.45);
      g.add(step);
    }

    // 8c. Covered Motorcycle Parking Shed on Far Left (local X: -7.0, Z: +1.6, Image 5 left)
    const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 3.2), hzGrayMat);
    shedRoof.position.set(-6.75, 2.05, 1.85);
    shedRoof.rotation.z = -0.1;
    g.add(shedRoof);
    for (const [sx, sz] of [
      [-7.75, 0.45],
      [-5.75, 0.45],
      [-7.75, 3.25],
      [-5.75, 3.25],
    ]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.85, 6), hzWhiteMat);
      post.position.set(sx, 1.15, sz);
      g.add(post);
    }

    return ring;
  });

  // 9. Building 9: Parking & Recreation (Twin terracotta/silver bay buildings at SW corner)
  addBuilding(BUILDINGS[8], (g) => {
    const ring = addPlinthAndSelectionRing(g, 13, 14, 9);

    for (let i = 0; i < 2; i++) {
      const zPos = i === 0 ? -3.4 : 3.4;
      const body = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.0, 4.6), creamWall);
      body.position.set(0, 1.65, zPos);
      g.add(body);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.5, 5.2), terracottaRoof);
      roof.position.set(0, 3.35, zPos);
      g.add(roof);
    }

    // Covered walkway between bays
    const link = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.4, 3.4), silverRoof);
    link.position.set(-2.4, 1.35, 0);
    g.add(link);

    return ring;
  });

  // 10. Building 10: Space Centarium (Iconic triangular / delta-wing white architecture)
  addBuilding(BUILDINGS[9], (g) => {
    const ring = addPlinthAndSelectionRing(g, 16, 26, 10);

    // Extruded triangular arrowhead footprint
    const triShape = new THREE.Shape();
    triShape.moveTo(-5.8, -12.5);
    triShape.lineTo(5.6, -4.5);
    triShape.lineTo(1.8, 12.8);
    triShape.lineTo(-4.8, 10.2);
    triShape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(triShape, {
      depth: 5.2,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.2,
      bevelSegments: 2,
    });
    bodyGeo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, whiteWall);
    body.position.y = 5.45;
    g.add(body);

    // Recessed glass ribbon along west edge
    const glassWing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.8, 19.5), glassTrim);
    glassWing.position.set(-4.3, 2.2, 0);
    glassWing.rotation.y = -0.05;
    g.add(glassWing);

    // Sloped white roof fin accent
    const finShape = new THREE.Shape();
    finShape.moveTo(-4.6, -11.2);
    finShape.lineTo(4.4, -4.0);
    finShape.lineTo(1.2, 10.8);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: 1.4,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.15,
      bevelSegments: 2,
    });
    finGeo.rotateX(Math.PI / 2);
    const fin = new THREE.Mesh(finGeo, silverRoof);
    fin.position.y = 7.0;
    g.add(fin);

    return ring;
  });

  // 11. Building 11: NAIT (Massive satellite assembly & test hall + NW annex + L-shaped turquoise pool)
  addBuilding(BUILDINGS[10], (g) => {
    const ring = addPlinthAndSelectionRing(g, 26, 22, 11);
    const winMat = makeWindowMat(textures, 0xf1f5f9, 5, 2);
    nightEmissiveMaterials.push(winMat);

    // Massive High-Bay Cleanroom Hall
    const highBay = new THREE.Mesh(new THREE.BoxGeometry(21.0, 8.2, 14.5), winMat);
    highBay.position.set(1.2, 4.3, 2.0);
    g.add(highBay);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.6, 15.4), silverRoof);
    roof.position.set(1.2, 8.7, 2.0);
    g.add(roof);

    // Standing-seam roof ribs
    for (let x = -8; x <= 10; x += 3) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 15.2), whiteWall);
      rib.position.set(x, 9.08, 2.0);
      g.add(rib);
    }

    // Northwest angled annex wing
    const annex = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.0, 7.6), whiteWall);
    annex.position.set(-9.5, 2.65, -2.5);
    annex.rotation.y = 0.28;
    g.add(annex);

    const annexRoof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.4, 8.0), silverRoof);
    annexRoof.position.set(-9.5, 5.3, -2.5);
    annexRoof.rotation.y = 0.28;
    g.add(annexRoof);

    // Signature Turquoise L-Shaped Reflecting/Cooling Pool on North side
    const poolMat = new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      roughness: 0.12,
      metalness: 0.1,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      emissive: new THREE.Color(0x0891b2),
      emissiveIntensity: 0.08,
    });
    const poolBorderMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });

    const poolWallN = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.35, 4.6), poolBorderMat);
    poolWallN.position.set(2.0, 0.2, -7.8);
    g.add(poolWallN);
    const poolWaterN = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.38, 3.6), poolMat);
    poolWaterN.position.set(2.0, 0.23, -7.8);
    g.add(poolWaterN);

    const poolWallW = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 6.2), poolBorderMat);
    poolWallW.position.set(-3.6, 0.2, -4.6);
    g.add(poolWallW);
    const poolWaterW = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.38, 5.4), poolMat);
    poolWaterW.position.set(-3.6, 0.23, -4.6);
    g.add(poolWaterW);

    return ring;
  });

  return {
    group: rootGroup,
    buildingGroups,
    clickableMeshes,
    nightEmissiveMaterials,
    selectionRings,
  };
}
