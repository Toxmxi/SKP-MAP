import {
  getBuildingText,
  getNodeLabel,
  getNodeLandmark,
  getRoadName,
  UI_TEXT,
} from '../i18n/translations';
import {
  BuildingInfo,
  ComputedRoute,
  Language,
  RoadEdge,
  RoadNode,
  RouteStep,
  ZoneId,
  ZoneInfo,
} from '../types/map';

export const SKP_BOUNDARY_POLYGON: [number, number][] = [
  [-60, -78],
  [-12, -88],
  [22, -72],
  [66, -50],
  [78, -24],
  [70, 18],
  [60, 62],
  [36, 72],
  [-8, 77],
  [-55, 78],
  [-88, 77],
  [-90, 56],
  [-74, 6],
  [-63, -46],
  [-60, -78],
];

export const BUILDINGS: BuildingInfo[] = [
  {
    id: 1,
    nameTh: 'อาคาร Visionarium',
    nameEn: 'Visionarium Building',
    shortName: '1. Visionarium',
    zones: ['C'],
    position: [-23, -31],
    rotationY: -0.22,
    labelHeight: 11.5,
    cameraOffset: [-12, 16, -24],
    groundViewPos: [-23, 2.5, -49],
    floorsNote: '2–3 ชั้น พร้อมซุ้มกันสาดคางหมู บันไดกว้าง และฟุตบาทยาวหน้าอาคาร',
    architectureNote:
      'โดดเด่นด้วยโดมทรงกลมเกร็ดเรขาคณิตบนตัวอาคารกระจกโค้ง ซุ้มกันสาดยื่นทรงสี่เหลี่ยมคางหมูขนาดใหญ่เหนือบันไดกว้างและฟุตบาทริมวงเวียนน้ำพุใหญ่ พร้อมปีกโถงนิทรรศการติดแผงโซลาร์เซลล์ 2 แนว และปีกหลังคาโค้งสีเงินทางตะวันออก',
    zoneSummary: 'Zone C (โซนตะวันตกค่อนไปทางเหนือ ริมวงเวียนน้ำพุใหญ่และอาคารจอดรถโซลาร์เซลล์)',
    modelStatus: 'อ้างอิงภาพถ่ายทางอากาศ',
    routeNodeId: 'bldg_1',
  },
  {
    id: 2,
    nameTh: 'อาคารสถานีดาวเทียม THEOS',
    nameEn: 'THEOS Satellite Station Building',
    shortName: '2. สถานีดาวเทียม THEOS',
    zones: ['C'],
    position: [-22, -13],
    rotationY: -0.05,
    labelHeight: 10.5,
    cameraOffset: [-20, 22, 26],
    groundViewPos: [-34, 2.2, -5],
    floorsNote: '2 ชั้น พร้อมอาคารปีกทิศใต้',
    architectureNote:
      'อาคารปฏิบัติการหลักทรงสี่เหลี่ยมผืนผ้าแนวตะวันออก-ตะวันตก หลังคาติดตั้งแผงโซลาร์เซลล์ขนาดใหญ่ 2 แถวยาว เชื่อมต่อกับอาคารส่วนต่อขยายทางทิศใต้',
    zoneSummary: 'Zone C (โซนตะวันตก อยู่ถัดจากอาคาร 1 และเชื่อมถนนไปยังอาคาร 5)',
    modelStatus: 'อ้างอิงภาพถ่ายทางอากาศ',
    routeNodeId: 'bldg_2',
  },
  {
    id: 3,
    nameTh: 'อาคารศูนย์ภูมิสารสนเทศสิรินธร (สภ.)',
    nameEn: 'Sirindhorn Center for Geo-Informatics (SCGI)',
    shortName: '3. ศูนย์ภูมิสารสนเทศฯ (สภ.)',
    zones: ['A'],
    position: [12, -46],
    rotationY: -0.30,
    labelHeight: 11.5,
    cameraOffset: [12, 24, 30],
    groundViewPos: [9, 2.2, -35],
    floorsNote: '2–3 ชั้น (แบบมีคอร์ทยาร์ดกลางอาคารและโถงเฉลียงเสาขาวด้านหน้า)',
    architectureNote:
      'อาคารสี่เหลี่ยมล้อมคอร์ทยาร์ดสีเขียวตรงกลาง โดดเด่นด้วยด้านหน้าโถงเฉลียงเสาขาวโปร่งพร้อมป้ายโครงเหล็กสีน้ำตาลบรอนซ์ทรงคางหมูประดับตราสัญลักษณ์ และบันไดกว้างคู่ขนาบด้วยกระบะพุ่มไม้ดัดลาดเอียงและไม้ดอกประดับ',
    zoneSummary: 'Zone A (โซนด้านหน้า ทิศเหนือ ใกล้ถนนสายหลักและวงเวียน)',
    modelStatus: 'อ้างอิงภาพถ่ายทางอากาศ',
    routeNodeId: 'bldg_3',
  },
  {
    id: 4,
    nameTh: 'อาคาร Space Inspirium (SI)',
    nameEn: 'Space Inspirium (SI)',
    shortName: '4. Space Inspirium (SI)',
    zones: ['A', 'D'],
    position: [43, -31],
    rotationY: -1.91,
    labelHeight: 12.2,
    cameraOffset: [-22, 16, -8],
    groundViewPos: [30, 2.5, -28],
    floorsNote: '2–3 ชั้น พร้อมซุ้มหุ่นนักบินอวกาศและโมดูลสถานีอวกาศ ISS',
    architectureNote:
      'อาคารเมทัลชีทสีขาวลอนตั้งพร้อมมุขกระจกมุมอาคารฝั่งซ้าย โดดเด่นด้วยซุ้มโค้งทางเข้าขนาดใหญ่พร้อมประติมากรรมนักบินอวกาศหน้ากากทองและลานบันไดฝั่งขวา เชื่อมต่อทางเดินหลังคาโค้งสีเงินเลี้ยวเข้าด้านข้างตึก และแบบจำลองโมดูลแอร์ล็อกสถานีอวกาศนานาชาติ (ISS) ทรงกระบอกด้านหลังตึกฝั่งขวา',
    zoneSummary: 'Zone A & D (โซนด้านหน้าฝั่งตะวันออกค่อนไปทางเหนือ)',
    modelStatus: 'อ้างอิงภาพถ่ายทางอากาศ',
    routeNodeId: 'bldg_4',
  },
  {
    id: 5,
    nameTh: 'อาคาร Green Office',
    nameEn: 'Green Office Building',
    shortName: '5. Green Office',
    zones: ['B', 'C'],
    position: [-14, 8],
    rotationY: -0.06,
    labelHeight: 9.5,
    cameraOffset: [-14, 18, 22],
    groundViewPos: [-4, 2.2, 16],
    floorsNote: '2 ชั้น (อาคารสำนักงานประหยัดพลังงาน)',
    architectureNote:
      'อาคารสำนักงานเชิงนิเวศขนาดกะทัดรัดรายล้อมด้วยแนวต้นไม้และสวนหย่อม มีซุ้มทางเชื่อมและป้อมควบคุมเส้นทางติดถนนสายกลางฝั่งตะวันออก',
    zoneSummary: 'Zone B & C (โซนกลางค่อนไปทางตะวันตก เชื่อมกลุ่มอาคารเหนือ-ใต้)',
    modelStatus: 'อ้างอิงภาพถ่ายทางอากาศ',
    routeNodeId: 'bldg_5',
  },
  {
    id: 6,
    nameTh: 'อาคาร Vertical View',
    nameEn: 'Vertical View Building',
    shortName: '6. Vertical View',
    zones: ['C', 'E'],
    position: [-47, 56],
    rotationY: 0.0,
    labelHeight: 9.5,
    cameraOffset: [-12, 18, 22],
    groundViewPos: [-45, 2.2, 66],
    floorsNote: '2–3 ชั้น (หอพักแนวระเบียงอิฐส้มและโถงเทาเข้มด้านหน้า)',
    architectureNote:
      'อาคารหอพัก Vertical View 2 ชั้นโดดเด่นด้วยแนวเสาระเบียงอิฐส้มสลับคานพื้นสีเทาขาวและหลังคาทรงจั่วสีเทาเข้ม ขนาบด้วยหอโถงรับรอง 3 ชั้นสีเทาอมเขียวพร้อมป้าย Vertical View ระเบียงยื่นกันสาดปูนหนากับจานรับสัญญาณบนหลังคา และลานจอดรถหน้าอาคาร',
    zoneSummary: 'Zone C & E (โซนตะวันตกช่วงล่าง ใกล้อาคาร 7 และสระน้ำสวนพฤกษศาสตร์)',
    modelStatus: 'อ้างอิงภาพถ่ายสถานที่จริง',
    routeNodeId: 'bldg_6',
  },
  {
    id: 7,
    nameTh: 'อาคาร Vertex View',
    nameEn: 'Vertex View Building',
    shortName: '7. Vertex View',
    zones: ['C', 'E'],
    position: [-28.5, 60.5],
    rotationY: 0.0,
    labelHeight: 11.2,
    cameraOffset: [4, 18, 24],
    groundViewPos: [-22, 2.2, 72],
    floorsNote: '3–4 ชั้น (อาคารรูปตัว L ชั้นบนสีขาวครีม ชั้น 2 สีแดงอิฐ)',
    architectureNote:
      'อาคารหอพัก Vertex View รูปตัว L สูง 4 ชั้นลดระดับ 3 ชั้นที่ปลายปีก หลังคาปั้นหยากระเบื้องสีน้ำตาลอิฐ ผนังชั้น 3–4 สีขาวครีม ชั้น 2 สีแดงอิฐ และชั้น 1 แต่งเมทัลชีทสีเงินสลับโถงเสาสีขาว โดดเด่นด้วยกันสาดโค้งสีดำเสาสเตนเลสและวงเวียนน้ำพุบ่อสีน้ำเงินด้านหน้าอาคาร',
    zoneSummary: 'Zone C & E (โซนตะวันตกช่วงล่าง เชื่อมลานจอดรถและวงเวียนบ่อน้ำสีน้ำเงินกับอาคาร 8)',
    modelStatus: 'อ้างอิงภาพถ่ายสถานที่จริง',
    routeNodeId: 'bldg_7',
  },
  {
    id: 8,
    nameTh: 'อาคาร Horizon',
    nameEn: 'Horizon Building',
    shortName: '8. Horizon',
    zones: ['C', 'E'],
    position: [-12.2, 62.5],
    rotationY: -Math.PI / 2,
    labelHeight: 11.4,
    cameraOffset: [-14, 18, 18],
    groundViewPos: [-22, 2.2, 66],
    floorsNote: '4 ชั้น (ซุ้มโครงขาวสูงระดับ 4 ชั้นและผนังส้มอิฐแต่งระแนงขาว)',
    architectureNote:
      'อาคารหอพัก Horizon สูง 4 ชั้นโทนสีส้มอิฐตัดโครงเสาคานสีขาว พร้อมครีบกันสาดระแนงสีขาวยื่นรอบมุมทุกชั้น โดดเด่นด้วยซุ้มประตูเฟรมสูงสีขาวและบันไดกว้างขึ้นสู่โถงกระจก โรงจอดรถมอเตอร์ไซค์ และลานจอดรถเชื่อมสู่วงเวียนบ่อน้ำหน้าอาคาร Vertex View',
    zoneSummary: 'Zone C & E (โซนด้านใต้ค่อนไปทางกึ่งกลาง เชื่อมลานจอดรถกับอาคาร Vertex View)',
    modelStatus: 'อ้างอิงภาพถ่ายสถานที่จริง',
    routeNodeId: 'bldg_8',
  },
  {
    id: 9,
    nameTh: 'อาคารที่จอดรถและสันทนาการ',
    nameEn: 'Parking & Recreation Building',
    shortName: '9. ที่จอดรถและสันทนาการ',
    zones: ['C', 'E'],
    position: [-76, 65],
    rotationY: 0.0,
    labelHeight: 8.5,
    cameraOffset: [-12, 18, 22],
    groundViewPos: [-68, 2.2, 74],
    floorsNote: '1–2 ชั้น (แบบจำลองอ้างอิงเบื้องต้น)',
    architectureNote:
      'กลุ่มอาคาร 2 หลังคู่บริเวณมุมตะวันตกเฉียงใต้ของโครงการ พร้อมลานจอดรถและสระน้ำขนาดเล็กด้านข้าง ติดแนวถนนและรั้วด้านใต้',
    zoneSummary: 'Zone C & E (มุมล่างซ้ายของพื้นที่โครงการ ใกล้ถนนด้านใต้)',
    modelStatus: 'แบบจำลองอ้างอิงเบื้องต้น',
    routeNodeId: 'bldg_9',
  },
  {
    id: 10,
    nameTh: 'อาคาร Space Centarium',
    nameEn: 'Space Centarium Building',
    shortName: '10. Space Centarium',
    zones: ['B', 'D', 'E'],
    position: [35, 39],
    rotationY: 0.25,
    labelHeight: 12.0,
    cameraOffset: [18, 24, 28],
    groundViewPos: [20, 2.2, 34],
    floorsNote: '2–3 ชั้น (ทรงสามเหลี่ยมล้ำสมัย)',
    architectureNote:
      'อาคารสถาปัตยกรรมรูปทรงสามเหลี่ยมหัวลูกศรสีขาวสะดุดตา หลังคาเอียงลาดซ้อนชั้นและผนังกระจก ขนาบด้วยถนนโค้งรับส่งขนาดใหญ่ทางฝั่งตะวันตก',
    zoneSummary: 'Zone B, D & E (โซนตะวันออกช่วงกลางค่อนไปทางใต้ ใกล้อาคาร 11)',
    modelStatus: 'อ้างอิงภาพถ่ายทางอากาศ',
    routeNodeId: 'bldg_10',
  },
  {
    id: 11,
    nameTh: 'อาคารประกอบและทดสอบดาวเทียม (NAIT)',
    nameEn: 'National Assembly, Integration & Testing Center (NAIT)',
    shortName: '11. ประกอบ/ทดสอบดาวเทียม (NAIT)',
    zones: ['B', 'D', 'E'],
    position: [12, 51],
    rotationY: 0.10,
    labelHeight: 13.0,
    cameraOffset: [0, 26, 32],
    groundViewPos: [2, 2.2, 34],
    floorsNote: 'โถงประกอบดาวเทียมเพดานสูง (High-Bay Cleanroom)',
    architectureNote:
      'อาคารขนาดใหญ่พิเศษหลังคาเมทัลชีทสีขาวเงิน พร้อมปีกอาคารด้านตะวันตกเฉียงเหนือ และสระน้ำสีฟ้าเทอร์ควอยซ์รูปตัว L ทอดตัวอยู่ทางด้านเหนือของอาคาร',
    zoneSummary: 'Zone B, D & E (ช่วงล่างค่อนไปทางกึ่งกลาง เป็นอาคารเด่นที่สุดในโซนใต้)',
    modelStatus: 'อ้างอิงภาพถ่ายทางอากาศ',
    routeNodeId: 'bldg_11',
  },
];

