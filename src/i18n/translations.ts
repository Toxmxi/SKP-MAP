import { BuildingInfo, Language, LocationMessageKey, RoadEdge, ZoneId, ZoneInfo } from '../types/map';

export interface UiStrings {
  pageTitle: string;
  appTitle: string;
  appSubtitle: string;
  openMenuLabel: string;
  openMenuAria: string;
  collapseMenuTitle: string;
  sheetExpandAria: string;
  sheetShrinkAria: string;
  tabBuildings: string;
  tabRouting: string;
  tabLayers: string;
  searchPlaceholder: string;
  clearSearchAria: string;
  zoneAll: string;
  zoneLabel: (z: ZoneId) => string;
  noBuildingsFound: string;
  startLabel: string;
  destLabel: string;
  selectDestPlaceholder: string;
  clearRoute: string;
  quickRoutesHeading: string;
  securityInstructionsTitle: string;
  unverifiedWarning: string;
  landmarkPrefix: string;
  routingEmptyHint: string;
  basemapHeading: string;
  basemapSatellite: string;
  basemapLight: string;
  basemapCartoon3D: string;
  basemapCartoonShort: string;
  gistdaConnectedPrefix: string;
  mapLayersHeading: string;
  layerShowNumbers: string;
  layerShowLabels: string;
  layerShowBoundary: string;
  layerShowRoads: string;
  zonesHeading: string;
  enableAllZones: string;
  sidebarFooter: string;
  compassTitle: string;
  faceNorthTitle: string;
  compassLabel: string;
  timeHeading: string;
  timeSliderAria: string;
  periodMorning: string;
  periodDay: string;
  periodDusk: string;
  periodNight: string;
  presetDay: string;
  presetDusk: string;
  presetNight: string;
  cameraHeading: string;
  camBirdseye: string;
  camTop: string;
  camGround: string;
  zoomInTitle: string;
  zoomOutTitle: string;
  resetViewTitle: string;
  basemapUnavailableNote: string;
  controlsShowTitle: string;
  controlsHideTitle: string;
  basemapRightHeading: string;
  locSearching: string;
  locCurrent: string;
  locMessages: Record<LocationMessageKey, string>;
  modalCloseAria: string;
  modalAreaLabel: string;
  modalArchLabel: string;
  modalFloorsLabel: string;
  modalRouteHere: string;
  modalGroundView: string;
  webglLostTitle: string;
  webglLostDesc: string;
  allZonesOffBanner: string;
  turnStraight: string;
  turnRight: string;
  turnLeft: string;
  stepStart: (place: string) => string;
  stepTurn: (dir: string, place: string, road: string) => string;
  stepUnverified: (from: string, to: string) => string;
  stepArrive: (place: string) => string;
  stepArriveUnverified: (place: string) => string;
  buildingPrefix: (id: number, name: string) => string;
}

export const LANGUAGE_OPTIONS: { code: Language; label: string; ariaLabel: string }[] = [
  { code: 'th', label: 'TH', ariaLabel: 'ภาษาไทย' },
  { code: 'en', label: 'EN', ariaLabel: 'English' },
  { code: 'zh', label: '中文', ariaLabel: '中文' },
];

