import * as THREE from 'three';

export interface ProceduralTextureSet {
  terrainColor: THREE.CanvasTexture;
  asphaltRoad: THREE.CanvasTexture;
  solarPanel: THREE.CanvasTexture;
  windowFacadeColor: THREE.CanvasTexture;
  windowFacadeEmissive: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  corrugatedWhite: THREE.CanvasTexture;
  archSoffitGrid: THREE.CanvasTexture;
  spaceInspiriumSign: THREE.CanvasTexture;
  spaceInspiriumSignEmissive: THREE.CanvasTexture;
  scgiFrontSign: THREE.CanvasTexture;
  scgiFrontSignEmissive: THREE.CanvasTexture;
  gateWallFront: THREE.CanvasTexture;
  gateWallFrontEmissive: THREE.CanvasTexture;
  gateRoyalPortrait: THREE.CanvasTexture;
  gateHoursSign: THREE.CanvasTexture;
  gateStopSign: THREE.CanvasTexture;
  gateDirInSign: THREE.CanvasTexture;
  gateDirOutSign: THREE.CanvasTexture;
  verticalViewSign: THREE.CanvasTexture;
  horizonSign: THREE.CanvasTexture;
  fenceMeshPanel: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Lush Ultrarealistic 3D Cartoon Grass & Campus Parkland Texture
  const terrainCanvas = document.createElement('canvas');
  terrainCanvas.width = 512;
  terrainCanvas.height = 512;
  const tctx = terrainCanvas.getContext('2d')!;
  tctx.fillStyle = '#68b84c';
  tctx.fillRect(0, 0, 512, 512);