export const ZONES: ZoneInfo[] = [
  {
    id: 'A',
    nameTh: 'Zone A: โซนด้านหน้า (North Zone)',
    nameEn: 'North Zone',
    color: '#0ea5e9',
    description: 'ครอบคลุมพื้นที่ทางเข้าด้านเหนือ วงเวียนด้านหน้า อาคาร 3 (สภ.) และอาคาร 4 (SI)',
    buildingIds: [3, 4],
    polygon: [
      [-50, -78],
      [62, -52],
      [60, -18],
      [-45, -35],
    ],
  },
  {
    id: 'B',
    nameTh: 'Zone B: โซนกลาง (Central Zone)',
    nameEn: 'Central Zone',
    color: '#10b981',
    description: 'พื้นที่เชื่อมต่อส่วนกลาง อาคาร 5 (Green Office), อาคาร 10 (Space Centarium) และอาคาร 11 (NAIT)',
    buildingIds: [5, 10, 11],
    polygon: [
      [-26, -3],
      [56, 2],
      [54, 62],
      [-22, 62],
    ],
  },
  {
    id: 'C',
    nameTh: 'Zone C: โซนตะวันตก (West Zone)',
    nameEn: 'West Zone',
    color: '#f59e0b',
    description: 'กลุ่มอาคารฝั่งตะวันตก 1, 2, 5, 6, 7, 8 และ 9 รวมถึงลานจอดรถโซลาร์เซลล์และสวนพฤกษศาสตร์',
    buildingIds: [1, 2, 5, 6, 7, 8, 9],
    polygon: [
      [-64, -44],
      [-4, -40],
      [-5, 76],
      [-88, 76],
    ],
  },
  {
    id: 'D',
    nameTh: 'Zone D: โซนตะวันออก (East Zone)',
    nameEn: 'East Zone',
    color: '#8b5cf6',
    description: 'ฝั่งตะวันออกประกอบด้วยอาคาร 4 (SI), ลานเปิดโล่งฝั่งตะวันออก, อาคาร 10 และอาคาร 11',
    buildingIds: [4, 10, 11],
    polygon: [
      [4, -44],
      [76, -24],
      [62, 64],
      [2, 66],
    ],
  },
  {
    id: 'E',
    nameTh: 'Zone E: โซนด้านหลัง (South Zone)',
    nameEn: 'South Zone',
    color: '#ef4444',
    description: 'กลุ่มอาคารด้านใต้ (6, 7, 8, 9, 10, 11) ถนนแนวรั้วด้านทิศใต้ และประตูทางเข้าฝั่งถนนสุขุมวิท',
    buildingIds: [6, 7, 8, 9, 10, 11],
    polygon: [
      [-88, 42],
      [62, 34],
      [58, 74],
      [-88, 77],
    ],
  },
];