export const UI_TEXT: Record<Language, UiStrings> = {
  th: {
    pageTitle: 'SKP 3D Digital Twin Map — อุทยานรังสรรค์นวัตกรรมอวกาศ (GISTDA ศรีราชา)',
    appTitle: 'อุทยานรังสรรค์นวัตกรรมอวกาศ (SKP)',
    appSubtitle: 'GISTDA ต.ทุ่งสุขลา อ.ศรีราชา จ.ชลบุรี',
    openMenuLabel: 'เมนูอาคารและนำทาง',
    openMenuAria: 'เปิดเมนูสำรวจอาคาร SKP',
    collapseMenuTitle: 'พับเมนูด้านซ้าย',
    sheetExpandAria: 'ขยายเมนูเต็มจอ (ลากขึ้นหรือแตะ) · ลากลงเพื่อปิด',
    sheetShrinkAria: 'ย่อเมนู (แตะ) · ลากลงเพื่อปิด',
    tabBuildings: 'อาคาร 1–11',
    tabRouting: 'นำทาง / รปภ.',
    tabLayers: 'โซนและชั้นข้อมูล',
    searchPlaceholder: 'ค้นหาชื่ออาคาร หรือหมายเลข 1–11...',
    clearSearchAria: 'ล้างคำค้นหา',
    zoneAll: 'ทั้งหมด',
    zoneLabel: (z) => `Zone ${z}`,
    noBuildingsFound: 'ไม่พบอาคารที่ตรงกับคำค้นหา',
    startLabel: 'จุดเริ่มต้น (Start)',
    destLabel: 'จุดหมายปลายทาง (Destination)',
    selectDestPlaceholder: '-- เลือกจุดหมายปลายทาง --',
    clearRoute: 'ล้างเส้นทางที่แสดงอยู่',
    quickRoutesHeading: 'เส้นทางแนะนำภายในโครงการ',
    securityInstructionsTitle: 'คำอธิบายเส้นทางสำหรับเจ้าหน้าที่ รปภ.',
    unverifiedWarning:
      'หมายเหตุ: มีบางช่วงเชื่อมที่ระบุว่า “รอตรวจสอบข้อมูลเส้นทางจริง” จากการสำรวจภาคสนาม',
    landmarkPrefix: 'จุดสังเกต:',
    routingEmptyHint:
      'เลือกจุดเริ่มต้นและจุดหมายปลายทาง เพื่อแสดงเส้นทาง 3 มิติและคำแนะนำสำหรับเจ้าหน้าที่รักษาความปลอดภัย (อ้างอิงแนวถนนจากภาพถ่ายทางอากาศ)',
    basemapHeading: 'แผนที่ฐาน (3d.gistda.or.th Base Map)',
    basemapSatellite: 'Satellite',
    basemapLight: 'Light',
    basemapCartoon3D: '3D Cartoon',
    basemapCartoonShort: 'Cartoon',
    gistdaConnectedPrefix: 'เชื่อมต่อ 3d.gistda.or.th · พิกัดโครงการ',
    mapLayersHeading: 'ชั้นข้อมูลบนแผนที่ 3 มิติ',
    layerShowNumbers: 'หมายเลขอาคาร (1–11 สีส้ม)',
    layerShowLabels: 'ป้ายชื่ออาคาร (ภาษาไทย)',
    layerShowBoundary: 'แนวรั้วกั้นบริเวณพื้นที่',
    layerShowRoads: 'โครงข่ายถนน 3 มิติทับแผนที่ฐาน',
    zonesHeading: 'โซนพื้นที่ (Zone A–E)',
    enableAllZones: 'เปิดทั้งหมด',
    sidebarFooter: 'ฐานแผนที่จาก 3d.gistda.or.th · แบบจำลองอาคาร 3 มิติอ้างอิงจากภาพถ่ายทางอากาศ',
    compassTitle: 'ทิศเหนือ (North) ยึดตามด้านบนของแผนผัง SKP',
    faceNorthTitle: 'กดเพื่อหันมุมมองไปทางทิศเหนือ',
    compassLabel: 'ทิศเหนือ (N)',
    timeHeading: 'เวลา กลางวัน/กลางคืน',
    timeSliderAria: 'ปรับเวลา กลางวัน และกลางคืน',
    periodMorning: 'ยามเช้า',
    periodDay: 'กลางวัน',
    periodDusk: 'พลบค่ำ',
    periodNight: 'กลางคืน (เปิดไฟอาคารและถนน)',
    presetDay: 'กลางวัน',
    presetDusk: 'เย็น',
    presetNight: 'กลางคืน',
    cameraHeading: 'มุมมองกล้อง 3 มิติ',
    camBirdseye: 'มุมเฉียง',
    camTop: 'Top View',
    camGround: 'ระดับสายตา',
    zoomInTitle: 'ซูมเข้า',
    zoomOutTitle: 'ซูมออก',
    resetViewTitle: 'รีเซ็ตมุมมองภาพรวม',
    basemapUnavailableNote: 'ภาพ Satellite / Light จาก GISTDA ใช้ได้เมื่อเปิดผ่านเซิร์ฟเวอร์ของโครงการเท่านั้น',
    controlsShowTitle: 'เปิดการตั้งค่าแผนที่',
    controlsHideTitle: 'ปิดการตั้งค่าแผนที่',
    basemapRightHeading: 'แผนที่ฐาน (3d.gistda.or.th)',
    locSearching: 'กำลังค้นหาตำแหน่ง...',
    locCurrent: 'ตำแหน่งปัจจุบัน',
    locMessages: {
      unavailable: 'อุปกรณ์นี้ไม่รองรับการระบุตำแหน่ง (Geolocation)',
      requesting: 'กำลังขอสิทธิ์เข้าถึงตำแหน่ง...',
      inside: 'แสดงตำแหน่งปัจจุบันบนพื้นที่ SKP (เทียบพิกัด Web Mercator กับแผนที่ฐาน GISTDA)',
      outside: 'ตำแหน่งอุปกรณ์อยู่นอกขอบเขตพื้นที่โครงการ SKP ศรีราชา',
      denied: 'ไม่ได้รับอนุญาตเข้าถึงตำแหน่งจากเบราว์เซอร์หรืออุปกรณ์',
    },
    modalCloseAria: 'ปิดรายละเอียดอาคาร',
    modalAreaLabel: 'พื้นที่: ',
    modalArchLabel: 'ลักษณะโครงสร้าง: ',
    modalFloorsLabel: 'ความสูง/ชั้น: ',
    modalRouteHere: 'แสดงเส้นทางมาที่นี่',
    modalGroundView: 'มุมมองระดับสายตา',
    webglLostTitle: 'กำลังกู้คืนการแสดงผลแผนที่ 3 มิติ',
    webglLostDesc: 'กราฟิก 3 มิติถูกหยุดชั่วคราว กรุณารอสักครู่หรือรีเฟรชหน้าเว็บ',
    allZonesOffBanner: 'ปิดการแสดงผลทุกโซนอยู่ — เปิดเลือกโซนเพื่อไฮไลต์พื้นที่',
    turnStraight: 'ตรงไป',
    turnRight: 'เลี้ยวขวา',
    turnLeft: 'เลี้ยวซ้าย',
    stepStart: (place) => `เริ่มต้นที่ ${place}`,
    stepTurn: (dir, place, road) => `${dir}ที่ ${place} เข้าสู่${road}`,
    stepUnverified: (from, to) => `ช่วง ${from} -> ${to}: รอตรวจสอบข้อมูลเส้นทางจริงจากภาคสนาม`,
    stepArrive: (place) => `ถึงจุดหมาย: ${place}`,
    stepArriveUnverified: (place) =>
      `ถึงจุดหมาย: ${place} (หมายเหตุ: ช่วงท้ายรอตรวจสอบข้อมูลเส้นทางจริง)`,
    buildingPrefix: (id, name) => `อาคาร ${id}: ${name}`,
  },
  en: {
    pageTitle: 'SKP 3D Digital Twin Map — Space Krenovation Park (GISTDA Sriracha)',
    appTitle: 'Space Krenovation Park (SKP)',
    appSubtitle: 'GISTDA · Thung Sukhla, Sriracha, Chonburi',
    openMenuLabel: 'Buildings & Navigation',
    openMenuAria: 'Open SKP building explorer menu',
    collapseMenuTitle: 'Collapse left menu',
    sheetExpandAria: 'Expand menu to full screen (drag up or tap) · drag down to close',
    sheetShrinkAria: 'Shrink menu (tap) · drag down to close',
    tabBuildings: 'Buildings',
    tabRouting: 'Routing',
    tabLayers: 'Layers',
    searchPlaceholder: 'Search building name or number 1–11...',
    clearSearchAria: 'Clear search',
    zoneAll: 'All',
    zoneLabel: (z) => `Zone ${z}`,
    noBuildingsFound: 'No buildings match your search',
    startLabel: 'Start Point',
    destLabel: 'Destination',
    selectDestPlaceholder: '-- Select Destination --',
    clearRoute: 'Clear active route',
    quickRoutesHeading: 'Suggested Campus Routes',
    securityInstructionsTitle: 'Turn-by-Turn Guide for Security Staff',
    unverifiedWarning:
      'Note: Some connecting segments are marked “Pending field verification”.',
    landmarkPrefix: 'Landmark:',
    routingEmptyHint:
      'Select a start point and destination to display the 3D route and security guidance (based on aerial road layout).',
    basemapHeading: 'Base Map (3d.gistda.or.th)',
    basemapSatellite: 'Satellite',
    basemapLight: 'Light',
    basemapCartoon3D: '3D Cartoon',
    basemapCartoonShort: 'Cartoon',
    gistdaConnectedPrefix: 'Connected to 3d.gistda.or.th · Coords',
    mapLayersHeading: '3D Map Layers',
    layerShowNumbers: 'Building numbers (1–11 orange)',
    layerShowLabels: 'Building labels (English)',
    layerShowBoundary: 'Perimeter security fence',
    layerShowRoads: '3D road network overlay',
    zonesHeading: 'Campus Zones (Zone A–E)',
    enableAllZones: 'Enable all',
    sidebarFooter: 'Base map by 3d.gistda.or.th · 3D models referenced from aerial & site photos',
    compassTitle: 'North aligned with the top of the SKP master plan',
    faceNorthTitle: 'Click to turn the view to face north',
    compassLabel: 'North (N)',
    timeHeading: 'Day / Night Lighting',
    timeSliderAria: 'Adjust day and night lighting time',
    periodMorning: 'Morning',
    periodDay: 'Daytime',
    periodDusk: 'Dusk',
    periodNight: 'Night (Lights On)',
    presetDay: 'Day',
    presetDusk: 'Dusk',
    presetNight: 'Night',
    cameraHeading: '3D Camera View',
    camBirdseye: 'Oblique',
    camTop: 'Top View',
    camGround: 'Eye Level',
    zoomInTitle: 'Zoom in',
    zoomOutTitle: 'Zoom out',
    resetViewTitle: 'Reset overview camera',
    basemapUnavailableNote: 'GISTDA Satellite / Light imagery is only available when served by the project server',
    controlsShowTitle: 'Open map settings',
    controlsHideTitle: 'Close map settings',
    basemapRightHeading: 'Base Map (3d.gistda.or.th)',
    locSearching: 'Locating...',
    locCurrent: 'Current Location',
    locMessages: {
      unavailable: 'Geolocation is not supported on this device.',
      requesting: 'Requesting location permission...',
      inside: 'Showing current position in SKP (Web Mercator synced with GISTDA base map).',
      outside: 'Your device is outside the SKP Sriracha campus boundary.',
      denied: 'Location permission was denied by the browser or device.',
    },
    modalCloseAria: 'Close building details',
    modalAreaLabel: 'Zone: ',
    modalArchLabel: 'Architecture: ',
    modalFloorsLabel: 'Height / Floors: ',
    modalRouteHere: 'Route here',
    modalGroundView: 'Eye-level view',
    webglLostTitle: 'Restoring 3D Map Display',
    webglLostDesc: '3D graphics were temporarily paused. Please wait or refresh the page.',
    allZonesOffBanner: 'All zones are hidden — enable a zone to highlight campus areas.',
    turnStraight: 'Go straight',
    turnRight: 'Turn right',
    turnLeft: 'Turn left',
    stepStart: (place) => `Start at ${place}`,
    stepTurn: (dir, place, road) => `${dir} at ${place} onto ${road}`,
    stepUnverified: (from, to) => `${from} -> ${to}: Pending field route verification`,
    stepArrive: (place) => `Arrive at: ${place}`,
    stepArriveUnverified: (place) =>
      `Arrive at: ${place} (Note: final segment pending field verification)`,
    buildingPrefix: (id, name) => `Building ${id}: ${name}`,
  },
  zh: {
    pageTitle: 'SKP 3D 数字孪生地图 — 泰国航天创新园 (GISTDA 是拉差)',
    appTitle: '航天创新园 (SKP)',
    appSubtitle: 'GISTDA · 春武里府是拉差县童素拉镇',
    openMenuLabel: '建筑与导航菜单',
    openMenuAria: '打开 SKP 建筑浏览菜单',
    collapseMenuTitle: '收起左侧菜单',
    sheetExpandAria: '展开菜单至全屏（上拉或点击）· 下拉关闭',
    sheetShrinkAria: '缩小菜单（点击）· 下拉关闭',
    tabBuildings: '建筑 1–11',
    tabRouting: '导航 / 安保',
    tabLayers: '区域与图层',
    searchPlaceholder: '搜索建筑名称或编号 1–11...',
    clearSearchAria: '清除搜索',
    zoneAll: '全部',
    zoneLabel: (z) => `区域 ${z}`,
    noBuildingsFound: '未找到匹配的建筑',
    startLabel: '起点 (Start)',
    destLabel: '终点 (Destination)',
    selectDestPlaceholder: '-- 请选择目的地 --',
    clearRoute: '清除当前路线',
    quickRoutesHeading: '园区推荐路线',
    securityInstructionsTitle: '安保人员分步路线指引',
    unverifiedWarning: '提示：部分连接路段标注为“待实地核实路线”。',
    landmarkPrefix: '地标：',
    routingEmptyHint: '请选择起点和终点，以显示 3D 路线及安保指引（道路依据航拍图绘制）。',
    basemapHeading: '底图 (3d.gistda.or.th)',
    basemapSatellite: '卫星图',
    basemapLight: '浅色图',
    basemapCartoon3D: '3D 卡通',
    basemapCartoonShort: '卡通',
    gistdaConnectedPrefix: '已连接 3d.gistda.or.th · 园区坐标',
    mapLayersHeading: '3D 地图图层',
    layerShowNumbers: '建筑编号 (橙色 1–11)',
    layerShowLabels: '建筑名称标签 (中文)',
    layerShowBoundary: '园区边界防护围栏',
    layerShowRoads: '3D 道路网络叠加层',
    zonesHeading: '功能分区 (Zone A–E)',
    enableAllZones: '全部显示',
    sidebarFooter: '底图来自 3d.gistda.or.th · 3D 建筑参考航拍与实景照片构建',
    compassTitle: '正北方向与 SKP 平面图上方一致',
    faceNorthTitle: '点击将视角转向正北',
    compassLabel: '正北 (N)',
    timeHeading: '昼夜时间控制',
    timeSliderAria: '调节昼夜时间光照',
    periodMorning: '清晨',
    periodDay: '白天',
    periodDusk: '黄昏',
    periodNight: '夜晚（建筑与路灯开启）',
    presetDay: '白天',
    presetDusk: '傍晚',
    presetNight: '夜晚',
    cameraHeading: '3D 相机视角',
    camBirdseye: '斜视角',
    camTop: '俯视图',
    camGround: '人眼视角',
    zoomInTitle: '放大',
    zoomOutTitle: '缩小',
    resetViewTitle: '重置全景视角',
    basemapUnavailableNote: 'GISTDA 卫星 / 浅色底图仅在通过项目服务器访问时可用',
    controlsShowTitle: '打开地图设置',
    controlsHideTitle: '关闭地图设置',
    basemapRightHeading: '底图 (3d.gistda.or.th)',
    locSearching: '正在定位...',
    locCurrent: '当前位置',
    locMessages: {
      unavailable: '此设备不支持地理定位功能 (Geolocation)。',
      requesting: '正在请求定位权限...',
      inside: '已显示您在 SKP 园区内的位置（已与 GISTDA 底图 Web Mercator 坐标对齐）。',
      outside: '您的设备位于 SKP 是拉差园区边界之外。',
      denied: '浏览器或设备拒绝了定位权限请求。',
    },
    modalCloseAria: '关闭建筑详情',
    modalAreaLabel: '所属区域：',
    modalArchLabel: '建筑结构：',
    modalFloorsLabel: '高度 / 楼层：',
    modalRouteHere: '导航至此',
    modalGroundView: '人眼视角查看',
    webglLostTitle: '正在恢复 3D 地图显示',
    webglLostDesc: '3D 图形已暂时中断，请稍候或刷新页面。',
    allZonesOffBanner: '当前已隐藏所有区域 — 请开启任意区域以高亮显示',
    turnStraight: '直行',
    turnRight: '右转',
    turnLeft: '左转',
    stepStart: (place) => `从 ${place} 出发`,
    stepTurn: (dir, place, road) => `在 ${place} ${dir}，进入${road}`,
    stepUnverified: (from, to) => `${from} -> ${to}：待实地核实路线`,
    stepArrive: (place) => `到达目的地：${place}`,
    stepArriveUnverified: (place) => `到达目的地：${place}（提示：末段待实地核实）`,
    buildingPrefix: (id, name) => `建筑 ${id}：${name}`,
  },
};