  // Subtle mowed-lawn & organic soil variation patches
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 4 + Math.random() * 22;
    const shade = Math.random();
    if (shade < 0.45) {
      tctx.fillStyle = 'rgba(134, 214, 78, 0.22)';
    } else if (shade < 0.85) {
      tctx.fillStyle = 'rgba(72, 152, 54, 0.22)';
    } else {
      tctx.fillStyle = 'rgba(182, 178, 118, 0.14)';
    }
    tctx.beginPath();
    tctx.arc(x, y, r, 0, Math.PI * 2);
    tctx.fill();
  }
  const terrainColor = new THREE.CanvasTexture(terrainCanvas);
  terrainColor.colorSpace = THREE.SRGBColorSpace;
  terrainColor.wrapS = THREE.RepeatWrapping;
  terrainColor.wrapT = THREE.RepeatWrapping;
  terrainColor.repeat.set(16, 16);
  terrainColor.anisotropy = maxAnisotropy;

  // 2. Clean Asphalt Road Texture with subtle aggregate & dashed center line
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = 256;
  roadCanvas.height = 256;
  const rctx = roadCanvas.getContext('2d')!;
  rctx.fillStyle = '#424957';
  rctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    rctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    rctx.fillRect(x, y, 2, 2);
  }
  // Subtle road edge lines
  rctx.fillStyle = '#e2e8f0';
  rctx.fillRect(10, 0, 5, 256);
  rctx.fillRect(241, 0, 5, 256);
  // Center dashed line
  rctx.fillStyle = '#f8fafc';
  for (let y = 12; y < 256; y += 64) {
    rctx.fillRect(125, y, 6, 34);
  }
  const asphaltRoad = new THREE.CanvasTexture(roadCanvas);
  asphaltRoad.colorSpace = THREE.SRGBColorSpace;
  asphaltRoad.wrapS = THREE.RepeatWrapping;
  asphaltRoad.wrapT = THREE.RepeatWrapping;
  asphaltRoad.anisotropy = maxAnisotropy;

  // 3. Solar Panel Grid Texture (for Building 1, Building 2, and Carports)
  const solarCanvas = document.createElement('canvas');
  solarCanvas.width = 256;
  solarCanvas.height = 256;
  const sctx = solarCanvas.getContext('2d')!;
  const grad = sctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#132a52');
  grad.addColorStop(1, '#1e427d');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 256, 256);
  sctx.strokeStyle = 'rgba(186, 230, 253, 0.38)';
  sctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 32) {
    sctx.beginPath();
    sctx.moveTo(x, 0);
    sctx.lineTo(x, 256);
    sctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    sctx.beginPath();
    sctx.moveTo(0, y);
    sctx.lineTo(256, y);
    sctx.stroke();
  }
  const solarPanel = new THREE.CanvasTexture(solarCanvas);
  solarPanel.colorSpace = THREE.SRGBColorSpace;
  solarPanel.wrapS = THREE.RepeatWrapping;
  solarPanel.wrapT = THREE.RepeatWrapping;
  solarPanel.anisotropy = maxAnisotropy;

  // 4. Modern Facade Window Grid (Day color + Night warm emissive map)
  const winColorCanvas = document.createElement('canvas');
  winColorCanvas.width = 256;
  winColorCanvas.height = 256;
  const wc = winColorCanvas.getContext('2d')!;

  const winEmissiveCanvas = document.createElement('canvas');
  winEmissiveCanvas.width = 256;
  winEmissiveCanvas.height = 256;
  const we = winEmissiveCanvas.getContext('2d')!;

  // Base wall color & dark emissive background
  wc.fillStyle = '#eef2f6';
  wc.fillRect(0, 0, 256, 256);
  we.fillStyle = '#000000';
  we.fillRect(0, 0, 256, 256);

  const cols = 8;
  const rows = 4;
  const cellW = 256 / cols;
  const cellH = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cellW + 5;
      const wy = r * cellH + 10;
      const ww = cellW - 10;
      const wh = cellH - 20;

      // Glass window pane in daytime
      const g = wc.createLinearGradient(wx, wy, wx + ww, wy + wh);
      g.addColorStop(0, '#38bdf8');
      g.addColorStop(1, '#1d4ed8');
      wc.fillStyle = g;
      wc.fillRect(wx, wy, ww, wh);
      wc.strokeStyle = '#94a3b8';
      wc.lineWidth = 2;
      wc.strokeRect(wx, wy, ww, wh);

      // Night window illumination (mix of warm amber & cool interior light, some dark)
      const litChance = (r * 7 + c * 13) % 10;
      if (litChance < 7) {
        we.fillStyle = litChance % 3 === 0 ? '#bae6fd' : '#fde68a';
        we.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
      }
    }
  }

  const windowFacadeColor = new THREE.CanvasTexture(winColorCanvas);
  windowFacadeColor.colorSpace = THREE.SRGBColorSpace;
  windowFacadeColor.wrapS = THREE.RepeatWrapping;
  windowFacadeColor.wrapT = THREE.RepeatWrapping;
  windowFacadeColor.anisotropy = maxAnisotropy;

  const windowFacadeEmissive = new THREE.CanvasTexture(winEmissiveCanvas);
  windowFacadeEmissive.colorSpace = THREE.SRGBColorSpace;
  windowFacadeEmissive.wrapS = THREE.RepeatWrapping;
  windowFacadeEmissive.wrapT = THREE.RepeatWrapping;
  windowFacadeEmissive.anisotropy = maxAnisotropy;

  // 5. Water Ripple Texture
  const waterCanvas = document.createElement('canvas');
  waterCanvas.width = 256;
  waterCanvas.height = 256;
  const wctx = waterCanvas.getContext('2d')!;
  wctx.fillStyle = '#ffffff';
  wctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 45; i++) {
    const cx = Math.random() * 256;
    const cy = Math.random() * 256;
    const r = 8 + Math.random() * 24;
    wctx.strokeStyle = 'rgba(200, 245, 255, 0.35)';
    wctx.lineWidth = 1.5;
    wctx.beginPath();
    wctx.arc(cx, cy, r, 0, Math.PI * 2);
    wctx.stroke();
  }
  const waterRipple = new THREE.CanvasTexture(waterCanvas);
  waterRipple.colorSpace = THREE.SRGBColorSpace;
  waterRipple.wrapS = THREE.RepeatWrapping;
  waterRipple.wrapT = THREE.RepeatWrapping;

  // 6. Vertical Corrugated White Architectural Cladding (for Space Inspirium)
  const corrCanvas = document.createElement('canvas');
  corrCanvas.width = 256;
  corrCanvas.height = 256;
  const cctx = corrCanvas.getContext('2d')!;
  cctx.fillStyle = '#f8fafc';
  cctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    const g = cctx.createLinearGradient(x, 0, x + 16, 0);
    g.addColorStop(0.0, '#cbd5e1');
    g.addColorStop(0.22, '#f8fafc');
    g.addColorStop(0.6, '#ffffff');
    g.addColorStop(0.85, '#e2e8f0');
    g.addColorStop(1.0, '#cbd5e1');
    cctx.fillStyle = g;
    cctx.fillRect(x, 0, 16, 256);
  }
  const corrugatedWhite = new THREE.CanvasTexture(corrCanvas);
  corrugatedWhite.colorSpace = THREE.SRGBColorSpace;
  corrugatedWhite.wrapS = THREE.RepeatWrapping;
  corrugatedWhite.wrapT = THREE.RepeatWrapping;
  corrugatedWhite.anisotropy = maxAnisotropy;

  // 7. Barrel Arch Coffered Grid Soffit (Space Inspirium Entrance Vault)
  const archCanvas = document.createElement('canvas');
  archCanvas.width = 256;
  archCanvas.height = 256;
  const actx = archCanvas.getContext('2d')!;
  actx.fillStyle = '#f3eee7';
  actx.fillRect(0, 0, 256, 256);
  actx.strokeStyle = '#64748b';
  actx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 32) {
    actx.beginPath();
    actx.moveTo(x, 0);
    actx.lineTo(x, 256);
    actx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    actx.beginPath();
    actx.moveTo(0, y);
    actx.lineTo(256, y);
    actx.stroke();
  }
  const archSoffitGrid = new THREE.CanvasTexture(archCanvas);
  archSoffitGrid.colorSpace = THREE.SRGBColorSpace;
  archSoffitGrid.wrapS = THREE.RepeatWrapping;
  archSoffitGrid.wrapT = THREE.RepeatWrapping;
  archSoffitGrid.anisotropy = maxAnisotropy;

  // 8. Space Inspirium Entrance Arch Backdrop Signage (Day & Night Emissive)
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 256;
  const sgctx = signCanvas.getContext('2d')!;
  sgctx.fillStyle = '#090d16';
  sgctx.fillRect(0, 0, 512, 256);

  const signEmCanvas = document.createElement('canvas');
  signEmCanvas.width = 512;
  signEmCanvas.height = 256;
  const sgEmCtx = signEmCanvas.getContext('2d')!;
  sgEmCtx.fillStyle = '#000000';
  sgEmCtx.fillRect(0, 0, 512, 256);

  const drawSignLogo = (ctx: CanvasRenderingContext2D, isEmissive: boolean) => {
    // Glowing blue rocket-A accent above "inspirium"
    const grad = ctx.createLinearGradient(150, 90, 420, 170);
    grad.addColorStop(0, isEmissive ? '#38bdf8' : '#38bdf8');
    grad.addColorStop(0.55, isEmissive ? '#60a5fa' : '#818cf8');
    grad.addColorStop(1, '#e0f2fe');

    ctx.fillStyle = isEmissive ? '#e0f2fe' : '#f8fafc';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('SPACE', 330, 118);

    ctx.fillStyle = grad;
    ctx.font = '700 48px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('inspirium', 318, 168);

    // Subtle blue triangular chevron emblem above text
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(295, 76);
    ctx.lineTo(306, 102);
    ctx.lineTo(284, 102);
    ctx.closePath();
    ctx.fill();
  };
  drawSignLogo(sgctx, false);
  drawSignLogo(sgEmCtx, true);

  const spaceInspiriumSign = new THREE.CanvasTexture(signCanvas);
  spaceInspiriumSign.colorSpace = THREE.SRGBColorSpace;
  spaceInspiriumSign.anisotropy = maxAnisotropy;

  const spaceInspiriumSignEmissive = new THREE.CanvasTexture(signEmCanvas);
  spaceInspiriumSignEmissive.colorSpace = THREE.SRGBColorSpace;
  spaceInspiriumSignEmissive.anisotropy = maxAnisotropy;

  // 9. SCGI (Building 3) Front Bronze-Brown Fascia Signboard (Day & Night Emissive)
  const scgiCanvas = document.createElement('canvas');
  scgiCanvas.width = 1024;
  scgiCanvas.height = 160;
  const scCtx = scgiCanvas.getContext('2d')!;
  const bronzeGrad = scCtx.createLinearGradient(0, 0, 0, 160);
  bronzeGrad.addColorStop(0, '#8d6c53');
  bronzeGrad.addColorStop(0.5, '#735640');
  bronzeGrad.addColorStop(1, '#5e4533');
  scCtx.fillStyle = bronzeGrad;
  scCtx.fillRect(0, 0, 1024, 160);
  scCtx.fillStyle = 'rgba(255,255,255,0.08)';
  scCtx.fillRect(0, 4, 1024, 4);

  const scgiEmCanvas = document.createElement('canvas');
  scgiEmCanvas.width = 1024;
  scgiEmCanvas.height = 160;
  const scEmCtx = scgiEmCanvas.getContext('2d')!;
  scEmCtx.fillStyle = '#000000';
  scEmCtx.fillRect(0, 0, 1024, 160);

  const drawScgiText = (ctx: CanvasRenderingContext2D, isEmissive: boolean) => {
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isEmissive ? '#fef3c7' : '#f8f5ef';
    ctx.shadowColor = isEmissive ? 'rgba(253, 230, 138, 0.55)' : 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = isEmissive ? 6 : 3;
    ctx.shadowOffsetY = isEmissive ? 0 : 2;

    ctx.font = '700 28px "Prompt", "Noto Sans Thai", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('ศูนย์ภูมิสารสนเทศสิรินธร (สภ.)', 462, 84);

    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Sirindhorn Center for Geo-informatics (SCGI)', 562, 84);
  };
  drawScgiText(scCtx, false);
  drawScgiText(scEmCtx, true);

  const scgiFrontSign = new THREE.CanvasTexture(scgiCanvas);
  scgiFrontSign.colorSpace = THREE.SRGBColorSpace;
  scgiFrontSign.anisotropy = maxAnisotropy;

  const scgiFrontSignEmissive = new THREE.CanvasTexture(scgiEmCanvas);
  scgiFrontSignEmissive.colorSpace = THREE.SRGBColorSpace;
  scgiFrontSignEmissive.anisotropy = maxAnisotropy;

  // 10. Front Entrance Gate Central ACP Wall & GISTDA Signboard (Image 2: ด้านหน้าประตู 1)
  const gwCanvas = document.createElement('canvas');
  gwCanvas.width = 1024;
  gwCanvas.height = 420;
  const gwCtx = gwCanvas.getContext('2d')!;
  const acpGrad = gwCtx.createLinearGradient(0, 0, 0, 420);
  acpGrad.addColorStop(0, '#cfd6df');
  acpGrad.addColorStop(0.5, '#c4ccd6');
  acpGrad.addColorStop(1, '#b6bfc9');
  gwCtx.fillStyle = acpGrad;
  gwCtx.fillRect(0, 0, 1024, 420);

  // ACP Grid Cladding Panel Seams (7 cols x 3 rows)
  gwCtx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
  gwCtx.lineWidth = 2;
  for (let c = 1; c < 7; c++) {
    const px = Math.round((c / 7) * 1024);
    gwCtx.beginPath();
    gwCtx.moveTo(px, 0);
    gwCtx.lineTo(px, 420);
    gwCtx.stroke();
  }
  for (let r = 1; r < 3; r++) {
    const py = Math.round((r / 3) * 420);
    gwCtx.beginPath();
    gwCtx.moveTo(0, py);
    gwCtx.lineTo(1024, py);
    gwCtx.stroke();
  }

  const gwEmCanvas = document.createElement('canvas');
  gwEmCanvas.width = 1024;
  gwEmCanvas.height = 420;
  const gwEmCtx = gwEmCanvas.getContext('2d')!;
  gwEmCtx.fillStyle = '#000000';
  gwEmCtx.fillRect(0, 0, 1024, 420);

  const drawGateWallBranding = (ctx: CanvasRenderingContext2D, isEmissive: boolean) => {
    // Stylized GISTDA Orbit Swoosh + Wordmark
    ctx.save();
    ctx.translate(512, 106);

    // Blue-Green-Cyan Orbit Ribbon above "GISTDA"
    const orbGrad = ctx.createLinearGradient(-105, -40, 105, 10);
    orbGrad.addColorStop(0, '#0284c7');
    orbGrad.addColorStop(0.55, '#0d9488');
    orbGrad.addColorStop(1, '#22c55e');
    ctx.strokeStyle = orbGrad;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(-6, -4, 88, 22, -0.24, Math.PI * 0.9, Math.PI * 1.92);
    ctx.stroke();

    ctx.fillStyle = isEmissive ? '#bae6fd' : '#0f3d7a';
    ctx.font = 'italic 800 62px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = isEmissive ? 'rgba(186,230,253,0.65)' : 'rgba(15,23,42,0.28)';
    ctx.shadowBlur = isEmissive ? 8 : 4;
    ctx.shadowOffsetY = isEmissive ? 0 : 2;
    ctx.fillText('GISTDA', 6, 8);
    ctx.restore();

    // Thai & English Agency Lettering (Image 2)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isEmissive ? '#e2e8f0' : '#334155';
    ctx.shadowColor = isEmissive ? 'rgba(226,232,240,0.4)' : 'rgba(255,255,255,0.45)';
    ctx.shadowBlur = isEmissive ? 4 : 1;
    ctx.shadowOffsetY = 1;

    ctx.font = '700 28px "Prompt", "Noto Sans Thai", sans-serif';
    ctx.fillText('สำนักงานพัฒนาเทคโนโลยีอวกาศและภูมิสารสนเทศ (องค์การมหาชน)', 512, 198);

    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Geo-Informatics and Space Technology Development Agency (Public Organization)', 512, 250);

    ctx.font = '600 18px "Prompt", "Noto Sans Thai", sans-serif';
    ctx.fillText('กระทรวงการอุดมศึกษา วิทยาศาสตร์ วิจัยและนวัตกรรม (อว.)', 512, 300);
  };
  drawGateWallBranding(gwCtx, false);
  drawGateWallBranding(gwEmCtx, true);

  const gateWallFront = new THREE.CanvasTexture(gwCanvas);
  gateWallFront.colorSpace = THREE.SRGBColorSpace;
  gateWallFront.anisotropy = maxAnisotropy;

  const gateWallFrontEmissive = new THREE.CanvasTexture(gwEmCanvas);
  gateWallFrontEmissive.colorSpace = THREE.SRGBColorSpace;
  gateWallFrontEmissive.anisotropy = maxAnisotropy;

  // 11. Ceremonial Roof Royal Portrait Frame (Image 2 & 4)
  const rpCanvas = document.createElement('canvas');
  rpCanvas.width = 256;
  rpCanvas.height = 384;
  const rpCtx = rpCanvas.getContext('2d')!;
  rpCtx.fillStyle = '#d4af37'; // Ornate gold outer frame
  rpCtx.fillRect(0, 0, 256, 384);
  rpCtx.fillStyle = '#0f3f7a'; // Royal blue inner backdrop
  rpCtx.fillRect(18, 22, 220, 340);
  // Stylized gold-draped portrait silhouette & floral trim
  const skyB = rpCtx.createLinearGradient(18, 22, 18, 362);
  skyB.addColorStop(0, '#7dd3fc');
  skyB.addColorStop(0.65, '#38bdf8');
  skyB.addColorStop(1, '#1e3a8a');
  rpCtx.fillStyle = skyB;
  rpCtx.fillRect(28, 32, 200, 320);
  rpCtx.fillStyle = '#7f1d1d';
  rpCtx.fillRect(68, 300, 120, 52);
  rpCtx.fillStyle = '#eab308';
  rpCtx.beginPath();
  rpCtx.arc(128, 126, 22, 0, Math.PI * 2);
  rpCtx.fill();
  rpCtx.fillStyle = '#60a5fa';
  rpCtx.fillRect(96, 150, 64, 152);
  rpCtx.fillStyle = '#facc15';
  rpCtx.fillRect(118, 150, 20, 152);
  rpCtx.strokeStyle = '#fde047';
  rpCtx.lineWidth = 8;
  rpCtx.strokeRect(18, 22, 220, 340);

  const gateRoyalPortrait = new THREE.CanvasTexture(rpCanvas);
  gateRoyalPortrait.colorSpace = THREE.SRGBColorSpace;
  gateRoyalPortrait.anisotropy = maxAnisotropy;

  // 12. Entrance Gate Operational Signs ("เวลาเปิด-ปิด", "หยุด ตรวจ", "เข้า", "ออก")
  const makeMiniSign = (
    bg: string,
    fg: string,
    border: string,
    line1: string,
    line2?: string,
  ): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 144);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (line2) {
      ctx.font = '700 34px "Prompt", "Noto Sans Thai", sans-serif';
      ctx.fillText(line1, 128, 60);
      ctx.font = '700 28px "Prompt", "Noto Sans Thai", sans-serif';
      ctx.fillText(line2, 128, 108);
    } else {
      ctx.font = '700 54px "Prompt", "Noto Sans Thai", sans-serif';
      ctx.fillText(line1, 128, 82);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  const gateHoursSign = makeMiniSign('#f8fafc', '#0f172a', '#64748b', 'เวลาเปิด-ปิด', '06.00-21.00 น.');
  const gateStopSign = makeMiniSign('#f8fafc', '#b91c1c', '#dc2626', 'หยุด', 'ตรวจ');
  const gateDirInSign = makeMiniSign('#1d4ed8', '#ffffff', '#e2e8f0', 'เข้า  ↑');
  const gateDirOutSign = makeMiniSign('#1d4ed8', '#ffffff', '#e2e8f0', 'ออก  ↑');

  // 13. Dormitory Building Signage ("Vertical View" & "Horizon")
  const vvCanvas = document.createElement('canvas');
  vvCanvas.width = 256;
  vvCanvas.height = 128;
  const vvCtx = vvCanvas.getContext('2d')!;
  vvCtx.fillStyle = '#4e5850'; // Matches olive-slate lobby tower wall
  vvCtx.fillRect(0, 0, 256, 128);
  vvCtx.fillStyle = '#f8fafc';
  vvCtx.textAlign = 'center';
  vvCtx.textBaseline = 'middle';
  vvCtx.font = 'italic 800 44px "Plus Jakarta Sans", sans-serif';
  vvCtx.fillText('Vertical', 118, 42);
  vvCtx.font = 'italic 800 42px "Plus Jakarta Sans", sans-serif';
  vvCtx.fillText('View', 152, 86);
  const verticalViewSign = new THREE.CanvasTexture(vvCanvas);
  verticalViewSign.colorSpace = THREE.SRGBColorSpace;
  verticalViewSign.anisotropy = maxAnisotropy;

  const hzCanvas = document.createElement('canvas');
  hzCanvas.width = 256;
  hzCanvas.height = 96;
  const hzCtx = hzCanvas.getContext('2d')!;
  hzCtx.fillStyle = '#cbd5e1'; // Matches light concrete portal fascia
  hzCtx.fillRect(0, 0, 256, 96);
  hzCtx.fillStyle = '#ffffff';
  hzCtx.shadowColor = 'rgba(15, 23, 42, 0.35)';
  hzCtx.shadowBlur = 4;
  hzCtx.shadowOffsetY = 2;
  hzCtx.font = 'italic 700 48px "Georgia", serif';
  hzCtx.textAlign = 'center';
  hzCtx.textBaseline = 'middle';
  hzCtx.fillText('Horizon', 128, 48);
  const horizonSign = new THREE.CanvasTexture(hzCanvas);
  horizonSign.colorSpace = THREE.SRGBColorSpace;
  horizonSign.anisotropy = maxAnisotropy;

  // 14. Galvanized Welded 3D & Chain-Link Security Fence Mesh Texture (alpha cutout)
  const fenceCanvas = document.createElement('canvas');
  fenceCanvas.width = 256;
  fenceCanvas.height = 256;
  const fctx = fenceCanvas.getContext('2d')!;
  fctx.clearRect(0, 0, 256, 256);

  // Subtle diagonal chain-link diamond weave (Photo 2)
  fctx.strokeStyle = 'rgba(203, 213, 225, 0.72)';
  fctx.lineWidth = 2.2;
  for (let d = -256; d <= 512; d += 24) {
    fctx.beginPath();
    fctx.moveTo(d, 0);
    fctx.lineTo(d + 256, 256);
    fctx.stroke();

    fctx.beginPath();
    fctx.moveTo(d, 256);
    fctx.lineTo(d + 256, 0);
    fctx.stroke();
  }

  // Crisp bright galvanized vertical welded wires (Photo 1)
  for (let x = 8; x < 256; x += 24) {
    fctx.fillStyle = '#e2e8f0';
    fctx.fillRect(x - 2, 0, 4, 256);
    fctx.fillStyle = '#ffffff';
    fctx.fillRect(x - 1, 0, 1.5, 256);
  }

  // Horizontal cross-wires + two 3D V-bend stiffener bands
  for (const y of [10, 58, 72, 128, 174, 188, 244]) {
    fctx.fillStyle = '#cbd5e1';
    fctx.fillRect(0, y - 2, 256, 4.5);
    fctx.fillStyle = '#f8fafc';
    fctx.fillRect(0, y - 1, 256, 1.8);
  }

  const fenceMeshPanel = new THREE.CanvasTexture(fenceCanvas);
  fenceMeshPanel.colorSpace = THREE.SRGBColorSpace;
  fenceMeshPanel.wrapS = THREE.RepeatWrapping;
  fenceMeshPanel.wrapT = THREE.ClampToEdgeWrapping;
  fenceMeshPanel.anisotropy = maxAnisotropy;

  return {
    terrainColor,
    asphaltRoad,
    solarPanel,
    windowFacadeColor,
    windowFacadeEmissive,
    waterRipple,
    corrugatedWhite,
    archSoffitGrid,
    spaceInspiriumSign,
    spaceInspiriumSignEmissive,
    scgiFrontSign,
    scgiFrontSignEmissive,
    gateWallFront,
    gateWallFrontEmissive,
    gateRoyalPortrait,
    gateHoursSign,
    gateStopSign,
    gateDirInSign,
    gateDirOutSign,
    verticalViewSign,
    horizonSign,
    fenceMeshPanel,
    dispose: () => {
      terrainColor.dispose();
      asphaltRoad.dispose();
      solarPanel.dispose();
      windowFacadeColor.dispose();
      windowFacadeEmissive.dispose();
      waterRipple.dispose();
      corrugatedWhite.dispose();
      archSoffitGrid.dispose();
      spaceInspiriumSign.dispose();
      spaceInspiriumSignEmissive.dispose();
      scgiFrontSign.dispose();
      scgiFrontSignEmissive.dispose();
      gateWallFront.dispose();
      gateWallFrontEmissive.dispose();
      gateRoyalPortrait.dispose();
      gateHoursSign.dispose();
      gateStopSign.dispose();
      gateDirInSign.dispose();
      gateDirOutSign.dispose();
      verticalViewSign.dispose();
      horizonSign.dispose();
      fenceMeshPanel.dispose();
    },
  };
}