// Accurate road graph based on Aerial Orthophoto (Image 1) and SKP Plan (Image 3)
export const ROAD_NODES: Record<string, RoadNode> = {
  north_gate: {
    id: 'north_gate',
    labelTh: 'ประตู 1 (ทางเข้า) / ประตู 2 (ทางออก)',
    position: [-12, -87],
    landmarkNote: 'ถนนแบ่งเลนเข้าประตู 1 และออกประตู 2 คั่นด้วยเกาะกลางพุ่มไม้ดัดโค้งรูปตัว S และแนวต้นปาล์ม',
  },
  roundabout: {
    id: 'roundabout',
    labelTh: 'วงเวียนน้ำพุใหญ่ (ฝั่งเหนือ)',
    position: [-20, -66],
    landmarkNote: 'จุดเชื่อมถนนประตู 1/2 ผ่านเกาะเสาธงและสวนหย่อมดอกเข็มสีเหลืองเข้าสู่วงเวียนน้ำพุ',
  },
  roundabout_e: {
    id: 'roundabout_e',
    labelTh: 'แยกแรกวงเวียน (ฝั่งตะวันออก)',
    position: [-11.8, -55],
    landmarkNote: 'แยกแรกทางด้านซ้ายเมื่อเข้าวงเวียน มุ่งหน้าสู่อาคารศูนย์ภูมิสารสนเทศสิรินธร (สภ.)',
  },
  bldg_1: {
    id: 'bldg_1',
    labelTh: 'หน้าอาคาร 1 (Visionarium)',
    position: [-22.5, -45.8],
    landmarkNote: 'ริมถนนวงเวียนหน้าฟุตบาทและบันไดทางขึ้นสู่อาคาร Visionarium',
  },
  roundabout_w: {
    id: 'roundabout_w',
    labelTh: 'วงเวียนน้ำพุใหญ่ (ฝั่งตะวันตก)',
    position: [-32.2, -55],
    landmarkNote: 'ทางโค้งเลี้ยวซ้ายออกจากวงเวียนสู่อาคารจอดรถโซลาร์เซลล์และถนนเชื่อมประตู 3',
  },
  west_loop_n: {
    id: 'west_loop_n',
    labelTh: 'ทางแยกข้างอาคารจอดรถโซลาร์เซลล์',
    position: [-48.5, -44],
    landmarkNote: 'หัวถนนด้านข้างอาคารจอดรถโซลาร์เซลล์ (เชื่อมจากวงเวียนใหญ่)',
  },
  gate3_jct: {
    id: 'gate3_jct',
    labelTh: 'หัวถนนอาคารจอดรถโซลาร์เซลล์',
    position: [-48.5, -35.5],
    landmarkNote: 'จุดแยกเข้าอาคารจอดรถโซลาร์เซลล์และถนนวงนอกฝั่งตะวันตก',
  },
  carport_mid: {
    id: 'carport_mid',
    labelTh: 'ถนนบริการหน้าอาคารจอดรถ (ช่วงกลาง)',
    position: [-50.5, -25.5],
    landmarkNote: 'แนวถนนขนานอาคารจอดรถโซลาร์เซลล์ฝั่งตะวันตก',
  },
  carport_sw: {
    id: 'carport_sw',
    labelTh: 'หัวมุมใต้อาคารจอดรถโซลาร์เซลล์',
    position: [-52.0, -14.5],
    landmarkNote: 'ทางเชื่อมระหว่างอาคารจอดรถโซลาร์เซลล์กับถนนสายหลักฝั่งตะวันตก',
  },
  west_outer_nw: {
    id: 'west_outer_nw',
    labelTh: 'โค้งถนนสายตะวันตก (ฝั่งเหนือ)',
    position: [-59, -35],
    landmarkNote: 'แนวถนนสายตะวันตกที่ขยับออกเลียบแนวต้นไม้ฝั่งตะวันตก',
  },
  west_outer_mid: {
    id: 'west_outer_mid',
    labelTh: 'ถนนสายตะวันตก (ช่วงกลางอาคารจอดรถ)',
    position: [-59, -25],
    landmarkNote: 'จุดเชื่อมถนนสายตะวันตกกับซอยกลางอาคารจอดรถโซลาร์เซลล์',
  },
  west_outer_sw: {
    id: 'west_outer_sw',
    labelTh: 'สามแยกถนนสายตะวันตก (ช่วงใต้อาคารจอดรถ)',
    position: [-59, -12],
    landmarkNote: 'จุดบรรจบทางออกใต้อาคารจอดรถโซลาร์เซลล์กับถนนสายตะวันตก',
  },
  west_avenue_jct: {
    id: 'west_avenue_jct',
    labelTh: 'สี่แยกประตู 3 – ถนนสายตะวันตก',
    position: [-59, -2],
    landmarkNote: 'จุดตัดถนนสายตะวันตกเชื่อมประตู 3 อาคารจอดรถ อาคาร THEOS และสวนฝั่งใต้',
  },
  gate_3: {
    id: 'gate_3',
    labelTh: 'ประตู 3 (ทางออกด้านตะวันตก)',
    position: [-72.9, -2],
    landmarkNote: 'ถนนเชื่อมต่อไปประตู 3 ด้านทิศตะวันตก (แนวทิศใต้อาคารจอดรถ)',
  },
  west_cross_jct: {
    id: 'west_cross_jct',
    labelTh: 'สามแยกถนนหน้า THEOS – ประตู 3',
    position: [-35, -2],
    landmarkNote: 'แนวถนนหน้าอาคาร THEOS มุ่งสู่ประตู 3 และอาคาร Green Office',
  },
  bldg_2: {
    id: 'bldg_2',
    labelTh: 'อาคาร 2 (สถานีดาวเทียม THEOS)',
    position: [-26, -1],
    landmarkNote: 'ถนนด้านหน้าอาคารสถานีดาวเทียม THEOS',
  },
  central_5_jct: {
    id: 'central_5_jct',
    labelTh: 'แยกถนนสายกลาง – หน้าอาคาร 5 (Green Office)',
    position: [-0.8, 5],
    landmarkNote: 'จุดตัดถนนสายกลางแนวเหนือ–ใต้บริเวณซุ้มประตูฝั่งตะวันออกอาคาร Green Office',
  },
  bldg_5: {
    id: 'bldg_5',
    labelTh: 'อาคาร 5 (Green Office)',
    position: [-14, 2],
    landmarkNote: 'ถนนหน้าอาคาร Green Office',
  },
  central_north_jct: {
    id: 'central_north_jct',
    labelTh: 'ทางแยกสายกลางด้านเหนือ',
    position: [-3, -38],
    landmarkNote: 'จุดเชื่อมระหว่างวงเวียน ถนนสายกลางแนวเหนือ–ใต้ และอาคารศูนย์ภูมิสารสนเทศสิรินธร (สภ.)',
  },
  bldg_3: {
    id: 'bldg_3',
    labelTh: 'อาคาร 3 (ศูนย์ภูมิสารสนเทศฯ สภ.)',
    position: [12, -37],
    landmarkNote: 'ด้านหน้าอาคารศูนย์ภูมิสารสนเทศสิรินธร (สภ.)',
  },
  east_3_4_jct: {
    id: 'east_3_4_jct',
    labelTh: 'ทางเชื่อมฝั่งตะวันออก (อาคาร 3–4)',
    position: [21, -31],
    landmarkNote: 'ทางโค้งเชื่อมจากอาคาร 3 สู่สามแยกหน้าอาคาร Space Inspirium (SI)',
  },
  east_4_jct: {
    id: 'east_4_jct',
    labelTh: 'สามแยกหน้าอาคาร 4 (SI)',
    position: [27.5, -28],
    landmarkNote: 'จุดแยกถนนหน้าอาคาร Space Inspirium เชื่อมเส้นทางผ่านหน้าตึกและด้านข้างตึก',
  },
  si_front_n: {
    id: 'si_front_n',
    labelTh: 'ถนนหน้าอาคาร 4 (SI) ฝั่งเหนือ',
    position: [35.0, -46.5],
    landmarkNote: 'แนวถนนตลอดด้านหน้าโถงทางเข้าอาคาร Space Inspirium (ฝั่งเหนือ)',
  },
  east_4_loop: {
    id: 'east_4_loop',
    labelTh: 'ถนนด้านข้างอาคาร 4 (SI)',
    position: [36.5, -15.5],
    landmarkNote: 'แนวถนนผ่านด้านข้างอาคาร Space Inspirium ฝั่งโมดูลสถานีอวกาศ ISS',
  },
  si_side_e: {
    id: 'si_side_e',
    labelTh: 'สุดถนนด้านข้างอาคาร 4 (SI)',
    position: [48.5, -12.5],
    landmarkNote: 'ปลายถนนด้านข้างฝั่งตะวันออกของอาคาร Space Inspirium',
  },
  bldg_4: {
    id: 'bldg_4',
    labelTh: 'อาคาร 4 (Space Inspirium)',
    position: [31.5, -35.5],
    landmarkNote: 'ถนนหน้าซุ้มประตูโค้งและหุ่นนักบินอวกาศ อาคาร Space Inspirium (SI)',
  },
  central_east_jct: {
    id: 'central_east_jct',
    labelTh: 'ทางโค้งพื้นที่ส่วนกลางฝั่งตะวันออก',
    position: [16, 7.5],
    landmarkNote: 'ช่วงถนนโค้งจากแยกอาคาร Green Office มุ่งสู่อาคาร Space Centarium และอาคาร NAIT',
  },
  east_curve_n: {
    id: 'east_curve_n',
    labelTh: 'ถนนโค้งตะวันออก (หน้าอาคาร 10)',
    position: [26, 20],
    landmarkNote: 'ช่วงถนนโค้งกว้างด้านหน้าอาคาร Space Centarium',
  },
  bldg_10: {
    id: 'bldg_10',
    labelTh: 'อาคาร 10 (Space Centarium)',
    position: [28, 38],
    landmarkNote: 'ลานจอดและทางเข้าฝั่งตะวันตกของอาคาร Space Centarium',
  },
  bldg_11: {
    id: 'bldg_11',
    labelTh: 'อาคาร 11 (NAIT)',
    position: [21, 32],
    landmarkNote: 'ทางเข้าด้านเหนือใกล้สระน้ำสีฟ้าของอาคาร NAIT',
  },
  south_park_jct: {
    id: 'south_park_jct',
    labelTh: 'ถนนสายตะวันตก (ริมสวนพฤกษศาสตร์)',
    position: [-59, 26],
    landmarkNote: 'แนวถนนตรงฝั่งตะวันตกเลียบสวนพฤกษศาสตร์และสระน้ำรูปตัว L',
  },
  west_6_loop_s: {
    id: 'west_6_loop_s',
    labelTh: 'ทางแยกข้างอาคาร 6 (Vertical View)',
    position: [-59, 64],
    landmarkNote: 'ทางแยกถนนสายตะวันตกเข้าสู่ทางวนด้านข้างอาคาร Vertical View และถนนด้านใต้',
  },
  south_west_jct: {
    id: 'south_west_jct',
    labelTh: 'หัวมุมถนนด้านใต้ฝั่งตะวันตก',
    position: [-59, 72],
    landmarkNote: 'จุดบรรจบถนนสายตะวันตกกับถนนแนวรั้วด้านทิศใต้',
  },
  south_east_6_jct: {
    id: 'south_east_6_jct',
    labelTh: 'ทางแยกระหว่างอาคาร 6–7',
    position: [-36, 72],
    landmarkNote: 'จุดเชื่อมถนนวนรอบอาคาร Vertical View เข้าสู่ถนนด้านทิศใต้',
  },
  south_central_jct: {
    id: 'south_central_jct',
    labelTh: 'แยกสายกลางฝั่งใต้ (ข้างอาคาร Horizon)',
    position: [-6.8, 73],
    landmarkNote: 'จุดบรรจบถนนสายกลางแนวเหนือ–ใต้กับถนนประตูทางเข้าด้านทิศใต้',
  },
  south_gate_road: {
    id: 'south_gate_road',
    labelTh: 'ถนนประตูทางเข้าด้านใต้ (ฝั่งสุขุมวิท)',
    position: [-5, 73],
    landmarkNote: 'ประตูทางเข้า GISTDA ฝั่งทิศใต้ (ติดถนนสุขุมวิท)',
  },
  bldg_8: {
    id: 'bldg_8',
    labelTh: 'อาคาร 8 (Horizon)',
    position: [-14, 73],
    landmarkNote: 'ด้านหน้าอาคาร Horizon ฝั่งถนนด้านใต้',
  },
  bldg_7: {
    id: 'bldg_7',
    labelTh: 'อาคาร 7 (Vertex View)',
    position: [-27, 73],
    landmarkNote: 'ปากทางเข้าลานวงกลมอาคาร Vertex View',
  },
  bldg_6: {
    id: 'bldg_6',
    labelTh: 'อาคาร 6 (Vertical View)',
    position: [-47, 72],
    landmarkNote: 'ด้านหน้าอาคาร Vertical View ฝั่งถนนด้านใต้',
  },
  bldg_9: {
    id: 'bldg_9',
    labelTh: 'อาคาร 9 (ที่จอดรถและสันทนาการ)',
    position: [-66, 73],
    landmarkNote: 'มุมล่างซ้าย ถนนหน้าอาคารที่จอดรถและสันทนาการ',
  },
};