export const MODEL_STATUS_TEXT: Record<
  BuildingInfo['modelStatus'],
  { en: string; zh: string }
> = {
  อ้างอิงภาพถ่ายทางอากาศ: { en: 'Aerial Photo Ref.', zh: '参考航拍照片' },
  อ้างอิงภาพถ่ายสถานที่จริง: { en: 'Site Photo Ref.', zh: '参考实景照片' },
  แบบจำลองอ้างอิงเบื้องต้น: { en: 'Preliminary Model', zh: '初步参考模型' },
};

interface LocalizedBuilding {
  name: string;
  shortName: string;
  floorsNote: string;
  architectureNote: string;
  zoneSummary: string;
}

const BUILDING_I18N: Record<number, { en: LocalizedBuilding; zh: LocalizedBuilding }> = {
  1: {
    en: {
      name: 'Visionarium Building',
      shortName: '1. Visionarium',
      floorsNote: '2–3 floors with trapezoid canopy, grand stairs & wide front walkway',
      architectureNote:
        'Features a faceted geodesic dome atop a curved glass body, a wide trapezoid entrance canopy over grand steps by the fountain roundabout, two solar panel rows over the exhibition wing, and a silver curved-roof east wing.',
      zoneSummary: 'Zone C (Northwest area beside the main fountain roundabout and solar carport)',
    },
    zh: {
      name: 'Visionarium 馆',
      shortName: '1. Visionarium',
      floorsNote: '2–3 层，配梯形雨棚、宽阔台阶与前广场步道',
      architectureNote:
        '以弧形玻璃主楼顶部的几何多面体圆顶为标志，主入口设宽大梯形悬挑雨棚与大台阶面朝喷泉环岛，展览翼楼屋顶布置两排光伏板，东侧连有银色弧形屋顶附楼。',
      zoneSummary: '区域 C（西北侧，紧邻主喷泉环岛与太阳能停车场）',
    },
  },
  2: {
    en: {
      name: 'THEOS Satellite Station Building',
      shortName: '2. THEOS Station',
      floorsNote: '2 floors with south extension wing',
      architectureNote:
        'Rectangular east-west main operations building topped with two long rows of solar panels, connected to a south extension annex.',
      zoneSummary: 'Zone C (West area next to Building 1, linked to Building 5)',
    },
    zh: {
      name: 'THEOS 卫星地面站大楼',
      shortName: '2. THEOS 卫星站',
      floorsNote: '2 层，含南侧附属翼楼',
      architectureNote:
        '东西向矩形主控大楼，屋顶铺设两长排大型太阳能光伏阵列，并与南侧扩建翼楼相连。',
      zoneSummary: '区域 C（西区，紧邻 1 号楼，道路通往 5 号楼）',
    },
  },
  3: {
    en: {
      name: 'Sirindhorn Center for Geo-Informatics (SCGI)',
      shortName: '3. SCGI Center',
      floorsNote: '2–3 floors (central courtyard & white colonnaded entrance porch)',
      architectureNote:
        'Rectangular building enclosing a green central courtyard, distinguished by its white columned entrance porch, bronze trapezoid truss signboard with emblem, and wide steps flanked by sloped hedges and flowers.',
      zoneSummary: 'Zone A (North front zone near main avenue and roundabout)',
    },
    zh: {
      name: '诗琳通地理信息中心 (SCGI)',
      shortName: '3. 诗琳通地理信息中心',
      floorsNote: '2–3 层（中庭合院式及白色柱廊前厅）',
      architectureNote:
        '围合中央绿地庭院的矩形建筑，正立面设有通透的白色柱廊门厅、带徽标的青铜色梯形钢架招牌以及两侧修剪花圃夹道的宽阔入口台阶。',
      zoneSummary: '区域 A（北侧前区，靠近主干道与环岛）',
    },
  },
  4: {
    en: {
      name: 'Space Inspirium (SI)',
      shortName: '4. Space Inspirium (SI)',
      floorsNote: '2–3 floors with astronaut arch entrance & ISS module',
      architectureNote:
        'Vertical corrugated white metal building with a left corner glass bay, large arched entrance featuring a gold-visored astronaut sculpture and right staircase plaza, curved silver side walkway, and cylindrical ISS airlock model at the rear right.',
      zoneSummary: 'Zone A & D (Northeast front zone)',
    },
    zh: {
      name: '太空灵感馆 Space Inspirium (SI)',
      shortName: '4. 太空灵感馆 (SI)',
      floorsNote: '2–3 层，配宇航员拱门入口与空间站舱体模型',
      architectureNote:
        '采用白色竖向压型金属板外墙与左侧转角玻璃幕墙，右侧设大型拱形主入口、金色面罩宇航员雕塑与台阶广场，连接银色弧顶侧廊，后方右侧摆放圆柱形国际空间站气闸舱模型。',
      zoneSummary: '区域 A & D（东北部前区）',
    },
  },
  5: {
    en: {
      name: 'Green Office Building',
      shortName: '5. Green Office',
      floorsNote: '2 floors (energy-efficient office)',
      architectureNote:
        'Compact eco-office surrounded by trees and landscaped gardens, featuring a connecting canopy and gatehouse booth along the east central spine road.',
      zoneSummary: 'Zone B & C (Central-west hub linking north and south clusters)',
    },
    zh: {
      name: '绿色办公楼 Green Office',
      shortName: '5. 绿色办公楼',
      floorsNote: '2 层（节能生态办公楼）',
      architectureNote:
        '绿树与花园环绕的紧凑型生态办公楼，东侧紧邻中轴主干道并设有连廊雨棚与道路值守亭。',
      zoneSummary: '区域 B & C（中偏西区，连接南北建筑群）',
    },
  },
  6: {
    en: {
      name: 'Vertical View Building',
      shortName: '6. Vertical View',
      floorsNote: '2–3 floors (terracotta brick balcony gallery & olive-slate lobby tower)',
      architectureNote:
        'Two-story dormitory wing with terracotta brick pilasters, gray-white slabs, dark charcoal pitched roof, flanked by a 3-story olive-slate lobby tower with Vertical View signage, cantilevered balcony box, rooftop dish, and front parking lot.',
      zoneSummary: 'Zone C & E (Southwest area near Building 7 and botanical pond)',
    },
    zh: {
      name: 'Vertical View 公寓楼',
      shortName: '6. Vertical View',
      floorsNote: '2–3 层（陶红砖廊柱与深灰绿前厅塔楼）',
      architectureNote:
        '2 层宿舍翼楼采用陶土红砖柱与灰白楼板交替设计及深炭灰坡屋顶，前侧连接 3 层橄榄灰绿接待塔楼、Vertical View 标识、悬挑阳台、屋顶卫星天线与前部停车场。',
      zoneSummary: '区域 C & E（西南部，靠近 7 号楼与植物园水池）',
    },
  },
  7: {
    en: {
      name: 'Vertex View Building',
      shortName: '7. Vertex View',
      floorsNote: '3–4 floors (L-shaped, cream upper floors, brick-red 2nd floor)',
      architectureNote:
        'L-shaped 4-story dormitory stepping down to 3 stories at outer ends with terracotta hipped roofs, cream Floors 3–4, brick-red Floor 2, silver corrugated panels and white colonnade on Floor 1, semi-circular dark steel canopy on chrome pillars, and the blue reed pond fountain out front.',
      zoneSummary: 'Zone C & E (Southwest area sharing courtyard parking & blue fountain with Building 8)',
    },
    zh: {
      name: 'Vertex View 公寓楼',
      shortName: '7. Vertex View',
      floorsNote: '3–4 层（L 形布局，上层米白、二层砖红）',
      architectureNote:
        'L 形 4 层宿舍楼（两端降至 3 层），配陶瓦坡屋顶、3–4 层米白墙面、2 层砖红立面及 1 层银色波纹板与白色柱廊；内拐角设黑色半圆形雨棚与不锈钢立柱，前方布置蓝色水景芦苇喷泉环岛。',
      zoneSummary: '区域 C & E（西南部，与 8 号楼共享停车庭院及蓝色喷泉环岛）',
    },
  },
  8: {
    en: {
      name: 'Horizon Building',
      shortName: '8. Horizon',
      floorsNote: '4 floors (tall white portal frame & burnt-orange louvered facade)',
      architectureNote:
        'Four-story burnt-orange dormitory framed in white concrete with projecting horizontal white louvered fins at each floor corner, tall 4-story white portal frame, grand front stairs to glass lobby, motorcycle shelter, and courtyard road linking to Vertex View fountain.',
      zoneSummary: 'Zone C & E (South-central area linked via courtyard to Vertex View)',
    },
    zh: {
      name: 'Horizon 公寓楼',
      shortName: '8. Horizon',
      floorsNote: '4 层（通高白色门框与橘红百叶外立面）',
      architectureNote:
        '4 层橘红色调宿舍楼配白色框架结构，各层转角均设白色横向遮阳百叶挑檐，左侧矗立 4 层高白色门框与通向玻璃大堂的大台阶，并配摩托车棚与通往 Vertex View 喷泉的共享庭院。',
      zoneSummary: '区域 C & E（南偏中区，与 Vertex View 停车场相连）',
    },
  },
  9: {
    en: {
      name: 'Parking & Recreation Building',
      shortName: '9. Parking & Rec.',
      floorsNote: '1–2 floors (preliminary reference model)',
      architectureNote:
        'Twin building cluster at the southwest corner of the campus with a parking area and small pond beside the south perimeter fence road.',
      zoneSummary: 'Zone C & E (Bottom-left corner near the south perimeter road)',
    },
    zh: {
      name: '停车与休闲楼',
      shortName: '9. 停车与休闲楼',
      floorsNote: '1–2 层（初步参考模型）',
      architectureNote: '位于园区西南角的双栋组合建筑，旁设停车场与小型水池，紧邻南侧围栏道路。',
      zoneSummary: '区域 C & E（园区西南角，靠近南侧道路）',
    },
  },
  10: {
    en: {
      name: 'Space Centarium Building',
      shortName: '10. Space Centarium',
      floorsNote: '2–3 floors (futuristic triangular massing)',
      architectureNote:
        'Distinctive white arrowhead/triangular architectural landmark with layered sloping roofs and glass facades flanked by a wide curved drop-off road on the west.',
      zoneSummary: 'Zone B, D & E (Southeast-central area near Building 11)',
    },
    zh: {
      name: 'Space Centarium 大楼',
      shortName: '10. Space Centarium',
      floorsNote: '2–3 层（前卫三角形造型）',
      architectureNote:
        '醒目的白色箭头三角形地标建筑，层叠斜屋顶与玻璃幕墙相结合，西侧环绕宽阔的弧形落客车道。',
      zoneSummary: '区域 B、D & E（中东部偏南，靠近 11 号楼）',
    },
  },
  11: {
    en: {
      name: 'National Assembly, Integration & Testing Center (NAIT)',
      shortName: '11. NAIT Center',
      floorsNote: 'High-bay satellite cleanroom hall',
      architectureNote:
        'Extra-large satellite assembly facility with silver-white metal roofing, a northwest annex wing, and an L-shaped turquoise reflecting pool along the north side.',
      zoneSummary: 'Zone B, D & E (Lower-central area, largest building in the south zone)',
    },
    zh: {
      name: '国家卫星总装与测试中心 (NAIT)',
      shortName: '11. 卫星总装测试中心 (NAIT)',
      floorsNote: '高挑高卫星总装洁净大厅 (High-Bay Cleanroom)',
      architectureNote:
        '超大型银白色金属屋顶卫星总装测试设施，配有西北侧附属翼楼，北侧环绕 L 形松石蓝景观水池。',
      zoneSummary: '区域 B、D & E（南偏中区，南区体量最大的核心建筑）',
    },
  },
};

