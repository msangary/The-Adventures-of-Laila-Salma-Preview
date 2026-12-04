// ============================================================================
// STUDIO GHIBLI SCULPTED INTERIOR FURNITURE LIBRARY (LS.aptFurniture)
// High-detail beveled, lathe-turned, cloth-draped & hand-painted 3D furniture
// for Laila & Salma's Blueprint Apartment (zero primitive cubes!).
// ============================================================================
(function (LS) {
  'use strict';

  const F = {};
  LS.aptFurniture = F;

  // --------------------------------------------------------------------------
  // SHARED HAND-PAINTED GHIBLI TEXTURES (Cached once per session!)
  // --------------------------------------------------------------------------
  const texCache = {};

  function getOakTex(variant) {
    const key = 'oak_' + (variant || 'warm');
    if (texCache[key]) return texCache[key];
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const palettes = {
      warm:  { base: '#b07a48', mid: '#9d6839', grain: 'rgba(72,40,16,0.34)',  hi: 'rgba(255,232,200,0.16)' },
      light: { base: '#c99c6e', mid: '#ba8b5c', grain: 'rgba(84,52,24,0.26)',  hi: 'rgba(255,240,218,0.16)' },
      taupe: { base: '#87786b', mid: '#78695c', grain: 'rgba(48,38,30,0.22)',  hi: 'rgba(245,236,224,0.12)' },
      cream: { base: '#dfd0ba', mid: '#d1be9f', grain: 'rgba(88,68,48,0.18)',  hi: 'rgba(255,250,240,0.16)' }
    };
    const p = palettes[variant || 'warm'] || palettes.warm;
    ctx.fillStyle = p.base; ctx.fillRect(0, 0, 512, 512);
    // Soft watercolor wood washes
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? p.mid : p.hi;
      ctx.globalAlpha = 0.30;
      ctx.fillRect(0, i * 32, 512, 18 + (i % 3) * 6);
    }
    ctx.globalAlpha = 1.0;
    // Flowing organic grain lines
    ctx.strokeStyle = p.grain;
    ctx.lineWidth = 2.4;
    for (let g = 0; g < 38; g++) {
      const y0 = g * 13.8;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(160, y0 + Math.sin(g) * 6, 350, y0 - Math.cos(g * 0.7) * 6, 512, y0 + Math.sin(g * 1.3) * 4);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache[key] = tex;
    return tex;
  }

  function getPatchworkQuiltTex() {
    if (texCache.patchwork) return texCache.patchwork;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const cols = ['#df7d93', '#e8c45e', '#75b58c', '#6ba3cc', '#a98bc7', '#e59b6c'];
    const grid = 6, sz = 512 / grid;
    for (let r = 0; r < grid; r++) {
      for (let col = 0; col < grid; col++) {
        ctx.fillStyle = cols[(r * 2 + col * 3) % cols.length];
        ctx.fillRect(col * sz, r * sz, sz, sz);
        // Soft hand-painted inner glow
        ctx.fillStyle = 'rgba(255,250,240,0.14)';
        ctx.fillRect(col * sz + 6, r * sz + 6, sz - 12, sz - 12);
        // Crisp stitched seam lines
        ctx.strokeStyle = 'rgba(68,44,36,0.42)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 4]);
        ctx.strokeRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
      }
    }
    ctx.setLineDash([]);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache.patchwork = tex;
    return tex;
  }

  function getRainbowThrowTex() {
    if (texCache.rainbowThrow) return texCache.rainbowThrow;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const bands = ['#e07889', '#eba663', '#ebd465', '#7ec296', '#6da4d8', '#ae90d4', '#e07889'];
    const bh = 512 / bands.length;
    bands.forEach((hex, i) => {
      ctx.fillStyle = hex;
      ctx.fillRect(0, i * bh, 512, bh + 2);
      // Soft woven knit stripes
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (let x = 0; x < 512; x += 14) {
        ctx.fillRect(x, i * bh + 4, 4, bh - 8);
      }
      ctx.fillStyle = 'rgba(72,46,38,0.18)';
      ctx.fillRect(0, i * bh, 512, 3);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache.rainbowThrow = tex;
    return tex;
  }

  function getColorfulFloralDuvetTex() {
    if (texCache.floralDuvet) return texCache.floralDuvet;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    // Cheerful sky-periwinkle & soft aqua watercolor base with subtle striped quilting
    const bg = ctx.createLinearGradient(0, 0, 512, 512);
    bg.addColorStop(0, '#74b7dc');
    bg.addColorStop(0.5, '#8ac7df');
    bg.addColorStop(1, '#9d9ce0');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);
    // Soft diagonal pastel scallop/stripe waves
    for (let i = -2; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 246, 224, 0.22)' : 'rgba(244, 152, 174, 0.24)';
      ctx.fillRect(0, i * 64, 512, 24);
    }
    // Hand-painted whimsical Studio Ghibli flowers, stars & mint leaves!
    const petals = ['#ff8fab', '#ffd166', '#fff3d6', '#ff9f68', '#c7a4ff'];
    for (let r = 0; r < 6; r++) {
      for (let col = 0; col < 6; col++) {
        const fx = 42 + col * 84 + ((r % 2) * 32);
        const fy = 42 + r * 84;
        // Mint leaves
        ctx.fillStyle = '#6ec292';
        ctx.beginPath(); ctx.ellipse(fx - 16, fy + 10, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx + 16, fy + 10, 12, 6, 0.5, 0, Math.PI * 2); ctx.fill();
        // 5-petal blossom
        ctx.fillStyle = petals[(r * 3 + col) % petals.length];
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 10, fy + Math.sin(a) * 10, 8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffe169';
        ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Subtle soft fabric shadow folds
    for (let i = 0; i < 12; i++) {
      const grad = ctx.createLinearGradient(0, i * 44, 512, i * 44 + 24);
      grad.addColorStop(0, 'rgba(54,48,88,0)');
      grad.addColorStop(0.5, 'rgba(54,48,88,0.14)');
      grad.addColorStop(1, 'rgba(54,48,88,0)');
      ctx.fillStyle = grad; ctx.fillRect(0, i * 44, 512, 24);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache.floralDuvet = tex;
    return tex;
  }

  F.createColorfulSistersCarpetTex = function () {
    if (texCache.sistersCarpet) return texCache.sistersCarpet;
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 768;
    const ctx = c.getContext('2d');
    // Warm cream braided outer border
    ctx.fillStyle = '#f5e8d2'; ctx.fillRect(0, 0, 1024, 768);
    // Decorative scalloped fringe trim around edges
    ctx.fillStyle = '#e88b9c'; ctx.fillRect(28, 28, 968, 712);
    ctx.fillStyle = '#f7d16c'; ctx.fillRect(48, 48, 928, 672);
    ctx.fillStyle = '#6ec2b8'; ctx.fillRect(64, 64, 896, 640);
    // Joyful woven rainbow-pastel bands across the center!
    const bands = ['#f28da4', '#f7b267', '#fae178', '#78c99e', '#6cb8e6', '#a98fe0', '#f28da4', '#f7b267', '#fae178'];
    const innerY = 82, innerH = 604;
    const bh = innerH / bands.length;
    bands.forEach((hex, idx) => {
      const y = innerY + idx * bh;
      ctx.fillStyle = hex;
      ctx.fillRect(82, y, 860, bh + 1);
      // Woven yarn texture horizontal stitches
      ctx.fillStyle = 'rgba(255,252,244,0.22)';
      for (let x = 88; x < 934; x += 22) {
        ctx.fillRect(x, y + 6, 12, 4);
        ctx.fillRect(x + 8, y + bh - 12, 12, 4);
      }
      // Cheerful repeating cream diamonds & little stars on alternating stripes!
      ctx.fillStyle = 'rgba(255, 250, 238, 0.72)';
      for (let x = 128; x < 910; x += 72) {
        const cy = y + bh * 0.5;
        ctx.beginPath();
        ctx.moveTo(x, cy - 11); ctx.lineTo(x + 11, cy); ctx.lineTo(x, cy + 11); ctx.lineTo(x - 11, cy);
        ctx.closePath(); ctx.fill();
      }
    });
    // Soft central cream medallion with pastel rainbow arcs
    ctx.fillStyle = 'rgba(255, 249, 238, 0.85)';
    ctx.beginPath(); ctx.ellipse(512, 384, 150, 112, 0, 0, Math.PI * 2); ctx.fill();
    ['#f07b94', '#f7b267', '#f7dc6f', '#72c49c', '#69b4e3', '#a688dd'].forEach((col, i) => {
      ctx.strokeStyle = col; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(512, 424, 96 - i * 12, Math.PI, 0, false); ctx.stroke();
    });
    // Cute woven border stitch lines
    ctx.strokeStyle = 'rgba(92,62,48,0.25)'; ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]); ctx.strokeRect(18, 18, 988, 732); ctx.setLineDash([]);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = LS.maxAnisotropy || 8;
    texCache.sistersCarpet = tex;
    return tex;
  };

  F.createGhibliWindowVistaTex = function () {
    if (texCache.ghibliVista) return texCache.ghibliVista;
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 640;
    const ctx = c.getContext('2d');
    // Luminous Studio Ghibli morning sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, '#3a90dc');
    sky.addColorStop(0.45, '#72c2f4');
    sky.addColorStop(0.78, '#c5ebfc');
    sky.addColorStop(1, '#fff3cf');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1024, 640);

    // Warm golden morning sun & soft atmospheric halo
    const sunGrad = ctx.createRadialGradient(785, 138, 16, 785, 138, 180);
    sunGrad.addColorStop(0, 'rgba(255, 252, 224, 0.96)');
    sunGrad.addColorStop(0.28, 'rgba(255, 238, 176, 0.55)');
    sunGrad.addColorStop(1, 'rgba(255, 238, 176, 0)');
    ctx.fillStyle = sunGrad; ctx.fillRect(580, 0, 420, 340);

    // Sculpted multi-layered Ghibli Cumulus Clouds (periwinkle undersides + cream sunlit tops!)
    function drawCloud(cx, cy, sc) {
      const puffs = [[-64, 18, 42], [-22, 4, 56], [28, -4, 64], [78, 14, 46], [0, 22, 54]];
      ctx.fillStyle = 'rgba(148, 178, 218, 0.48)';
      puffs.forEach(p => { ctx.beginPath(); ctx.arc(cx + p[0] * sc, cy + (p[1] + 10) * sc, p[2] * sc, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = 'rgba(255, 253, 246, 0.96)';
      puffs.forEach(p => { ctx.beginPath(); ctx.arc(cx + p[0] * sc, cy + p[1] * sc, p[2] * sc, 0, Math.PI * 2); ctx.fill(); });
    }
    drawCloud(210, 148, 1.15);
    drawCloud(565, 118, 0.88);
    drawCloud(895, 215, 0.78);

    // Far misty blue-violet mountain ridge
    ctx.fillStyle = '#8db4cf';
    ctx.beginPath();
    ctx.moveTo(0, 415); ctx.quadraticCurveTo(185, 315, 390, 382);
    ctx.quadraticCurveTo(620, 290, 840, 365); ctx.quadraticCurveTo(960, 335, 1024, 372);
    ctx.lineTo(1024, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();

    // Sparkling sunlit blue bay / river ribbon in the valley
    const water = ctx.createLinearGradient(0, 395, 0, 455);
    water.addColorStop(0, '#6bc0ea'); water.addColorStop(1, '#9be0f7');
    ctx.fillStyle = water; ctx.fillRect(0, 396, 1024, 62);
    ctx.fillStyle = 'rgba(255,250,224,0.65)';
    for (let i = 0; i < 14; i++) ctx.fillRect(680 + (i % 5) * 32 - i * 8, 404 + i * 3.5, 38 - i * 1.4, 2.5);

    // Midground sunlit rolling emerald hills
    ctx.fillStyle = '#6db364';
    ctx.beginPath();
    ctx.moveTo(0, 458); ctx.quadraticCurveTo(220, 392, 470, 446);
    ctx.quadraticCurveTo(750, 492, 1024, 418); ctx.lineTo(1024, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();

    // Charming Ghibli Mediterranean / Garden Town Houses with warm terracotta roofs!
    function drawVilla(x, y, w, h, wallHex, roofHex) {
      ctx.fillStyle = wallHex; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = roofHex;
      ctx.beginPath(); ctx.moveTo(x - 8, y + 2); ctx.lineTo(x + w * 0.5, y - h * 0.45); ctx.lineTo(x + w + 8, y + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff5cc';
      ctx.fillRect(x + w * 0.22, y + h * 0.28, w * 0.18, h * 0.28);
      ctx.fillRect(x + w * 0.60, y + h * 0.28, w * 0.18, h * 0.28);
    }
    drawVilla(245, 416, 62, 46, '#faeed9', '#cf6a4c');
    drawVilla(322, 424, 52, 40, '#f4e3c8', '#d97b54');
    drawVilla(695, 434, 68, 48, '#fbf2e0', '#c86044');
    drawVilla(782, 426, 54, 42, '#f3e5cc', '#d77852');

    // Foreground lush sunlit garden terrace, cypress trees & blossoming sakura canopy!
    ctx.fillStyle = '#4e964b';
    ctx.beginPath();
    ctx.moveTo(0, 520); ctx.quadraticCurveTo(320, 472, 640, 518);
    ctx.quadraticCurveTo(860, 545, 1024, 490); ctx.lineTo(1024, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();

    // Tall Mediterranean cypress silhouettes
    [[148, 465, 16, 72], [435, 476, 13, 56], [892, 462, 18, 82]].forEach(tr => {
      ctx.fillStyle = '#2f6a3c';
      ctx.beginPath(); ctx.ellipse(tr[0], tr[1], tr[2], tr[3], 0, 0, Math.PI * 2); ctx.fill();
    });

    // Lush foreground Ghibli leafy boughs & blossoming pink sakura branches framing the corners!
    function drawTreeCanopy(cx, cy, r, cDark, cMid, cHi) {
      ctx.fillStyle = cDark;
      for (let i = 0; i < 6; i++) { const a = i * 1.05; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.35 + 14, r * 0.62, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = cMid;
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.30, r * 0.55, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = cHi;
      for (let i = 0; i < 4; i++) { const a = i * 1.4 - 0.8; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.35, cy - r * 0.20 + Math.sin(a) * r * 0.15, r * 0.36, 0, Math.PI * 2); ctx.fill(); }
    }
    drawTreeCanopy(72, 540, 115, '#2e6b3a', '#4fa052', '#8cd46c');
    drawTreeCanopy(955, 535, 125, '#c96f8c', '#f2a4bc', '#ffdce8');
    drawTreeCanopy(530, 588, 95, '#357740', '#5eb05c', '#9ee078');

    // Distant gliding white birds in the morning sky
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    [[410, 210, 11], [442, 198, 9], [468, 214, 8]].forEach(b => {
      ctx.beginPath(); ctx.moveTo(b[0] - b[2], b[1] + 4); ctx.quadraticCurveTo(b[0] - b[2] * 0.4, b[1] - 4, b[0], b[1] + 2);
      ctx.quadraticCurveTo(b[0] + b[2] * 0.4, b[1] - 4, b[0] + b[2], b[1] + 4); ctx.stroke();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = LS.maxAnisotropy || 8;
    texCache.ghibliVista = tex;
    return tex;
  };

  function getCatSketchTex(bgHex) {
    const key = 'cat_' + (bgHex || 'white');
    if (texCache[key]) return texCache[key];
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex || '#fffdf7'; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#4e423b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    // Cute hand-drawn cat face doodle!
    ctx.beginPath(); ctx.arc(128, 138, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(82, 102); ctx.lineTo(74, 52); ctx.lineTo(116, 86); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(174, 102); ctx.lineTo(182, 52); ctx.lineTo(140, 86); ctx.stroke();
    ctx.fillStyle = '#4e423b';
    ctx.beginPath(); ctx.arc(108, 132, 6, 0, Math.PI * 2); ctx.arc(148, 132, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(120, 148); ctx.quadraticCurveTo(128, 158, 136, 148); ctx.stroke();
    // Whiskers
    [136, 150].forEach(wy => {
      ctx.beginPath(); ctx.moveTo(54, wy); ctx.lineTo(86, wy + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(202, wy); ctx.lineTo(170, wy + 2); ctx.stroke();
    });
    const tex = new THREE.CanvasTexture(c);
    texCache[key] = tex;
    return tex;
  }

  // --------------------------------------------------------------------------
  // SCULPTED 3D GEOMETRY PRIMITIVES (Beveled, Organic, Lathe & Cloth!)
  // --------------------------------------------------------------------------
  function makeRoundedShape(w, h, r) {
    const rad = Math.min(r || 0.03, w * 0.45, h * 0.45);
    const hw = w * 0.5, hh = h * 0.5;
    const s = new THREE.Shape();
    s.moveTo(-hw + rad, -hh);
    s.lineTo(hw - rad, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
    s.lineTo(hw, hh - rad);
    s.quadraticCurveTo(hw, hh, hw - rad, hh);
    s.lineTo(-hw + rad, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
    s.lineTo(-hw, -hh + rad);
    s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
    return s;
  }

  // Smooth beveled 3D block centered at origin (replaces harsh BoxGeometry!)
  function createRoundedBox(w, h, d, radius, bevel, mat) {
    const b = Math.min(bevel || 0.015, w * 0.2, h * 0.2, d * 0.2);
    const shape = makeRoundedShape(Math.max(0.01, w - b * 2), Math.max(0.01, h - b * 2), radius || 0.03);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.005, d - b * 2),
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2,
      curveSegments: 5
    });
    geo.center();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Plump sculpted pillow with pinched seams & soft organic center puff!
  function createSculptedPillow(w, h, d, mat, seed) {
    const geo = new THREE.BoxGeometry(w, h, d, 10, 6, 8);
    const pos = geo.attributes.position;
    const s = seed || 1.0;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const nx = x / (w * 0.5), ny = y / (h * 0.5), nz = z / (d * 0.5);
      // Pinch edges & puff center organically
      const puff = Math.cos(nx * Math.PI * 0.46) * Math.cos(nz * Math.PI * 0.46);
      const pinch = 0.28 + 0.72 * Math.max(0, puff);
      const crease = Math.sin(nx * 3.1 + s) * Math.cos(nz * 2.5 + s) * 0.014;
      y = y * pinch + (ny > 0 ? puff * h * 0.18 + crease : -puff * h * 0.08);
      // Slightly flare corners like real sewn pillow ears
      const cornerFlare = 1.0 + 0.06 * Math.abs(nx * nz);
      pos.setXYZ(i, x * cornerFlare, y, z * cornerFlare);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Organic draped blanket/duvet wrapping over a mattress with wavy side & foot folds!
  function createDrapedBlanket(w, len, thickness, sideDrop, footDrop, mat, opts) {
    const cfg = opts || {};
    const segX = cfg.segX || 22, segZ = cfg.segZ || 24;
    const geo = new THREE.PlaneGeometry(w + sideDrop * 2, len + footDrop, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const halfW = w * 0.5;
    const halfL = len * 0.5;
    const waveAmp = cfg.waveAmp !== undefined ? cfg.waveAmp : 0.028;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let z = pos.getZ(i) + footDrop * 0.5; // shift so back stays aligned, front drapes over foot
      let y = thickness;

      // Natural organic ripples across top of duvet
      y += Math.sin(x * 5.2 + z * 2.6 + (cfg.seed || 0)) * waveAmp
        + Math.cos(z * 6.5 - x * 3.1) * (waveAmp * 0.6);

      // Softly bend down over Left & Right edges of the mattress
      const ax = Math.abs(x);
      if (ax > halfW) {
        const over = ax - halfW;
        const t = Math.min(1, over / Math.max(0.01, sideDrop));
        const fold = Math.sin(z * 11.0 + (x > 0 ? 0.5 : 2.1)) * 0.025 * t;
        x = Math.sign(x) * (halfW + Math.sin(t * Math.PI * 0.5) * 0.07 + fold);
        y -= (1 - Math.cos(t * Math.PI * 0.5)) * sideDrop + Math.abs(fold) * 0.4;
      }

      // Softly drape over the foot edge (+Z)
      if (z > halfL && footDrop > 0.01) {
        const overZ = z - halfL;
        const tz = Math.min(1, overZ / Math.max(0.01, footDrop));
        const foldZ = Math.sin(x * 12.5 + 1.2) * 0.028 * tz;
        z = halfL + Math.sin(tz * Math.PI * 0.5) * 0.07 + foldZ;
        y -= (1 - Math.cos(tz * Math.PI * 0.5)) * footDrop;
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  // Tapered wooden furniture leg
  function createTaperedLeg(h, rTop, rBot, mat) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 10), mat);
    m.castShadow = true;
    return m;
  }

  // Sleek metallic U-shaped cabinet handle
  function createUHandle(len, depth, radius, mat, horizontal) {
    const hl = len * 0.5;
    const pts = horizontal
      ? [new THREE.Vector3(-hl, 0, 0), new THREE.Vector3(-hl, 0, depth), new THREE.Vector3(hl, 0, depth), new THREE.Vector3(hl, 0, 0)]
      : [new THREE.Vector3(0, -hl, 0), new THREE.Vector3(0, -hl, depth), new THREE.Vector3(0, hl, depth), new THREE.Vector3(0, hl, 0)];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 12, radius || 0.008, 6, false), mat);
  }

  // Sculpted terracotta potted succulent (matches the desks in the sisters' room art!)
  function buildPottedSucculent(scale) {
    const g = new THREE.Group();
    const potPts = [
      new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.055, 0.0),
      new THREE.Vector2(0.074, 0.11), new THREE.Vector2(0.082, 0.118),
      new THREE.Vector2(0.082, 0.135), new THREE.Vector2(0.068, 0.135),
      new THREE.Vector2(0.062, 0.115)
    ];
    const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 14), LS.makeToonMat(0xc96b45));
    pot.castShadow = true; g.add(pot);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.02, 10), LS.makeToonMat(0x523725));
    soil.position.y = 0.118; g.add(soil);
    const leafMat = LS.makeToonMat(0x5e8f56);
    const leafMat2 = LS.makeToonMat(0x74a867);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const tier = i < 4 ? 0 : 1;
      const lf = new THREE.Mesh(new THREE.ConeGeometry(0.024, tier === 0 ? 0.12 : 0.095, 6), tier === 0 ? leafMat : leafMat2);
      lf.position.set(Math.cos(a) * (tier === 0 ? 0.024 : 0.042), 0.165, Math.sin(a) * (tier === 0 ? 0.024 : 0.042));
      lf.rotation.z = -Math.cos(a) * (tier === 0 ? 0.28 : 0.52);
      lf.rotation.x = Math.sin(a) * (tier === 0 ? 0.28 : 0.52);
      g.add(lf);
    }
    if (scale) g.scale.setScalar(scale);
    return g;
  }

  // Sculpted cup of colorful pencils!
  function buildPencilCup() {
    const g = new THREE.Group();
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.11, 12), LS.makeToonMat(0xeae0d2));
    cup.position.y = 0.055; cup.castShadow = true; g.add(cup);
    const cols = [0xe76f51, 0xf4a261, 0xe9c46a, 0x2a9d8f, 0x457b9d, 0x9b5de5];
    cols.forEach((hex, i) => {
      const a = (i / cols.length) * Math.PI * 2;
      const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.17, 6), LS.makeToonMat(hex));
      pen.position.set(Math.cos(a) * 0.018, 0.105, Math.sin(a) * 0.018);
      pen.rotation.z = -Math.cos(a) * 0.14;
      pen.rotation.x = Math.sin(a) * 0.14;
      g.add(pen);
    });
    return g;
  }

  // Adorable tan floppy-eared plush bunny (for Salma's slatted bed!)
  function buildFloppyPlushBunny() {
    const g = new THREE.Group();
    const furMat = LS.makeToonMat(0xb99373);
    const bellyMat = LS.makeToonMat(0xdec4aa);
    const noseMat = LS.makeToonMat(0x52392d);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), furMat);
    body.scale.set(0.95, 1.15, 0.85); body.position.set(0, 0.12, 0); body.castShadow = true; g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), bellyMat);
    belly.position.set(0, 0.12, 0.06); g.add(belly);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), furMat);
    head.position.set(0, 0.27, 0.01); head.castShadow = true; g.add(head);
    // Floppy ears draping down sides of head!
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), furMat);
      ear.scale.set(0.75, 2.35, 0.55);
      ear.position.set(side * 0.095, 0.22, 0.0);
      ear.rotation.z = side * 0.34;
      g.add(ear);
      // Cute arms & stubby sitting legs
      const arm = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), furMat);
      arm.scale.set(0.85, 1.55, 0.85);
      arm.position.set(side * 0.10, 0.14, 0.05); arm.rotation.z = side * 0.55; g.add(arm);
      const leg = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), furMat);
      leg.scale.set(0.9, 0.8, 1.55);
      leg.position.set(side * 0.072, 0.04, 0.095); g.add(leg);
      // Eyes
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), noseMat);
      eye.position.set(side * 0.035, 0.285, 0.088); g.add(eye);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), noseMat);
    nose.position.set(0, 0.26, 0.096); g.add(nose);
    return g;
  }

  // --------------------------------------------------------------------------
  // 1. SALMA'S SLATTED-HEADBOARD OAK TWIN BED (Top-Left of Sisters' Sheet!)
  // --------------------------------------------------------------------------
  F.buildSalmaSlattedBed = function () {
    const g = new THREE.Group();
    const oakMat = LS.makeSurfaceMat(getOakTex('warm'));
    const oakLightMat = LS.makeSurfaceMat(getOakTex('light'));
    const mattMat = LS.makeToonMat(0xf4eadb);
    const quiltMat = LS.makeSurfaceMat(getPatchworkQuiltTex());
    const throwMat = LS.makeSurfaceMat(getRainbowThrowTex());
    const pinkPilMat = LS.makeToonMat(0xdc99ab);
    const yelPilMat = LS.makeToonMat(0xebd288);

    // 4 Sculpted Corner Posts (Headboard taller at -Z, Footboard at +Z)
    [[-0.64, -1.02, 1.12], [0.64, -1.02, 1.12], [-0.64, 1.02, 0.62], [0.64, 1.02, 0.62]].forEach(p => {
      const post = createRoundedBox(0.085, p[2], 0.085, 0.018, 0.008, oakMat);
      post.position.set(p[0], p[2] * 0.5, p[1]);
      g.add(post);
    });
    // Slatted Oak Headboard (top rail, lower rail, 7 vertical slats!)
    const hTop = createRoundedBox(1.30, 0.09, 0.065, 0.018, 0.008, oakMat);
    hTop.position.set(0, 1.05, -1.02); g.add(hTop);
    const hMid = createRoundedBox(1.26, 0.07, 0.055, 0.012, 0.006, oakMat);
    hMid.position.set(0, 0.48, -1.02); g.add(hMid);
    for (let s = -3; s <= 3; s++) {
      const slat = createRoundedBox(0.065, 0.56, 0.036, 0.008, 0.004, oakLightMat);
      slat.position.set(s * 0.165, 0.77, -1.02); g.add(slat);
    }
    // Paneled Footboard & Side Rails
    const fPanel = createRoundedBox(1.24, 0.34, 0.055, 0.014, 0.006, oakLightMat);
    fPanel.position.set(0, 0.38, 1.02); g.add(fPanel);
    const fTop = createRoundedBox(1.30, 0.07, 0.068, 0.014, 0.006, oakMat);
    fTop.position.set(0, 0.56, 1.02); g.add(fTop);
    [-0.63, 0.63].forEach(sx => {
      const rail = createRoundedBox(0.055, 0.22, 2.02, 0.012, 0.006, oakMat);
      rail.position.set(sx, 0.28, 0); g.add(rail);
    });
    // Rounded Mattress
    const matt = createRoundedBox(1.20, 0.24, 1.94, 0.06, 0.03, mattMat);
    matt.position.set(0, 0.44, 0); g.add(matt);

    // Sculpted Patchwork Quilt draped across the bed!
    const quilt = createDrapedBlanket(1.18, 1.38, 0.565, 0.16, 0.14, quiltMat, { waveAmp: 0.022, seed: 1.4 });
    quilt.position.set(0, 0, 0.26); g.add(quilt);

    // Wavy Rainbow-Pastel Throw Blanket draped organically across the lower half + fringed tassels!
    const throwBlanket = createDrapedBlanket(1.20, 0.72, 0.595, 0.22, 0.0, throwMat, { waveAmp: 0.036, seed: 3.1 });
    throwBlanket.position.set(0, 0, 0.22); g.add(throwBlanket);
    // Fringed tassels hanging off the right draped side of the rainbow throw!
    const tasMat = LS.makeToonMat(0xf0e1cc);
    for (let t = 0; t < 11; t++) {
      const tas = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.075, 5), tasMat);
      tas.position.set(0.66, 0.34, -0.10 + t * 0.065);
      tas.rotation.z = 0.18;
      g.add(tas);
    }

    // Two Plump Sculpted Pillows (Blush Pink + Butter Yellow) + Floppy Plush Bunny!
    const pinkPil = createSculptedPillow(0.52, 0.18, 0.38, pinkPilMat, 1.2);
    pinkPil.position.set(-0.26, 0.62, -0.74); pinkPil.rotation.x = 0.32; pinkPil.rotation.y = 0.08; g.add(pinkPil);
    const yelPil = createSculptedPillow(0.52, 0.19, 0.38, yelPilMat, 2.7);
    yelPil.position.set(0.27, 0.63, -0.73); yelPil.rotation.x = 0.34; yelPil.rotation.y = -0.10; g.add(yelPil);

    const bunny = buildFloppyPlushBunny();
    bunny.position.set(0.06, 0.55, -0.56);
    bunny.rotation.set(-0.22, -0.15, 0.06);
    g.add(bunny);

    return g;
  };

  // --------------------------------------------------------------------------
  // 2. LAILA'S COLORFUL LOW-PROFILE OAK TWIN BED (Closest to East Wall!)
  // --------------------------------------------------------------------------
  F.buildLailaPlatformBed = function () {
    const g = new THREE.Group();
    const oakMat = LS.makeSurfaceMat(getOakTex('warm'));
    const mattMat = LS.makeToonMat(0xf5e9d8);
    const duvetMat = LS.makeSurfaceMat(getColorfulFloralDuvetTex());
    const cuffMat = LS.makeToonMat(0xf29c8a);
    const lavPilMat = LS.makeToonMat(0xb69ce0);
    const skyPilMat = LS.makeToonMat(0x7fc4e8);
    const sunPilMat = LS.makeToonMat(0xf7d265);

    // 4 Clean Short Tapered Oak Legs
    [[-0.56, -0.92], [0.56, -0.92], [-0.56, 0.92], [0.56, 0.92]].forEach(lp => {
      const leg = createTaperedLeg(0.22, 0.044, 0.036, oakMat);
      leg.position.set(lp[0], 0.11, lp[1]); g.add(leg);
    });
    // Clean Rounded Low-Profile Oak Platform Base
    const base = createRoundedBox(1.30, 0.12, 2.04, 0.03, 0.015, oakMat);
    base.position.set(0, 0.24, 0); g.add(base);
    // Soft Rounded Mattress
    const matt = createRoundedBox(1.22, 0.24, 1.94, 0.06, 0.03, mattMat);
    matt.position.set(0, 0.40, 0); g.add(matt);

    // Sculpted Colorful Floral Duvet with Coral-Peach Folded Top Cuff & Draped Corners!
    const duvet = createDrapedBlanket(1.22, 1.46, 0.535, 0.22, 0.26, duvetMat, { waveAmp: 0.030, seed: 2.3 });
    duvet.position.set(0, 0, 0.24); g.add(duvet);
    const cuff = createSculptedPillow(1.24, 0.12, 0.24, cuffMat, 4.1);
    cuff.position.set(0, 0.555, -0.44); g.add(cuff);

    // Colorful Layered Pillows (Periwinkle-Lavender Back + Sky-Blue Main + Sunny Yellow Accent!)
    const backPil = createSculptedPillow(0.78, 0.16, 0.40, lavPilMat, 0.8);
    backPil.position.set(0.04, 0.56, -0.78); g.add(backPil);
    const topPil = createSculptedPillow(0.70, 0.20, 0.40, skyPilMat, 2.1);
    topPil.position.set(-0.04, 0.68, -0.68); topPil.rotation.x = 0.42; g.add(topPil);
    const accPil = createSculptedPillow(0.36, 0.18, 0.26, sunPilMat, 3.4);
    accPil.position.set(0.26, 0.65, -0.52); accPil.rotation.set(0.28, -0.25, 0.08); g.add(accPil);

    return g;
  };

  // --------------------------------------------------------------------------
  // 3. TWO-TONE NATURAL OAK & TAUPE-GREY WARDROBE (Top-Right & Bottom-Left!)
  // --------------------------------------------------------------------------
  F.buildTwoToneWardrobe = function (mirrorSides) {
    const g = new THREE.Group();
    const oakMat = LS.makeSurfaceMat(getOakTex('light'));
    const oakDarkMat = LS.makeSurfaceMat(getOakTex('warm'));
    const taupeMat = LS.makeSurfaceMat(getOakTex('taupe'));
    const creamMat = LS.makeSurfaceMat(getOakTex('cream'));
    const metalMat = LS.makeToonMat(0x706c68);

    // 4 Cute Short Tapered Feet
    [[-0.46, -0.24], [0.46, -0.24], [-0.46, 0.24], [0.46, 0.24]].forEach(fp => {
      const foot = createTaperedLeg(0.11, 0.042, 0.032, oakDarkMat);
      foot.position.set(fp[0], 0.055, fp[1]); g.add(foot);
    });
    // Rounded Cabinet Outer Shell
    const body = createRoundedBox(1.12, 1.88, 0.62, 0.055, 0.025, oakMat);
    body.position.set(0, 1.04, 0); g.add(body);

    const s = mirrorSides ? -1 : 1;
    // Tall Full-Height Matte Taupe-Grey Door (one side)
    const tallDoor = createRoundedBox(0.50, 1.74, 0.04, 0.02, 0.008, taupeMat);
    tallDoor.position.set(s * 0.26, 1.04, 0.305); g.add(tallDoor);
    const tallHandle = createUHandle(0.20, 0.036, 0.009, metalMat, false);
    tallHandle.position.set(s * 0.055, 1.02, 0.325); g.add(tallHandle);

    // Shorter Cream/Pale-Oak Upper Door (opposite side)
    const shortDoor = createRoundedBox(0.50, 1.24, 0.04, 0.02, 0.008, creamMat);
    shortDoor.position.set(-s * 0.26, 1.29, 0.305); g.add(shortDoor);
    const shortHandle = createUHandle(0.20, 0.036, 0.009, metalMat, false);
    shortHandle.position.set(-s * 0.055, 1.02, 0.325); g.add(shortHandle);

    // 2 Stacked Lower Drawers under the Shorter Door (Taupe top drawer + Cream bottom drawer)
    const drw1 = createRoundedBox(0.50, 0.22, 0.04, 0.015, 0.007, taupeMat);
    drw1.position.set(-s * 0.26, 0.53, 0.305); g.add(drw1);
    const h1 = createUHandle(0.18, 0.032, 0.008, metalMat, true);
    h1.position.set(-s * 0.26, 0.53, 0.325); g.add(h1);

    const drw2 = createRoundedBox(0.50, 0.22, 0.04, 0.015, 0.007, creamMat);
    drw2.position.set(-s * 0.26, 0.28, 0.305); g.add(drw2);
    const h2 = createUHandle(0.18, 0.032, 0.008, metalMat, true);
    h2.position.set(-s * 0.26, 0.28, 0.325); g.add(h2);

    return g;
  };

  // --------------------------------------------------------------------------
  // 4. HAIRPIN-LEG LAPTOP STUDY DESK & CUSHIONED OAK CHAIR (Bottom-Left!)
  // --------------------------------------------------------------------------
  F.buildHairpinLaptopDesk = function () {
    const g = new THREE.Group();
    const oakMat = LS.makeSurfaceMat(getOakTex('warm'));
    const ironMat = LS.makeToonMat(0x3a3d42);
    const silverMat = LS.makeToonMat(0xc8cdd2);
    const darkScreenMat = LS.makeToonMat(0x2e3540);
    const creamMat = LS.makeToonMat(0xf4e8d4);
    const lampMat = LS.makeToonMat(0xc8b298);

    // Warm Beveled Oak Tabletop
    const top = createRoundedBox(1.48, 0.065, 0.76, 0.025, 0.012, oakMat);
    top.position.set(0, 0.74, 0); g.add(top);

    // 4 Sleek Dark-Iron Hairpin V-Legs!
    [[-0.64, -0.30], [0.64, -0.30], [-0.64, 0.30], [0.64, 0.30]].forEach(lp => {
      const sx = Math.sign(lp[0]), sz = Math.sign(lp[1]);
      const pts = [
        new THREE.Vector3(lp[0], 0.71, lp[1] - sz * 0.05),
        new THREE.Vector3(lp[0] + sx * 0.06, 0.015, lp[1] + sz * 0.03),
        new THREE.Vector3(lp[0], 0.71, lp[1] + sz * 0.05)
      ];
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.12);
      const leg = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.012, 6, false), ironMat);
      leg.castShadow = true; g.add(leg);
    });

    // Open Silver-Grey Laptop (Keyboard Base + Angled Screen!)
    const lapG = new THREE.Group();
    lapG.position.set(-0.20, 0.775, -0.02);
    lapG.rotation.y = 0.08;
    const lBase = createRoundedBox(0.36, 0.018, 0.25, 0.01, 0.004, silverMat);
    lBase.position.y = 0.009; lapG.add(lBase);
    const lKeys = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.004, 0.12), ironMat);
    lKeys.position.set(0, 0.020, -0.02); lapG.add(lKeys);
    const lLidG = new THREE.Group();
    lLidG.position.set(0, 0.018, -0.12);
    lLidG.rotation.x = -0.32;
    const lLid = createRoundedBox(0.36, 0.24, 0.014, 0.01, 0.004, silverMat);
    lLid.position.set(0, 0.12, 0); lLidG.add(lLid);
    const lScr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.20), darkScreenMat);
    lScr.position.set(0, 0.12, 0.009); lLidG.add(lScr);
    lapG.add(lLidG);
    g.add(lapG);

    // Small Terracotta Succulent (Far Left)
    const plant = buildPottedSucculent(0.88);
    plant.position.set(-0.58, 0.772, -0.18); g.add(plant);

    // Stacked Colorful Notebooks + Pen (Front Left)
    [0x60829c, 0xd88373, 0xf2e4cf].forEach((hex, idx) => {
      const nb = createRoundedBox(0.22, 0.024, 0.17, 0.006, 0.003, LS.makeToonMat(hex));
      nb.position.set(-0.54, 0.785 + idx * 0.024, 0.16);
      nb.rotation.y = 0.18 - idx * 0.07; g.add(nb);
    });

    // Rainbow Pencil Cup + Curved Gooseneck Desk Lamp (Center-Back)
    const pCup = buildPencilCup();
    pCup.position.set(0.08, 0.772, -0.18); g.add(pCup);

    const lampG = new THREE.Group();
    lampG.position.set(0.24, 0.772, -0.20);
    const lFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.02, 12), lampMat);
    lFoot.position.y = 0.01; lampG.add(lFoot);
    const neckPts = [
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(0, 0.34, -0.02),
      new THREE.Vector3(-0.04, 0.44, 0.06)
    ];
    const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckPts), 12, 0.01, 6, false), lampMat);
    lampG.add(neck);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.11, 12), lampMat);
    shade.position.set(-0.06, 0.40, 0.09); shade.rotation.set(0.45, 0, 0.35); lampG.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), LS.makeEmissiveMat(0xfff8de, 0xffd27a, 0.92));
    bulb.position.set(-0.07, 0.36, 0.10); lampG.add(bulb);
    g.add(lampG);

    // Upright & Stacked Hardcover Books (Back Right) + Open Spiral Sketchpad (Front Right)
    [[0x5d8272, 0.42, 0.22], [0xc98a5b, 0.47, 0.19], [0x6e8fa3, 0.52, 0.24]].forEach(bk => {
      const b = createRoundedBox(0.044, bk[2], 0.18, 0.005, 0.003, LS.makeToonMat(bk[0]));
      b.position.set(bk[1], 0.772 + bk[2] * 0.5, -0.18); g.add(b);
    });
    [0x8a7560, 0x6f966e, 0x99b88e].forEach((hex, i) => {
      const sb = createRoundedBox(0.24, 0.032, 0.18, 0.006, 0.003, LS.makeToonMat(hex));
      sb.position.set(0.56, 0.788 + i * 0.032, 0.10); sb.rotation.y = -0.12 + i * 0.05; g.add(sb);
    });
    const pad = createRoundedBox(0.22, 0.014, 0.18, 0.004, 0.002, creamMat);
    pad.position.set(0.24, 0.78, 0.16); pad.rotation.y = -0.16; g.add(pad);

    // Sculpted Curved-Back Oak Study Chair with Plump Tufted Cream Tied Seat Cushion!
    const chG = new THREE.Group();
    chG.position.set(0.02, 0, 0.56);
    chG.rotation.y = Math.PI - 0.18;
    [[-0.20, -0.19], [0.20, -0.19], [-0.20, 0.19], [0.20, 0.19]].forEach(lp => {
      const leg = createTaperedLeg(0.45, 0.022, 0.016, oakMat);
      leg.position.set(lp[0], 0.225, lp[1]);
      leg.rotation.z = -Math.sign(lp[0]) * 0.08;
      leg.rotation.x = Math.sign(lp[1]) * 0.06;
      chG.add(leg);
    });
    const cSeat = createRoundedBox(0.46, 0.04, 0.44, 0.03, 0.01, oakMat);
    cSeat.position.y = 0.45; chG.add(cSeat);
    const cush = createSculptedPillow(0.44, 0.09, 0.42, creamMat, 1.7);
    cush.position.y = 0.50; chG.add(cush);
    [-0.19, 0.19].forEach(bx => {
      const stile = createTaperedLeg(0.44, 0.02, 0.02, oakMat);
      stile.position.set(bx, 0.66, -0.20); stile.rotation.x = -0.14; chG.add(stile);
    });
    const backCurve = createRoundedBox(0.46, 0.24, 0.036, 0.03, 0.01, oakMat);
    backCurve.position.set(0, 0.78, -0.23); backCurve.rotation.x = -0.14; chG.add(backCurve);
    g.add(chG);

    return g;
  };

  // --------------------------------------------------------------------------
  // 5. COZY CRAFT SIDE TABLE & SAGE-GREEN UPHOLSTERED CHAIR (Bottom-Center!)
  // --------------------------------------------------------------------------
  F.buildCraftTableAndSageChair = function () {
    const g = new THREE.Group();
    const oakMat = LS.makeSurfaceMat(getOakTex('warm'));
    const sageMat = LS.makeToonMat(0x5c8052);

    // Compact Splayed-Leg Oak Side Table
    const tTop = createRoundedBox(0.92, 0.055, 0.62, 0.028, 0.012, oakMat);
    tTop.position.set(-0.22, 0.64, 0); g.add(tTop);
    const tApron = createRoundedBox(0.80, 0.08, 0.50, 0.01, 0.005, oakMat);
    tApron.position.set(-0.22, 0.58, 0); g.add(tApron);
    [[-0.38, -0.22], [0.38, -0.22], [-0.38, 0.22], [0.38, 0.22]].forEach(lp => {
      const leg = createTaperedLeg(0.62, 0.028, 0.019, oakMat);
      leg.position.set(-0.22 + lp[0], 0.30, lp[1]);
      leg.rotation.z = -Math.sign(lp[0]) * 0.09;
      leg.rotation.x = Math.sign(lp[1]) * 0.07;
      g.add(leg);
    });
    // Tabletop Details: Potted Succulent, Stacked Red/Green Books, Closed Sketchpad
    const plant = buildPottedSucculent(0.95);
    plant.position.set(-0.48, 0.668, -0.12); g.add(plant);
    [0xc8645c, 0x628c61].forEach((hex, i) => {
      const bk = createRoundedBox(0.24, 0.036, 0.18, 0.006, 0.003, LS.makeToonMat(hex));
      bk.position.set(-0.40, 0.686 + i * 0.036, 0.12); bk.rotation.y = 0.22; g.add(bk);
    });
    const sketch = createRoundedBox(0.28, 0.018, 0.22, 0.008, 0.004, LS.makeToonMat(0xeee5d8));
    sketch.position.set(0.02, 0.678, -0.02); sketch.rotation.y = -0.12; g.add(sketch);

    // Sage-Green Upholstered Armless Chair facing the Table!
    const chG = new THREE.Group();
    chG.position.set(0.46, 0, 0.08);
    chG.rotation.y = -Math.PI / 2 - 0.18;
    [[-0.20, -0.19], [0.20, -0.19], [-0.20, 0.19], [0.20, 0.19]].forEach(lp => {
      const leg = createTaperedLeg(0.42, 0.024, 0.016, oakMat);
      leg.position.set(lp[0], 0.21, lp[1]);
      leg.rotation.z = -Math.sign(lp[0]) * 0.07;
      chG.add(leg);
    });
    const sSeat = createRoundedBox(0.48, 0.10, 0.46, 0.045, 0.02, sageMat);
    sSeat.position.y = 0.45; chG.add(sSeat);
    const sBack = createRoundedBox(0.48, 0.44, 0.09, 0.05, 0.022, sageMat);
    sBack.position.set(0, 0.69, -0.19); sBack.rotation.x = -0.12; chG.add(sBack);
    g.add(chG);

    return g;
  };

  // --------------------------------------------------------------------------
  // 6. DESKTOP CREATIVE COMPUTER DESK & STICKY-NOTE STATION (Bottom-Right!)
  // --------------------------------------------------------------------------
  F.buildCreativeDesktopDesk = function () {
    const g = new THREE.Group();
    const oakMat = LS.makeSurfaceMat(getOakTex('warm'));
    const oakLightMat = LS.makeSurfaceMat(getOakTex('light'));
    const silverMat = LS.makeToonMat(0xd2d6db);
    const screenMat = LS.makeToonMat(0x3a404a);
    const whiteKeyMat = LS.makeToonMat(0xf5f2eb);

    // Tapered-Leg Oak Desk
    const top = createRoundedBox(1.52, 0.068, 0.78, 0.024, 0.012, oakMat);
    top.position.set(0, 0.74, 0); g.add(top);
    [[-0.66, -0.30], [0.66, -0.30], [-0.66, 0.30], [0.66, 0.30]].forEach(lp => {
      const leg = createTaperedLeg(0.71, 0.032, 0.022, oakMat);
      leg.position.set(lp[0], 0.355, lp[1]); g.add(leg);
    });

    // Sleek iMac-Style Widescreen Monitor with Curved Aluminum Stand + Sticky Notes!
    const monG = new THREE.Group();
    monG.position.set(0.06, 0.774, -0.16);
    const mBase = createRoundedBox(0.22, 0.012, 0.18, 0.02, 0.004, silverMat);
    mBase.position.y = 0.006; monG.add(mBase);
    const mNeck = createRoundedBox(0.08, 0.18, 0.022, 0.008, 0.004, silverMat);
    mNeck.position.set(0, 0.10, -0.02); mNeck.rotation.x = -0.18; monG.add(mNeck);
    const mBody = createRoundedBox(0.64, 0.42, 0.028, 0.022, 0.008, silverMat);
    mBody.position.set(0, 0.34, 0.01); monG.add(mBody);
    const mScr = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.33), screenMat);
    mScr.position.set(0, 0.365, 0.026); monG.add(mScr);
    // Colorful Pastel Sticky Notes stuck right onto the Monitor Bezel!
    [[-0.31, 0.48, 0xf7b28a], [-0.31, 0.38, 0xfae588], [-0.14, 0.19, 0xd8f3a2], [0.22, 0.19, 0xfae588]].forEach(sn => {
      const note = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.075), LS.makeToonMat(sn[2]));
      note.position.set(sn[0], sn[1], 0.029);
      note.rotation.z = (sn[0] > 0 ? -0.08 : 0.09);
      monG.add(note);
    });
    g.add(monG);

    // Wireless Keyboard + Mouse on Mousepad
    const kb = createRoundedBox(0.38, 0.016, 0.14, 0.008, 0.004, whiteKeyMat);
    kb.position.set(0.02, 0.782, 0.14); g.add(kb);
    const pad = createRoundedBox(0.20, 0.006, 0.17, 0.012, 0.002, LS.makeToonMat(0x525760));
    pad.position.set(0.36, 0.777, 0.14); g.add(pad);
    const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), whiteKeyMat);
    mouse.scale.set(0.85, 0.45, 1.35); mouse.position.set(0.36, 0.79, 0.14); g.add(mouse);

    // Wooden 3-Slot Desktop Organizer Caddy (Right)
    const caddy = createRoundedBox(0.24, 0.16, 0.16, 0.012, 0.005, oakLightMat);
    caddy.position.set(0.58, 0.854, -0.06); caddy.rotation.y = -0.25; g.add(caddy);

    // Pencil Cup + Upright Hardcover Books (Left) + Hand-Drawn Cat Sketches!
    const cup = buildPencilCup();
    cup.position.set(-0.34, 0.774, -0.14); g.add(cup);
    [[0x5e7d9a, -0.56, 0.24], [0xc87d65, -0.51, 0.21], [0x829f78, -0.46, 0.23]].forEach(bk => {
      const b = createRoundedBox(0.042, bk[2], 0.17, 0.005, 0.003, LS.makeToonMat(bk[0]));
      b.position.set(bk[1], 0.774 + bk[2] * 0.5, -0.18); g.add(b);
    });
    const catMat = new THREE.MeshBasicMaterial({ map: getCatSketchTex('#fffdf7') });
    [[-0.44, 0.14, 0.18], [-0.36, 0.20, -0.14]].forEach(dr => {
      const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.22), catMat);
      pg.rotation.x = -Math.PI / 2;
      pg.rotation.z = dr[2];
      pg.position.set(dr[0], 0.778 + (dr[2] < 0 ? 0.003 : 0), dr[1]);
      g.add(pg);
    });

    // Wall Sticky-Note Cluster (including Cat Doodle Note!) right behind Monitor!
    const wallNotes = new THREE.Group();
    wallNotes.position.set(0.56, 1.24, -0.37);
    [
      [0.0, 0.08, 0xf2a7b8, false],
      [-0.06, -0.04, 0xfae588, false],
      [0.08, -0.03, 0xa8d8ea, true]
    ].forEach(wn => {
      const mat = wn[3] ? new THREE.MeshBasicMaterial({ map: getCatSketchTex('#b8e2f2') }) : LS.makeToonMat(wn[2]);
      const n = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), mat);
      n.position.set(wn[0], wn[1], 0);
      n.rotation.z = wn[0] * 1.1;
      wallNotes.add(n);
    });
    g.add(wallNotes);

    return g;
  };

  // --------------------------------------------------------------------------
  // 7. SCULPTED OAK TOY CUBBY SHELF & PLEATED LINEN CURTAINS!
  // --------------------------------------------------------------------------
  F.buildSculptedToyCubby = function () {
    const g = new THREE.Group();
    const oakMat = LS.makeSurfaceMat(getOakTex('light'));
    const oakWarm = LS.makeSurfaceMat(getOakTex('warm'));
    const basketMat = LS.makeToonMat(0xcfa87a);

    // 4 Tapered Oak Legs
    [[-0.92, -0.20], [0.92, -0.20], [-0.92, 0.20], [0.92, 0.20]].forEach(lp => {
      const leg = createTaperedLeg(0.14, 0.032, 0.024, oakWarm);
      leg.position.set(lp[0], 0.07, lp[1]); g.add(leg);
    });
    // Beveled Open Cubby Frame (Top, Bottom, Mid Shelf, Back, Side Walls & Dividers)
    const topP = createRoundedBox(2.08, 0.055, 0.50, 0.02, 0.01, oakWarm);
    topP.position.y = 1.02; g.add(topP);
    const midP = createRoundedBox(2.00, 0.04, 0.46, 0.01, 0.005, oakMat);
    midP.position.y = 0.58; g.add(midP);
    const botP = createRoundedBox(2.06, 0.05, 0.48, 0.015, 0.008, oakWarm);
    botP.position.y = 0.15; g.add(botP);
    const backP = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.88, 0.03), oakMat);
    backP.position.set(0, 0.58, -0.22); g.add(backP);
    [-0.99, -0.33, 0.33, 0.99].forEach(dx => {
      const dv = createRoundedBox(0.045, 0.86, 0.46, 0.008, 0.004, oakWarm);
      dv.position.set(dx, 0.58, 0); g.add(dv);
    });
    // 3 Woven Storage Baskets on the Bottom Cubbies!
    [-0.66, 0.0, 0.66].forEach(bx => {
      const bask = createRoundedBox(0.54, 0.32, 0.38, 0.04, 0.015, basketMat);
      bask.position.set(bx, 0.34, 0.02); g.add(bask);
    });
    // Storybooks, Sticker Album & Cute Plushies on Upper Shelves & Top!
    const cols = [0xff8fab, 0xffd166, 0x72c8f5, 0xb5e48c, 0xc77dff, 0xf4a261];
    for (let i = 0; i < 6; i++) {
      const bk = createRoundedBox(0.055, 0.24 + (i % 3) * 0.03, 0.22, 0.005, 0.003, LS.makeToonMat(cols[i]));
      bk.position.set(-0.82 + i * 0.068, 0.72, 0.0); g.add(bk);
    }
    const album = createRoundedBox(0.38, 0.045, 0.28, 0.012, 0.005, LS.makeToonMat(0xf48fb1));
    album.position.set(0.0, 1.07, 0.02); album.rotation.y = 0.14; g.add(album);
    const miniBunny = buildFloppyPlushBunny();
    miniBunny.scale.setScalar(0.85);
    miniBunny.position.set(-0.62, 1.05, 0.0); miniBunny.rotation.y = 0.35; g.add(miniBunny);
    const potted = buildPottedSucculent(1.1);
    potted.position.set(0.66, 1.05, -0.02); g.add(potted);

    return g;
  };

  // Soft Pleated Floor-Length Linen Curtains on a Brass Rod!
  F.buildPleatedCurtains = function (winW, height, hexColor) {
    const g = new THREE.Group();
    const brassMat = LS.makeToonMat(0xdcb45c);
    const clothMat = LS.makeToonMat(hexColor || 0xf6eee2);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, winW + 0.90, 8), brassMat);
    rod.rotation.z = Math.PI / 2; rod.position.y = height * 0.5 + 0.12; g.add(rod);
    [-1, 1].forEach(side => {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), brassMat);
      finial.position.set(side * (winW * 0.5 + 0.46), height * 0.5 + 0.12, 0); g.add(finial);
      // 5 Soft Vertical Cylinder Folds per Curtain Panel!
      for (let f = 0; f < 5; f++) {
        const fx = side * (winW * 0.5 + 0.04 + f * 0.082);
        const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.056, height, 8), clothMat);
        fold.position.set(fx, 0.10, (f % 2 === 0 ? 0.02 : -0.015));
        g.add(fold);
      }
    });
    return g;
  };
})(window.LailaSalma);
