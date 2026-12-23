export type Language = 'th' | 'en' | 'zh';

export type ZoneId = 'A' | 'B' | 'C' | 'D' | 'E';

export type CameraMode = 'birdseye' | 'top' | 'ground';

export type BasemapMode = 'satellite' | 'light' | 'cartoon';

export interface GistdaProjectMeta {
  ok: boolean;
  projectId: string;
  basemap: 'satellite' | 'light';
  viewState: {
    latitude: number;
    longitude: number;
    zoom: number;
    pitch: number;
    bearing: number;
  } | null;
  layers: {
    id: string;
    name: string;
    visible: boolean;
    serviceType?: string;
  }[];
  source: string;
}

export interface BuildingInfo {
  id: number; // 1 to 11
  nameTh: string;
  nameEn: string;
  shortName: string;
  zones: ZoneId[];
  position: [number, number]; // [x, z] in 3D world units (1 unit ≈ 3 meters approx, reference model)
  rotationY: number; // radians
  labelHeight: number;
  cameraOffset: [number, number, number]; // ideal offset when zooming to this building
  groundViewPos: [number, number, number]; // eye-level viewpoint near entrance
  floorsNote: string;
  architectureNote: string;
  zoneSummary: string;
  modelStatus: 'อ้างอิงภาพถ่ายทางอากาศ' | 'อ้างอิงภาพถ่ายสถานที่จริง' | 'แบบจำลองอ้างอิงเบื้องต้น';
  routeNodeId: string;
}

export interface ZoneInfo {
  id: ZoneId;
  nameTh: string;
  nameEn: string;
  color: string;
  description: string;
  buildingIds: number[];
  polygon: [number, number][];
}

export interface RoadNode {
  id: string;
  labelTh: string;
  position: [number, number]; // [x, z]
  landmarkNote?: string;
}

export interface RoadEdge {
  from: string;
  to: string;
  roadNameTh: string;
  category: 'entrance' | 'main' | 'west' | 'east' | 'south' | 'connector';
  verified: boolean;
  waypoints?: [number, number][]; // intermediate curve points [x, z]
}

export interface RouteStep {
  nodeId: string;
  instructionTh: string;
  landmarkTh?: string;
  roadNameTh: string;
  verified: boolean;
}

export interface ComputedRoute {
  fromId: string;
  toId: string;
  points: [number, number][]; // dense polyline in [x, z]
  steps: RouteStep[];
  turnMarkers: { position: [number, number]; label: string }[];
  hasUnverifiedSegment: boolean;
}

export interface LayerVisibility {
  showNumbers: boolean;
  showLabels: boolean;
  showBoundary: boolean;
  showRoads: boolean;
  activeZones: Record<ZoneId, boolean>;
}

export type LocationMessageKey = 'unavailable' | 'requesting' | 'inside' | 'outside' | 'denied';

export interface UserLocationState {
  status: 'idle' | 'requesting' | 'inside' | 'outside' | 'denied' | 'unavailable';
  worldPos?: [number, number];
  messageKey?: LocationMessageKey;
  messageTh?: string;
}