const ZONE_I18N: Record<ZoneId, { en: { name: string; description: string }; zh: { name: string; description: string } }> = {
  A: {
    en: {
      name: 'Zone A: North Zone',
      description: 'Covers the north entrance, front roundabout, Building 3 (SCGI), and Building 4 (SI).',
    },
    zh: {
      name: '区域 A：北区（前门区）',
      description: '涵盖北门入口、前部大环岛、3 号楼（SCGI）与 4 号楼（SI）。',
    },
  },
  B: {
    en: {
      name: 'Zone B: Central Zone',
      description: 'Central hub including Building 5 (Green Office), Building 10 (Space Centarium), and Building 11 (NAIT).',
    },
    zh: {
      name: '区域 B：中区',
      description: '中部衔接区域，包含 5 号楼（绿色办公楼）、10 号楼（Space Centarium）及 11 号楼（NAIT）。',
    },
  },
  C: {
    en: {
      name: 'Zone C: West Zone',
      description: 'West cluster covering Buildings 1, 2, 5, 6, 7, 8, and 9 plus the solar carport and botanical garden.',
    },
    zh: {
      name: '区域 C：西区',
      description: '西侧建筑群（1、2、5、6、7、8、9 号楼）以及太阳能停车场与植物园。',
    },
  },
  D: {
    en: {
      name: 'Zone D: East Zone',
      description: 'East cluster featuring Building 4 (SI), open east lawn, Building 10, and Building 11.',
    },
    zh: {
      name: '区域 D：东区',
      description: '东侧包含 4 号楼（SI）、东侧开阔草坪、10 号楼及 11 号楼。',
    },
  },
  E: {
    en: {
      name: 'Zone E: South Zone',
      description: 'South buildings (6, 7, 8, 9, 10, 11), south perimeter road, and Sukhumvit entrance gate.',
    },
    zh: {
      name: '区域 E：南区（后区）',
      description: '南侧建筑群（6、7、8、9、10、11 号楼）、南围栏道路及素坤逸路方向南门。',
    },
  },
};