export const ROAD_EDGES: RoadEdge[] = [
  // 7.1 North Entrance (Gate 1/2) & Circular Fountain Roundabout
  {
    from: 'north_gate',
    to: 'roundabout',
    roadNameTh: 'ถนนทางเข้าประตู 1 / ทางออกประตู 2',
    category: 'entrance',
    verified: true,
    waypoints: [[-16, -76]],
  },
  {
    from: 'roundabout',
    to: 'roundabout_e',
    roadNameTh: 'ถนนวงกลมรอบวงเวียนน้ำพุใหญ่',
    category: 'entrance',
    verified: true,
    waypoints: [[-14.5, -62.5]],
  },
  {
    from: 'roundabout_e',
    to: 'bldg_1',
    roadNameTh: 'ถนนวงกลมรอบวงเวียนผ่านหน้าอาคาร Visionarium',
    category: 'entrance',
    verified: true,
    waypoints: [[-14.8, -48.5]],
  },
  {
    from: 'bldg_1',
    to: 'roundabout_w',
    roadNameTh: 'ถนนวงกลมรอบวงเวียนน้ำพุใหญ่ (ฝั่งตะวันตก)',
    category: 'west',
    verified: true,
    waypoints: [[-29.5, -48.5]],
  },
  {
    from: 'roundabout_w',
    to: 'roundabout',
    roadNameTh: 'ถนนวงกลมรอบวงเวียนน้ำพุใหญ่ (ฝั่งตะวันตกเฉียงเหนือ)',
    category: 'entrance',
    verified: true,
    waypoints: [[-29.0, -62.8]],
  },
  {
    from: 'roundabout_e',
    to: 'central_north_jct',
    roadNameTh: 'ถนนแยกแรกสู่อาคารศูนย์ภูมิสารสนเทศสิรินธร (สภ.)',
    category: 'entrance',
    verified: true,
    waypoints: [[-8, -46]],
  },
  // 7.3 Shifted West Avenue, Solar Carport Loop, Gate 3 & Building 6 Bypass
  {
    from: 'roundabout_w',
    to: 'west_loop_n',
    roadNameTh: 'ถนนเลี้ยวซ้ายสู่อาคารจอดรถและถนนสายตะวันตก',
    category: 'west',
    verified: true,
    waypoints: [[-41, -52]],
  },
  {
    from: 'west_loop_n',
    to: 'gate3_jct',
    roadNameTh: 'ถนนหัวมุมอาคารจอดรถโซลาร์เซลล์',
    category: 'west',
    verified: true,
  },
  {
    from: 'gate3_jct',
    to: 'west_outer_nw',
    roadNameTh: 'ทางแยกเข้าถนนสายตะวันตก',
    category: 'west',
    verified: true,
  },
  {
    from: 'gate3_jct',
    to: 'carport_mid',
    roadNameTh: 'ถนนบริการอาคารจอดรถโซลาร์เซลล์ (ช่วงเหนือ)',
    category: 'connector',
    verified: true,
  },
  {
    from: 'carport_mid',
    to: 'carport_sw',
    roadNameTh: 'ถนนบริการอาคารจอดรถโซลาร์เซลล์ (ช่วงใต้)',
    category: 'connector',
    verified: true,
  },
  {
    from: 'carport_mid',
    to: 'west_outer_mid',
    roadNameTh: 'ทางเชื่อมกลางอาคารจอดรถ – ถนนสายตะวันตก',
    category: 'connector',
    verified: true,
  },
  {
    from: 'carport_sw',
    to: 'west_outer_sw',
    roadNameTh: 'ทางออกใต้อาคารจอดรถ – ถนนสายตะวันตก',
    category: 'connector',
    verified: true,
  },
  {
    from: 'west_outer_nw',
    to: 'west_outer_mid',
    roadNameTh: 'ถนนสายตะวันตก (ช่วงเหนืออาคารจอดรถ)',
    category: 'west',
    verified: true,
  },
  {
    from: 'west_outer_mid',
    to: 'west_outer_sw',
    roadNameTh: 'ถนนสายตะวันตก (ช่วงใต้อาคารจอดรถ)',
    category: 'west',
    verified: true,
  },
  {
    from: 'west_outer_sw',
    to: 'west_avenue_jct',
    roadNameTh: 'ถนนสายตะวันตกมุ่งหน้าสี่แยกประตู 3',
    category: 'west',
    verified: true,
  },
  {
    from: 'west_avenue_jct',
    to: 'gate_3',
    roadNameTh: 'ถนนเชื่อมต่อไปประตู 3',
    category: 'west',
    verified: true,
  },
  {
    from: 'west_avenue_jct',
    to: 'west_cross_jct',
    roadNameTh: 'ถนนขวางเชื่อมประตู 3 – อาคาร THEOS',
    category: 'main',
    verified: true,
  },
  {
    from: 'west_cross_jct',
    to: 'bldg_2',
    roadNameTh: 'ถนนหน้าอาคารสถานีดาวเทียม THEOS',
    category: 'main',
    verified: true,
  },
  {
    from: 'bldg_2',
    to: 'bldg_5',
    roadNameTh: 'ถนนเชื่อมอาคาร THEOS – Green Office',
    category: 'main',
    verified: true,
  },
  {
    from: 'bldg_5',
    to: 'central_5_jct',
    roadNameTh: 'ทางหน้าอาคาร Green Office สู่ถนนสายกลาง',
    category: 'main',
    verified: true,
    waypoints: [[-7, 2.5]],
  },
  {
    from: 'west_avenue_jct',
    to: 'south_park_jct',
    roadNameTh: 'ถนนสายตรงริมสวนพฤกษศาสตร์ฝั่งตะวันตก',
    category: 'west',
    verified: true,
  },
  {
    from: 'south_park_jct',
    to: 'west_6_loop_s',
    roadNameTh: 'ถนนสายตรงฝั่งตะวันตกเลียบสวนพฤกษศาสตร์',
    category: 'west',
    verified: true,
  },
  {
    from: 'west_6_loop_s',
    to: 'south_west_jct',
    roadNameTh: 'ถนนสายตะวันตกเชื่อมถนนด้านทิศใต้',
    category: 'west',
    verified: true,
  },
  {
    from: 'west_6_loop_s',
    to: 'south_east_6_jct',
    roadNameTh: 'ถนนวนรอบด้านข้างและด้านหลังอาคาร Vertical View',
    category: 'connector',
    verified: true,
    waypoints: [[-47, 64], [-37.5, 61]],
  },
  // 7.2 Central Straight N-S Spine & 7.4 East Roads (3, 4, 10, 11)
  {
    from: 'central_north_jct',
    to: 'bldg_3',
    roadNameTh: 'ถนนหน้าอาคาร 3 (สภ.)',
    category: 'east',
    verified: true,
  },
  {
    from: 'bldg_3',
    to: 'east_3_4_jct',
    roadNameTh: 'ถนนเชื่อมอาคาร 3–4',
    category: 'east',
    verified: true,
  },
  {
    from: 'east_3_4_jct',
    to: 'east_4_jct',
    roadNameTh: 'ถนนฝั่งตะวันออกเชื่อมหน้าอาคาร 4 (SI)',
    category: 'east',
    verified: true,
  },
  {
    from: 'east_4_jct',
    to: 'bldg_4',
    roadNameTh: 'ถนนผ่านด้านหน้าอาคาร Space Inspirium (SI)',
    category: 'east',
    verified: true,
  },
  {
    from: 'bldg_4',
    to: 'si_front_n',
    roadNameTh: 'ถนนหน้าอาคาร Space Inspirium (ช่วงเหนือ)',
    category: 'east',
    verified: true,
  },
  {
    from: 'east_4_jct',
    to: 'east_4_loop',
    roadNameTh: 'ถนนเลี้ยวผ่านด้านข้างอาคาร Space Inspirium (SI)',
    category: 'east',
    verified: true,
    waypoints: [[28.5, -19.5]],
  },
  {
    from: 'east_4_loop',
    to: 'si_side_e',
    roadNameTh: 'ถนนด้านข้างอาคาร Space Inspirium (ฝั่งโมดูล ISS)',
    category: 'east',
    verified: true,
  },
  {
    from: 'central_north_jct',
    to: 'central_5_jct',
    roadNameTh: 'ถนนสายกลางแนวเหนือ–ใต้ (ช่วงอาคาร 3 – Green Office)',
    category: 'main',
    verified: true,
    waypoints: [[-2.0, -17]],
  },
  {
    from: 'central_5_jct',
    to: 'south_central_jct',
    roadNameTh: 'ถนนสายกลางแนวเหนือ–ใต้ (ผ่านซุ้ม Green Office สู่อาคาร Horizon)',
    category: 'main',
    verified: true,
    waypoints: [[-1.5, 18], [-3.5, 42], [-5.8, 66]],
  },
  {
    from: 'central_5_jct',
    to: 'central_east_jct',
    roadNameTh: 'ถนนแยกพื้นที่ส่วนกลางฝั่งตะวันออก (ช่วงหน้าอาคาร 5)',
    category: 'main',
    verified: true,
    waypoints: [[8, 5.5]],
  },
  {
    from: 'central_east_jct',
    to: 'east_curve_n',
    roadNameTh: 'ถนนโค้งพื้นที่ส่วนกลางสู่อาคาร Space Centarium และ NAIT',
    category: 'main',
    verified: true,
    waypoints: [[23.5, 12.5]],
  },
  {
    from: 'east_curve_n',
    to: 'bldg_11',
    roadNameTh: 'ทางเข้าฝั่งตะวันออกอาคาร NAIT',
    category: 'east',
    verified: true,
  },
  {
    from: 'east_curve_n',
    to: 'bldg_10',
    roadNameTh: 'ถนนโค้งหน้าอาคาร Space Centarium',
    category: 'east',
    verified: true,
    waypoints: [[29, 28]],
  },
  {
    from: 'bldg_11',
    to: 'bldg_10',
    roadNameTh: 'ถนนเชื่อมอาคาร 10–11',
    category: 'connector',
    verified: true,
  },
  // South Perimeter Road (7.3 & 7.4)
  {
    from: 'bldg_9',
    to: 'south_west_jct',
    roadNameTh: 'ถนนแนวรั้วด้านทิศใต้ (ช่วงอาคาร 9)',
    category: 'south',
    verified: true,
  },
  {
    from: 'south_west_jct',
    to: 'bldg_6',
    roadNameTh: 'ถนนด้านทิศใต้ (หน้าอาคาร Vertical View)',
    category: 'south',
    verified: true,
  },
  {
    from: 'bldg_6',
    to: 'south_east_6_jct',
    roadNameTh: 'ถนนด้านทิศใต้ (ช่วงอาคาร 6–7)',
    category: 'south',
    verified: true,
  },
  {
    from: 'south_east_6_jct',
    to: 'bldg_7',
    roadNameTh: 'ถนนด้านทิศใต้ (หน้าอาคาร Vertex View)',
    category: 'south',
    verified: true,
  },
  {
    from: 'bldg_7',
    to: 'bldg_8',
    roadNameTh: 'ถนนด้านทิศใต้ (ช่วงอาคาร 7–8)',
    category: 'south',
    verified: true,
  },
  {
    from: 'bldg_8',
    to: 'south_central_jct',
    roadNameTh: 'ถนนด้านทิศใต้ (หน้าอาคาร Horizon)',
    category: 'south',
    verified: true,
  },
  {
    from: 'south_central_jct',
    to: 'south_gate_road',
    roadNameTh: 'ถนนประตูทางเข้าด้านใต้',
    category: 'south',
    verified: true,
  },
  {
    from: 'south_gate_road',
    to: 'bldg_10',
    roadNameTh: 'ทางเชื่อมประตูด้านใต้–อาคาร 10/11 (รอตรวจสอบเส้นทางเชื่อมภายใน)',
    category: 'south',
    verified: false,
    waypoints: [[20, 72], [33, 62]],
  },
];

