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

  // --------------------------------------------------------------------------
  // 8. STUDIO GHIBLI CHEF KITCHEN COLLECTION (All 11 Bespoke Reference Pieces!)
  // --------------------------------------------------------------------------
  function getKitchenMarbleTex() {
    if (texCache.kitchenMarble) return texCache.kitchenMarble;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 512, 512);
    bg.addColorStop(0, '#faf8f4');
    bg.addColorStop(0.5, '#f4f1eb');
    bg.addColorStop(1, '#ede8df');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);
    // Soft hand-painted Carrara grey-taupe marble veins
    for (let v = 0; v < 14; v++) {
      ctx.strokeStyle = v % 3 === 0 ? 'rgba(138,136,132,0.28)' : 'rgba(176,172,166,0.20)';
      ctx.lineWidth = v % 3 === 0 ? 2.8 : 1.4;
      ctx.beginPath();
      const y0 = (v * 41) % 512;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(
        140, y0 + Math.sin(v * 1.4) * 58,
        340, y0 - Math.cos(v * 0.9) * 62,
        512, (y0 + 74) % 512
      );
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache.kitchenMarble = tex;
    return tex;
  }

  function getBrushedSteelTex() {
    if (texCache.brushedSteel) return texCache.brushedSteel;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, '#dde2e7');
    grad.addColorStop(0.45, '#c6cdd4');
    grad.addColorStop(1, '#b4bcc4');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(72,82,92,0.08)';
      ctx.fillRect(0, y, 256, 1);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    texCache.brushedSteel = tex;
    return tex;
  }

  function getWovenRattanTex() {
    if (texCache.wovenRattan) return texCache.wovenRattan;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#c89b66'; ctx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) {
      for (let col = 0; col < 16; col++) {
        const even = (row + col) % 2 === 0;
        ctx.fillStyle = even ? '#d8ad78' : '#b48552';
        ctx.fillRect(col * 16 + 1, row * 16 + 1, 14, 14);
        ctx.strokeStyle = 'rgba(84,54,28,0.28)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(col * 16 + 1, row * 16 + 1, 14, 14);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    texCache.wovenRattan = tex;
    return tex;
  }

  function makeKitchenOakMats() {
    const oakLightTex = getOakTex('light');
    oakLightTex.encoding = THREE.sRGBEncoding;
    const oakWarmTex = getOakTex('warm');
    oakWarmTex.encoding = THREE.sRGBEncoding;
    return {
      oakLight: LS.makeSurfaceMat(oakLightTex, { roughness: 0.72, metalness: 0.03 }),
      oakWarm: LS.makeSurfaceMat(oakWarmTex, { roughness: 0.74, metalness: 0.03 }),
      marble: LS.makeSurfaceMat(getKitchenMarbleTex(), { roughness: 0.34, metalness: 0.04 }),
      steel: LS.makeSurfaceMat(getBrushedSteelTex(), { roughness: 0.32, metalness: 0.56 }),
      chrome: LS.makeToonMat(0xe5eaef, { roughness: 0.22, metalness: 0.72 }),
      darkMetal: LS.makeToonMat(0x2c3035, { roughness: 0.45, metalness: 0.36 }),
      brass: LS.makeToonMat(0xdcb45c, { roughness: 0.34, metalness: 0.62 }),
      glassClear: new THREE.MeshStandardMaterial({
        color: 0xe6f4fb,
        roughness: 0.12,
        metalness: 0.08,
        transparent: true,
        opacity: 0.26,
        depthWrite: false
      }),
      glassDark: new THREE.MeshStandardMaterial({
        color: 0x1e252c,
        roughness: 0.14,
        metalness: 0.22,
        transparent: true,
        opacity: 0.72
      })
    };
  }

  // Helper: Recessed Shaker Cabinet Door or Drawer Front with Brass Knob
  function createShakerFront(w, h, oakFrame, oakInset, brassMat, knobPos) {
    const g = new THREE.Group();
    const panel = createRoundedBox(w, h, 0.022, 0.008, 0.004, oakInset);
    g.add(panel);
    const railW = Math.min(0.055, w * 0.16, h * 0.22);
    // Top & bottom stiles
    [-1, 1].forEach(sy => {
      const r = createRoundedBox(w, railW, 0.030, 0.006, 0.004, oakFrame);
      r.position.set(0, sy * (h * 0.5 - railW * 0.5), 0.005);
      g.add(r);
    });
    // Left & right stiles
    [-1, 1].forEach(sx => {
      const s = createRoundedBox(railW, h - railW * 1.6, 0.030, 0.006, 0.004, oakFrame);
      s.position.set(sx * (w * 0.5 - railW * 0.5), 0, 0.005);
      g.add(s);
    });
    if (knobPos) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.018, 7), brassMat);
      stem.rotation.x = Math.PI / 2;
      stem.position.set(knobPos[0], knobPos[1], 0.020);
      g.add(stem);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.017, 9, 7), brassMat);
      knob.position.set(knobPos[0], knobPos[1], 0.032);
      g.add(knob);
    }
    return g;
  }

  // Helper: Small Terracotta Potted Kitchen Herb (Basil / Rosemary / Thyme)
  function buildTerracottaHerbPot(scale, leafHex, styleIdx) {
    const g = new THREE.Group();
    const s = scale || 1.0;
    const potMat = LS.makeToonMat(0xc46b47, { roughness: 0.85 });
    const soilMat = LS.makeToonMat(0x4b3526);
    const leafMat = LS.makeToonMat(leafHex || 0x4c9449);
    const leafHi = LS.makeToonMat(0x6eb85e);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.056 * s, 0.042 * s, 0.095 * s, 10), potMat);
    pot.position.y = 0.048 * s; pot.castShadow = true; g.add(pot);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.062 * s, 0.059 * s, 0.020 * s, 10), potMat);
    rim.position.y = 0.090 * s; g.add(rim);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * s, 0.052 * s, 0.010 * s, 9), soilMat);
    soil.position.y = 0.094 * s; g.add(soil);
    const sprigs = styleIdx === 1 ? 7 : 6;
    for (let i = 0; i < sprigs; i++) {
      const ang = (i / sprigs) * Math.PI * 2 + styleIdx * 0.4;
      const r = (i === 0 ? 0.0 : 0.024 * s);
      const h = (0.045 + (i % 3) * 0.018) * s;
      const lf = new THREE.Mesh(
        new THREE.SphereGeometry((styleIdx === 2 ? 0.022 : 0.028) * s, 7, 6),
        i % 2 === 0 ? leafMat : leafHi
      );
      lf.scale.set(styleIdx === 1 ? 0.65 : 1.05, styleIdx === 1 ? 1.55 : 0.92, 0.85);
      lf.position.set(Math.cos(ang) * r, 0.105 * s + h * 0.55, Math.sin(ang) * r);
      lf.rotation.z = Math.cos(ang) * 0.25;
      g.add(lf);
    }
    return g;
  }

  // Helper: Curved Tube Handle for Fridge / Oven / Microwave
  function createCurvedBarHandle(length, standoff, radius, horizontal, mat) {
    const pts = [];
    const half = length * 0.5;
    if (horizontal) {
      pts.push(
        new THREE.Vector3(-half, 0, 0),
        new THREE.Vector3(-half * 0.85, 0, standoff),
        new THREE.Vector3(0, 0, standoff * 1.12),
        new THREE.Vector3(half * 0.85, 0, standoff),
        new THREE.Vector3(half, 0, 0)
      );
    } else {
      pts.push(
        new THREE.Vector3(0, -half, 0),
        new THREE.Vector3(0, -half * 0.85, standoff),
        new THREE.Vector3(0, 0, standoff * 1.12),
        new THREE.Vector3(0, half * 0.85, standoff),
        new THREE.Vector3(0, half, 0)
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 14, radius || 0.012, 8, false);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    return m;
  }

  // 8.0 Matching Warm-Oak Paneled Counter Cabinet w/ White Marble Countertop & Backsplash
  F.buildKitchenCounterUnit = function (w, d, opts) {
    const cfg = opts || {};
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const cw = w || 1.40;
    const cd = d || 0.78;
    const h = 0.90;

    // Recessed plinth toe-kick
    const plinth = createRoundedBox(cw - 0.06, 0.09, cd - 0.10, 0.01, 0.005, M.oakWarm);
    plinth.position.set(0, 0.045, -0.03); g.add(plinth);
    // Main beveled oak cabinet carcass
    const body = createRoundedBox(cw - 0.02, h - 0.14, cd - 0.06, 0.015, 0.008, M.oakLight);
    body.position.set(0, 0.09 + (h - 0.14) * 0.5, -0.01); g.add(body);
    // White-veined marble countertop slab + low marble backsplash
    const top = createRoundedBox(cw + 0.02, 0.055, cd + 0.02, 0.015, 0.008, M.marble);
    top.position.set(0, h - 0.025, 0.01); g.add(top);
    if (cfg.backsplash !== false) {
      const splash = createRoundedBox(cw + 0.01, 0.14, 0.026, 0.006, 0.004, M.marble);
      splash.position.set(0, h + 0.065, -cd * 0.5 + 0.015); g.add(splash);
    }

    // Shaker doors & top drawers
    const doorCount = Math.max(2, Math.round(cw / 0.48));
    const slotW = (cw - 0.08) / doorCount;
    for (let i = 0; i < doorCount; i++) {
      const cx = -(cw - 0.08) * 0.5 + slotW * (i + 0.5);
      const drw = createShakerFront(slotW - 0.022, 0.155, M.oakWarm, M.oakLight, M.brass, [0, 0]);
      drw.position.set(cx, h - 0.14, cd * 0.5 - 0.032);
      g.add(drw);
      const knobSide = (i % 2 === 0) ? (slotW * 0.30) : (-slotW * 0.30);
      const door = createShakerFront(slotW - 0.022, 0.52, M.oakWarm, M.oakLight, M.brass, [knobSide, 0.14]);
      door.position.set(cx, 0.37, cd * 0.5 - 0.032);
      g.add(door);
    }
    return g;
  };

  // 8.1 WARM-OAK PANELED SINK BASE CABINET w/ Marble Top, Undermount Sink, Gooseneck Faucet & 3 Potted Herbs!
  F.buildKitchenSinkCabinet = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const cw = 1.78, cd = 0.78, h = 0.90;

    // Recessed toe-kick + warm-oak carcass
    const plinth = createRoundedBox(cw - 0.06, 0.09, cd - 0.10, 0.01, 0.005, M.oakWarm);
    plinth.position.set(0, 0.045, -0.03); g.add(plinth);
    const body = createRoundedBox(cw - 0.02, h - 0.14, cd - 0.06, 0.015, 0.008, M.oakLight);
    body.position.set(0, 0.09 + (h - 0.14) * 0.5, -0.01); g.add(body);

    // Left 2 tall shaker doors under sink + Right 1 top drawer & 1 lower shaker door (exact reference layout!)
    const leftDoorW = 0.52;
    [-0.57, -0.02].forEach((dx, idx) => {
      const kSide = idx === 0 ? 0.18 : -0.18;
      const d = createShakerFront(leftDoorW, 0.70, M.oakWarm, M.oakLight, M.brass, [kSide, 0.22]);
      d.position.set(dx, 0.46, cd * 0.5 - 0.032); g.add(d);
    });
    const rDrawer = createShakerFront(0.56, 0.165, M.oakWarm, M.oakLight, M.brass, [0, 0]);
    rDrawer.position.set(0.56, 0.73, cd * 0.5 - 0.032); g.add(rDrawer);
    const rDoor = createShakerFront(0.56, 0.51, M.oakWarm, M.oakLight, M.brass, [-0.20, 0.15]);
    rDoor.position.set(0.56, 0.37, cd * 0.5 - 0.032); g.add(rDoor);

    // White-veined marble countertop + low marble backsplash
    const top = createRoundedBox(cw + 0.02, 0.055, cd + 0.02, 0.015, 0.008, M.marble);
    top.position.set(0, h - 0.025, 0.01); g.add(top);
    const splash = createRoundedBox(cw + 0.01, 0.14, 0.026, 0.006, 0.004, M.marble);
    splash.position.set(0, h + 0.065, -cd * 0.5 + 0.015); g.add(splash);

    // Undermount Stainless Sink Basin (Left-Center)
    const sinkRim = createRoundedBox(0.76, 0.020, 0.50, 0.05, 0.006, M.chrome);
    sinkRim.position.set(-0.28, h + 0.003, 0.02); g.add(sinkRim);
    const sinkWell = createRoundedBox(0.68, 0.022, 0.42, 0.04, 0.005, LS.makeToonMat(0x88939e, { roughness: 0.35, metalness: 0.52 }));
    sinkWell.position.set(-0.28, h + 0.006, 0.02); g.add(sinkWell);
    const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 12), M.darkMetal);
    drain.position.set(-0.28, h + 0.016, 0.02); g.add(drain);

    // Curved Chrome Gooseneck Faucet + Twin Lever Handles
    const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.04, 10), M.chrome);
    fBase.position.set(-0.28, h + 0.02, -0.26); g.add(fBase);
    const gooseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28, h + 0.03, -0.26),
      new THREE.Vector3(-0.28, h + 0.28, -0.26),
      new THREE.Vector3(-0.28, h + 0.35, -0.17),
      new THREE.Vector3(-0.28, h + 0.27, -0.09)
    ]);
    const faucet = new THREE.Mesh(new THREE.TubeGeometry(gooseCurve, 16, 0.014, 8, false), M.chrome);
    faucet.castShadow = true; g.add(faucet);
    [-0.10, 0.10].forEach(hx => {
      const hPost = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.05, 8), M.chrome);
      hPost.position.set(-0.28 + hx, h + 0.025, -0.26); g.add(hPost);
      const lever = createRoundedBox(0.052, 0.014, 0.018, 0.004, 0.002, M.chrome);
      lever.position.set(-0.28 + hx * 1.15, h + 0.052, -0.26); g.add(lever);
    });

    // 3 Cute Terracotta Potted Herbs lined up along the right side!
    [[0.36, -0.18, 0.96, 0x4b9448, 0], [0.56, -0.14, 1.06, 0x5aa352, 1], [0.74, -0.19, 0.90, 0x3f8444, 2]].forEach(hb => {
      const pot = buildTerracottaHerbPot(hb[2], hb[3], hb[4]);
      pot.position.set(hb[0], h + 0.002, hb[1]);
      g.add(pot);
    });
    return g;
  };

  // 8.2 STAINLESS FREESTANDING 4-BURNER STOVE / OVEN w/ Simmering Red-Copper Saucepan!
  F.buildKitchenStoveOven = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 0.88, d = 0.78, h = 0.90;

    // Main brushed stainless range body
    const body = createRoundedBox(w, h, d, 0.024, 0.010, M.steel);
    body.position.set(0, h * 0.5, 0); g.add(body);
    // Raised sloped backguard control panel
    const backguard = createRoundedBox(w, 0.22, 0.13, 0.02, 0.008, M.steel);
    backguard.position.set(0, h + 0.10, -d * 0.5 + 0.065); g.add(backguard);
    const clockPanel = createRoundedBox(0.24, 0.07, 0.018, 0.008, 0.003, M.darkMetal);
    clockPanel.position.set(0, h + 0.11, -d * 0.5 + 0.132); g.add(clockPanel);
    const clockGlow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.006), LS.makeEmissiveMat(0xa8f5d2, 0x62e6b0, 0.85));
    clockGlow.position.set(0, h + 0.11, -d * 0.5 + 0.142); g.add(clockGlow);

    // Recessed dark ceramic/enamel cooktop well + 4 dark coil burners
    const cooktopWell = createRoundedBox(w - 0.07, 0.018, d - 0.18, 0.02, 0.005, M.darkMetal);
    cooktopWell.position.set(0, h + 0.005, 0.03); g.add(cooktopWell);
    [[-0.21, -0.12, 0.125], [0.21, -0.12, 0.105], [-0.21, 0.16, 0.105], [0.21, 0.16, 0.130]].forEach(bn => {
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(bn[2], bn[2], 0.014, 16), LS.makeToonMat(0x1f2226));
      outer.position.set(bn[0], h + 0.016, bn[1]); g.add(outer);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(bn[2] * 0.65, 0.009, 6, 16), LS.makeToonMat(0x454b52));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(bn[0], h + 0.024, bn[1]); g.add(ring);
    });

    // 5 Front Control Knobs on angled fascia strip
    for (let k = 0; k < 5; k++) {
      const kx = -0.31 + k * 0.155;
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.012, 12), M.darkMetal);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(kx, h - 0.068, d * 0.5 + 0.004); g.add(bezel);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.023, 0.026, 12), M.chrome);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(kx, h - 0.068, d * 0.5 + 0.016); g.add(knob);
    }

    // Beveled Oven Door w/ Visible Interior Rack behind Tinted Glass & Curved Steel Handle
    const ovenDoor = createRoundedBox(w - 0.08, 0.52, 0.036, 0.02, 0.008, M.steel);
    ovenDoor.position.set(0, 0.51, d * 0.5 + 0.008); g.add(ovenDoor);
    const ovenInterior = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.30, 0.012), LS.makeToonMat(0x282d33));
    ovenInterior.position.set(0, 0.49, d * 0.5 + 0.018); g.add(ovenInterior);
    // Visible chrome wire rack bars inside oven window
    for (let r = 0; r < 2; r++) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.008, 0.008), M.chrome);
      rack.position.set(0, 0.43 + r * 0.10, d * 0.5 + 0.024); g.add(rack);
    }
    const ovenGlass = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.010), M.glassDark);
    ovenGlass.position.set(0, 0.49, d * 0.5 + 0.027); g.add(ovenGlass);
    const ovenHandle = createCurvedBarHandle(0.64, 0.052, 0.013, true, M.chrome);
    ovenHandle.position.set(0, 0.71, d * 0.5 + 0.022); g.add(ovenHandle);

    // Bottom warming drawer
    const botDrawer = createRoundedBox(w - 0.08, 0.18, 0.030, 0.015, 0.006, M.steel);
    botDrawer.position.set(0, 0.13, d * 0.5 + 0.006); g.add(botDrawer);
    const drwGrip = createRoundedBox(0.32, 0.018, 0.022, 0.005, 0.003, M.darkMetal);
    drwGrip.position.set(0, 0.18, d * 0.5 + 0.018); g.add(drwGrip);

    // Simmering Red-Copper Saucepan w/ Domed Lid & Long Black Handle on Front-Right Burner!
    const panG = new THREE.Group();
    panG.position.set(0.21, h + 0.022, 0.16);
    const copperMat = LS.makeToonMat(0xc85d3b, { roughness: 0.30, metalness: 0.60 });
    const panPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.105, 0.0),
      new THREE.Vector2(0.118, 0.03),
      new THREE.Vector2(0.122, 0.118),
      new THREE.Vector2(0.128, 0.126),
      new THREE.Vector2(0.112, 0.126)
    ];
    const panBody = new THREE.Mesh(new THREE.LatheGeometry(panPts, 18), copperMat);
    panBody.castShadow = true; panG.add(panBody);
    const lidPts = [
      new THREE.Vector2(0.120, 0.124),
      new THREE.Vector2(0.095, 0.145),
      new THREE.Vector2(0.040, 0.158),
      new THREE.Vector2(0.0, 0.162)
    ];
    const panLid = new THREE.Mesh(new THREE.LatheGeometry(lidPts, 16), copperMat);
    panG.add(panLid);
    const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 9, 7), M.darkMetal);
    lidKnob.position.y = 0.174; panG.add(lidKnob);
    const panHandle = createRoundedBox(0.20, 0.022, 0.028, 0.008, 0.004, M.darkMetal);
    panHandle.position.set(0.18, 0.115, 0.05);
    panHandle.rotation.y = -0.32;
    panHandle.rotation.z = 0.14;
    panG.add(panHandle);
    g.add(panG);

    return g;
  };

  // Sculpted Brushed-Steel Chimney Range Hood (mounts above Stove)
  F.buildRangeHood = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const canopy = createRoundedBox(0.92, 0.12, 0.62, 0.02, 0.01, M.steel);
    canopy.position.set(0, 0, 0); g.add(canopy);
    const slope = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.44, 0.24, 4), M.steel);
    slope.rotation.y = Math.PI / 4;
    slope.scale.set(1.38, 1.0, 0.92);
    slope.position.set(0, 0.18, -0.04); g.add(slope);
    const chimney = createRoundedBox(0.34, 0.78, 0.28, 0.015, 0.008, M.steel);
    chimney.position.set(0, 0.64, -0.14); g.add(chimney);
    const lampStrip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.018, 0.08), LS.makeEmissiveMat(0xfff6dc, 0xffd27a, 0.92));
    lampStrip.position.set(0, -0.062, -0.10); g.add(lampStrip);
    return g;
  };

  // 8.3 INDUSTRIAL STEEL-FRAME BAR STOOL w/ Warm-Oak Rounded Seat & Cross Footrest Bars!
  F.buildIndustrialBarStool = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const seatH = 0.66;

    // Rounded beveled warm-oak seat
    const seat = createRoundedBox(0.38, 0.048, 0.36, 0.055, 0.014, M.oakWarm);
    seat.position.set(0, seatH, 0); g.add(seat);
    // Steel under-seat mounting frame
    const under = createRoundedBox(0.30, 0.022, 0.28, 0.02, 0.004, M.darkMetal);
    under.position.set(0, seatH - 0.032, 0); g.add(under);

    // 4 Splayed Tapered Brushed-Steel Legs
    const topR = 0.135, botR = 0.185;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(s => {
      const pTop = new THREE.Vector3(s[0] * topR, seatH - 0.03, s[1] * topR);
      const pBot = new THREE.Vector3(s[0] * botR, 0.01, s[1] * botR);
      const dir = new THREE.Vector3().subVectors(pBot, pTop);
      const len = dir.length();
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.011, len, 8), M.steel);
      leg.position.copy(pTop).addScaledVector(dir, 0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
      leg.castShadow = true;
      g.add(leg);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.018, 8), M.darkMetal);
      foot.position.set(pBot.x, 0.009, pBot.z); g.add(foot);
    });

    // 4 Horizontal Steel Footrest Stretcher Bars at y = 0.24m
    const stretchY = 0.24;
    const tFrac = (seatH - 0.03 - stretchY) / (seatH - 0.04);
    const sr = topR + (botR - topR) * tFrac;
    [-1, 1].forEach(side => {
      const barX = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, sr * 2, 7), M.steel);
      barX.rotation.z = Math.PI / 2;
      barX.position.set(0, stretchY, side * sr); g.add(barX);
      const barZ = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, sr * 2, 7), M.steel);
      barZ.rotation.x = Math.PI / 2;
      barZ.position.set(side * sr, stretchY, 0); g.add(barZ);
    });
    return g;
  };

  // 8.4 ROUNDED-CORNER STAINLESS FRIDGE / FREEZER w/ Chrome Handles & 3 Pastel Magnets!
  F.buildKitchenFridge = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 0.92, h = 2.06, d = 0.80;

    // 4 short leveling feet
    [[-0.36, -0.30], [0.36, -0.30], [-0.36, 0.30], [0.36, 0.30]].forEach(fp => {
      const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.06, 8), M.darkMetal);
      ft.position.set(fp[0], 0.03, fp[1]); g.add(ft);
    });
    // Rounded stainless cabinet chassis
    const chassis = createRoundedBox(w, h - 0.05, d - 0.07, 0.06, 0.022, M.steel);
    chassis.position.set(0, 0.05 + (h - 0.05) * 0.5, -0.035); g.add(chassis);
    // Dark gasket recess
    const gasket = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.08, 0.025), M.darkMetal);
    gasket.position.set(0, 0.05 + (h - 0.05) * 0.5, d * 0.5 - 0.065); g.add(gasket);

    // Top Freezer Door + Bottom Refrigerator Door (rounded beveled stainless slabs!)
    const freezerDoor = createRoundedBox(w - 0.015, 0.58, 0.068, 0.048, 0.018, M.steel);
    freezerDoor.position.set(0, 1.74, d * 0.5 - 0.025); g.add(freezerDoor);
    const fridgeDoor = createRoundedBox(w - 0.015, 1.36, 0.068, 0.048, 0.018, M.steel);
    fridgeDoor.position.set(0, 0.74, d * 0.5 - 0.025); g.add(fridgeDoor);

    // Curved Vertical Chrome Handles (left side, matching reference!)
    const hTop = createCurvedBarHandle(0.32, 0.055, 0.013, false, M.chrome);
    hTop.position.set(-w * 0.5 + 0.095, 1.66, d * 0.5 + 0.005); g.add(hTop);
    const hBot = createCurvedBarHandle(0.54, 0.055, 0.013, false, M.chrome);
    hBot.position.set(-w * 0.5 + 0.095, 1.06, d * 0.5 + 0.005); g.add(hBot);

    // Subtle embossed silver brand badge
    const badge = createRoundedBox(0.15, 0.026, 0.010, 0.006, 0.003, M.chrome);
    badge.position.set(0, 1.94, d * 0.5 + 0.012); g.add(badge);

    // 3 Cute Pastel Sticky-Notes & Round Magnets on Freezer Door!
    [
      [0.08, 1.72, 0xfbe588, 0xe76f51, 0.07],
      [0.24, 1.74, 0xb7ebd2, 0x3a86ff, -0.09],
      [0.18, 1.56, 0xffcad4, 0xffbe0b, 0.05]
    ].forEach(nt => {
      const note = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.115, 0.005), LS.makeToonMat(nt[2]));
      note.position.set(nt[0], nt[1], d * 0.5 + 0.013);
      note.rotation.z = nt[4];
      g.add(note);
      const mag = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.009, 10), LS.makeToonMat(nt[3]));
      mag.rotation.x = Math.PI / 2;
      mag.position.set(nt[0], nt[1] + 0.038, d * 0.5 + 0.018);
      g.add(mag);
    });
    return g;
  };

  // 8.5 WARM-OAK GLASS-FRONT PANTRY HUTCH CABINET w/ Jars, Canisters & Woven Baskets!
  F.buildGlassPantryHutch = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 1.22, h = 2.14, d = 0.52;
    const rattanMat = LS.makeSurfaceMat(getWovenRattanTex(), { roughness: 0.84 });
    const corkMat = LS.makeToonMat(0xb68652);
    const ceramicMat = LS.makeToonMat(0xf5efe4, { roughness: 0.42 });

    // 4 Short Tapered Oak Legs
    [[-w * 0.43, -d * 0.38], [w * 0.43, -d * 0.38], [-w * 0.43, d * 0.38], [w * 0.43, d * 0.38]].forEach(lp => {
      const leg = createTaperedLeg(0.12, 0.032, 0.022, M.oakWarm);
      leg.position.set(lp[0], 0.06, lp[1]); g.add(leg);
    });

    // Cabinet Box (Open Front): Back, Left/Right Sides, Bottom, Top & Molded Crown Cornice
    const back = createRoundedBox(w - 0.04, h - 0.16, 0.032, 0.008, 0.004, M.oakLight);
    back.position.set(0, 0.12 + (h - 0.16) * 0.5, -d * 0.5 + 0.018); g.add(back);
    [-1, 1].forEach(sx => {
      const side = createRoundedBox(0.048, h - 0.16, d - 0.02, 0.012, 0.006, M.oakWarm);
      side.position.set(sx * (w * 0.5 - 0.024), 0.12 + (h - 0.16) * 0.5, 0); g.add(side);
    });
    const botP = createRoundedBox(w, 0.048, d, 0.014, 0.007, M.oakWarm);
    botP.position.set(0, 0.14, 0); g.add(botP);
    const topP = createRoundedBox(w + 0.06, 0.058, d + 0.05, 0.016, 0.009, M.oakWarm);
    topP.position.set(0, h - 0.025, 0.01); g.add(topP);

    // 3 Interior Warm-Oak Shelves (creating 4 stocked pantry tiers!)
    const shelfYs = [0.60, 1.06, 1.54];
    shelfYs.forEach(sy => {
      const sh = createRoundedBox(w - 0.10, 0.030, d - 0.08, 0.008, 0.004, M.oakLight);
      sh.position.set(0, sy, -0.01); g.add(sh);
    });

    // TIER 4 (Top Shelf y = 1.555): 4 Clear Glass Pasta & Grain Jars with Cork Lids!
    [[-0.38, 0.24, 0xf2c96d], [-0.14, 0.28, 0xf6eedc], [0.12, 0.22, 0xd88c52], [0.36, 0.26, 0xe8b95b]].forEach(jr => {
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, jr[1] * 0.72, 10), LS.makeToonMat(jr[2]));
      fill.position.set(jr[0], 1.56 + jr[1] * 0.36, -0.03); g.add(fill);
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, jr[1], 12), M.glassClear);
      jar.position.set(jr[0], 1.56 + jr[1] * 0.5, -0.03); g.add(jar);
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.050, 0.042, 10), corkMat);
      cork.position.set(jr[0], 1.56 + jr[1] + 0.014, -0.03); g.add(cork);
    });

    // TIER 3 (y = 1.075): 3 Cream Ceramic Canisters w/ Oak Lids + Honey Jar!
    [[-0.36, 0.20, 0.072], [-0.10, 0.25, 0.082], [0.18, 0.19, 0.072]].forEach(cn => {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(cn[2], cn[2] * 0.96, cn[1], 12), ceramicMat);
      can.position.set(cn[0], 1.08 + cn[1] * 0.5, -0.02); g.add(can);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(cn[2] * 1.02, cn[2] * 1.02, 0.024, 12), M.oakWarm);
      lid.position.set(cn[0], 1.08 + cn[1] + 0.012, -0.02); g.add(lid);
    });
    const honey = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.058, 0.15, 10), LS.makeToonMat(0xe6a135));
    honey.position.set(0.40, 1.155, -0.02); g.add(honey);
    const hLid = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.024, 10), M.brass);
    hLid.position.set(0.40, 1.24, -0.02); g.add(hLid);

    // TIER 2 (y = 0.615): Stacked Pastel Ceramic Bowls + Spice Jars!
    [0x9ecae1, 0xf6b8c4, 0xf7e396].forEach((bHex, bi) => {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.075, 0.068, 12), LS.makeToonMat(bHex));
      bowl.position.set(-0.28, 0.65 + bi * 0.058, -0.02); g.add(bowl);
    });
    [[0.08, 0x89a870], [0.24, 0xd4785a], [0.40, 0xf2e4c9]].forEach(sp => {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.18, 10), LS.makeToonMat(sp[1]));
      jar.position.set(sp[0], 0.705, -0.02); g.add(jar);
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.032, 9), corkMat);
      cork.position.set(sp[0], 0.805, -0.02); g.add(cork);
    });

    // TIER 1 (Bottom Shelf y = 0.165): 2 Hand-Woven Rattan Storage Baskets!
    [-0.28, 0.28].forEach(bx => {
      const bask = createRoundedBox(0.48, 0.34, 0.38, 0.035, 0.012, rattanMat);
      bask.position.set(bx, 0.34, -0.01); g.add(bask);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.042, 0.018), M.oakWarm);
      slot.position.set(bx, 0.43, 0.185); g.add(slot);
    });

    // 2 Tall Glass-Paneled Framed Oak Doors with Wooden Muntins & Brass Knobs!
    const doorW = (w - 0.11) * 0.5;
    const doorH = h - 0.22;
    [-1, 1].forEach(side => {
      const dg = new THREE.Group();
      dg.position.set(side * (doorW * 0.5 + 0.008), 0.16 + doorH * 0.5, d * 0.5 - 0.012);
      const fw = 0.052;
      // Outer Oak Frame (Top, Bottom, Left, Right rails)
      [-1, 1].forEach(ry => {
        const rail = createRoundedBox(doorW, fw, 0.028, 0.006, 0.004, M.oakWarm);
        rail.position.y = ry * (doorH * 0.5 - fw * 0.5); dg.add(rail);
      });
      [-1, 1].forEach(rx => {
        const stile = createRoundedBox(fw, doorH - fw * 1.6, 0.028, 0.006, 0.004, M.oakWarm);
        stile.position.x = rx * (doorW * 0.5 - fw * 0.5); dg.add(stile);
      });
      // Horizontal Oak Muntin Crossbars aligned with shelves
      [-0.48, -0.02, 0.46].forEach(my => {
        const mun = new THREE.Mesh(new THREE.BoxGeometry(doorW - fw * 1.6, 0.022, 0.018), M.oakWarm);
        mun.position.y = my; dg.add(mun);
      });
      // Clear Glossy Glass Pane
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(doorW - fw * 1.7, doorH - fw * 1.7), M.glassClear);
      pane.position.z = 0.002; dg.add(pane);
      // Turned Brass Door Knob
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 9, 7), M.brass);
      knob.position.set(-side * (doorW * 0.5 - 0.032), -0.04, 0.028); dg.add(knob);
      g.add(dg);
    });

    return g;
  };

  // 8.6 WARM-OAK PANELED KITCHEN ISLAND w/ White-Veined Marble Top & Wooden Fruit Bowl!
  F.buildKitchenIsland = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 2.16, d = 0.98, h = 0.90;

    // 4 Sturdy Square-Tapered Oak Corner Post Legs (open bottom clearance matching reference!)
    [[-w * 0.46, -d * 0.42], [w * 0.46, -d * 0.42], [-w * 0.46, d * 0.34], [w * 0.46, d * 0.34]].forEach(lp => {
      const post = createRoundedBox(0.085, h - 0.04, 0.085, 0.015, 0.008, M.oakWarm);
      post.position.set(lp[0], (h - 0.04) * 0.5, lp[1]); g.add(post);
    });
    // Recessed Shaker Paneled Oak Cabinet Box between corner posts (slightly set back on +Z for bar stool knee overhang!)
    const cabBody = createRoundedBox(w - 0.14, h - 0.20, d - 0.24, 0.015, 0.008, M.oakLight);
    cabBody.position.set(0, 0.14 + (h - 0.20) * 0.5, -0.06); g.add(cabBody);

    // 3 Recessed Shaker Panels on BOTH North (-Z) and South (+Z) faces + Side Panels!
    [-0.64, 0.0, 0.64].forEach(px => {
      const pFront = createShakerFront(0.58, 0.62, M.oakWarm, M.oakLight, null, null);
      pFront.position.set(px, 0.49, d * 0.34 - 0.04); g.add(pFront);
      const pBack = createShakerFront(0.58, 0.62, M.oakWarm, M.oakLight, M.brass, [px < 0 ? 0.20 : -0.20, 0.16]);
      pBack.rotation.y = Math.PI;
      pBack.position.set(px, 0.49, -d * 0.42 + 0.02); g.add(pBack);
    });
    [-1, 1].forEach(sx => {
      const pSide = createShakerFront(d - 0.28, 0.62, M.oakWarm, M.oakLight, null, null);
      pSide.rotation.y = sx * Math.PI / 2;
      pSide.position.set(sx * (w * 0.46 - 0.015), 0.49, -0.05); g.add(pSide);
    });

    // Thick Beveled White-Veined Marble Countertop Slab (with comfortable South breakfast overhang!)
    const top = createRoundedBox(w + 0.10, 0.072, d + 0.14, 0.022, 0.012, M.marble);
    top.position.set(0, h - 0.032, 0.04); g.add(top);

    // Lathe-Turned Wooden Fruit Bowl w/ Red Apples, Bright Oranges & Green Pear!
    const bowlG = new THREE.Group();
    bowlG.position.set(-0.34, h + 0.004, -0.02);
    const bowlPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.11, 0.0),
      new THREE.Vector2(0.17, 0.035),
      new THREE.Vector2(0.215, 0.105),
      new THREE.Vector2(0.200, 0.112),
      new THREE.Vector2(0.155, 0.042),
      new THREE.Vector2(0.0, 0.028)
    ];
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 18), M.oakWarm);
    bowl.castShadow = true; bowlG.add(bowl);
    // Red Apples + Oranges + Green Pear nestled inside!
    const appleMat = LS.makeToonMat(0xd63638, { roughness: 0.34 });
    const orangeMat = LS.makeToonMat(0xf08c2b, { roughness: 0.56 });
    const pearMat = LS.makeToonMat(0x7eb647, { roughness: 0.44 });
    const stemMat = LS.makeToonMat(0x4e321e);
    const leafMat = LS.makeToonMat(0x4b8f42);
    [[-0.07, 0.088, 0.04, appleMat], [0.07, 0.088, 0.05, appleMat], [-0.01, 0.125, -0.03, appleMat]].forEach(ap => {
      const a = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), ap[3]);
      a.scale.set(1.04, 0.94, 1.04);
      a.position.set(ap[0], ap[1], ap[2]); bowlG.add(a);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.026, 5), stemMat);
      st.position.set(ap[0], ap[1] + 0.056, ap[2]); bowlG.add(st);
    });
    [[0.08, 0.085, -0.055], [-0.085, 0.085, -0.055]].forEach(or => {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), orangeMat);
      o.position.set(or[0], or[1], or[2]); bowlG.add(o);
    });
    // Sculpted Green Pear
    const pearB = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), pearMat);
    pearB.position.set(0.01, 0.088, 0.075); bowlG.add(pearB);
    const pearT = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.068, 10), pearMat);
    pearT.position.set(0.01, 0.145, 0.075); bowlG.add(pearT);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.022, 7, 5), leafMat);
    leaf.scale.set(1.4, 0.32, 0.65); leaf.position.set(0.032, 0.175, 0.075); leaf.rotation.z = 0.4; bowlG.add(leaf);
    g.add(bowlG);

    // Beveled Warm-Oak Cutting Board beside the Fruit Bowl!
    const board = createRoundedBox(0.46, 0.028, 0.32, 0.035, 0.008, M.oakLight);
    board.position.set(0.46, h + 0.018, -0.04); board.rotation.y = -0.08; g.add(board);

    return g;
  };

  // 8.7 STAINLESS COUNTERTOP MICROWAVE w/ Dark Glass Door, Digital Clock & Keypad!
  F.buildMicrowave = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 0.56, h = 0.34, d = 0.38;

    const body = createRoundedBox(w, h, d, 0.024, 0.012, M.steel);
    body.position.set(0, h * 0.5 + 0.012, 0); g.add(body);
    [[-0.22, -0.13], [0.22, -0.13], [-0.22, 0.13], [0.22, 0.13]].forEach(fp => {
      const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.016, 8), M.darkMetal);
      ft.position.set(fp[0], 0.008, fp[1]); g.add(ft);
    });
    // Left Dark Glass Door + Vertical Chrome Handle
    const door = createRoundedBox(0.37, 0.27, 0.022, 0.014, 0.005, M.darkMetal);
    door.position.set(-0.075, h * 0.5 + 0.012, d * 0.5 + 0.005); g.add(door);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.20, 0.010), M.glassDark);
    win.position.set(-0.085, h * 0.5 + 0.012, d * 0.5 + 0.015); g.add(win);
    const handle = createCurvedBarHandle(0.20, 0.034, 0.009, false, M.chrome);
    handle.position.set(0.088, h * 0.5 + 0.012, d * 0.5 + 0.012); g.add(handle);

    // Right Control Panel: Digital Display + Numeric Keypad Buttons
    const panel = createRoundedBox(0.135, 0.27, 0.016, 0.010, 0.004, M.darkMetal);
    panel.position.set(0.195, h * 0.5 + 0.012, d * 0.5 + 0.005); g.add(panel);
    const disp = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.036, 0.006), LS.makeEmissiveMat(0xa6f7d6, 0x5be3ad, 0.85));
    disp.position.set(0.195, h * 0.5 + 0.095, d * 0.5 + 0.014); g.add(disp);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const btn = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.006), M.chrome);
        btn.position.set(0.162 + c * 0.033, h * 0.5 + 0.035 - r * 0.030, d * 0.5 + 0.014);
        g.add(btn);
      }
    }
    const startBtn = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.022, 0.006), LS.makeToonMat(0x69c79b));
    startBtn.position.set(0.195, h * 0.5 - 0.075, d * 0.5 + 0.014); g.add(startBtn);
    return g;
  };

  // 8.8 BRUSHED STAINLESS ELECTRIC KETTLE w/ Black Base, Handle, Flip-Lid & Red Power Switch!
  F.buildElectricKettle = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.096, 0.026, 16), M.darkMetal);
    base.position.y = 0.013; g.add(base);
    const kPts = [
      new THREE.Vector2(0.0, 0.026),
      new THREE.Vector2(0.088, 0.026),
      new THREE.Vector2(0.084, 0.12),
      new THREE.Vector2(0.068, 0.225),
      new THREE.Vector2(0.062, 0.238)
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(kPts, 18), M.steel);
    body.castShadow = true; g.add(body);
    // Triangular pour spout (+X)
    const spout = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.075, 4), M.steel);
    spout.position.set(0.072, 0.205, 0);
    spout.rotation.z = -1.18; spout.rotation.y = Math.PI / 4; g.add(spout);
    // Black Hinged Lid + Release Tab
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.022, 16), M.darkMetal);
    lid.position.y = 0.246; g.add(lid);
    // Curved Black D-Handle (-X)
    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.064, 0.224, 0),
      new THREE.Vector3(-0.128, 0.205, 0),
      new THREE.Vector3(-0.132, 0.115, 0),
      new THREE.Vector3(-0.084, 0.068, 0)
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(hCurve, 14, 0.012, 8, false), M.darkMetal);
    g.add(handle);
    // Tiny Glowing Red Power Switch
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.024, 0.016), LS.makeEmissiveMat(0xff6b6b, 0xff3b3b, 0.90));
    sw.position.set(-0.095, 0.048, 0); g.add(sw);
    return g;
  };

  // 8.9 RETRO CREAM DRIP COFFEE MAKER w/ Glass Coffee Carafe & Dark Coffee!
  F.buildCoffeeMaker = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const creamMat = LS.makeToonMat(0xf4ead6, { roughness: 0.42, metalness: 0.05 });
    const coffeeMat = LS.makeToonMat(0x3a2114, { roughness: 0.18 });

    // Rounded Cream Base + Dark Warming Plate
    const base = createRoundedBox(0.22, 0.042, 0.25, 0.032, 0.010, creamMat);
    base.position.set(0, 0.021, 0); g.add(base);
    const warmPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.076, 0.010, 16), M.darkMetal);
    warmPlate.position.set(0, 0.044, 0.042); g.add(warmPlate);

    // Back Water Reservoir Tower + Overhanging Brew Head
    const tower = createRoundedBox(0.19, 0.30, 0.11, 0.035, 0.012, creamMat);
    tower.position.set(0, 0.19, -0.065); g.add(tower);
    const head = createRoundedBox(0.20, 0.085, 0.23, 0.032, 0.012, creamMat);
    head.position.set(0, 0.305, 0.005); g.add(head);
    const brewLid = createRoundedBox(0.17, 0.018, 0.19, 0.025, 0.005, M.darkMetal);
    brewLid.position.set(0, 0.354, 0.002); g.add(brewLid);
    // Side water-level sight strip & silver brew switch
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.14, 0.022), M.glassClear);
    sight.position.set(0.095, 0.18, -0.055); g.add(sight);
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 10), M.chrome);
    sw.rotation.x = Math.PI / 2; sw.position.set(0.072, 0.024, 0.125); g.add(sw);

    // Clear Glass Coffee Carafe Half-Filled w/ Rich Dark Coffee + Black Handle & Lid!
    const carafePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.064, 0.0),
      new THREE.Vector2(0.078, 0.048),
      new THREE.Vector2(0.072, 0.112),
      new THREE.Vector2(0.056, 0.155)
    ];
    const carafe = new THREE.Mesh(new THREE.LatheGeometry(carafePts, 16), M.glassClear);
    carafe.position.set(0, 0.050, 0.042); g.add(carafe);
    const brew = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.078, 14), coffeeMat);
    brew.position.set(0, 0.092, 0.042); g.add(brew);
    const cLid = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.060, 0.024, 14), M.darkMetal);
    cLid.position.set(0, 0.214, 0.042); g.add(cLid);
    const cHandle = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.205, 0.098),
      new THREE.Vector3(0, 0.185, 0.142),
      new THREE.Vector3(0, 0.105, 0.142),
      new THREE.Vector3(0, 0.088, 0.108)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(cHandle, 12, 0.009, 7, false), M.darkMetal));

    return g;
  };

  // 8.10 WARM COPPER 2-SLOT RETRO TOASTER w/ Chrome Trim, Toast Lever & Browning Dial!
  F.buildCopperToaster = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const copperMat = LS.makeToonMat(0xd47f56, { roughness: 0.28, metalness: 0.62 });

    // Rounded retro metallic copper body on 4 tiny dark feet
    const body = createRoundedBox(0.28, 0.18, 0.18, 0.055, 0.026, copperMat);
    body.position.set(0, 0.105, 0); g.add(body);
    [[-0.10, -0.06], [0.10, -0.06], [-0.10, 0.06], [0.10, 0.06]].forEach(fp => {
      const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.020, 8), M.darkMetal);
      ft.position.set(fp[0], 0.010, fp[1]); g.add(ft);
    });
    // Chrome top plate + 2 dark bread slots
    const topPlate = createRoundedBox(0.21, 0.014, 0.125, 0.02, 0.004, M.chrome);
    topPlate.position.set(0, 0.194, 0); g.add(topPlate);
    [-0.028, 0.028].forEach(sz => {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.016, 0.026), M.darkMetal);
      slot.position.set(0, 0.198, sz); g.add(slot);
    });
    // Right-side chrome toast lever & small browning dial
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.085, 0.014), M.darkMetal);
    track.position.set(0.142, 0.125, 0); g.add(track);
    const lever = createRoundedBox(0.032, 0.016, 0.032, 0.006, 0.003, M.chrome);
    lever.position.set(0.156, 0.150, 0); g.add(lever);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.014, 10), M.chrome);
    dial.rotation.z = Math.PI / 2;
    dial.position.set(0.144, 0.055, 0.032); g.add(dial);
    return g;
  };

  // 8.11 GLASS COUNTERTOP BLENDER w/ Tapered Steel Base, Speed Dial & Flared Glass Pitcher!
  F.buildBlender = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();

    // Dark rubber foot ring + tapered brushed-steel motor base
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.088, 0.020, 16), M.darkMetal);
    foot.position.y = 0.010; g.add(foot);
    const basePts = [
      new THREE.Vector2(0.0, 0.020),
      new THREE.Vector2(0.084, 0.020),
      new THREE.Vector2(0.076, 0.105),
      new THREE.Vector2(0.064, 0.152),
      new THREE.Vector2(0.0, 0.152)
    ];
    const base = new THREE.Mesh(new THREE.LatheGeometry(basePts, 18), M.steel);
    base.castShadow = true; g.add(base);
    // Front rotary chrome speed dial
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.020, 12), M.chrome);
    dial.rotation.x = Math.PI / 2; dial.position.set(0, 0.082, 0.080); g.add(dial);
    const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0035, 6, 14), M.darkMetal);
    dialRing.position.set(0, 0.082, 0.080); g.add(dialRing);

    // Blade collar + metallic interior cross-blades
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.024, 16), M.darkMetal);
    collar.position.y = 0.162; g.add(collar);
    [0, Math.PI / 2].forEach(ang => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.008, 0.012), M.chrome);
      blade.position.y = 0.185; blade.rotation.y = ang; g.add(blade);
    });

    // Flared Clear Glass Pitcher + Molded Side Handle + Dark Rubber Lid!
    const jarPts = [
      new THREE.Vector2(0.058, 0.172),
      new THREE.Vector2(0.064, 0.245),
      new THREE.Vector2(0.078, 0.345),
      new THREE.Vector2(0.084, 0.388)
    ];
    const jar = new THREE.Mesh(new THREE.LatheGeometry(jarPts, 18), M.glassClear);
    g.add(jar);
    // Subtle measurement tick rings on pitcher
    [0.23, 0.28, 0.33].forEach(ty => {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.003, 0.003), M.chrome);
      tick.position.set(0, ty, 0.072); g.add(tick);
    });
    const jHandle = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.080, 0.365, 0),
      new THREE.Vector3(0.128, 0.345, 0),
      new THREE.Vector3(0.122, 0.235, 0),
      new THREE.Vector3(0.066, 0.205, 0)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(jHandle, 12, 0.009, 7, false), M.glassClear));

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.086, 0.024, 16), M.darkMetal);
    lid.position.y = 0.398; g.add(lid);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.018, 12), M.darkMetal);
    cap.position.y = 0.416; g.add(cap);

    return g;
  };
})(window.LailaSalma);