const NODE_I18N: Record<string, { en: [string, string?]; zh: [string, string?] }> = {
  north_gate: {
    en: ['Gate 1 (Entrance) / Gate 2 (Exit)', 'Divided lane with S-curved topiary median and palm trees'],
    zh: ['1 号门（入口）/ 2 号门（出口）', '双车道中央设 S 形修剪绿篱隔离带与棕榈树'],
  },
  roundabout: {
    en: ['Main Fountain Roundabout (North)', 'Connects Gate 1/2 past flagpole & yellow Ixora garden into roundabout'],
    zh: ['主喷泉大环岛（北侧）', '经旗杆岛与黄花龙船花坛连通 1/2 号门与喷泉环岛'],
  },
  roundabout_e: {
    en: ['Roundabout First Exit (East)', 'First left turn when entering roundabout toward Building 3 (SCGI)'],
    zh: ['环岛第一出口（东侧）', '进入环岛后首个左转岔口，通往 3 号楼（SCGI）'],
  },
  bldg_1: {
    en: ['Building 1 (Visionarium) Front', 'Curbside beside the grand steps and walkway of Visionarium'],
    zh: ['1 号楼（Visionarium）门前', '紧邻 Visionarium 宽阔台阶与人行步道的环岛路段'],
  },
  roundabout_w: {
    en: ['Main Fountain Roundabout (West)', 'Left bend out of roundabout toward solar carport and Gate 3'],
    zh: ['主喷泉大环岛（西侧）', '出环岛左转前往太阳能停车场与 3 号门道路'],
  },
  west_loop_n: {
    en: ['Solar Carport Junction', 'Road head beside the solar carport (from main roundabout)'],
    zh: ['太阳能停车场北口', '连接主环岛与太阳能停车场侧路'],
  },
  gate3_jct: {
    en: ['Solar Carport Entry', 'Junction serving solar carport and outer west avenue'],
    zh: ['太阳能停车场岔口', '分流至太阳能停车场与西侧外环主路'],
  },
  carport_mid: {
    en: ['Carport Service Lane (Mid)', 'Service road parallel to the west side of solar carport'],
    zh: ['停车场服务道（中段）', '沿太阳能停车场西侧平行的服务通道'],
  },
  carport_sw: {
    en: ['Carport South Corner', 'Connector between solar carport and main west avenue'],
    zh: ['停车场南转角', '连接太阳能停车场与西侧主干道'],
  },
  west_outer_nw: {
    en: ['West Avenue Curve (North)', 'West avenue bend following the western tree line'],
    zh: ['西侧主路北弯道', '沿西侧林带延伸的外环路段'],
  },
  west_outer_mid: {
    en: ['West Avenue (Mid Carport)', 'Junction linking west avenue to the middle carport lane'],
    zh: ['西侧主路（停车场中段）', '衔接西主路与停车场中间联络道'],
  },
  west_outer_sw: {
    en: ['West Avenue T-Junction (South Carport)', 'Where south carport exit joins west avenue'],
    zh: ['西侧主路丁字路口（停车场南）', '停车场南出口与西主路交汇处'],
  },
  west_avenue_jct: {
    en: ['Gate 3 – West Avenue Crossroads', '4-way junction linking Gate 3, carport, THEOS, and south park'],
    zh: ['3 号门–西侧主路十字路口', '连通 3 号门、停车场、THEOS 大楼及南侧植物园'],
  },
  gate_3: {
    en: ['Gate 3 (West Exit)', 'Access road to Gate 3 on the west perimeter'],
    zh: ['3 号门（西侧出口）', '通往西侧围栏 3 号门的出口道路'],
  },
  west_cross_jct: {
    en: ['THEOS – Gate 3 T-Junction', 'Cross road in front of THEOS leading to Gate 3 and Green Office'],
    zh: ['THEOS–3 号门丁字路口', 'THEOS 大楼前连通 3 号门与绿色办公楼'],
  },
  bldg_2: {
    en: ['Building 2 (THEOS Station)', 'Road directly in front of THEOS Satellite Station'],
    zh: ['2 号楼（THEOS 卫星站）', 'THEOS 卫星地面站门前道路'],
  },
  central_5_jct: {
    en: ['Central Spine – Building 5 Junction', 'North-south spine intersection at east side of Green Office'],
    zh: ['中轴主路–5 号楼路口', '中轴南北主干道与绿色办公楼东侧入口交汇处'],
  },
  bldg_5: {
    en: ['Building 5 (Green Office)', 'Front driveway of Green Office'],
    zh: ['5 号楼（绿色办公楼）', '绿色办公楼正门道路'],
  },
  central_north_jct: {
    en: ['Central Spine North Junction', 'Connects roundabout, central spine, and SCGI building'],
    zh: ['中轴主路北路口', '连接环岛、南北中轴路与诗琳通地理信息中心'],
  },
  bldg_3: {
    en: ['Building 3 (SCGI)', 'Front drop-off road of Sirindhorn Center for Geo-Informatics'],
    zh: ['3 号楼（SCGI）', '诗琳通地理信息中心前落客道路'],
  },
  east_3_4_jct: {
    en: ['East Connector (Bldg 3–4)', 'Curved road from Building 3 toward Space Inspirium junction'],
    zh: ['东侧连接路（3–4 号楼）', '从 3 号楼弯道通往太空灵感馆三岔口'],
  },
  east_4_jct: {
    en: ['Building 4 (SI) T-Junction', 'Split serving the front and side roads of Space Inspirium'],
    zh: ['4 号楼（SI）三岔口', '分流至太空灵感馆正门及侧边道路'],
  },
  si_front_n: {
    en: ['Building 4 (SI) Front Road (North)', 'Road running along the front lobby of Space Inspirium'],
    zh: ['4 号楼（SI）门前北段', '沿太空灵感馆主入口广场延伸'],
  },
  east_4_loop: {
    en: ['Building 4 (SI) Side Road', 'Side road passing the ISS space module display'],
    zh: ['4 号楼（SI）侧路', '经过国际空间站舱体模型一侧'],
  },
  si_side_e: {
    en: ['Building 4 (SI) Side End (East)', 'East end of the side road along Space Inspirium'],
    zh: ['4 号楼（SI）东侧路尽头', '太空灵感馆东侧通道末端'],
  },
  bldg_4: {
    en: ['Building 4 (Space Inspirium)', 'In front of the astronaut arch entrance of Space Inspirium'],
    zh: ['4 号楼（太空灵感馆）', '太空灵感馆宇航员拱门入口前'],
  },
  central_east_jct: {
    en: ['Central-East Curve', 'Curved road from Green Office toward Space Centarium and NAIT'],
    zh: ['中东弯道', '由绿色办公楼弯向 Space Centarium 与 NAIT'],
  },
  east_curve_n: {
    en: ['East Curve (Front of Bldg 10)', 'Wide curved road in front of Space Centarium'],
    zh: ['东侧弧形路（10 号楼前）', 'Space Centarium 前方的宽阔弯道'],
  },
  bldg_10: {
    en: ['Building 10 (Space Centarium)', 'West drop-off & entrance plaza of Space Centarium'],
    zh: ['10 号楼（Space Centarium）', 'Space Centarium 西侧入口与落客区'],
  },
  bldg_11: {
    en: ['Building 11 (NAIT)', 'North entrance near the turquoise reflecting pool of NAIT'],
    zh: ['11 号楼（NAIT）', '靠近 NAIT 蓝池的北侧入口'],
  },
  south_park_jct: {
    en: ['West Avenue (Botanical Garden)', 'Straight west road beside the botanical garden and L-shaped pond'],
    zh: ['西侧主路（植物园旁）', '沿植物园与 L 形水池延伸的笔直路段'],
  },
  west_6_loop_s: {
    en: ['Building 6 (Vertical View) Junction', 'Turn-off from west avenue to Vertical View loop & south road'],
    zh: ['6 号楼（Vertical View）岔口', '从西主路转入 Vertical View 环路与南侧道路'],
  },
  south_west_jct: {
    en: ['Southwest Road Corner', 'Where west avenue meets the south perimeter fence road'],
    zh: ['西南路角', '西侧主路与南侧围栏道路交汇处'],
  },
  south_east_6_jct: {
    en: ['Junction Between Bldg 6–7', 'Connects Vertical View loop to the south perimeter road'],
    zh: ['6–7 号楼之间路口', 'Vertical View 环路接入南侧道路'],
  },
  south_central_jct: {
    en: ['South Central Junction (Horizon)', 'Central N–S spine meeting the south entrance gate road'],
    zh: ['中轴南路口（Horizon 旁）', '南北中轴主路与南门道路交汇处'],
  },
  south_gate_road: {
    en: ['South Gate Road (Sukhumvit Side)', 'GISTDA south entrance gate adjacent to Sukhumvit Road'],
    zh: ['南门道路（素坤逸路侧）', '紧邻素坤逸路的 GISTDA 南入口'],
  },
  bldg_8: {
    en: ['Building 8 (Horizon)', 'South road frontage of Horizon Building'],
    zh: ['8 号楼（Horizon）', 'Horizon 公寓楼南侧道路'],
  },
  bldg_7: {
    en: ['Building 7 (Vertex View)', 'Entrance to Vertex View courtyard and blue fountain'],
    zh: ['7 号楼（Vertex View）', 'Vertex View 庭院与蓝色喷泉入口'],
  },
  bldg_6: {
    en: ['Building 6 (Vertical View)', 'South road frontage of Vertical View Building'],
    zh: ['6 号楼（Vertical View）', 'Vertical View 公寓楼南侧道路'],
  },
  bldg_9: {
    en: ['Building 9 (Parking & Rec.)', 'Southwest corner road in front of Parking & Recreation Building'],
    zh: ['9 号楼（停车与休闲楼）', '西南角停车与休闲楼前道路'],
  },
};