export const ROUTE_LOCATIONS = [
  { id: 'north_gate', label: 'ประตู 1 (ทางเข้า) / ประตู 2 (ทางออกด้านเหนือ)' },
  { id: 'roundabout', label: 'วงเวียนน้ำพุใหญ่ด้านหน้าโครงการ' },
  { id: 'gate_3', label: 'ประตู 3 (ทางออกด้านตะวันตก)' },
  { id: 'south_gate_road', label: 'ประตูทางเข้าด้านใต้ (ฝั่งสุขุมวิท)' },
  ...BUILDINGS.map((b) => ({
    id: b.routeNodeId,
    label: `อาคาร ${b.id}: ${b.nameTh}`,
  })),
];

export function getRouteLocations(lang: Language): { id: string; label: string }[] {
  const t = UI_TEXT[lang];
  return [
    { id: 'north_gate', label: getNodeLabel('north_gate', lang, ROAD_NODES.north_gate.labelTh) },
    { id: 'roundabout', label: getNodeLabel('roundabout', lang, ROAD_NODES.roundabout.labelTh) },
    { id: 'gate_3', label: getNodeLabel('gate_3', lang, ROAD_NODES.gate_3.labelTh) },
    {
      id: 'south_gate_road',
      label: getNodeLabel('south_gate_road', lang, ROAD_NODES.south_gate_road.labelTh),
    },
    ...BUILDINGS.map((b) => ({
      id: b.routeNodeId,
      label: t.buildingPrefix(b.id, getBuildingText(b, lang).name),
    })),
  ];
}