const EDGE_ROAD_I18N: Record<string, { en: string; zh: string }> = {
  'north_gate->roundabout': { en: 'Gate 1 Entrance / Gate 2 Exit Road', zh: '1 号门入口 / 2 号门出口道路' },
  'roundabout->roundabout_e': { en: 'Main Fountain Roundabout Road', zh: '主喷泉环岛道路' },
  'roundabout_e->bldg_1': { en: 'Roundabout Road past Visionarium', zh: '环岛经 Visionarium 门前路段' },
  'bldg_1->roundabout_w': { en: 'Fountain Roundabout Road (West)', zh: '喷泉环岛西侧道路' },
  'roundabout_w->roundabout': { en: 'Fountain Roundabout Road (Northwest)', zh: '喷泉环岛西北侧道路' },
  'roundabout_e->central_north_jct': { en: 'First Exit Road to SCGI Building', zh: '通往 SCGI 的环岛第一出口路' },
  'roundabout_w->west_loop_n': { en: 'Left Turn to Solar Carport & West Avenue', zh: '左转往太阳能停车场及西主路' },
  'west_loop_n->gate3_jct': { en: 'Solar Carport Corner Road', zh: '太阳能停车场转角路' },
  'gate3_jct->west_outer_nw': { en: 'West Avenue Entry Connector', zh: '西侧主路入口连接段' },
  'gate3_jct->carport_mid': { en: 'Solar Carport Service Lane (North)', zh: '太阳能停车场服务道（北段）' },
  'carport_mid->carport_sw': { en: 'Solar Carport Service Lane (South)', zh: '太阳能停车场服务道（南段）' },
  'carport_mid->west_outer_mid': { en: 'Mid Carport – West Avenue Link', zh: '停车场中段–西主路联络道' },
  'carport_sw->west_outer_sw': { en: 'South Carport – West Avenue Exit', zh: '停车场南口–西主路出口道' },
  'west_outer_nw->west_outer_mid': { en: 'West Avenue (North of Carport)', zh: '西侧主路（停车场北侧）' },
  'west_outer_mid->west_outer_sw': { en: 'West Avenue (South of Carport)', zh: '西侧主路（停车场南侧）' },
  'west_outer_sw->west_avenue_jct': { en: 'West Avenue toward Gate 3 Crossroads', zh: '西侧主路（往 3 号门路口）' },
  'west_avenue_jct->gate_3': { en: 'Gate 3 Access Road', zh: '3 号门连接道路' },
  'west_avenue_jct->west_cross_jct': { en: 'Gate 3 – THEOS Cross Road', zh: '3 号门–THEOS 横向连接路' },
  'west_cross_jct->bldg_2': { en: 'THEOS Satellite Station Front Road', zh: 'THEOS 卫星站门前道路' },
  'bldg_2->bldg_5': { en: 'THEOS – Green Office Connector', zh: 'THEOS–绿色办公楼连接路' },
  'bldg_5->central_5_jct': { en: 'Green Office Front to Central Spine', zh: '绿色办公楼至中轴主路通道' },
  'west_avenue_jct->south_park_jct': { en: 'West Botanical Garden Straight Road', zh: '西侧植物园直线道路' },
  'south_park_jct->west_6_loop_s': { en: 'West Road along Botanical Garden', zh: '植物园旁西侧主路' },
  'west_6_loop_s->south_west_jct': { en: 'West Avenue to South Perimeter Road', zh: '西侧主路通往南围栏道路' },
  'west_6_loop_s->south_east_6_jct': { en: 'Vertical View Side & Rear Loop', zh: 'Vertical View 侧后环路' },
  'central_north_jct->bldg_3': { en: 'Building 3 (SCGI) Front Road', zh: '3 号楼（SCGI）门前路' },
  'bldg_3->east_3_4_jct': { en: 'Building 3–4 Connector Road', zh: '3–4 号楼连接路' },
  'east_3_4_jct->east_4_jct': { en: 'East Road to Space Inspirium', zh: '东侧往太空灵感馆路段' },
  'east_4_jct->bldg_4': { en: 'Space Inspirium Front Road', zh: '太空灵感馆门前路' },
  'bldg_4->si_front_n': { en: 'Space Inspirium Front Road (North)', zh: '太空灵感馆门前北段' },
  'east_4_jct->east_4_loop': { en: 'Space Inspirium Side Turn Road', zh: '太空灵感馆侧转路段' },
  'east_4_loop->si_side_e': { en: 'Space Inspirium Side Road (ISS Module)', zh: '太空灵感馆侧路（空间站舱段）' },
  'central_north_jct->central_5_jct': { en: 'Central N–S Spine (Bldg 3 – Green Office)', zh: '中轴南北主干道（3 号楼–绿色办公楼）' },
  'central_5_jct->south_central_jct': { en: 'Central N–S Spine (Green Office – Horizon)', zh: '中轴南北主干道（绿色办公楼–Horizon）' },
  'central_5_jct->central_east_jct': { en: 'Central-East Branch Road (Bldg 5)', zh: '中东支路（5 号楼段）' },
  'central_east_jct->east_curve_n': { en: 'Central Curve to Space Centarium & NAIT', zh: '通往 Space Centarium 与 NAIT 的弯道' },
  'east_curve_n->bldg_11': { en: 'NAIT East Entrance Road', zh: 'NAIT 东侧入口道路' },
  'east_curve_n->bldg_10': { en: 'Space Centarium Curved Front Road', zh: 'Space Centarium 弧形前路' },
  'bldg_11->bldg_10': { en: 'Building 10–11 Connector Road', zh: '10–11 号楼连接路' },
  'bldg_9->south_west_jct': { en: 'South Perimeter Road (Bldg 9)', zh: '南围栏道路（9 号楼段）' },
  'south_west_jct->bldg_6': { en: 'South Road (Vertical View Front)', zh: '南侧道路（Vertical View 门前）' },
  'bldg_6->south_east_6_jct': { en: 'South Road (Bldg 6–7)', zh: '南侧道路（6–7 号楼段）' },
  'south_east_6_jct->bldg_7': { en: 'South Road (Vertex View Front)', zh: '南侧道路（Vertex View 门前）' },
  'bldg_7->bldg_8': { en: 'South Road (Bldg 7–8)', zh: '南侧道路（7–8 号楼段）' },
  'bldg_8->south_central_jct': { en: 'South Road (Horizon Front)', zh: '南侧道路（Horizon 门前）' },
  'south_central_jct->south_gate_road': { en: 'South Entrance Gate Road', zh: '南门入口道路' },
  'south_gate_road->bldg_10': {
    en: 'South Gate – Bldg 10/11 Link (Pending field verification)',
    zh: '南门–10/11 号楼连接路（待实地核实）',
  },
};

export const QUICK_ROUTES: {
  from: string;
  to: string;
  labels: Record<Language, string>;
}[] = [
  {
    from: 'north_gate',
    to: 'bldg_3',
    labels: {
      th: 'ทางเข้าเหนือ → อาคาร 3 (สภ.)',
      en: 'North Gate → Bldg 3 (SCGI)',
      zh: '北门入口 → 3 号楼 (SCGI)',
    },
  },
  {
    from: 'north_gate',
    to: 'bldg_4',
    labels: {
      th: 'ทางเข้าเหนือ → อาคาร 4 (SI)',
      en: 'North Gate → Bldg 4 (SI)',
      zh: '北门入口 → 4 号楼 (SI)',
    },
  },
  {
    from: 'bldg_1',
    to: 'bldg_2',
    labels: {
      th: 'อาคาร 1 → อาคาร 2 (THEOS)',
      en: 'Bldg 1 → Bldg 2 (THEOS)',
      zh: '1 号楼 → 2 号楼 (THEOS)',
    },
  },
  {
    from: 'bldg_5',
    to: 'bldg_7',
    labels: {
      th: 'อาคาร 5 → อาคาร 7',
      en: 'Bldg 5 → Bldg 7',
      zh: '5 号楼 → 7 号楼',
    },
  },
  {
    from: 'bldg_10',
    to: 'bldg_11',
    labels: {
      th: 'อาคาร 10 → อาคาร 11 (NAIT)',
      en: 'Bldg 10 → Bldg 11 (NAIT)',
      zh: '10 号楼 → 11 号楼 (NAIT)',
    },
  },
];