function dist2D(a: [number, number], b: [number, number]): number {
  const dx = a[0] - b[0];
  const dz = a[1] - b[1];
  return Math.hypot(dx, dz);
}

function edgeLength(edge: RoadEdge): number {
  const pts: [number, number][] = [
    ROAD_NODES[edge.from].position,
    ...(edge.waypoints ?? []),
    ROAD_NODES[edge.to].position,
  ];
  let sum = 0;
  for (let i = 1; i < pts.length; i++) {
    sum += dist2D(pts[i - 1], pts[i]);
  }
  // Slightly penalize unverified connections unless strictly required
  return edge.verified ? sum : sum + 55;
}

function getTurnDirectionKey(
  prev: [number, number],
  curr: [number, number],
  next: [number, number],
): 'straight' | 'right' | 'left' {
  const v1x = curr[0] - prev[0];
  const v1z = curr[1] - prev[1];
  const v2x = next[0] - curr[0];
  const v2z = next[1] - curr[1];
  const cross = v1x * v2z - v1z * v2x;
  const dot = v1x * v2x + v1z * v2z;
  const angle = Math.atan2(cross, dot);
  if (Math.abs(angle) < 0.35) return 'straight';
  if (angle > 0) return 'right';
  return 'left';
}

export function computeRoute(
  fromId: string,
  toId: string,
  lang: Language = 'th',
): ComputedRoute | null {
  if (!ROAD_NODES[fromId] || !ROAD_NODES[toId] || fromId === toId) {
    return null;
  }

  // Build adjacency list
  const adj: Record<string, { neighbor: string; edge: RoadEdge; cost: number }[]> = {};
  for (const id of Object.keys(ROAD_NODES)) {
    adj[id] = [];
  }
  for (const edge of ROAD_EDGES) {
    const cost = edgeLength(edge);
    adj[edge.from].push({ neighbor: edge.to, edge, cost });
    adj[edge.to].push({ neighbor: edge.from, edge, cost });
  }

  // Dijkstra
  const dist: Record<string, number> = {};
  const prevNode: Record<string, string | null> = {};
  const prevEdge: Record<string, RoadEdge | null> = {};
  const unvisited = new Set(Object.keys(ROAD_NODES));

  for (const id of unvisited) {
    dist[id] = Infinity;
    prevNode[id] = null;
    prevEdge[id] = null;
  }
  dist[fromId] = 0;

  while (unvisited.size > 0) {
    let u: string | null = null;
    let best = Infinity;
    for (const id of unvisited) {
      if (dist[id] < best) {
        best = dist[id];
        u = id;
      }
    }
    if (!u || best === Infinity) break;
    if (u === toId) break;
    unvisited.delete(u);

    for (const { neighbor, edge, cost } of adj[u]) {
      if (!unvisited.has(neighbor)) continue;
      const alt = dist[u] + cost;
      if (alt < dist[neighbor]) {
        dist[neighbor] = alt;
        prevNode[neighbor] = u;
        prevEdge[neighbor] = edge;
      }
    }
  }

  if (dist[toId] === Infinity) return null;

  const nodePath: string[] = [];
  const edgePath: RoadEdge[] = [];
  let curr: string | null = toId;
  while (curr) {
    nodePath.unshift(curr);
    const e = prevEdge[curr];
    if (e) edgePath.unshift(e);
    curr = prevNode[curr];
  }

  // Build polyline points
  const points: [number, number][] = [];
  let hasUnverifiedSegment = false;

  for (let i = 0; i < edgePath.length; i++) {
    const e = edgePath[i];
    if (!e.verified) hasUnverifiedSegment = true;
    const fromNodeId = nodePath[i];
    const forward = e.from === fromNodeId;
    const wps = e.waypoints ? (forward ? e.waypoints : [...e.waypoints].reverse()) : [];

    if (i === 0) {
      points.push(ROAD_NODES[fromNodeId].position);
    }
    for (const wp of wps) {
      points.push(wp);
    }
    points.push(ROAD_NODES[nodePath[i + 1]].position);
  }

  // Build turn-by-turn security guard steps & turn markers
  const t = UI_TEXT[lang];
  const steps: RouteStep[] = [];
  const turnMarkers: { position: [number, number]; label: string }[] = [];

  const startNode = ROAD_NODES[nodePath[0]];
  const startLabel = getNodeLabel(startNode.id, lang, startNode.labelTh);
  steps.push({
    nodeId: nodePath[0],
    instructionTh: t.stepStart(startLabel),
    landmarkTh: getNodeLandmark(startNode.id, lang, startNode.landmarkNote),
    roadNameTh: edgePath[0] ? getRoadName(edgePath[0], lang) : '',
    verified: true,
  });

  for (let i = 1; i < nodePath.length - 1; i++) {
    const prevPos = ROAD_NODES[nodePath[i - 1]].position;
    const currPos = ROAD_NODES[nodePath[i]].position;
    const nextPos = ROAD_NODES[nodePath[i + 1]].position;
    const dirKey = getTurnDirectionKey(prevPos, currPos, nextPos);
    const dirLabel =
      dirKey === 'straight' ? t.turnStraight : dirKey === 'right' ? t.turnRight : t.turnLeft;
    const nextEdge = edgePath[i];
    const node = ROAD_NODES[nodePath[i]];
    const nextNode = ROAD_NODES[nodePath[i + 1]];
    const nodeLabel = getNodeLabel(node.id, lang, node.labelTh);
    const nextNodeLabel = getNodeLabel(nextNode.id, lang, nextNode.labelTh);
    const roadLabel = getRoadName(nextEdge, lang);

    const instruction = nextEdge.verified
      ? t.stepTurn(dirLabel, nodeLabel, roadLabel)
      : t.stepUnverified(nodeLabel, nextNodeLabel);

    steps.push({
      nodeId: node.id,
      instructionTh: instruction,
      landmarkTh: getNodeLandmark(node.id, lang, node.landmarkNote),
      roadNameTh: roadLabel,
      verified: nextEdge.verified,
    });

    if (dirKey !== 'straight') {
      turnMarkers.push({
        position: currPos,
        label: dirLabel,
      });
    }
  }

  const lastNode = ROAD_NODES[nodePath[nodePath.length - 1]];
  const lastEdge = edgePath[edgePath.length - 1];
  const lastLabel = getNodeLabel(lastNode.id, lang, lastNode.labelTh);
  steps.push({
    nodeId: lastNode.id,
    instructionTh: lastEdge.verified
      ? t.stepArrive(lastLabel)
      : t.stepArriveUnverified(lastLabel),
    landmarkTh: getNodeLandmark(lastNode.id, lang, lastNode.landmarkNote),
    roadNameTh: getRoadName(lastEdge, lang),
    verified: lastEdge.verified,
  });

  return {
    fromId,
    toId,
    points,
    steps,
    turnMarkers,
    hasUnverifiedSegment,
  };
}