export function getBuildingText(b: BuildingInfo, lang: Language): LocalizedBuilding {
  if (lang === 'th') {
    return {
      name: b.nameTh,
      shortName: b.shortName,
      floorsNote: b.floorsNote,
      architectureNote: b.architectureNote,
      zoneSummary: b.zoneSummary,
    };
  }
  return BUILDING_I18N[b.id]?.[lang] ?? {
    name: b.nameEn,
    shortName: `${b.id}. ${b.nameEn}`,
    floorsNote: b.floorsNote,
    architectureNote: b.architectureNote,
    zoneSummary: b.zoneSummary,
  };
}

export function getZoneText(z: ZoneInfo, lang: Language): { name: string; description: string } {
  if (lang === 'th') {
    return { name: z.nameTh, description: z.description };
  }
  return ZONE_I18N[z.id][lang];
}

export function getNodeLabel(nodeId: string, lang: Language, fallbackTh: string): string {
  if (lang === 'th') return fallbackTh;
  return NODE_I18N[nodeId]?.[lang][0] ?? fallbackTh;
}

export function getNodeLandmark(nodeId: string, lang: Language, fallbackTh?: string): string | undefined {
  if (lang === 'th') return fallbackTh;
  return NODE_I18N[nodeId]?.[lang][1] ?? fallbackTh;
}

export function getRoadName(edge: RoadEdge, lang: Language): string {
  if (lang === 'th') return edge.roadNameTh;
  const key = `${edge.from}->${edge.to}`;
  return EDGE_ROAD_I18N[key]?.[lang] ?? edge.roadNameTh;
}

export function getModelStatusText(status: BuildingInfo['modelStatus'], lang: Language): string {
  if (lang === 'th') return status;
  return MODEL_STATUS_TEXT[status][lang];
}

export function formatTimeLabel(hour: number, lang: Language): string {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour - Math.floor(hour)) * 60);
  const hh = String(m === 60 ? (h + 1) % 24 : h).padStart(2, '0');
  const mm = String(m === 60 ? 0 : m).padStart(2, '0');
  if (lang === 'th') return `${hh}:${mm} น.`;
  if (lang === 'zh') return `${hh}:${mm} 时`;
  return `${hh}:${mm}`;
}
