window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  function safeRun(name, fn) {
    try { fn(); } catch (e) { console.error('[Home:' + name + ']', e); }
  }

  // Helper: Detailed Ghibli Wooden Park Bench (wood-grain slats, backrest, cast-iron armrests & ink outlines!)
  function createParkBench(woodHex, ironHex) {
    const g = new THREE.Group();
    const woodTex = (LS.ghibli && LS.ghibli.getPaintedTex) ? LS.ghibli.getPaintedTex('woodFloor', 1.4, 0.5) : null;
    const wood = LS.makeStylizedPBRMat(woodHex || 0xb67b4d, woodTex ? { map: woodTex, microKind: 'wood', roughness: 0.54 } : { microKind: 'wood', roughness: 0.54 });
    const iron = LS.makeStylizedPBRMat(ironHex || 0x2c363f, { roughness: 0.42, metalness: 0.45 });
    const addOut = (LS.ghibli && LS.ghibli.addInkOutline) ? LS.ghibli.addInkOutline : function () {};
    // Seat slats
    [-0.14, 0.04, 0.22].forEach(z => {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.065, 0.14), wood);
      slat.position.set(0, 0.48, z);
      slat.castShadow = true; slat.receiveShadow = true;
      addOut(slat, 0.015);
      g.add(slat);
    });
    // Backrest slats (at local -Z so sitting front faces +Z!)
    [0.68, 0.86].forEach(y => {
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.135, 0.06), wood);
      back.position.set(0, y, -0.26);
      back.rotation.x = -0.16;
      back.castShadow = true;
      addOut(back, 0.015);
      g.add(back);
    });
    // Cast-iron side legs & armrests
    [-0.92, 0.92].forEach(x => {
      const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.08), iron);
      legF.position.set(x, 0.24, 0.22); legF.castShadow = true; g.add(legF);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.94, 0.08), iron);
      legB.position.set(x, 0.47, -0.24); legB.castShadow = true; g.add(legB);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.56), iron);
      arm.position.set(x, 0.67, 0.0); arm.castShadow = true; g.add(arm);
    });
    return g;
  }

  // Helper: Vintage Ghibli Cast-Iron Street Lamp (0 extra WebGL lights — emissive globe + halo)
  function createStreetLamp() {
    const g = new THREE.Group();
    const iron = LS.makeToonMat(0x28363d);
    const gold = LS.makeToonMat(0xd4a359);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.65, 8), iron);
    base.position.y = 0.32; base.castShadow = true; g.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 3.2, 8), iron);
    pole.position.y = 2.2; pole.castShadow = true; g.add(pole);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.14, 8), gold);
    collar.position.y = 3.72; g.add(collar);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), LS.makeEmissiveMat(0xfff4cf, 0xffd57a, 0.9));
    globe.position.y = 4.0; g.add(globe);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 8), iron);
    cap.position.y = 4.30; g.add(cap);
    if (LS.createGlowSprite) {
      const halo = LS.createGlowSprite(0xffe094, 1.55);
      halo.position.y = 4.0;
      g.add(halo);
    }
    return g;
  }

  // Helper: Hand-Painted Studio Ghibli Stone & Terracotta Flower Planter (zero sphere blobs!)
  function createFlowerPlanter(w, d, flowerColors) {
    const g = new THREE.Group();
    const plasterTex = (LS.ghibli && LS.ghibli.getPaintedTex) ? LS.ghibli.getPaintedTex('plaster', 1.4, 0.6) : null;
    const stone = LS.makeToonMat(0xe5dac8, plasterTex ? { map: plasterTex } : {});
    const rimMat = LS.makeToonMat(0xd4c3ab);
    const soil = LS.makeToonMat(0x4b3322);
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.36, d), stone);
    box.position.y = 0.18; box.castShadow = true; box.receiveShadow = true; g.add(box);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.10, 0.07, d + 0.10), rimMat);
    rim.position.y = 0.37; g.add(rim);
    const dirt = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.06, d - 0.16), soil);
    dirt.position.y = 0.375; g.add(dirt);
    if (LS.ghibli && LS.ghibli.populateFlowerbox) {
      LS.ghibli.populateFlowerbox(g, w, 0.39, 0, Math.max(3, Math.round(w * 2.1)));
    }
    return g;
  }

  // Helper: Hand-Painted Studio Ghibli Potted Lemon / Flowering Tree for Entrances & Patios
  function createPottedTree(potHex, leafHex, fruitHex) {
    if (LS.ghibli && LS.ghibli.buildPaintedPottedPlant) {
      return LS.ghibli.buildPaintedPottedPlant(fruitHex ? 'lemon' : 'flowers', 1.08, {
        potHex: potHex || 0xc9623f,
        bandHex: 0xe39c72
      });
    }
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.46, 10), LS.makeToonMat(potHex || 0xc66b47));
    pot.position.y = 0.23; pot.castShadow = true; g.add(pot);
    return g;
  }

  // Helper: Detailed Ghibli Window with Molded Lintel, Sill Corbels & Louvered Shutters
  function createDetailedWindow(w, h, winMat, frameMat, shutterHex) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, h + 0.28, 0.17), frameMat);
    g.add(frame);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.44, 0.13, 0.26), frameMat);
    lintel.position.set(0, h * 0.5 + 0.16, 0.05);
    g.add(lintel);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.19), winMat);
    g.add(glass);
    // Cross mullions
    const mV = new THREE.Mesh(new THREE.BoxGeometry(0.07, h + 0.04, 0.22), frameMat);
    g.add(mV);
    const mH = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.07, 0.22), frameMat);
    mH.position.y = 0.08; g.add(mH);
    // Sill ledge & sculpted support corbels
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.44, 0.12, 0.36), frameMat);
    sill.position.set(0, -h * 0.5 - 0.12, 0.09); g.add(sill);
    [-w * 0.34, w * 0.34].forEach(cx => {
      const corb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.22), frameMat);
      corb.position.set(cx, -h * 0.5 - 0.23, 0.06);
      g.add(corb);
    });
    // Louvered wooden shutters on both sides
    if (shutterHex) {
      const shMat = LS.makeToonMat(shutterHex);
      const sw = Math.min(0.55, w * 0.34);
      [-1, 1].forEach(side => {
        const sx = side * (w * 0.5 + sw * 0.5 + 0.16);
        const sh = new THREE.Mesh(new THREE.BoxGeometry(sw, h + 0.12, 0.08), shMat);
        sh.position.set(sx, 0, 0.06);
        g.add(sh);
        [-h * 0.26, 0, h * 0.26].forEach(ly => {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(sw * 0.78, 0.055, 0.105), shMat);
          slat.position.set(sx, ly, 0.065);
          g.add(slat);
        });
      });
    }
    return g;
  }

  // Helper: Terracotta or Painted Window Flower Box with Foliage & Blooms
  function createWindowFlowerBox(w, bloomColors) {
    const g = new THREE.Group();
    const boxMat = LS.makeStylizedPBRMat(0xc46b47, { microKind: 'stucco', roughness: 0.78 });
    const trimMat = LS.makeToonMat(0xd67c56);
    const soilMat = LS.makeToonMat(0x523724);
    const leafMat = LS.makeToonMat(0x4b944e);
    const planter = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, 0.34), boxMat);
    planter.position.y = 0.12; planter.castShadow = true; g.add(planter);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.06, 0.38), trimMat);
    rim.position.y = 0.25; g.add(rim);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.05, 0.26), soilMat);
    soil.position.y = 0.24; g.add(soil);
    const cols = bloomColors || [0xff7aa2, 0xffd166, 0xffffff];
    const cnt = Math.max(3, Math.round(w / 0.36));
    for (let i = 0; i < cnt; i++) {
      const fx = -w * 0.38 + (i / Math.max(1, cnt - 1)) * (w * 0.76);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), leafMat);
      bush.position.set(fx, 0.32, 0.02); g.add(bush);
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), LS.makeToonMat(cols[i % cols.length]));
      fl.position.set(fx + (i % 2 === 0 ? 0.04 : -0.04), 0.42, 0.06); g.add(fl);
    }
    return g;
  }

  // Helper: Cute Ghibli Pastel Neighborhood Car (parked cleanly along curbs)
  function createGhibliCar(bodyHex, roofHex) {
    const g = new THREE.Group();
    const bodyMat = LS.makeToonMat(bodyHex || 0x72b6c8);
    const roofMat = LS.makeToonMat(roofHex || 0xfff8eb);
    const glassMat = LS.makeToonMat(0xb8e6ff);
    const tireMat = LS.makeToonMat(0x282c34);
    const chromeMat = LS.makeToonMat(0xe8e4dc);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 3.65), bodyMat);
    chassis.position.y = 0.56; chassis.castShadow = true; g.add(chassis);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 1.95), roofMat);
    cabin.position.set(0, 1.10, -0.15); cabin.castShadow = true; g.add(cabin);
    const winF = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.40, 2.0), glassMat);
    winF.position.set(0, 1.08, -0.15); g.add(winF);
    const winS = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.38, 1.65), glassMat);
    winS.position.set(0, 1.08, -0.15); g.add(winS);
    // Cute round headlights & bumpers
    [-0.58, 0.58].forEach(hx => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), LS.makeEmissiveMat(0xfff7cc, 0xffe484, 0.6));
      hl.position.set(hx, 0.62, 1.82); g.add(hl);
      const tl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 6), LS.makeToonMat(0xe63946));
      tl.position.set(hx, 0.62, -1.82); g.add(tl);
    });
    const bumpF = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.18), chromeMat);
    bumpF.position.set(0, 0.34, 1.84); g.add(bumpF);
    const bumpB = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.18), chromeMat);
    bumpB.position.set(0, 0.34, -1.84); g.add(bumpB);
    // 4 wheels
    [[-0.86, 1.12], [0.86, 1.12], [-0.86, -1.12], [0.86, -1.12]].forEach(wp => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wp[0], 0.32, wp[1]); g.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 8), chromeMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wp[0], 0.32, wp[1]); g.add(hub);
    });
    return g;
  }

  // Hero Family SUV: Metallic Gray Nissan Qashqai Crossover! (used at Home Gate & Destinations)
  LS.createNissanQashqai = function () {
    const g = new THREE.Group();
    const grayBody = LS.makeToonMat(0x747d88);
    const darkTrim = LS.makeToonMat(0x2b3038);
    const silverChrome = LS.makeToonMat(0xdce2ea);
    const glassMat = LS.makeToonMat(0x3a4f66);
    const tireMat = LS.makeToonMat(0x1f2329);
    const ledMat = LS.makeEmissiveMat(0xf5fbff, 0xd8f3ff, 0.85);
    const tailMat = LS.makeEmissiveMat(0xe63946, 0xff4d5a, 0.65);

    // Sculpted SUV lower cladding + sleek metallic gray body + crossover cabin
    const lowerClad = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.28, 4.32), darkTrim);
    lowerClad.position.set(0, 0.38, 0); g.add(lowerClad);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.66, 4.28), grayBody);
    body.position.set(0, 0.80, 0); body.castShadow = true; g.add(body);
    // Slightly sloped crossover hood & hatchback cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.64, 2.38), grayBody);
    cabin.position.set(0, 1.38, -0.34); cabin.castShadow = true; g.add(cabin);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.50, 2.42), glassMat);
    windshield.position.set(0, 1.36, -0.34); g.add(windshield);
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 2.02), glassMat);
    sideGlass.position.set(0, 1.36, -0.34); g.add(sideGlass);

    // Silver roof rails + rear hatchback spoiler!
    [-0.66, 0.66].forEach(rx => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.95), silverChrome);
      rail.position.set(rx, 1.74, -0.34); g.add(rail);
    });
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.09, 0.28), grayBody);
    spoiler.position.set(0, 1.66, -1.60); g.add(spoiler);

    // Side mirrors
    [-1.04, 1.04].forEach(mx => {
      const mir = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.18), grayBody);
      mir.position.set(mx, 1.16, 0.62); g.add(mir);
    });

    // Iconic Nissan V-Motion Black & Chrome Front Grille + Swept LED Headlights!
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.10), darkTrim);
    grille.position.set(0, 0.74, 2.14); g.add(grille);
    [-0.38, 0.38].forEach(vx => {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.12), silverChrome);
      vBar.position.set(vx * 0.72, 0.74, 2.16);
      vBar.rotation.z = vx > 0 ? -0.34 : 0.34;
      g.add(vBar);
    });
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.05, 12), silverChrome);
    badge.rotation.x = Math.PI / 2; badge.position.set(0, 0.78, 2.18); g.add(badge);

    [-0.68, 0.68].forEach(hx => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.10), ledMat);
      hl.position.set(hx, 0.84, 2.13); hl.rotation.y = hx > 0 ? -0.18 : 0.18; g.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.10), tailMat);
      tl.position.set(hx, 0.88, -2.13); g.add(tl);
    });

    // License plates front & back
    const plateMat = new THREE.MeshBasicMaterial({
      map: LS.createSignTexture('QASHQAI', { bg: '#ffffff', border: '#1d4ed8', color: '#111827', font: 'bold 34px sans-serif', width: 220, height: 70 })
    });
    const fPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.05), plateMat);
    fPlate.position.set(0, 0.44, 2.18); g.add(fPlate);
    const bPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.05), plateMat);
    bPlate.position.set(0, 0.56, -2.18); g.add(bPlate);

    // 4 SUV Wheels with silver alloy hubs
    [[-0.96, 1.34], [0.96, 1.34], [-0.96, -1.34], [0.96, -1.34]].forEach(wp => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.26, 14), tireMat);
      wheel.rotation.z = Math.PI / 2; wheel.position.set(wp[0], 0.38, wp[1]); wheel.castShadow = true; g.add(wheel);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 10), silverChrome);
      rim.rotation.z = Math.PI / 2; rim.position.set(wp[0], 0.38, wp[1]); g.add(rim);
    });

    return g;
  };

  // Helper: Friendly Yellow Neighborhood School Mini-Bus!
  function createSchoolMiniBus() {
    const g = new THREE.Group();
    const yel = LS.makeToonMat(0xf4b942);
    const stripe = LS.makeToonMat(0x233142);
    const glass = LS.makeToonMat(0xa8e0ff);
    const tire = LS.makeToonMat(0x22262e);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.75, 5.2), yel);
    body.position.set(0, 1.25, 0); body.castShadow = true; g.add(body);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 1.25), yel);
    hood.position.set(0, 0.86, 3.05); hood.castShadow = true; g.add(hood);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.16, 5.24), stripe);
    band.position.set(0, 1.05, 0); g.add(band);
    const winSide = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.62, 4.4), glass);
    winSide.position.set(0, 1.62, -0.15); g.add(winSide);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.65, 0.14), glass);
    windshield.position.set(0, 1.62, 2.58); g.add(windshield);
    const stopSign = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 8), LS.makeToonMat(0xd62828));
    stopSign.rotation.x = Math.PI / 2; stopSign.position.set(-1.32, 1.25, 2.15); g.add(stopSign);
    [-0.75, 0.75].forEach(hx => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), LS.makeEmissiveMat(0xfff7d6, 0xffe484, 0.7));
      hl.position.set(hx, 0.78, 3.68); g.add(hl);
    });
    [[-1.08, 2.15], [1.08, 2.15], [-1.08, -1.65], [1.08, -1.65]].forEach(wp => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12), tire);
      w.rotation.z = Math.PI / 2; w.position.set(wp[0], 0.42, wp[1]); g.add(w);
    });
    return g;
  }

  // Helper: Cute Swimming Neighborhood Pond Duck
  function createPondDuck(isDuckling) {
    const g = new THREE.Group();
    const s = isDuckling ? 0.56 : 1.0;
    const bodyMat = LS.makeToonMat(isDuckling ? 0xffe066 : 0xfff8eb);
    const headMat = LS.makeToonMat(isDuckling ? 0xffd43b : 0x2a9d8f);
    const beakMat = LS.makeToonMat(0xf48c06);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24 * s, 10, 8), bodyMat);
    body.scale.set(0.9, 0.75, 1.35); body.position.y = 0.12 * s; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 9, 8), headMat);
    head.position.set(0, 0.30 * s, 0.20 * s); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055 * s, 0.14 * s, 6), beakMat);
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.28 * s, 0.35 * s); g.add(beak);
    return g;
  }

  // Cute Ghibli-style neighborhood puppy builder for Hide-and-Seek
  function createHiddenPuppy(furHex, earHex, collarHex) {
    const g = new THREE.Group();
    const furMat = LS.makeToonMat(furHex || 0xd99b52);
    const earMat = LS.makeToonMat(earHex || 0x8f562b);
    const snoutMat = LS.makeToonMat(0xf7e7ce);
    const noseMat = LS.makeToonMat(0x2b1d17);
    const collarMat = LS.makeToonMat(collarHex || 0xe63946);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), furMat);
    body.scale.set(0.95, 0.85, 1.32);
    body.position.set(0, 0.28, 0);
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), furMat);
    head.position.set(0, 0.50, 0.24);
    head.castShadow = true;
    g.add(head);

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), snoutMat);
    snout.scale.set(1.0, 0.78, 1.1);
    snout.position.set(0, 0.46, 0.39);
    g.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), noseMat);
    nose.position.set(0, 0.49, 0.47);
    g.add(nose);

    [-1, 1].forEach(side => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), noseMat);
      eye.position.set(side * 0.08, 0.54, 0.39);
      g.add(eye);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), earMat);
      ear.scale.set(0.55, 1.35, 0.8);
      ear.position.set(side * 0.19, 0.48, 0.20);
      ear.rotation.z = side * 0.28;
      g.add(ear);
    });

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 16), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.39, 0.17);
    g.add(collar);

    [[-0.12, 0.12, 0.16], [0.12, 0.12, 0.16], [-0.12, 0.12, -0.16], [0.12, 0.12, -0.16]].forEach(p => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.24, 8), furMat);
      leg.position.set(p[0], p[1], p[2]);
      leg.castShadow = true;
      g.add(leg);
    });

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.24, 7), earMat);
    tail.position.set(0, 0.38, -0.32);
    tail.rotation.x = -0.65;
    g.add(tail);

    return { root: g, tail: tail };
  }

  // =========================================================================
  // 1. HOME GATED COMMUNITY (home_neighborhood) — HIGH-DETAIL GHIBLI EDITION
  // =========================================================================
  function buildHomeNeighborhood(worldGroup) {
    const W = {
      id: 'home_neighborhood',
      colliders: [],
      zones: [],
      hiddenAnimals: [],
      skyMesh: null,
      mochiBall: null,
      mochiStartPos: new THREE.Vector3(-4.5, 0, 7.5),
      slideStartPos: new THREE.Vector3(24.0, 1.65, 16.4),
      slideEndPos: new THREE.Vector3(24.0, 0.12, 19.3),
      swingSeatPos: new THREE.Vector3(28.2, 0.55, 17.5),
      hopscotchPos: new THREE.Vector3(20.6, 0.065, 19.0),
      swingPivot: null,
      carouselGroup: null,
      gateArmPivot: null,
      schoolFlag: null,
      fountainDrops: [],
      ovenSmokes: [],
      butterflies: [],
      pondDucks: [],
      skyBirds: [],
      warmWindowMats: [],
      diningConfigs: {
        home_restaurant: {
          lailaSeat: new THREE.Vector3(23.5, 0.18, -8.2),
          salmaSeat: new THREE.Vector3(23.5, 0.18, -9.4),
          lailaDishPos: new THREE.Vector3(24.6, 0.78, -8.2),
          salmaDishPos: new THREE.Vector3(24.6, 0.78, -9.4),
          oishiiPos: new THREE.Vector3(24.6, 1.75, -8.8),
          seatYaw: Math.PI / 2,
          camPos: new THREE.Vector3(20.4, 2.35, -8.8),
          camLook: new THREE.Vector3(24.5, 1.05, -8.8),
          caption: 'Family Dinner! 🍽️💛',
          exitPos: new THREE.Vector3(21.5, 0, -8.8)
        }
      }
    };

    function makeWarmWindowMat(baseHex, mult) {
      const gWin = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.lighting && LS.GRAPHICS_CONFIG.lighting.warmWindowGlow) || {};
      const m = LS.makeStylizedPBRMat(baseHex || 0x9bd3f2, {
        emissive: gWin.dayColor || 0xffe29c,
        emissiveIntensity: (gWin.dayIntensity !== undefined ? gWin.dayIntensity : 0.34) * (mult || 1.0),
        roughness: 0.14,
        metalness: 0.12
      });
      W.warmWindowMats.push({ mat: m, mult: mult || 1.0 });
      return m;
    }

    function addCollider(x, z, hw, hd) {
      W.colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
    }
    function addCircleCol(x, z, r) {
      W.colliders.push({ type: 'circle', x: x, z: z, r: r });
    }
    function addObbCol(x, z, rotY, hx, hz) {
      W.colliders.push({ type: 'obb', x: x, z: z, rotY: rotY, hx: hx, hz: hz });
    }

    W.getGroundHeight = function () { return 0; };

    // Sky Dome + Horizon Hills
    safeRun('sky', () => {
      const sky = new THREE.Mesh(
        new THREE.SphereGeometry(210, 28, 18),
        new THREE.MeshBasicMaterial({ map: LS.createSkyTexture(LS.state.timeMode, 'tokyo'), side: THREE.BackSide })
      );
      worldGroup.add(sky);
      W.skyMesh = sky;
      if (LS.hdAssets && LS.hdAssets.addMountainRange) {
        LS.hdAssets.addMountainRange(worldGroup, 'tokyo');
      }
    });

    // Sunlit Hand-Painted Ghibli Meadow, Stone-Curbed Avenues, Sidewalks & Crosswalks
    safeRun('ground', () => {
      const meadowTex = (LS.ghibli && LS.ghibli.getPaintedTex)
        ? LS.ghibli.getPaintedTex('meadow', 14, 14)
        : LS.createGrassTexture('tokyo');
      const grass = new THREE.Mesh(
        new THREE.PlaneGeometry(180, 180),
        LS.makeSurfaceMat(meadowTex)
      );
      grass.rotation.x = -Math.PI / 2;
      grass.receiveShadow = true;
      worldGroup.add(grass);

      const roadMat = LS.makeSurfaceMat(LS.createGravelPathTexture());
      const sidewalkMat = LS.makeStylizedPBRMat(0xeae0cc, { microKind: 'stone', microRepX: 8, microRepY: 8, roughness: 0.84 });
      const curbMat = LS.makeStylizedPBRMat(0xcbbda4, { microKind: 'stone', microRepX: 6, microRepY: 1, roughness: 0.80 });
      const stripeMat = LS.makeStylizedPBRMat(0xfffaf0, { microKind: 'stone', roughness: 0.86 });

      // Main North-South Entry Boulevard (Gatehouse Z=36 -> Courtyard Z=3 -> Apartment Z=-12)
      const mainWalk = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 58), sidewalkMat);
      mainWalk.rotation.x = -Math.PI / 2; mainWalk.position.set(0, 0.014, 11); mainWalk.receiveShadow = true; worldGroup.add(mainWalk);
      const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 58), roadMat);
      mainRoad.rotation.x = -Math.PI / 2; mainRoad.position.set(0, 0.022, 11); mainRoad.receiveShadow = true; worldGroup.add(mainRoad);
      // Raised curbs along South Entry Boulevard (Z=14..35)
      [-4.25, 4.25].forEach(cx => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 22), curbMat);
        curb.position.set(cx, 0.055, 25); curb.receiveShadow = true; worldGroup.add(curb);
      });

      // East-West Community Avenue (School X=-34 <-> Courtyard X=0 <-> Bella Bistro X=+34)
      const crossWalk = new THREE.Mesh(new THREE.PlaneGeometry(78, 10.6), sidewalkMat);
      crossWalk.rotation.x = -Math.PI / 2; crossWalk.position.set(0, 0.015, -4.5); crossWalk.receiveShadow = true; worldGroup.add(crossWalk);
      const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(78, 7.4), roadMat);
      crossRoad.rotation.x = -Math.PI / 2; crossRoad.position.set(0, 0.024, -4.5); crossRoad.receiveShadow = true; worldGroup.add(crossRoad);
      // Curbs on West & East Avenue segments
      [-23, 23].forEach(rx => {
        [-8.3, -0.7].forEach(rz => {
          const c = new THREE.Mesh(new THREE.BoxGeometry(26, 0.10, 0.22), curbMat);
          c.position.set(rx, 0.05, rz); worldGroup.add(c);
        });
      });

      // South Park Promenade (East to Playground & West to Community Duck Pond Garden!)
      const parkWalk = new THREE.Mesh(new THREE.PlaneGeometry(60, 4.4), sidewalkMat);
      parkWalk.rotation.x = -Math.PI / 2; parkWalk.position.set(0, 0.018, 18.0); parkWalk.receiveShadow = true; worldGroup.add(parkWalk);
      const parkPath = new THREE.Mesh(new THREE.PlaneGeometry(58, 3.2), roadMat);
      parkPath.rotation.x = -Math.PI / 2; parkPath.position.set(0, 0.024, 18.0); parkPath.receiveShadow = true; worldGroup.add(parkPath);

      // Zebra Crosswalks at School, Bistro & Gate Approach
      function addCrosswalk(x, z, rotY, width) {
        const cw = new THREE.Group();
        cw.position.set(x, 0.032, z);
        cw.rotation.y = rotY;
        const n = Math.floor(width / 1.15);
        for (let i = 0; i < n; i++) {
          const sx = -((n - 1) * 0.5) * 1.1 + i * 1.1;
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 2.2), stripeMat);
          bar.position.x = sx;
          cw.add(bar);
        }
        worldGroup.add(cw);
      }
      addCrosswalk(0, 14.8, 0, 7.2);
      addCrosswalk(-15.5, -4.5, Math.PI / 2, 6.6);
      addCrosswalk(15.5, -4.5, Math.PI / 2, 6.6);

      // Central Hand-Painted Cobblestone Fountain Courtyard Plaza with Concentric Stone Ring Border
      const plazaBorder = new THREE.Mesh(new THREE.CircleGeometry(11.35, 36), curbMat);
      plazaBorder.rotation.x = -Math.PI / 2; plazaBorder.position.set(0, 0.025, 3.0); plazaBorder.receiveShadow = true; worldGroup.add(plazaBorder);
      const cobbleTex = (LS.ghibli && LS.ghibli.getPaintedTex)
        ? LS.ghibli.getPaintedTex('cobble', 6, 6)
        : LS.createStonePathTexture();
      const plaza = new THREE.Mesh(
        new THREE.CircleGeometry(10.65, 36),
        LS.makeSurfaceMat(cobbleTex)
      );
      plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.030, 3.0); plaza.receiveShadow = true; worldGroup.add(plaza);

      // Hand-painted flowering stone garden beds in the courtyard corners (with solid OBB colliders!)
      [[-10.4, 11.2], [10.4, 11.2], [-10.4, -5.8], [10.4, -5.8]].forEach(p => {
        const rot = Math.atan2(-p[0], 3.0 - p[1]);
        const fb = createFlowerPlanter(3.0, 1.45, [0xff7aa2, 0xffd166, 0x90e0ef, 0xc77dff]);
        fb.position.set(p[0], 0, p[1]);
        fb.rotation.y = rot;
        worldGroup.add(fb);
        addObbCol(p[0], p[1], rot, 1.55, 0.78);
      });

      // Instanced wind-swept Ghibli grass!
      if (LS.hdAssets && LS.hdAssets.addInstancedGrass) {
        LS.hdAssets.addInstancedGrass(worldGroup, { minX: -52, maxX: 52, minZ: -46, maxZ: 42 }, (x, z) => {
          if (Math.abs(x) < 6.4 && z > -24 && z < 42) return false;
          if (Math.abs(z + 4.5) < 5.8 && Math.abs(x) < 42) return false;
          if (Math.abs(z - 18.0) < 3.0 && Math.abs(x) < 32) return false;
          if (Math.hypot(x, z - 3.0) < 12.2) return false;
          if (Math.hypot(x + 21.5, z - 25.5) < 7.8) return false; // Duck Pond Garden
          if (x > 14 && x < 35 && z > 10 && z < 26) return false;
          if (x < -19 && x > -42 && z > -24 && z < 2) return false;
          if (x > 19 && x < 42 && z > -22 && z < 2) return false;
          if (Math.abs(x) < 14 && z < -8 && z > -30) return false;
          return true;
        }, 'home');
      }
    });

    // Ornate Central Community Fountain (Scalloped Stone Rim, Brass Finial, Turquoise Water & Perched Doves!)
    safeRun('fountain', () => {
      const fg = new THREE.Group();
      fg.position.set(0, 0, 3.0);
      const stoneMat = LS.makeStylizedPBRMat(0xebe3d5, { microKind: 'stone', microRepX: 3, microRepY: 2, roughness: 0.78 });
      const trimStone = LS.makeStylizedPBRMat(0xd5c8b4, { microKind: 'stone', microRepX: 2, microRepY: 1, roughness: 0.80 });
      const brassMat = LS.makeStylizedPBRMat(0xd4a359, { roughness: 0.28, metalness: 0.72 });

      // Stepped circular stone plinth + recessed basin floor so turquoise water gleams clearly!
      const step = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.45, 0.16, 28), trimStone);
      step.position.y = 0.08; step.receiveShadow = true; fg.add(step);

      const basinWall = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.90, 0.36, 28), stoneMat);
      basinWall.position.y = 0.26; basinWall.castShadow = true; basinWall.receiveShadow = true; fg.add(basinWall);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.28, 10, 28), stoneMat);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.56; rim.castShadow = true; fg.add(rim);

      // Decorative stone bollards around rim
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const post = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), trimStone);
        post.position.set(Math.cos(a) * 2.75, 0.78, Math.sin(a) * 2.75);
        fg.add(post);
      }

      const water = new THREE.Mesh(new THREE.CircleGeometry(2.60, 28), LS.makeWaterMat(0.92));
      water.rotation.x = -Math.PI / 2; water.position.y = 0.54; water.renderOrder = -1; fg.add(water);

      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, 1.45, 14), stoneMat);
      pillar.position.y = 0.96; pillar.castShadow = true; fg.add(pillar);

      const midBasin = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 0.48, 0.34, 18), stoneMat);
      midBasin.position.y = 1.66; midBasin.castShadow = true; fg.add(midBasin);
      const midRim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 8, 22), trimStone);
      midRim.rotation.x = Math.PI / 2; midRim.position.y = 1.83; fg.add(midRim);
      const midWater = new THREE.Mesh(new THREE.CircleGeometry(1.08, 16), LS.makeWaterMat(0.95));
      midWater.rotation.x = -Math.PI / 2; midWater.position.y = 1.84; midWater.renderOrder = -1; fg.add(midWater);

      const upperStem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.62, 10), stoneMat);
      upperStem.position.y = 2.08; fg.add(upperStem);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 10), brassMat);
      finial.position.y = 2.54; fg.add(finial);

      // Continuous Luminous Parabolic Water Jets (Upper Finial -> Middle Basin & Middle Basin -> Main Pool!)
      W.fountainRipples = [];
      W.fountainPetals = [];
      if (LS.ghibli && LS.ghibli.createWaterJetArc) {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          fg.add(LS.ghibli.createWaterJetArc(
            new THREE.Vector3(ca * 0.14, 2.48, sa * 0.14),
            new THREE.Vector3(ca * 0.64, 2.78, sa * 0.64),
            new THREE.Vector3(ca * 0.88, 1.84, sa * 0.88),
            0.024
          ));
          const a2 = a + Math.PI / 8;
          const c2 = Math.cos(a2), s2 = Math.sin(a2);
          fg.add(LS.ghibli.createWaterJetArc(
            new THREE.Vector3(c2 * 1.15, 1.83, s2 * 1.15),
            new THREE.Vector3(c2 * 1.68, 2.04, s2 * 1.68),
            new THREE.Vector3(c2 * 1.98, 0.56, s2 * 1.98),
            0.032
          ));
        }
      }

      // 8 Expanding Concentric White Splash Ripple Rings on the Main Pool!
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const rMat = new THREE.MeshBasicMaterial({ color: 0xf4feff, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false });
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.10, 0.18, 14), rMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(Math.cos(a) * 1.98, 0.58, Math.sin(a) * 1.98);
        ring.renderOrder = 2;
        fg.add(ring);
        W.fountainRipples.push({ mesh: ring, phase: i * 0.27 });
      }

      // 8 Floating Sakura & Courtyard Blossom Petals drifting gently on the turquoise pool!
      const pCols = [0xffb3c6, 0xfffdf6, 0xffd166, 0xff8fab];
      for (let i = 0; i < 8; i++) {
        const pt = new THREE.Mesh(new THREE.CircleGeometry(0.085, 7), LS.makeToonMat(pCols[i % 4]));
        pt.rotation.x = -Math.PI / 2; pt.position.y = 0.57; fg.add(pt);
        W.fountainPetals.push({ mesh: pt, r: 1.35 + (i % 3) * 0.42, spd: 0.14 + (i % 3) * 0.03, phase: i * 0.78 });
      }

      // Two cute white courtyard doves perched on the fountain rim!
      const doveMat = LS.makeToonMat(0xfffdf8);
      [[2.45, 0.96, 1.15, -0.7], [-2.55, 0.96, -0.95, 2.2]].forEach(dp => {
        const d = new THREE.Group();
        const db = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), doveMat);
        db.scale.set(0.85, 0.8, 1.4); d.add(db);
        const dh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 6), doveMat);
        dh.position.set(0, 0.11, 0.12); d.add(dh);
        d.position.set(dp[0], dp[1], dp[2]); d.rotation.y = dp[3];
        fg.add(d);
      });

      const dropMat = LS.makeEmissiveMat(0xe8fbff, 0x90e0ef, 0.6);
      for (let i = 0; i < 16; i++) {
        const high = i < 8;
        const drop = new THREE.Mesh(new THREE.SphereGeometry(high ? 0.06 : 0.08, 8, 6), dropMat);
        drop.userData = { angle: high ? ((i / 8) * Math.PI * 2) : (((i - 8) / 8) * Math.PI * 2 + Math.PI / 8), phase: (i % 8) * 0.29, high: high };
        fg.add(drop);
        W.fountainDrops.push(drop);
      }

      worldGroup.add(fg);
      addCircleCol(0, 3.0, 3.35);
    });

    // -----------------------------------------------------------------------
    // Laila & Salma's Sunlit 3-Story Apartment Building (North Center, Z=-19.5)
    // Rich Ghibli facade: stone wainscot, shutters, wrought-iron balusters,
    // ivy vines, dormer roof windows, chimney, sconces, mailboxes & bike rack!
    // -----------------------------------------------------------------------
    safeRun('apartment_building', () => {
      const g = new THREE.Group();
      g.position.set(0, 0, -19.5);

      const gWin = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.lighting && LS.GRAPHICS_CONFIG.lighting.warmWindowGlow) || {};
      const creamMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#fbf1df'), microKind: 'stucco', microRepX: 4, microRepY: 3, roughness: 0.88 });
      const stoneBaseMat = LS.makeStylizedPBRMat(0xd9ccb8, { microKind: 'stone', microRepX: 6, microRepY: 1, roughness: 0.82 });
      const peachTrim = LS.makeStylizedPBRMat(0xe8a87c, { microKind: 'stucco', microRepX: 3, microRepY: 1, roughness: 0.80 });
      const terraRoof = LS.makeStylizedPBRMat(0xffffff, { map: LS.createRoofTileTexture('#c25a3c'), microKind: 'roof', microRepX: 5, microRepY: 4, roughness: 0.72 });
      const woodMat = LS.makeStylizedPBRMat(0x6e472b, { microKind: 'wood', microRepX: 2, microRepY: 2, roughness: 0.56 });
      const railMat = LS.makeStylizedPBRMat(0x32404d, { roughness: 0.34, metalness: 0.45 });
      const winMat = makeWarmWindowMat(0x9bd3f2, 1.0);
      const ivyMat = LS.makeToonMat(0x3f8f47, { windSway: 0.05 });

      // Main 3-story structure + stone ground-floor base wainscot + corner pilasters
      const mainBody = new THREE.Mesh(new THREE.BoxGeometry(19.6, 11.4, 11.6), creamMat);
      mainBody.position.y = 5.7; mainBody.castShadow = true; mainBody.receiveShadow = true; g.add(mainBody);
      const stoneBase = new THREE.Mesh(new THREE.BoxGeometry(19.9, 1.35, 11.9), stoneBaseMat);
      stoneBase.position.y = 0.68; stoneBase.receiveShadow = true; g.add(stoneBase);

      // Corner decorative pilasters
      [-9.75, 9.75].forEach(px => {
        [-5.75, 5.75].forEach(pz => {
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.55, 11.5, 0.55), peachTrim);
          pil.position.set(px, 5.75, pz); g.add(pil);
        });
      });

      // Warm terracotta cornice bands between stories + wooden roof eaves soffit!
      [3.8, 7.6, 11.4].forEach(y => {
        const band = new THREE.Mesh(new THREE.BoxGeometry(20.3, 0.36, 12.2), peachTrim);
        band.position.y = y; g.add(band);
      });
      const roofEave = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.24, 13.4), woodMat);
      roofEave.position.y = 11.62; roofEave.castShadow = true; g.add(roofEave);

      // Sloped terracotta roof + Sculpted Ridge Tile Cap + Chimney + Two Cute Dormer Windows!
      const roof = new THREE.Mesh(new THREE.ConeGeometry(15.0, 3.4, 4), terraRoof);
      roof.position.y = 13.1; roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1.0, 0.72);
      roof.castShadow = true; g.add(roof);
      const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.55, 8), LS.makeStylizedPBRMat(0xaa4b32, { microKind: 'roof', roughness: 0.68 }));
      ridgeCap.position.y = 14.88; g.add(ridgeCap);

      const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.4, 1.15), LS.makeStylizedPBRMat(0xb85842, { microKind: 'stone', roughness: 0.84 }));
      chimney.position.set(-5.8, 13.5, -1.6); chimney.castShadow = true; g.add(chimney);
      const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.2, 1.4), stoneBaseMat);
      chimCap.position.set(-5.8, 14.75, -1.6); g.add(chimCap);

      [-4.2, 4.2].forEach(dx => {
        const dorm = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 1.8), creamMat);
        dorm.position.set(dx, 12.45, 3.6); g.add(dorm);
        const dRoof = new THREE.Mesh(new THREE.ConeGeometry(1.65, 0.9, 4), terraRoof);
        dRoof.position.set(dx, 13.6, 3.6); dRoof.rotation.y = Math.PI / 4; g.add(dRoof);
        const dWin = createDetailedWindow(1.1, 0.85, winMat, woodMat, null);
        dWin.position.set(dx, 12.45, 4.52); g.add(dWin);
      });

      // Cozy Archway Lobby Entrance, 2-Tier Stone Porch Steps, Striped Awning & Brass Sconces
      const stepLow = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 2.05), stoneBaseMat);
      stepLow.position.set(0, 0.07, 6.55); stepLow.receiveShadow = true; g.add(stepLow);
      const steps = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.26, 1.45), stoneBaseMat);
      steps.position.set(0, 0.13, 6.28); steps.receiveShadow = true; g.add(steps);
      const lobbyFrame = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.6, 0.85), peachTrim);
      lobbyFrame.position.set(0, 1.8, 5.95); g.add(lobbyFrame);

      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.65, 2.85, 0.25), winMat);
      doorGlass.position.set(0, 1.52, 6.26); g.add(doorGlass);
      const doorMull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.30), woodMat);
      doorMull.position.set(0, 1.52, 6.30); g.add(doorMull);
      // Brass door handles
      [-0.22, 0.22].forEach(hx => {
        const h = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.08), LS.makeToonMat(0xe9c46a));
        h.position.set(hx, 1.38, 6.45); g.add(h);
      });

      // Striped awning canopy with decorative valence!
      for (let i = -3; i <= 3; i++) {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.16, 2.15),
          LS.makeToonMat(Math.abs(i) % 2 === 0 ? 0x2a9d8f : 0xfff6e5)
        );
        strip.position.set(i * 0.72, 3.62, 6.88);
        strip.rotation.x = 0.22;
        strip.castShadow = true;
        g.add(strip);
      }

      // Warm Entrance Wall Sconces (emissive + halo)
      [-2.55, 2.55].forEach(sx => {
        const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), LS.makeEmissiveMat(0xfff2c6, 0xffd166, 0.9));
        sconce.position.set(sx, 2.65, 6.32); g.add(sconce);
        if (LS.createGlowSprite) {
          const halo = LS.createGlowSprite(0xffe094, 1.15);
          halo.position.copy(sconce.position); g.add(halo);
        }
      });

      // Hand-painted Potted Lemon Trees flanking the Lobby Door (with solid colliders!)
      [-3.15, 3.15].forEach(px => {
        const pt = createPottedTree(0xc66b47, 0x4b9450, 0xffc83d);
        pt.position.set(px, 0, 6.75); g.add(pt);
        addCircleCol(px, -19.5 + 6.75, 0.56);
      });

      // Signboard above lobby
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 1.05, 0.20),
        new THREE.MeshBasicMaterial({
          map: LS.createSignTexture("🏡 SUNNYSIDE APARTMENTS — LAILA & SALMA'S HOME", {
            bg: '#fff8ec', border: '#2a9d8f', color: '#2b3a34', font: 'bold 20px sans-serif', width: 640, height: 110
          })
        })
      );
      sign.position.set(0, 4.62, 6.02); g.add(sign);

      // 2nd & 3rd floor detailed shuttered windows + wrought-iron baluster balconies + ivy & flower boxes!
      [-6.2, 0, 6.2].forEach((bx, bi) => {
        [5.6, 9.4].forEach((by, fi) => {
          const dw = createDetailedWindow(2.5, 1.78, winMat, woodMat, bi === 1 ? 0x2a9d8f : 0x5c8d76);
          dw.position.set(bx, by, 5.84); g.add(dw);

          if (!(bx === 0 && by < 7)) {
            const slab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 1.45), peachTrim);
            slab.position.set(bx, by - 1.12, 6.42); slab.castShadow = true; g.add(slab);
            // Top & bottom iron rails + vertical balusters
            const topR = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.08), railMat);
            topR.position.set(bx, by - 0.26, 7.08); g.add(topR);
            for (let rx = -1.75; rx <= 1.76; rx += 0.35) {
              const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.82, 0.05), railMat);
              bar.position.set(bx + rx, by - 0.68, 7.08); g.add(bar);
            }
            // Side iron rails
            [-1.85, 1.85].forEach(sr => {
              const sRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.3), railMat);
              sRail.position.set(bx + sr, by - 0.26, 6.45); g.add(sRail);
            });
            // Terracotta flower box + lush multi-color blooms + trailing ivy!
            const fbox = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.32, 0.34), LS.makeToonMat(0xb86643));
            fbox.position.set(bx, by - 0.36, 7.16); g.add(fbox);
            const bColors = [0xff7aa2, 0xffd166, 0xff9f68, 0xf7a8c4];
            for (let k = -2; k <= 2; k++) {
              const bl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), LS.makeToonMat(bColors[(Math.abs(k) + bi + fi) % bColors.length]));
              bl.position.set(bx + k * 0.36, by - 0.14, 7.18); g.add(bl);
            }
            // Trailing Ghibli ivy vines!
            [-0.7, 0.7].forEach(ix => {
              const vine = new THREE.Mesh(new THREE.SphereGeometry(0.20, 7, 6), ivyMat);
              vine.scale.set(0.7, 2.0, 0.6);
              vine.position.set(bx + ix, by - 0.72, 7.18); g.add(vine);
            });
          }
        });
      });

      // Ground-floor shuttered windows + flower planters underneath!
      [-6.2, 6.2].forEach(bx => {
        const dw = createDetailedWindow(2.5, 1.7, winMat, woodMat, 0x5c8d76);
        dw.position.set(bx, 2.2, 5.84); g.add(dw);
        const fp = createFlowerPlanter(3.2, 0.95, [0xff7aa2, 0xffd166, 0x72efdd]);
        fp.position.set(bx, 0, 6.45); g.add(fp);
      });

      // Side-wall windows so the building looks great from every camera angle!
      [-1, 1].forEach(side => {
        [-2.2, 2.2].forEach(sz => {
          [5.6, 9.4].forEach(sy => {
            const sw = createDetailedWindow(2.0, 1.5, winMat, woodMat, 0x5c8d76);
            sw.rotation.y = side * Math.PI / 2;
            sw.position.set(side * 9.85, sy, sz);
            g.add(sw);
          });
        });
      });

      // Community Mailboxes (East Lobby side) & Family Bicycle Rack (West Lobby side)
      const mailG = new THREE.Group();
      mailG.position.set(8.6, 0, 7.2);
      const mPost = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.15, 0.45), LS.makeToonMat(0x2a6f68));
      mPost.position.y = 0.85; mPost.castShadow = true; mailG.add(mPost);
      const mStand = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.6, 0.25), railMat);
      mStand.position.y = 0.3; mailG.add(mStand);
      g.add(mailG);

      // Cute parked bikes rack on West Lobby side
      const rackG = new THREE.Group();
      rackG.position.set(-8.6, 0, 7.3);
      for (let i = 0; i < 3; i++) {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 12, Math.PI), railMat);
        hoop.position.set(-0.65 + i * 0.65, 0.05, 0); rackG.add(hoop);
      }
      // Two parked miniature pastel bicycles!
      [[-0.65, 0xff7aa2], [0.0, 0x4cc9f0]].forEach(bk => {
        const w1 = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 6, 12), railMat);
        w1.rotation.y = Math.PI / 2; w1.position.set(bk[0], 0.28, -0.35); rackG.add(w1);
        const w2 = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 6, 12), railMat);
        w2.rotation.y = Math.PI / 2; w2.position.set(bk[0], 0.28, 0.35); rackG.add(w2);
        const fr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.72), LS.makeToonMat(bk[1]));
        fr.position.set(bk[0], 0.46, 0); rackG.add(fr);
      });
      g.add(rackG);

      const mat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.05, 1.5), LS.makeToonMat(0xe07a5f));
      mat.position.set(0, 0.03, 7.45); g.add(mat);

      worldGroup.add(g);
      addCollider(0, -19.5, 10.2, 6.4);

      W.zones.push({
        id: 'enter_home_apartment',
        label: "Step Inside Laila & Salma's Apartment 🏡🎹",
        pos: new THREE.Vector3(0, 0, -11.2),
        radius: 3.4
      });
    });

    // -----------------------------------------------------------------------
    // Nearby Real-Life Neighborhood School — Sunny Oaks Elementary (West)
    // Portico columns, detailed clock/bell tower, flagpole, bunting, school bus!
    // -----------------------------------------------------------------------
    safeRun('home_school', () => {
      const g = new THREE.Group();
      g.position.set(-31.0, 0, -12.0);
      g.rotation.y = Math.PI / 2;

      const wallMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#f7ead4'), microKind: 'stucco', microRepX: 3, microRepY: 2, roughness: 0.86 });
      const brickMat = LS.makeStylizedPBRMat(0xb85842, { microKind: 'stone', microRepX: 5, microRepY: 1, roughness: 0.84 });
      const roofMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createRoofTileTexture('#3f5c78'), microKind: 'roof', microRepX: 4, microRepY: 3, roughness: 0.68 });
      const winMat = makeWarmWindowMat(0x9bd3f2, 1.0);
      const trimMat = LS.makeStylizedPBRMat(0xfffaf0, { microKind: 'stucco', roughness: 0.82 });
      const brassMat = LS.makeStylizedPBRMat(0xe9c46a, { roughness: 0.28, metalness: 0.72 });

      // Paved School Courtyard Pad
      const yard = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.06, 8.2), LS.makeStylizedPBRMat(0xe5dbc8, { microKind: 'stone', microRepX: 4, microRepY: 2, roughness: 0.82 }));
      yard.position.set(0, 0.03, 7.5); yard.receiveShadow = true; g.add(yard);

      const body = new THREE.Mesh(new THREE.BoxGeometry(15.4, 7.0, 9.4), wallMat);
      body.position.y = 3.5; body.castShadow = true; body.receiveShadow = true; g.add(body);

      const baseBrick = new THREE.Mesh(new THREE.BoxGeometry(15.7, 1.5, 9.7), brickMat);
      baseBrick.position.y = 0.75; g.add(baseBrick);

      const cornice = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.34, 10.0), trimMat);
      cornice.position.y = 7.0; g.add(cornice);
      const eaveWoodMat = LS.makeStylizedPBRMat(0x7c4f30, { microKind: 'wood', roughness: 0.60 });
      const mainEave = new THREE.Mesh(new THREE.BoxGeometry(16.9, 0.22, 10.9), eaveWoodMat);
      mainEave.position.y = 7.22; mainEave.castShadow = true; g.add(mainEave);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(12.0, 3.0, 4), roofMat);
      roof.position.y = 8.55; roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1.0, 0.72);
      roof.castShadow = true; g.add(roof);

      // School Clock & Open Brass Bell Tower!
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 2.8), wallMat);
      tower.position.set(0, 9.6, 2.1); tower.castShadow = true; g.add(tower);
      const tEave = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.16, 3.45), eaveWoodMat);
      tEave.position.set(0, 11.2, 2.1); g.add(tEave);
      const tRoof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.9, 4), roofMat);
      tRoof.position.set(0, 12.15, 2.1); tRoof.rotation.y = Math.PI / 4; g.add(tRoof);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.56, 10), brassMat);
      bell.position.set(0, 11.0, 2.1); g.add(bell);
      // Detailed Clock Face with Hands & Gold Rim
      const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.07, 8, 20), brassMat);
      clockRim.position.set(0, 9.5, 3.54); g.add(clockRim);
      const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.74, 20), LS.makeToonMat(0xfffdf5));
      clockFace.position.set(0, 9.5, 3.53); g.add(clockFace);
      const handH = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.38, 0.04), LS.makeToonMat(0x264653));
      handH.position.set(0, 9.64, 3.56); g.add(handH);
      const handM = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.04), LS.makeToonMat(0x264653));
      handM.position.set(0.18, 9.5, 3.56); g.add(handM);

      // Classical Entrance Portico (2-Tier Steps + Molded Frame + White Columns + Pediment!)
      const pStepLow = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.14, 2.45), LS.makeToonMat(0xc8bca8));
      pStepLow.position.set(0, 0.07, 5.72); g.add(pStepLow);
      const pSteps = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.32, 2.0), LS.makeToonMat(0xd6cbb8));
      pSteps.position.set(0, 0.16, 5.5); g.add(pSteps);
      [-1.9, 1.9].forEach(cx => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 3.3, 10), trimMat);
        col.position.set(cx, 1.9, 6.15); col.castShadow = true; g.add(col);
      });
      const pRoof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.32, 2.1), trimMat);
      pRoof.position.set(0, 3.65, 5.65); pRoof.castShadow = true; g.add(pRoof);

      const doorCasing = new THREE.Mesh(new THREE.BoxGeometry(2.68, 2.95, 0.28), trimMat);
      doorCasing.position.set(0, 1.65, 4.71); g.add(doorCasing);
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.75, 0.24), LS.makeToonMat(0x2e6f5e));
      door.position.set(0, 1.55, 4.75); g.add(door);

      [-4.9, 4.9].forEach(wx => {
        [2.45, 5.15].forEach((wy, fi) => {
          const dw = createDetailedWindow(2.3, 1.45, winMat, trimMat, 0x3f5c78);
          dw.position.set(wx, wy, 4.74); g.add(dw);
          if (fi === 0) {
            const wBox = createWindowFlowerBox(2.25, [0xffca3a, 0xff595e, 0xfff8e7]);
            wBox.position.set(wx, 1.56, 4.94); g.add(wBox);
          }
        });
      });

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 1.0, 0.18),
        new THREE.MeshBasicMaterial({
          map: LS.createSignTexture('🏫 SUNNY OAKS NEIGHBORHOOD SCHOOL', {
            bg: '#f2f9f5', border: '#2e6f5e', color: '#1b4332', font: 'bold 26px sans-serif', width: 580, height: 110
          })
        })
      );
      sign.position.set(0, 4.42, 4.86); g.add(sign);

      // School Flagpole with waving sunny pennant!
      const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6.4, 8), trimMat);
      fPole.position.set(-6.5, 3.2, 8.2); fPole.castShadow = true; g.add(fPole);
      const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.35, 10), brickMat);
      fBase.position.set(-6.5, 0.18, 8.2); g.add(fBase);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.06), LS.makeToonMat(0xf4a261));
      flag.position.set(-5.7, 5.85, 8.2); g.add(flag);
      W.schoolFlag = flag;

      // Colorful Schoolyard Bunting Flags & Wooden Noticeboard
      const buntColors = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93];
      for (let i = 0; i < 9; i++) {
        const bx = -5.6 + i * 1.4;
        const pen = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 3), LS.makeToonMat(buntColors[i % buntColors.length]));
        pen.rotation.x = Math.PI;
        pen.position.set(bx, 4.15 - Math.sin((i / 8) * Math.PI) * 0.45, 7.6);
        g.add(pen);
      }

      const notice = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 0.16), LS.makeToonMat(0x7f4f24));
      notice.position.set(5.8, 1.5, 7.6); g.add(notice);
      const cork = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.95, 0.18), LS.makeToonMat(0xd4a373));
      cork.position.set(5.8, 1.5, 7.62); g.add(cork);
      [[-0.35, 0.15, 0xfff8e7], [0.25, -0.1, 0xffd6e0], [-0.05, 0.05, 0xd8f3dc]].forEach(nt => {
        const note = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.2), LS.makeToonMat(nt[2]));
        note.position.set(5.8 + nt[0], 1.5 + nt[1], 7.63); g.add(note);
      });

      // Flower planters flanking the school steps
      [-3.4, 3.4].forEach(fx => {
        const fp = createFlowerPlanter(2.2, 0.9, [0xffca3a, 0xff595e, 0x8ac926]);
        fp.position.set(fx, 0, 5.4); g.add(fp);
      });

      worldGroup.add(g);
      addCollider(-31.0, -12.0, 5.4, 8.2);

      // Parked Friendly Yellow School Mini-Bus along the School Avenue Curb!
      const bus = createSchoolMiniBus();
      bus.position.set(-28.5, 0, 0.8);
      bus.rotation.y = Math.PI / 2;
      worldGroup.add(bus);
      addCollider(-28.5, 0.8, 3.3, 1.4);

      W.zones.push({
        id: 'home_school',
        label: 'Attend Sunny Oaks School Quiz (Ms. Nadia) 🏫',
        pos: new THREE.Vector3(-23.2, 0, -12.0),
        radius: 3.8
      });
    });

    // -----------------------------------------------------------------------
    // -----------------------------------------------------------------------
    // Gedo Mahmoud & Nana Omaima's House (Paternal Grandparents, East X=+31, Z=-10)
    // Sunlit Ghibli family villa with terracotta roof, climbing bougainvillea pergola,
    // glowing porch lanterns, garden seating, citrus pots & welcoming entrance!
    // -----------------------------------------------------------------------
    safeRun('gedo_mahmoud_house', () => {
      const g = new THREE.Group();
      g.position.set(31.0, 0, -10.0);
      g.rotation.y = -Math.PI / 2;

      const wallMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#fdf1dc'), microKind: 'stucco', microRepX: 3, microRepY: 2, roughness: 0.86 });
      const stoneMat = LS.makeStylizedPBRMat(0xd6c3aa, { microKind: 'stone', microRepX: 4, microRepY: 1, roughness: 0.82 });
      const roofMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createRoofTileTexture('#b85236'), microKind: 'roof', microRepX: 4, microRepY: 3, roughness: 0.68 });
      const woodMat = LS.makeStylizedPBRMat(0x5e3a22, { microKind: 'wood', microRepX: 2, microRepY: 2, roughness: 0.54 });
      const winMat = makeWarmWindowMat(0xffe7b2, 1.15);
      const vineMat = LS.makeToonMat(0x3f8f47, { windSway: 0.04 });
      const bougMat = LS.makeToonMat(0xe65282);

      // Sunlit Garden Stone Terrace & Entry Path!
      const patioPad = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.08, 7.6), LS.makeStylizedPBRMat(0xdfd0b8, { microKind: 'stone', microRepX: 4, microRepY: 2, roughness: 0.82 }));
      patioPad.position.set(0, 0.04, 7.2); patioPad.receiveShadow = true; g.add(patioPad);

      const body = new THREE.Mesh(new THREE.BoxGeometry(12.8, 5.8, 8.8), wallMat);
      body.position.y = 2.9; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const base = new THREE.Mesh(new THREE.BoxGeometry(13.1, 1.15, 9.1), stoneMat);
      base.position.y = 0.58; g.add(base);
      const corniceTrim = new THREE.Mesh(new THREE.BoxGeometry(13.3, 0.24, 9.3), LS.makeStylizedPBRMat(0xfffaf0, { microKind: 'stucco', roughness: 0.82 }));
      corniceTrim.position.y = 5.75; g.add(corniceTrim);
      const roofEave = new THREE.Mesh(new THREE.BoxGeometry(14.1, 0.22, 10.1), woodMat);
      roofEave.position.y = 5.92; roofEave.castShadow = true; g.add(roofEave);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(9.9, 2.6, 4), roofMat);
      roof.position.y = 7.12; roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1.0, 0.76);
      roof.castShadow = true; g.add(roof);

      // Cozy Home Chimney puffing gentle warm hearth wisps!
      const homeChim = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.5, 1.05), LS.makeToonMat(0xb85c44));
      homeChim.position.set(-4.0, 7.5, -1.6); homeChim.castShadow = true; g.add(homeChim);
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 6), LS.makeToonMat(0xfffaf0, { transparent: true, opacity: 0.44 }));
        puff.userData = { baseX: 31.0 + 1.6, baseY: 9.0, baseZ: -10.0 - 4.0, phase: i * 0.25 };
        worldGroup.add(puff);
        W.ovenSmokes.push(puff);
      }

      // Wooden Garden Pergola with Lush Climbing Bougainvillea & Warm Fairy Lights!
      [-5.6, 5.6].forEach(px => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.3, 8), woodMat);
        post.position.set(px, 1.65, 8.8); post.castShadow = true; g.add(post);
        const v = new THREE.Mesh(new THREE.SphereGeometry(0.30, 7, 6), vineMat);
        v.scale.set(0.9, 3.1, 0.9); v.position.set(px, 2.15, 8.8); g.add(v);
        const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), bougMat);
        fl.position.set(px, 3.18, 8.75); g.add(fl);
      });
      const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.18, 0.22), woodMat);
      frontBeam.position.set(0, 3.28, 8.8); g.add(frontBeam);
      [-4.2, -1.4, 1.4, 4.2].forEach(bx => {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 4.4), woodMat);
        rafter.position.set(bx, 3.35, 6.6); g.add(rafter);
        const bClump = new THREE.Mesh(new THREE.SphereGeometry(0.36, 7, 6), bougMat);
        bClump.scale.set(1.5, 0.55, 0.9); bClump.position.set(bx, 3.50, 8.65); g.add(bClump);
      });

      // Warm glowing porch fairy bulbs across the veranda!
      [-4.6, -2.8, -1.0, 1.0, 2.8, 4.6].forEach((lx, li) => {
        const ySag = 3.16 - Math.sin((li / 5) * Math.PI) * 0.22;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe8a8 }));
        bulb.position.set(lx, ySag, 8.65); g.add(bulb);
        if (LS.createGlowSprite) {
          const halo = LS.createGlowSprite(0xffcf70, 1.2);
          halo.position.copy(bulb.position); g.add(halo);
        }
      });

      // Warm glowing shuttered home windows, terracotta flower boxes & inviting front door w/ steps
      [-3.8, 3.8].forEach(wx => {
        const dw = createDetailedWindow(2.5, 1.85, winMat, woodMat, 0x2a9d8f);
        dw.position.set(wx, 2.15, 4.46); g.add(dw);
        const wBox = createWindowFlowerBox(2.4, [0xd84775, 0xffd166, 0xffffff]);
        wBox.position.set(wx, 1.02, 4.66); g.add(wBox);
      });
      const doorStepLow = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.12, 1.35), stoneMat);
      doorStepLow.position.set(0, 0.09, 5.10); doorStepLow.receiveShadow = true; g.add(doorStepLow);
      const doorStepHigh = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.16, 0.92), stoneMat);
      doorStepHigh.position.set(0, 0.16, 4.86); doorStepHigh.receiveShadow = true; g.add(doorStepHigh);
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.26, 2.82, 0.28), LS.makeStylizedPBRMat(0xfffaf0, { microKind: 'stucco', roughness: 0.80 }));
      doorFrame.position.set(0, 1.44, 4.43); g.add(doorFrame);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.65, 0.24), woodMat);
      door.position.set(0, 1.38, 4.47); g.add(door);
      const doorWin = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.28), winMat);
      doorWin.position.set(0, 1.94, 4.49); g.add(doorWin);
      const brassKnob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 7, 6), LS.makeToonMat(0xe9c46a));
      brassKnob.position.set(0.68, 1.29, 4.63); g.add(brassKnob);

      // Potted Olive & Citrus Trees framing the porch!
      [-1.75, 1.75, -5.2, 5.2].forEach(px => {
        const pot = createPottedTree(0xb85838, 0x4b8f47, 0xffc857);
        pot.position.set(px, 0.08, 5.15); g.add(pot);
      });

      // Cozy Wooden Garden Bench on the front veranda
      const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.10, 0.56), woodMat);
      benchSeat.position.set(-3.6, 0.48, 6.8); g.add(benchSeat);
      const benchBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 0.09), woodMat);
      benchBack.position.set(-3.6, 0.78, 6.52); g.add(benchBack);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(7.8, 1.02, 0.18),
        new THREE.MeshBasicMaterial({
          map: LS.createSignTexture("🏡 GEDO MAHMOUD & NANA OMAIMA'S HOUSE 💛", {
            bg: '#fff9ef', border: '#c66b47', color: '#4a2b14', font: 'bold 23px sans-serif', width: 640, height: 104
          })
        })
      );
      sign.position.set(0, 4.72, 4.56); g.add(sign);

      worldGroup.add(g);
      addCollider(31.0, -10.0, 5.0, 7.0);

      W.zones.push({
        id: 'enter_gedo_mahmoud',
        label: "Step Inside Gedo Mahmoud & Nana Omaima's House 🏡💛",
        pos: new THREE.Vector3(23.2, 0, -10.0),
        radius: 3.4
      });
    });

    // -----------------------------------------------------------------------
    // Gated Community Security Gatehouse, Lift Barrier Arm & Perimeter Wall!
    // -----------------------------------------------------------------------
    safeRun('gated_wall', () => {
      const wallMat = LS.makeStylizedPBRMat(0xebe2d3, { microKind: 'stucco', microRepX: 4, microRepY: 1, roughness: 0.86 });
      const capMat = LS.makeStylizedPBRMat(0xc46b4b, { microKind: 'roof', microRepX: 4, microRepY: 1, roughness: 0.72 });
      const ironMat = LS.makeStylizedPBRMat(0x2d3748, { roughness: 0.38, metalness: 0.45 });
      const hedgeMat = LS.makeToonMat(0x4b9349);
      const flowerColors = [0xff7aa2, 0xf7a8c4, 0xffd166];

      function addWallSpan(x1, z1, x2, z2) {
        const len = Math.hypot(x2 - x1, z2 - z1);
        const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
        const ang = Math.atan2(x2 - x1, z2 - z1);
        const g = new THREE.Group();
        g.position.set(mx, 0, mz);
        g.rotation.y = ang;
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.38, len), wallMat);
        base.position.y = 0.69; base.castShadow = true; base.receiveShadow = true; g.add(base);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, len), capMat);
        cap.position.y = 1.44; g.add(cap);
        // Stone rhythm pillars along wall
        for (let t = -len * 0.45; t <= len * 0.46; t += 8.0) {
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.35, 0.85), wallMat);
          p.position.set(0, 1.18, t); g.add(p);
          const pc = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.16, 0.98), capMat);
          pc.position.set(0, 2.42, t); g.add(pc);
        }
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, len), ironMat);
        rail.position.y = 1.94; g.add(rail);
        // Lush Bougainvillea hedges
        const hedge = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, len * 0.92), hedgeMat);
        hedge.position.set(0.68, 0.50, 0); g.add(hedge);
        for (let t = -len * 0.42; t <= len * 0.42; t += 3.6) {
          const bl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), LS.makeToonMat(flowerColors[Math.abs(Math.round(t)) % flowerColors.length]));
          bl.position.set(0.72, 1.08, t); g.add(bl);
        }
        worldGroup.add(g);
      }

      addWallSpan(-48, 36, -6.5, 36);
      addWallSpan(6.5, 36, 48, 36);
      addWallSpan(-48, -36, -48, 36);
      addWallSpan(48, -36, 48, 36);
      addWallSpan(-48, -36, 48, -36);

      // Ornate Gate Pillars, Lanterns, Archway & Animated Security Lift Arm!
      [-6.5, 6.5].forEach(px => {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(1.45, 4.6, 1.45), wallMat);
        pil.position.set(px, 2.3, 36); pil.castShadow = true; worldGroup.add(pil);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.24, 1.65), capMat);
        cap.position.set(px, 4.65, 36); worldGroup.add(cap);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), LS.makeEmissiveMat(0xfff4cf, 0xffd57a, 0.9));
        lamp.position.set(px, 5.1, 36); worldGroup.add(lamp);
        if (LS.createGlowSprite) {
          const halo = LS.createGlowSprite(0xffe094, 1.7);
          halo.position.copy(lamp.position); worldGroup.add(halo);
        }
        addCollider(px, 36, 0.9, 0.9);
      });

      const gateArch = new THREE.Mesh(
        new THREE.BoxGeometry(14.5, 1.15, 0.5),
        new THREE.MeshBasicMaterial({
          map: LS.createSignTexture('🌿 SUNNYSIDE GATED COMMUNITY 🏡', {
            bg: '#234e44', border: '#e9c46a', color: '#fff8e7', font: 'bold 34px sans-serif', width: 640, height: 110
          })
        })
      );
      gateArch.position.set(0, 4.65, 36); worldGroup.add(gateArch);

      // Animated Striped Security Gate Lift Arm (opens smoothly when sisters walk near!)
      const armPivot = new THREE.Group();
      armPivot.position.set(5.4, 1.15, 35.0);
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(0.82, 0.12, 0.10),
          LS.makeToonMat(i % 2 === 0 ? 0xe63946 : 0xfffdf8)
        );
        seg.position.x = -0.45 - i * 0.82;
        armPivot.add(seg);
      }
      worldGroup.add(armPivot);
      W.gateArmPivot = armPivot;

      // Detailed Guard Booth with Glass Windows & Awning
      const booth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.1, 3.2), wallMat);
      booth.position.set(9.4, 1.55, 34.2); booth.castShadow = true; worldGroup.add(booth);
      const boothWinMat = makeWarmWindowMat(0xa8e0ff, 1.1);
      const boothWin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 3.32), boothWinMat);
      boothWin.position.set(9.4, 1.95, 34.2); worldGroup.add(boothWin);
      const boothWinS = new THREE.Mesh(new THREE.BoxGeometry(3.52, 1.2, 2.2), boothWinMat);
      boothWinS.position.set(9.4, 1.95, 34.2); worldGroup.add(boothWinS);
      const boothRoof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.25, 4), capMat);
      boothRoof.position.set(9.4, 3.72, 34.2); boothRoof.rotation.y = Math.PI / 4; worldGroup.add(boothRoof);
      addCollider(9.4, 34.2, 1.9, 1.8);

      // ---------------------------------------------------------------------
      // Family Gray Nissan Qashqai Crossover SUV parked right next to the Gate!
      // ---------------------------------------------------------------------
      const qashqai = LS.createNissanQashqai();
      qashqai.position.set(-5.8, 0, 30.8);
      qashqai.rotation.y = 0.22;
      worldGroup.add(qashqai);
      addCollider(-5.8, 30.8, 1.4, 2.4);

      // Crisp signpost beside the Qashqai so kids spot it instantly!
      const qSign = new THREE.Mesh(
        new THREE.BoxGeometry(2.35, 0.72, 0.14),
        new THREE.MeshBasicMaterial({
          map: LS.createSignTexture('🚙 FAMILY QASHQAI', {
            bg: '#eef2f6', border: '#4b5563', color: '#1f2937', font: 'bold 26px sans-serif', width: 320, height: 100
          })
        })
      );
      qSign.position.set(-8.1, 1.55, 31.8);
      qSign.rotation.y = 0.35;
      worldGroup.add(qSign);
      const qPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.45, 7), LS.makeToonMat(0x4b5563));
      qPost.position.set(-8.1, 0.72, 31.8);
      worldGroup.add(qPost);

      W.zones.push({
        id: 'home_qashqai',
        label: 'Drive the Gray Nissan Qashqai 🚙✨',
        pos: new THREE.Vector3(-2.8, 0, 30.8),
        radius: 3.6
      });
    });

    // -----------------------------------------------------------------------
    // Southwest Community Duck Pond Garden & Cozy Gazebo! (X=-21.5, Z=25.5)
    // -----------------------------------------------------------------------
    safeRun('garden_pond', () => {
      const pg = new THREE.Group();
      pg.position.set(-21.5, 0, 25.5);

      const stoneMat = LS.makeToonMat(0xcbc0ae);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.45, 8, 28), stoneMat);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.16; pg.add(rim);

      const pondWater = new THREE.Mesh(new THREE.CircleGeometry(5.1, 28), LS.makeWaterMat(0.92));
      pondWater.rotation.x = -Math.PI / 2; pondWater.position.y = 0.08; pg.add(pondWater);

      // Lily pads & pink lotus blossoms floating on the pond!
      const padMat = LS.makeToonMat(0x3f8f47);
      const lotusMat = LS.makeToonMat(0xff8fab);
      [[-2.2, 1.6], [2.4, -1.8], [-1.5, -2.5], [1.8, 2.2], [3.2, 0.4]].forEach((lp, idx) => {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 10), padMat);
        pad.position.set(lp[0], 0.11, lp[1]); pg.add(pad);
        if (idx % 2 === 0) {
          const lot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), lotusMat);
          lot.scale.set(1.2, 0.7, 1.2); lot.position.set(lp[0], 0.2, lp[1]); pg.add(lot);
        }
      });

      // Cute Garden Gazebo beside the pond
      const gazG = new THREE.Group();
      gazG.position.set(-6.8, 0, -2.2);
      const wood = LS.makeToonMat(0x7a4e2d);
      const gFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.6, 0.22, 8), LS.makeToonMat(0xd9c5a7));
      gFloor.position.y = 0.11; gazG.add(gFloor);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.7, 7), wood);
        post.position.set(Math.cos(a) * 2.15, 1.45, Math.sin(a) * 2.15); gazG.add(post);
      }
      const gRoof = new THREE.Mesh(new THREE.ConeGeometry(2.95, 1.35, 6), LS.makeToonMat(0x3f6e5c));
      gRoof.position.y = 3.45; gRoof.castShadow = true; gazG.add(gRoof);
      pg.add(gazG);
      addCollider(-28.3, 23.3, 2.4, 2.4);

      // Animated Mother Duck & 2 Ducklings swimming in a circle!
      [false, true, true].forEach((isBaby, di) => {
        const d = createPondDuck(isBaby);
        d.userData = { baseAngle: di * 0.36, radius: 2.65 };
        pg.add(d);
        W.pondDucks.push(d);
      });

      worldGroup.add(pg);
      addCollider(-21.5, 25.5, 4.7, 4.7);
    });

    // -----------------------------------------------------------------------
    // Detailed Neighboring Villas, Upgraded Playground, Cars, Lamps & Cart!
    // -----------------------------------------------------------------------
    safeRun('neighbors_and_park', () => {
      const sharedVillaWinMat = makeWarmWindowMat(0x9bd3f2, 1.0);
      function addNeighborVilla(x, z, rotY, wallHex, roofHex, shutterHex) {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.rotation.y = rotY;
        const body = new THREE.Mesh(new THREE.BoxGeometry(10.8, 7.4, 7.8), LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture(wallHex), microKind: 'stucco', microRepX: 3, microRepY: 2, roughness: 0.86 }));
        body.position.y = 3.7; body.castShadow = true; body.receiveShadow = true; g.add(body);
        const trim = LS.makeStylizedPBRMat(0xfffaf0, { microKind: 'stucco', roughness: 0.82 });
        const stoneWainscotMat = LS.makeStylizedPBRMat(0xd4c7b4, { microKind: 'stone', microRepX: 4, microRepY: 1, roughness: 0.86 });
        const eaveMat = LS.makeStylizedPBRMat(0x6e472d, { microKind: 'wood', roughness: 0.58 });
        const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(11.05, 0.96, 8.05), stoneWainscotMat);
        basePlinth.position.y = 0.48; basePlinth.receiveShadow = true; g.add(basePlinth);
        const band = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.28, 8.1), trim);
        band.position.y = 3.8; g.add(band);
        const corniceBand = new THREE.Mesh(new THREE.BoxGeometry(11.15, 0.24, 8.15), trim);
        corniceBand.position.y = 7.35; g.add(corniceBand);
        const roofEave = new THREE.Mesh(new THREE.BoxGeometry(11.9, 0.20, 8.9), eaveMat);
        roofEave.position.y = 7.52; roofEave.castShadow = true; g.add(roofEave);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 2.4, 4), LS.makeStylizedPBRMat(0xffffff, { map: LS.createRoofTileTexture(roofHex), microKind: 'roof', microRepX: 4, microRepY: 3, roughness: 0.68 }));
        roof.position.y = 8.7; roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1, 0.78); roof.castShadow = true; g.add(roof);
        const chim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.6, 0.8), LS.makeStylizedPBRMat(0xb85842, { microKind: 'stone', roughness: 0.84 }));
        chim.position.set(2.6, 8.95, -1.0); g.add(chim);

        [-2.9, 2.9].forEach(wx => {
          [2.15, 5.4].forEach((wy, fi) => {
            const dw = createDetailedWindow(1.85, 1.35, sharedVillaWinMat, trim, shutterHex || 0x4a6b5d);
            dw.position.set(wx, wy, 3.92); g.add(dw);
            if (fi === 0) {
              const wBox = createWindowFlowerBox(1.82, [0xff7aa2, 0xffd166, 0xffffff]);
              wBox.position.set(wx, 1.24, 4.12); g.add(wBox);
            }
          });
        });
        // Cozy front porch doorway + 2-tier steps + awning + planter
        const stepLow = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 1.25), stoneWainscotMat);
        stepLow.position.set(0, 0.06, 4.42); stepLow.receiveShadow = true; g.add(stepLow);
        const stepHigh = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 0.78), stoneWainscotMat);
        stepHigh.position.set(0, 0.16, 4.22); stepHigh.receiveShadow = true; g.add(stepHigh);
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.52, 0.24), trim);
        doorFrame.position.set(0, 1.28, 3.89); g.add(doorFrame);
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.35, 0.2), LS.makeStylizedPBRMat(0x7a4e2d, { microKind: 'wood', roughness: 0.54 }));
        door.position.set(0, 1.22, 3.93); g.add(door);
        const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 6), LS.makeToonMat(0xe9c46a));
        doorKnob.position.set(0.48, 1.15, 4.06); g.add(doorKnob);
        const porch = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.16, 1.32), LS.makeStylizedPBRMat(roofHex, { microKind: 'roof', roughness: 0.70 }));
        porch.position.set(0, 2.68, 4.48); porch.rotation.x = 0.2; g.add(porch);
        const fp = createFlowerPlanter(2.4, 0.75, [0xff7aa2, 0xffd166]);
        fp.position.set(-2.9, 0, 4.35); g.add(fp);

        worldGroup.add(g);
        addCollider(x, z, 5.6, 4.5);
      }

      addNeighborVilla(-34, 14, Math.PI / 2, '#f9efe0', '#c46b4b', 0x2a9d8f);
      addNeighborVilla(-24, -29, 0, '#eef5ec', '#4a6b5d', 0xc46b4b);
      addNeighborVilla(24, -29, 0, '#faf0eb', '#b85c48', 0x3f5c78);

      // Cute Parked Ghibli Pastel Neighborhood Cars along the avenues!
      const car1 = createGhibliCar(0x6ec4db, 0xfff8eb);
      car1.position.set(-14.5, 0, 25.0); car1.rotation.y = 0.12; worldGroup.add(car1);
      addCollider(-14.5, 25.0, 1.15, 2.1);

      const car2 = createGhibliCar(0xf29e8e, 0xfff8eb);
      car2.position.set(14.5, 0, 26.5); car2.rotation.y = Math.PI - 0.08; worldGroup.add(car2);
      addCollider(14.5, 26.5, 1.15, 2.1);

      // Charming Neighborhood Little Free Library & Ice-Cream/Lemonade Cart!
      const libG = new THREE.Group();
      libG.position.set(-10.5, 0, 14.5);
      const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.25, 7), LS.makeToonMat(0x6e472b));
      lPost.position.y = 0.62; libG.add(lPost);
      const lBox = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.56), LS.makeToonMat(0x2a9d8f));
      lBox.position.y = 1.48; lBox.castShadow = true; libG.add(lBox);
      const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.36, 4), LS.makeToonMat(0xe76f51));
      lRoof.position.y = 2.0; lRoof.rotation.y = Math.PI / 4; libG.add(lRoof);
      worldGroup.add(libG);

      const cartG = new THREE.Group();
      cartG.position.set(11.5, 0, 14.5);
      cartG.rotation.y = -0.5;
      const cBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.95), LS.makeToonMat(0xfff5d6));
      cBody.position.y = 0.68; cBody.castShadow = true; cartG.add(cBody);
      [-0.68, 0.68].forEach(wx => {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 10), LS.makeToonMat(0x7a4e2d));
        wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.32, 0.52); cartG.add(wh);
      });
      const cPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6), LS.makeToonMat(0x7a4e2d));
      cPole.position.y = 1.75; cartG.add(cPole);
      const cUmb = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.48, 8), LS.makeToonMat(0xffb703));
      cUmb.position.y = 2.65; cUmb.castShadow = true; cartG.add(cUmb);
      worldGroup.add(cartG);

      // ---------------------------------------------------------------------
      // Upgraded Community Pocket Playground (East South: X=24.5, Z=18.0)
      // Picket fence border, playhouse slide tower, twin swings, spinning
      // merry-go-round carousel, sandbox with bucket & hopscotch!
      // ---------------------------------------------------------------------
      const pgPad = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.09, 11.4), LS.makeToonMat(0xedd9b4));
      pgPad.position.set(24.5, 0.045, 18.0); pgPad.receiveShadow = true; worldGroup.add(pgPad);

      // Cute low wooden picket fence framing North, East & South sides of playground (InstancedMesh!)
      const fenceMat = LS.makeStylizedPBRMat(0xfff7e8, { microKind: 'wood', roughness: 0.72 });
      const pgDummy = new THREE.Object3D();
      const pgPickets = [];
      for (let fx = 17.2; fx <= 31.8; fx += 1.2) {
        pgPickets.push([fx, 12.4, 0], [fx, 23.6, 0]);
      }
      for (let fz = 13.6; fz <= 22.4; fz += 1.2) {
        pgPickets.push([31.8, fz, Math.PI / 2]);
      }
      const pgPicketIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.72, 0.08), fenceMat, pgPickets.length);
      pgPicketIM.castShadow = true; pgPicketIM.receiveShadow = true;
      pgPickets.forEach((pk, idx) => {
        pgDummy.position.set(pk[0], 0.38, pk[1]);
        pgDummy.rotation.set(0, pk[2], 0);
        pgDummy.scale.set(1, 1, 1);
        pgDummy.updateMatrix();
        pgPicketIM.setMatrixAt(idx, pgDummy.matrix);
      });
      pgPicketIM.instanceMatrix.needsUpdate = true;
      pgPicketIM.name = 'playground_pickets';
      worldGroup.add(pgPicketIM);
      const railN = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.08, 0.08), fenceMat);
      railN.position.set(24.5, 0.52, 12.4); worldGroup.add(railN);
      const railS = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.08, 0.08), fenceMat);
      railS.position.set(24.5, 0.52, 23.6); worldGroup.add(railS);
      const railE = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 11.2), fenceMat);
      railE.position.set(31.8, 0.52, 18.0); worldGroup.add(railE);

      // Playhouse Slide Tower!
      const slideMat = LS.makeToonMat(0xf4a261);
      const towerWood = LS.makeToonMat(0x8c5a3c);
      const slidePost = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.75, 1.5), LS.makeToonMat(0x2a9d8f));
      slidePost.position.set(24.0, 0.88, 16.0); slidePost.castShadow = true; worldGroup.add(slidePost);
      const slideRoof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.95, 4), LS.makeToonMat(0xe76f51));
      slideRoof.position.set(24.0, 2.9, 16.0); slideRoof.rotation.y = Math.PI / 4; slideRoof.castShadow = true; worldGroup.add(slideRoof);
      [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]].forEach(cp => {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 6), towerWood);
        st.position.set(24.0 + cp[0], 2.15, 16.0 + cp[1]); worldGroup.add(st);
      });
      const chute = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 3.25), slideMat);
      chute.position.set(24.0, 0.92, 17.75); chute.rotation.x = 0.52; chute.castShadow = true; worldGroup.add(chute);
      W.zones.push({ id: 'park_slide', label: 'Slide Together at Community Park 🛝', pos: new THREE.Vector3(24.0, 0, 19.3), radius: 2.6 });

      // Detailed A-Frame Swing Set with Chains!
      const swBlue = LS.makeToonMat(0x457b9d);
      const swFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 8), swBlue);
      swFrame.rotation.z = Math.PI / 2; swFrame.position.set(28.2, 2.52, 17.5); worldGroup.add(swFrame);
      [-1.25, 1.25].forEach(sx => {
        [-0.35, 0.35].forEach(sz => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.7, 7), swBlue);
          leg.position.set(28.2 + sx, 1.28, 17.5 + sz);
          leg.rotation.x = sz > 0 ? -0.25 : 0.25;
          leg.castShadow = true; worldGroup.add(leg);
        });
      });
      const pivot = new THREE.Group();
      pivot.position.set(28.2, 2.48, 17.5);
      const chainMat = LS.makeToonMat(0xb0b8c1);
      [-0.32, 0.32].forEach(cx => {
        const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.85, 5), chainMat);
        ch.position.set(cx, -0.94, 0); pivot.add(ch);
      });
      const swSeat = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.09, 0.38), LS.makeToonMat(0xe76f51));
      swSeat.position.y = -1.88; pivot.add(swSeat);
      worldGroup.add(pivot);
      W.swingPivot = pivot;
      W.zones.push({ id: 'park_swing', label: 'Swing High Together 🎠', pos: new THREE.Vector3(28.2, 0, 19.0), radius: 2.5 });

      // Spinning Colorful Merry-Go-Round Carousel! (X=29.2, Z=21.6)
      const carG = new THREE.Group();
      carG.position.set(29.2, 0.14, 21.6);
      const carDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.12, 16), LS.makeToonMat(0xffd166));
      carDisk.castShadow = true; carG.add(carDisk);
      const carHub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.72, 10), LS.makeToonMat(0xe63946));
      carHub.position.y = 0.38; carG.add(carHub);
      const carWheel = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.05, 7, 14), LS.makeToonMat(0x2a9d8f));
      carWheel.rotation.x = Math.PI / 2; carWheel.position.y = 0.74; carG.add(carWheel);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const bar = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 6, 10, Math.PI), LS.makeToonMat(0x457b9d));
        bar.position.set(Math.cos(a) * 0.75, 0.14, Math.sin(a) * 0.75);
        bar.rotation.y = a; carG.add(bar);
      }
      worldGroup.add(carG);
      W.carouselGroup = carG;

      // Wooden Sandbox with Sand Castle & Bucket! (X=19.2, Z=14.6)
      const sbFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 2.2), towerWood);
      sbFrame.position.set(19.2, 0.16, 14.6); worldGroup.add(sbFrame);
      const sand = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.24, 1.9), LS.makeToonMat(0xf4d58d));
      sand.position.set(19.2, 0.20, 14.6); worldGroup.add(sand);
      const castle = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 6), LS.makeToonMat(0xe6c174));
      castle.position.set(18.8, 0.48, 14.5); worldGroup.add(castle);
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 8), LS.makeToonMat(0xff595e));
      bucket.position.set(19.7, 0.42, 14.8); worldGroup.add(bucket);

      // Hopscotch
      for (let i = 0; i < 6; i++) {
        const sq = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.62), LS.makeToonMat(i % 2 === 0 ? 0xffb3c6 : 0x90e0ef));
        sq.position.set(20.6, 0.09, 17.5 + i * 0.66); worldGroup.add(sq);
      }
      W.zones.push({ id: 'park_hopscotch', label: 'Play Community Hopscotch 🎯', pos: new THREE.Vector3(20.6, 0, 19.2), radius: 2.4 });

      // Properly Positioned Slatted Ghibli Benches (4 symmetrical inward-facing courtyard benches + 2 park/pond benches) with SOLID OBB Colliders!
      const benchSpecs = [];
      [42, -42, 138, -138].forEach(deg => {
        const a = deg * Math.PI / 180;
        const bx = Math.sin(a) * 8.45;
        const bz = 3.0 + Math.cos(a) * 8.45;
        benchSpecs.push([bx, bz, Math.atan2(0 - bx, 3.0 - bz)]);
      });
      benchSpecs.push([16.5, 20.5, Math.PI / 2]);         // Facing playground
      benchSpecs.push([-14.5, 22.0, -Math.PI * 0.65]);    // Facing duck pond garden
      benchSpecs.forEach(b => {
        const bench = createParkBench();
        bench.position.set(b[0], 0, b[1]);
        bench.rotation.y = b[2];
        worldGroup.add(bench);
        addObbCol(b[0], b[1], b[2], 1.12, 0.36);
      });

      // Vintage Cast-Iron Ghibli Street Lamps lining the Avenues & Courtyard (with solid circle colliders!)
      [
        [-5.2, 16.0], [5.2, 16.0],
        [-5.2, 25.2], [5.2, 29.0],
        [-17.0, -9.2], [17.0, -9.2],
        [-11.2, 3.0], [11.2, 3.0]
      ].forEach(lp => {
        const lamp = createStreetLamp();
        lamp.position.set(lp[0], 0, lp[1]);
        worldGroup.add(lamp);
        addCircleCol(lp[0], lp[1], 0.38);
      });
    });

    // Multi-Species Hand-Painted Studio Ghibli Botanical Trees (with solid circular trunk colliders!) + Wildlife!
    safeRun('trees_and_wildlife', () => {
      const treeCoords = [
        [-11.8, -10.8, 'sakura', 1.18], [11.8, -10.8, 'sakura', 1.18],
        [-13.8, 9.5, 'camphor', 1.24], [13.8, 9.5, 'olive', 1.20],
        [-12.5, 29.5, 'gold', 1.14], [12.5, 30.0, 'camphor', 1.18],
        [-20.5, -0.5, 'camphor', 1.08], [20.5, -0.5, 'olive', 1.10],
        [-38, 4, 'sakura', 1.28], [38, 6, 'gold', 1.25],
        [-36, -26, 'camphor', 1.32], [36, -24, 'camphor', 1.30],
        [-15, -30, 'cypress', 1.16], [15, -30, 'cypress', 1.18],
        [-39, 28, 'camphor', 1.25], [39, 28, 'sakura', 1.24],
        [-29, 31, 'sakura', 1.15], [34, 14, 'olive', 1.12]
      ];
      treeCoords.forEach(tc => {
        const tree = (LS.ghibli && LS.ghibli.buildGhibliTree)
          ? LS.ghibli.buildGhibliTree(tc[2], tc[3])
          : new THREE.Group();
        tree.position.set(tc[0], 0, tc[1]);
        worldGroup.add(tree);
        addCircleCol(tc[0], tc[1], (tc[2] === 'cypress' ? 0.56 : 0.72) * tc[3]);
      });

      // Fluttering Ghibli Butterflies over the Courtyard & Pond Flowers!
      const bfColors = [0xffd166, 0xff8fab, 0x90e0ef, 0xfff3b0];
      [[-10, 11], [10, 11], [-21, 22], [19, 17], [-10, -5], [10, -5]].forEach((bp, i) => {
        const bG = new THREE.Group();
        const wMat = LS.makeToonMat(bfColors[i % bfColors.length]);
        const wL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.11), wMat);
        wL.position.x = -0.07; bG.add(wL);
        const wR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.11), wMat);
        wR.position.x = 0.07; bG.add(wR);
        bG.userData = { cx: bp[0], cz: bp[1], phase: i * 1.3, wL: wL, wR: wR };
        worldGroup.add(bG);
        W.butterflies.push(bG);
      });

      // Gentle White Songbirds Gliding High Over Sunnyside Community!
      const birdMat = LS.makeToonMat(0xfffdf8);
      for (let i = 0; i < 4; i++) {
        const bg = new THREE.Group();
        const bW1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.16), birdMat);
        bW1.position.x = -0.2; bg.add(bW1);
        const bW2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.16), birdMat);
        bW2.position.x = 0.2; bg.add(bW2);
        bg.userData = { radius: 18 + i * 5, height: 15 + i * 2.2, speed: 0.26 + i * 0.04, phase: i * 1.6, w1: bW1, w2: bW2 };
        worldGroup.add(bg);
        W.skyBirds.push(bg);
      }
    });

    // Friendly Community NPCs (13 Lively Neighbors with Alternating Leader-Aware Phrases!)
    safeRun('npcs', () => {
      LS.spawnWorldNPCs(worldGroup, [
        {
          name: 'Ms. Nadia (Teacher)',
          line: 'Good morning {leader}! Ready for a fun quiz at Sunny Oaks School? 🏫✨',
          lines: [
            'Good morning {leader}! Ready for a fun quiz at Sunny Oaks School? 🏫✨',
            'You are such a bright star, {leader}! Come try today\'s trivia challenge! ⭐📚',
            'Bring {companion} along too, {leader} — learning is even more fun together! 💛'
          ],
          pos: new THREE.Vector3(-23.2, 0, -10.0),
          baseRot: Math.PI / 2,
          waveOnNear: true,
          char: { scale: 0.94, skinColor: 0xe6b595, hairColor: 0x2c1d16, topColor: 0x2a9d8f, bottomColor: 0x264653, longHair: true }
        },
        {
          name: 'Nana Omaima (Garden)',
          line: 'Ahlan ya {leader}! Step right inside — Gedo Mahmoud and I made your favorite treats! 🏡💛',
          lines: [
            'Ahlan ya {leader}! Step right inside — Gedo Mahmoud and I made your favorite treats! 🏡💛',
            'Habibati {leader}! Did you smell the warm sweet basbousa baking inside? 🍯✨',
            'Gedo Mahmoud saved his very best adventure stories just for you, {leader}! ☕💛'
          ],
          pos: new THREE.Vector3(24.2, 0, -5.8),
          baseRot: -Math.PI / 2,
          waveOnNear: true,
          char: { scale: 0.92, portraitStyle: 'nana_omaima' }
        },
        {
          name: 'Uncle Tariq (Gate)',
          line: 'Welcome home to Sunnyside Gated Community, {leader}! Gate is open for you! 🛡️☀️',
          lines: [
            'Welcome home to Sunnyside Gated Community, {leader}! Gate is open for you! 🛡️☀️',
            'Off for a drive in the gray Qashqai, {leader}? Safe travels and have fun! 🚙✨',
            'Everything is peaceful and sunny in our neighborhood today, {leader}! 🌳💛'
          ],
          pos: new THREE.Vector3(6.2, 0, 32.5),
          baseRot: -Math.PI * 0.75,
          waveOnNear: true,
          char: { scale: 0.98, skinColor: 0xcf9b78, hairColor: 0x1f1b1a, topColor: 0x3b5998, bottomColor: 0x1e293b, pants: true, hatType: 'cap', hatColor: 0x1e3a8a }
        },
        {
          name: 'Auntie Farah',
          line: 'I heard you playing the piano from the courtyard, {leader} — it sounded magical! 🎹🌸',
          lines: [
            'I heard you playing the piano from the courtyard, {leader} — it sounded magical! 🎹🌸',
            'Look how lush the cherry blossoms and meadow wildflowers are today, {leader}! 🌼',
            'Take a break by the sparkling fountain whenever you like, {leader}! ⛲✨'
          ],
          pos: new THREE.Vector3(-8.2, 0, 12.0),
          baseRot: Math.PI * 0.35,
          patrol: { axis: 'z', center: 12.0, range: 5.5, speed: 1.1 },
          char: { scale: 0.92, skinColor: 0xe2b090, hairColor: 0x2c1e1a, topColor: 0xe07a5f, bottomColor: 0x4a5568, hairBun: true }
        },
        {
          name: 'Grandpa Sami',
          line: 'Look at the little ducklings swimming in our garden pond, {leader}! 🦆🌿',
          lines: [
            'Look at the little ducklings swimming in our garden pond, {leader}! 🦆🌿',
            'The breeze across the tall grass reminds me of a storybook, {leader}! 🌾☀️',
            'Have you spotted any playful puppies hiding near the pond, {leader}? 🐶'
          ],
          pos: new THREE.Vector3(-15.8, 0, 23.2),
          baseRot: -Math.PI * 0.65,
          waveOnNear: true,
          char: { scale: 0.95, skinColor: 0xdca783, hairColor: 0xd9d9d9, topColor: 0x6b8f71, bottomColor: 0x4a3f35, pants: true, faceOpts: { glasses: true, mustache: true } }
        },
        {
          name: 'Maya (Neighbor)',
          line: 'Yay, {leader}! Come try the spinning carousel and slide with me! 🎠🛝',
          lines: [
            'Yay, {leader}! Come try the spinning carousel and slide with me! 🎠🛝',
            'Race you to the sandbox and swings, {leader}! 🏃‍♀️✨',
            'I love playing in Sunnyside Park with you and {companion}, {leader}! 🌈'
          ],
          pos: new THREE.Vector3(17.8, 0, 20.8),
          baseRot: Math.PI * 0.4,
          waveOnNear: true,
          char: { scale: 0.74, skinColor: 0xeab99a, hairColor: 0x3a2418, topColor: 0xff8fab, bottomColor: 0x457b9d, twinTails: true }
        },
        {
          name: 'Hoda (Lemonade Stand) 🍋',
          line: 'Fresh cold mint lemonade, {leader}! Sweet, sunny, and refreshing! 🍋🧊',
          lines: [
            'Fresh cold mint lemonade, {leader}! Sweet, sunny, and refreshing! 🍋🧊',
            'Made with fresh garden mint and sunny lemons just for you, {leader}! 🌿✨',
            'Stop by my yellow umbrella anytime you finish playing in the park, {leader}! ⛱️'
          ],
          pos: new THREE.Vector3(10.8, 0, 12.2),
          baseRot: -Math.PI * 0.6,
          waveOnNear: true,
          char: { scale: 0.90, skinColor: 0xe2ae8b, hairColor: 0x2a1c14, topColor: 0xf4be44, bottomColor: 0x3d5a80, longHair: true }
        },
        {
          name: 'Karim (Morning Jogger) 🏃',
          line: 'Great morning for a jog around the fountain plaza, {leader}! 🏃‍♂️☀️',
          lines: [
            'Great morning for a jog around the fountain plaza, {leader}! 🏃‍♂️☀️',
            'Hold Shift or tap RUN to sprint as fast as the wind, {leader}! 💨',
            'Healthy snacks from your kitchen give awesome running energy, {leader}! 🍎⚡'
          ],
          pos: new THREE.Vector3(7.6, 0, 5.5),
          baseRot: 0,
          patrol: { axis: 'z', center: 5.5, range: 7.5, speed: 1.65 },
          char: { scale: 0.97, skinColor: 0xd49c79, hairColor: 0x1c1614, topColor: 0x0ea5e9, bottomColor: 0x1e293b, pants: true }
        },
        {
          name: 'Auntie Salwa (Gardener) 🌷',
          line: 'Hi {leader}! I just watered the tulips and wildflowers along the lane! 🌷💧',
          lines: [
            'Hi {leader}! I just watered the tulips and wildflowers along the lane! 🌷💧',
            'Did you see the golden butterflies dancing over the meadow, {leader}? 🦋✨',
            'Our sakura and olive trees look so full and leafy this week, {leader}! 🌳'
          ],
          pos: new THREE.Vector3(-12.5, 0, -2.5),
          baseRot: Math.PI * 0.3,
          waveOnNear: true,
          char: { scale: 0.91, skinColor: 0xdfb08e, hairColor: 0x3b2820, topColor: 0x4ca64a, bottomColor: 0x6d4c41, hatType: 'sunhat', hatColor: 0xf4d35e }
        },
        {
          name: 'Yassin (Park Kid) ⚽',
          line: 'Hey {leader}! Watch how high I can jump by the playground! 🤸‍♂️✨',
          lines: [
            'Hey {leader}! Watch how high I can jump by the playground! 🤸‍♂️✨',
            'Did you see Mochi wagging his tail by the fountain, {leader}? 🐕💛',
            'Let\'s play hide-and-seek and find all 5 neighborhood puppies, {leader}! 🐶'
          ],
          pos: new THREE.Vector3(14.5, 0, 26.2),
          baseRot: -Math.PI * 0.35,
          patrol: { axis: 'x', center: 14.5, range: 3.8, speed: 1.25 },
          char: { scale: 0.72, skinColor: 0xd8a382, hairColor: 0x1e1612, topColor: 0x22c55e, bottomColor: 0x1e3a5f, pants: true }
        },
        {
          name: 'Auntie Mona (Fountain) ⛲',
          line: 'Isn\'t the sparkling community fountain so peaceful, {leader}? ⛲💙',
          lines: [
            'Isn\'t the sparkling community fountain so peaceful, {leader}? ⛲💙',
            'Listen to the gentle splash of the water arcs in the sunshine, {leader}! ✨',
            'You and {companion} always brighten up Sunnyside Courtyard, {leader}! 🌸'
          ],
          pos: new THREE.Vector3(-6.4, 0, -1.5),
          baseRot: Math.PI * 0.45,
          waveOnNear: true,
          char: { scale: 0.92, skinColor: 0xe6b898, hairColor: 0x2a1d17, topColor: 0xa855f7, bottomColor: 0x334155, longHair: true }
        },
        {
          name: 'Uncle Adel (Stroller) 🌿',
          line: 'Good day, {leader}! What a lovely walk past the courtyard trees! 🌳☀️',
          lines: [
            'Good day, {leader}! What a lovely walk past the courtyard trees! 🌳☀️',
            'Are you heading to the Airport in the Qashqai or visiting Gedo Mahmoud, {leader}? ✈️🏡',
            'Say hello to Mom and Dad sipping coffee by the piano window, {leader}! ☕'
          ],
          pos: new THREE.Vector3(13.0, 0, -12.0),
          baseRot: -Math.PI * 0.5,
          patrol: { axis: 'x', center: 13.0, range: 6.0, speed: 0.95 },
          char: { scale: 0.96, skinColor: 0xcf9b78, hairColor: 0x71717a, topColor: 0xd97706, bottomColor: 0x3f3f46, pants: true, faceOpts: { glasses: true } }
        },
        {
          name: 'Jana (Student) 🎒',
          line: 'Hi {leader}! Ms. Nadia has awesome new trivia questions at school! 🏫📖',
          lines: [
            'Hi {leader}! Ms. Nadia has awesome new trivia questions at school! 🏫📖',
            'I love reading magical storybooks after school — do you, {leader}? 📚✨',
            'See you in the courtyard after class, {leader}! 🎒🌸'
          ],
          pos: new THREE.Vector3(-15.5, 0, -13.5),
          baseRot: Math.PI * 0.25,
          patrol: { axis: 'x', center: -15.5, range: 4.5, speed: 1.15 },
          char: { scale: 0.80, skinColor: 0xebba9b, hairColor: 0x2e1f18, topColor: 0xec4899, bottomColor: 0x1e3a5f, pigtails: true }
        }
      ]);
    });

    // 5 Playful Hiding Neighborhood Puppies!
    safeRun('puppies', () => {
      const spotPool = [
        { pos: [-11.5, 0, -14.5], hint: 'sniffing flowers by our Apartment corner' },
        { pos: [11.8, 0, -14.0], hint: 'wagging its tail near the East Apartment balcony' },
        { pos: [-26.0, 0, -2.5], hint: 'waiting by Sunny Oaks School bus stop' },
        { pos: [26.5, 0, -15.5], hint: "sniffing bougainvillea behind Gedo Mahmoud & Nana Omaima's house" },
        { pos: [27.0, 0, 22.4], hint: 'playing near the Community Playground carousel' },
        { pos: [-16.0, 0, 28.5], hint: 'watching the ducks at the Southwest Garden Pond' },
        { pos: [16.5, 0, 29.5], hint: 'greeting Uncle Tariq by the Gatehouse garden' }
      ];
      const names = ['Biscuit', 'Coco', 'Sunny', 'Waffles', 'Peanut'];
      const furs = [0xd99b52, 0x8c5630, 0xf2d08a, 0xc97b42, 0xbfa58a];
      const ears = [0x8f562b, 0x4f2e18, 0xc79948, 0x7d4520, 0x6b5642];
      const collars = [0xe63946, 0x2a9d8f, 0x3a86ff, 0xff006e, 0xf59e0b];
      const chosen = LS.pickRoundSpots(spotPool, LS.state.homePetsRound || 0, 5);
      const foundList = LS.state.foundHomePets || [];

      chosen.forEach((spot, idx) => {
        const id = 'home_pup_' + idx;
        const pup = createHiddenPuppy(furs[idx], ears[idx], collars[idx]);
        pup.root.position.set(spot.pos[0], 0, spot.pos[2]);
        pup.root.rotation.y = idx * 1.1;
        const already = foundList.includes(id);
        pup.root.visible = !already;
        worldGroup.add(pup.root);

        W.hiddenAnimals.push({
          id: id,
          name: names[idx] + ' the Puppy',
          hint: spot.hint,
          mesh: pup.root,
          tail: pup.tail,
          found: already
        });
        if (!already) {
          W.zones.push({
            id: 'animal:' + id,
            label: 'Pet ' + names[idx] + ' the Puppy 🐶',
            pos: new THREE.Vector3(spot.pos[0], 0, spot.pos[2]),
            radius: 2.6
          });
        }
      });
    });

    // -----------------------------------------------------------------------
    // MOCHI'S COZY COURTYARD DOGHOUSE & INSTANCED NEIGHBORHOOD MICRO-PROPS!
    // Uses THREE.InstancedMesh batches (4 draw calls total!) for stepping stones,
    // path pebbles, yard fence posts & wind-swaying shrubs (< 150 draw calls!).
    // -----------------------------------------------------------------------
    safeRun('mochi_doghouse_and_micro_props', () => {
      // 1. Mochi's Cozy Doghouse on the sunlit green courtyard lawn (-12.2, 0, 5.4, clear of benches!)
      const dh = new THREE.Group();
      dh.position.set(-12.2, 0, 5.4);
      dh.rotation.y = 1.25;
      const dhWood = LS.makeStylizedPBRMat(0xa86f3e, { microKind: 'wood', roughness: 0.64 });
      const dhTrim = LS.makeStylizedPBRMat(0xeadac2, { microKind: 'wood', roughness: 0.72 });
      const dhRoofMat = LS.makeStylizedPBRMat(0xa43f2b, { microKind: 'roof', microRepX: 2, microRepY: 2, roughness: 0.72 });
      const dhBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 1.54), dhTrim);
      dhBase.position.y = 0.06; dhBase.receiveShadow = true; dh.add(dhBase);
      const dhBody = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.86, 1.36), dhWood);
      dhBody.position.y = 0.55; dhBody.castShadow = true; dhBody.receiveShadow = true; dh.add(dhBody);
      // Gable roof slopes + ridge beam + overhanging eaves!
      [-1, 1].forEach(side => {
        const slope = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 1.66), dhRoofMat);
        slope.position.set(side * 0.38, 1.18, 0);
        slope.rotation.z = -side * 0.58;
        slope.castShadow = true; dh.add(slope);
      });
      const dhRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.70, 8), dhTrim);
      dhRidge.rotation.x = Math.PI / 2; dhRidge.position.y = 1.44; dh.add(dhRidge);
      // Cozy arched doorway + warm red interior cushion
      const archBg = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.06), LS.makeToonMat(0x2d1c14));
      archBg.position.set(0, 0.43, 0.67); dh.add(archBg);
      const archTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12), LS.makeToonMat(0x2d1c14));
      archTop.rotation.x = Math.PI / 2; archTop.position.set(0, 0.74, 0.67); dh.add(archTop);
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.09, 12), LS.makeToonMat(0xc95a42));
      cushion.position.set(0, 0.16, 0.42); dh.add(cushion);
      // Wooden "MOCHI" nameplate above doorway!
      const plaqueTex = LS.createSignTexture('🐾 MOCHI', {
        bg: '#fff7e8', border: '#8c5530', color: '#4a2c18', font: 'bold 28px sans-serif', width: 256, height: 96
      });
      if (plaqueTex) plaqueTex.encoding = THREE.sRGBEncoding;
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.22, 0.05),
        new THREE.MeshBasicMaterial({ map: plaqueTex })
      );
      plaque.position.set(0, 1.06, 0.70); dh.add(plaque);
      // Ceramic water bowl + shimmering water + sculpted bone outside!
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.11, 12), LS.makeStylizedPBRMat(0x238a7d, { roughness: 0.24 }));
      bowl.position.set(0.54, 0.055, 0.92); bowl.castShadow = true; dh.add(bowl);
      const bowlWater = new THREE.Mesh(new THREE.CircleGeometry(0.15, 12), LS.makeWaterMat(0.92));
      bowlWater.rotation.x = -Math.PI / 2; bowlWater.position.set(0.54, 0.105, 0.92); dh.add(bowlWater);
      const boneMid = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 8), LS.makeToonMat(0xf0e4d0));
      boneMid.rotation.z = Math.PI / 2; boneMid.position.set(-0.32, 0.04, 1.02); dh.add(boneMid);
      [-0.11, 0.11].forEach(bx => {
        [-0.025, 0.025].forEach(bz => {
          const kn = new THREE.Mesh(new THREE.SphereGeometry(0.038, 7, 6), LS.makeToonMat(0xf0e4d0));
          kn.position.set(-0.32 + bx, 0.042, 1.02 + bz); dh.add(kn);
        });
      });
      worldGroup.add(dh);
      addCircleCol(-12.2, 5.4, 0.92);

      // 2. THREE.InstancedMesh STEPPING STONES (leading to Mochi, Pond & Lawn Gardens!)
      const dummy = new THREE.Object3D();
      const stonePts = [];
      // Path from courtyard West rim to Mochi's doghouse
      for (let i = 0; i < 4; i++) stonePts.push([-9.4 - i * 0.58, 4.6 + i * 0.22, 0.42]);
      // Garden stepping stones West & East of Sunnyside Apartments front lawn
      for (let i = 0; i < 10; i++) {
        stonePts.push([-12.5 - i * 0.72, -11.5 + Math.sin(i * 0.7) * 0.45, 0.46]);
        stonePts.push([12.5 + i * 0.72, -11.5 + Math.cos(i * 0.7) * 0.45, 0.46]);
      }
      // Stepping stones along Duck Pond garden shore
      for (let i = 0; i < 10; i++) {
        const a = -0.6 + i * 0.32;
        stonePts.push([-21.5 + Math.cos(a) * 8.4, 25.5 + Math.sin(a) * 8.4, 0.44]);
      }
      const stepGeo = new THREE.CylinderGeometry(0.38, 0.44, 0.06, 7);
      const stepMat = LS.makeStylizedPBRMat(0xbfb09a, { microKind: 'stone', roughness: 0.86 });
      const stepIM = new THREE.InstancedMesh(stepGeo, stepMat, stonePts.length);
      stepIM.receiveShadow = true;
      stonePts.forEach((p, idx) => {
        dummy.position.set(p[0], 0.025, p[1]);
        dummy.rotation.set(0, idx * 0.9, 0);
        dummy.scale.set(p[2] * 2.1, 1.0, p[2] * 1.75);
        dummy.updateMatrix();
        stepIM.setMatrixAt(idx, dummy.matrix);
      });
      stepIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(stepIM);

      // 3. THREE.InstancedMesh PATH PEBBLES (240 river pebbles along curbs, garden borders & pond rim!)
      const pebGeo = new THREE.DodecahedronGeometry(0.11, 0);
      const pebMat = LS.makeStylizedPBRMat(0xa49480, { microKind: 'stone', roughness: 0.84 });
      const pebCount = 240;
      const pebIM = new THREE.InstancedMesh(pebGeo, pebMat, pebCount);
      pebIM.name = 'courtyard_pebbles';
      pebIM.receiveShadow = true;
      let pSeed = 9187;
      const pRnd = () => { pSeed = (pSeed * 16807) % 2147483647; return (pSeed - 1) / 2147483646; };
      for (let i = 0; i < pebCount; i++) {
        const zone = i % 5;
        let px = 0, pz = 0;
        if (zone === 0) { px = (i % 2 === 0 ? -4.7 : 4.7) + (pRnd() - 0.5) * 0.7; pz = 14.5 + pRnd() * 19.5; }
        else if (zone === 1) { px = -32 + pRnd() * 64; pz = (i % 2 === 0 ? -8.8 : -0.3) + (pRnd() - 0.5) * 0.5; }
        else if (zone === 2) { const a = pRnd() * Math.PI * 2; const r = 11.4 + pRnd() * 1.1; px = Math.cos(a) * r; pz = 3.0 + Math.sin(a) * r; }
        else if (zone === 3) { const a = pRnd() * Math.PI * 2; const r = 7.4 + pRnd() * 1.2; px = -21.5 + Math.cos(a) * r; pz = 25.5 + Math.sin(a) * r; }
        else { px = -14 + pRnd() * 28; pz = -12.6 + (pRnd() - 0.5) * 1.4; }
        dummy.position.set(px, 0.04, pz);
        dummy.rotation.set(pRnd() * 3, pRnd() * 3, pRnd() * 3);
        const s = 0.55 + pRnd() * 0.95;
        dummy.scale.set(s * 1.3, s * 0.55, s);
        dummy.updateMatrix();
        pebIM.setMatrixAt(i, dummy.matrix);
      }
      pebIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(pebIM);

      // 4. THREE.InstancedMesh CHARMING GARDEN FENCE POSTS + HORIZONTAL RAILS!
      const fencePosts = [];
      const fenceRails = [];
      [-11.8, 11.8].forEach(fx => {
        const zs = [];
        for (let z = -23; z <= -12.5; z += 1.75) {
          fencePosts.push([fx, z]);
          zs.push(z);
        }
        for (let i = 0; i < zs.length - 1; i++) {
          const midZ = (zs[i] + zs[i + 1]) * 0.5;
          fenceRails.push([fx, 0.28, midZ, Math.PI / 2, 1.75]);
          fenceRails.push([fx, 0.58, midZ, Math.PI / 2, 1.75]);
        }
      });
      const pushXPosts = (xStart, xEnd, zPos) => {
        const xs = [];
        for (let x = xStart; x <= xEnd; x += 2.1) {
          fencePosts.push([x, zPos]);
          xs.push(x);
        }
        for (let i = 0; i < xs.length - 1; i++) {
          const midX = (xs[i] + xs[i + 1]) * 0.5;
          fenceRails.push([midX, 0.28, zPos, 0, 2.1]);
          fenceRails.push([midX, 0.58, zPos, 0, 2.1]);
        }
      };
      pushXPosts(-28, -15, 16.0);
      pushXPosts(15, 28, 16.0);

      const postGeo = new THREE.BoxGeometry(0.13, 0.78, 0.13);
      const postMat = LS.makeStylizedPBRMat(0xe5d6be, { microKind: 'wood', roughness: 0.72 });
      const postIM = new THREE.InstancedMesh(postGeo, postMat, fencePosts.length);
      postIM.name = 'garden_fence_posts';
      postIM.castShadow = true; postIM.receiveShadow = true;
      fencePosts.forEach((fp, idx) => {
        dummy.position.set(fp[0], 0.39, fp[1]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        postIM.setMatrixAt(idx, dummy.matrix);
      });
      postIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(postIM);

      const railGeo = new THREE.BoxGeometry(1.0, 0.065, 0.055);
      const railIM = new THREE.InstancedMesh(railGeo, postMat, fenceRails.length);
      railIM.name = 'garden_fence_rails';
      railIM.castShadow = true; railIM.receiveShadow = true;
      fenceRails.forEach((rl, idx) => {
        dummy.position.set(rl[0], rl[1], rl[2]);
        dummy.rotation.set(0, rl[3], 0);
        dummy.scale.set(rl[4], 1, 1);
        dummy.updateMatrix();
        railIM.setMatrixAt(idx, dummy.matrix);
      });
      railIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(railIM);

      // 5. THREE.InstancedMesh WIND-SWAYING GARDEN SHRUBS (shared uTime vertex wind sway!)
      const shrubSpots = [
        [-11.2, -13.0], [-11.2, -16.5], [-11.2, -20.0], [11.2, -13.0], [11.2, -16.5], [11.2, -20.0],
        [-13.8, 4.4], [-13.6, 6.8], [-10.8, 13.4], [10.8, 13.4], [-13.5, 16.2], [13.5, 16.2],
        [-27.0, 21.0], [-28.5, 25.5], [-26.0, 30.5], [-16.5, 31.2],
        [16.0, 27.5], [22.5, 28.5], [29.5, 26.5], [32.0, 14.0],
        [-22.5, -16.5], [-22.5, -21.0], [21.5, -16.5], [21.5, -21.0],
        [-6.4, 21.0], [6.4, 21.0], [-6.4, 28.0], [6.4, 28.0]
      ];
      const bushAmp = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.wind && LS.GRAPHICS_CONFIG.wind.bushAmp) || 0.075;
      const shrubGeo = new THREE.DodecahedronGeometry(0.56, 1);
      shrubGeo.translate(0, 0.36, 0);
      const shrubMat = LS.makeStylizedPBRMat(0x3f8442, {
        microKind: 'grass',
        roughness: 0.80,
        windSway: bushAmp,
        rimLight: true,
        rimStrength: 0.16
      });
      const shrubIM = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubSpots.length);
      shrubIM.name = 'garden_shrubs';
      shrubIM.castShadow = true; shrubIM.receiveShadow = true;
      shrubSpots.forEach((sp, idx) => {
        const sc = 0.78 + (idx % 4) * 0.16;
        dummy.position.set(sp[0], 0, sp[1]);
        dummy.rotation.set(0, idx * 1.1, 0);
        dummy.scale.set(sc * 1.15, sc * 0.86, sc);
        dummy.updateMatrix();
        shrubIM.setMatrixAt(idx, dummy.matrix);
      });
      shrubIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(shrubIM);

      // 6. THREE.InstancedMesh WIND-SWAYING 3D GRASS TUFTS (300 tufts powered by uTime!)
      const buildGrassTuftGeo = () => {
        const pos = [];
        const norm = [];
        const blades = 5;
        for (let b = 0; b < blades; b++) {
          const ang = (b / blades) * Math.PI * 2 + (b % 2) * 0.25;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const ox = ca * 0.05, oz = sa * 0.05;
          const w = 0.055;
          const h = 0.36 + (b % 3) * 0.07;
          const lean = 0.12 + (b % 2) * 0.05;
          const tx = ox + ca * lean, tz = oz + sa * lean;
          const px = -sa * w, pz = ca * w;
          pos.push(
            ox - px, 0, oz - pz,
            ox + px, 0, oz + pz,
            tx, h, tz
          );
          for (let k = 0; k < 3; k++) norm.push(ca * 0.25, 0.94, sa * 0.25);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
        return geo;
      };
      const tuftGeo = buildGrassTuftGeo();
      const tuftAmp = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.wind && LS.GRAPHICS_CONFIG.wind.grassAmp) || 0.38;
      const tuftMat = LS.makeStylizedPBRMat(0x56a847, {
        microKind: 'grass',
        roughness: 0.78,
        side: THREE.DoubleSide,
        windSway: Math.max(0.36, tuftAmp * 2.2),
        rimLight: true,
        rimStrength: 0.18
      });
      const tuftCount = 300;
      const grassTuftIM = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
      grassTuftIM.name = 'wind_grass_tufts';
      grassTuftIM.receiveShadow = true;
      let gSeed = 4219;
      const gRnd = () => { gSeed = (gSeed * 16807) % 2147483647; return (gSeed - 1) / 2147483646; };
      for (let i = 0; i < tuftCount; i++) {
        const zBand = i % 5;
        let gx = 0, gz = 0;
        if (zBand === 0) {
          gx = (i % 2 === 0 ? -11.5 : 11.5) + (gRnd() - 0.5) * 2.2;
          gz = -22.5 + gRnd() * 11.5;
        } else if (zBand === 1) {
          gx = -33 + gRnd() * 66;
          gz = (i % 2 === 0 ? 15.2 : -11.4) + (gRnd() - 0.5) * 2.8;
        } else if (zBand === 2) {
          const ang = gRnd() * Math.PI * 2;
          const rad = 7.6 + gRnd() * 2.6;
          gx = -21.5 + Math.cos(ang) * rad;
          gz = 25.5 + Math.sin(ang) * rad;
        } else if (zBand === 3) {
          gx = (i % 2 === 0 ? -7.2 : 7.2) + (gRnd() - 0.5) * 3.0;
          gz = 16.0 + gRnd() * 17.5;
        } else {
          gx = 15.5 + gRnd() * 17.0;
          gz = (i % 2 === 0 ? 11.4 : 24.4) + (gRnd() - 0.5) * 1.6;
        }
        dummy.position.set(gx, 0.0, gz);
        dummy.rotation.set(0, gRnd() * Math.PI * 2, 0);
        const gs = 0.85 + gRnd() * 0.65;
        dummy.scale.set(gs, gs * (0.9 + gRnd() * 0.35), gs);
        dummy.updateMatrix();
        grassTuftIM.setMatrixAt(i, dummy.matrix);
      }
      grassTuftIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(grassTuftIM);
    });

    // Mochi Fetch Ball
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), LS.makeToonMat(0xfacc15));
    ball.position.set(-4.5, 0.16, 8.8);
    ball.visible = false;
    worldGroup.add(ball);
    W.mochiBall = ball;

    W.getMochiIdleAnchor = function () {
      return { pos: new THREE.Vector3(-4.5, 0, 7.5), rotY: 0.4 };
    };

    W.getZoneLabel = function (x, z) {
      if (z < -10 && Math.abs(x) < 14) return "Sunnyside Apartments (Home)";
      if (x < -18 && z < 4) return "Sunny Oaks School Campus";
      if (x > 18 && z < 4) return "Gedo Mahmoud & Nana Omaima's House 🏡";
      if (x > 14 && z > 10) return "Community Playground";
      if (x < -12 && z > 17) return "Duck Pond Garden & Gazebo";
      if (z > 28) return "Gated Community Entrance";
      return "Sunnyside Fountain Courtyard";
    };

    W.update = function (dt, elapsed) {
      // Animate double-tier parabolic fountain droplets, splash ripples & drifting petals
      W.fountainDrops.forEach(d => {
        const t = ((elapsed * 1.48 + d.userData.phase) % 1.0);
        const u = 1 - t;
        if (d.userData.high) {
          const r = u * u * 0.14 + 2 * u * t * 0.64 + t * t * 0.88;
          const y = u * u * 2.48 + 2 * u * t * 2.78 + t * t * 1.84;
          d.position.set(Math.cos(d.userData.angle) * r, y, Math.sin(d.userData.angle) * r);
        } else {
          const r = u * u * 1.15 + 2 * u * t * 1.68 + t * t * 1.98;
          const y = u * u * 1.83 + 2 * u * t * 2.04 + t * t * 0.56;
          d.position.set(Math.cos(d.userData.angle) * r, Math.max(0.56, y), Math.sin(d.userData.angle) * r);
        }
      });
      if (W.fountainRipples) {
        W.fountainRipples.forEach(rp => {
          const cyc = (elapsed * 1.18 + rp.phase) % 1.0;
          const sc = 0.52 + cyc * 2.15;
          rp.mesh.scale.set(sc, sc, 1);
          rp.mesh.material.opacity = (1 - cyc) * 0.68;
        });
      }
      if (W.fountainPetals) {
        W.fountainPetals.forEach(pt => {
          const a = elapsed * pt.spd + pt.phase;
          pt.mesh.position.set(Math.cos(a) * pt.r, 0.57, Math.sin(a) * pt.r);
          pt.mesh.rotation.z = a;
        });
      }
      if (W.swingPivot) W.swingPivot.rotation.x = Math.sin(elapsed * 2.1) * 0.24;
      if (W.carouselGroup) W.carouselGroup.rotation.y += dt * 0.55;
      if (W.schoolFlag) W.schoolFlag.rotation.y = Math.sin(elapsed * 3.8) * 0.16;

      // Gently lift the Security Gate arm when Laila or Salma approaches!
      if (W.gateArmPivot && LS.chars && LS.chars.laila) {
        const lp = LS.chars.laila.root.position;
        const nearGate = Math.hypot(lp.x, lp.z - 35.0) < 9.5;
        const targetZ = nearGate ? -1.15 : 0.0;
        W.gateArmPivot.rotation.z += (targetZ - W.gateArmPivot.rotation.z) * Math.min(1, dt * 4.0);
      }

      // Cozy hearth chimney wisps at Gedo Mahmoud & Nana Omaima's villa
      W.ovenSmokes.forEach(p => {
        const t = (elapsed * 0.35 + p.userData.phase) % 1.0;
        p.position.set(p.userData.baseX + Math.sin(elapsed + p.userData.phase * 6) * 0.35, p.userData.baseY + t * 2.6, p.userData.baseZ);
        p.scale.setScalar(0.65 + t * 1.35);
        p.material.opacity = (1 - t) * 0.42;
      });

      // Swimming pond ducks
      W.pondDucks.forEach((d, i) => {
        const a = elapsed * 0.42 - d.userData.baseAngle;
        const r = d.userData.radius;
        d.position.set(Math.cos(a) * r, 0.02 + Math.sin(elapsed * 4 + i) * 0.025, Math.sin(a) * r);
        d.rotation.y = -a;
      });

      // Fluttering butterflies
      W.butterflies.forEach(b => {
        const u = b.userData;
        const t = elapsed * 1.4 + u.phase;
        b.position.set(u.cx + Math.sin(t) * 1.35, 1.05 + Math.sin(t * 2.3) * 0.32, u.cz + Math.cos(t * 0.85) * 1.25);
        b.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t * 0.85));
        const flap = Math.sin(elapsed * 18 + u.phase) * 0.65;
        u.wL.rotation.z = flap; u.wR.rotation.z = -flap;
      });

      // Gliding sky songbirds
      W.skyBirds.forEach(bg => {
        const u = bg.userData;
        const a = elapsed * u.speed + u.phase;
        bg.position.set(Math.cos(a) * u.radius, u.height + Math.sin(a * 2) * 0.8, Math.sin(a) * u.radius);
        bg.rotation.y = -a;
        const f = Math.sin(elapsed * 8 + u.phase) * 0.35;
        u.w1.rotation.z = f; u.w2.rotation.z = -f;
      });

      W.hiddenAnimals.forEach((a, i) => {
        if (!a.found && a.tail) a.tail.rotation.z = Math.sin(elapsed * 9 + i) * 0.45;
      });
    };

    W.drawMiniMap = function (ctx, Wpx, Hpx, toX, toY) {
      ctx.fillStyle = '#8cc972';
      ctx.fillRect(0, 0, Wpx, Hpx);
      // Roads
      ctx.fillStyle = '#d9ccb2';
      ctx.fillRect(toX(-4.5), toY(-18), toX(4.5) - toX(-4.5), toY(40) - toY(-18));
      ctx.fillRect(toX(-38), toY(-8.5), toX(38) - toX(-38), toY(-0.5) - toY(-8.5));
      ctx.fillRect(toX(-28), toY(16), toX(30) - toX(-28), toY(20) - toY(16));
      // Fountain circle & SW Duck Pond
      ctx.fillStyle = '#56cfe1';
      ctx.beginPath(); ctx.arc(toX(0), toY(3), 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(toX(-21.5), toY(25.5), 6.2, 0, Math.PI * 2); ctx.fill();
      // Landmarks
      ctx.fillStyle = '#e07a5f'; ctx.fillRect(toX(-10), toY(-26), toX(10) - toX(-10), toY(-13) - toY(-26));
      ctx.fillStyle = '#2e6f5e'; ctx.fillRect(toX(-36), toY(-20), toX(-26) - toX(-36), toY(-4) - toY(-20));
      ctx.fillStyle = '#c66b47'; ctx.fillRect(toX(26), toY(-17), toX(36) - toX(26), toY(-3) - toY(-17));
      ctx.fillStyle = '#f4a261'; ctx.fillRect(toX(18), toY(13), toX(31) - toX(18), toY(23) - toY(13));
      // Qashqai car marker next to South Gate
      ctx.fillStyle = '#4b5563'; ctx.fillRect(toX(-8.5), toY(28.5), toX(-3.0) - toX(-8.5), toY(33.5) - toY(28.5));
      // Labels
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HOME', toX(0), toY(-18));
      ctx.fillText('SCHOOL', toX(-31), toY(-11));
      ctx.fillText('GEDO M.', toX(31), toY(-9));
      ctx.fillText('PARK', toX(24.5), toY(19));
      ctx.fillText('POND', toX(-21.5), toY(26));
      ctx.fillText('CAR', toX(-5.8), toY(32.5));
    };

    return W;
  }

  // Procedural Painterly Woven Rug Texture (shared across Home Apartment & Destinations!)
  LS.createWovenRugTexture = function (baseHex, borderHex, accentHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex || '#f3dfc1'; ctx.fillRect(0, 0, 256, 192);
    // Subtle woven textile grain
    ctx.fillStyle = 'rgba(120, 85, 50, 0.06)';
    for (let y = 0; y < 192; y += 4) ctx.fillRect(0, y, 256, 2);
    // Double ornate border
    ctx.strokeStyle = borderHex || '#c96f4d'; ctx.lineWidth = 14;
    ctx.strokeRect(13, 13, 230, 166);
    ctx.strokeStyle = accentHex || '#e9c46a'; ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, 204, 140);
    // Center floral diamond medallion
    ctx.fillStyle = borderHex || '#c96f4d';
    ctx.beginPath(); ctx.moveTo(128, 48); ctx.lineTo(176, 96); ctx.lineTo(128, 144); ctx.lineTo(80, 96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = accentHex || '#e9c46a';
    ctx.beginPath(); ctx.arc(128, 96, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = baseHex || '#f3dfc1';
    ctx.beginPath(); ctx.arc(128, 96, 9, 0, Math.PI * 2); ctx.fill();
    // Corner rosettes
    [[44, 44], [212, 44], [44, 148], [212, 148]].forEach(p => {
      ctx.fillStyle = accentHex || '#e9c46a';
      ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, Math.PI * 2); ctx.fill();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = LS.maxAnisotropy || 4;
    return tex;
  };

  function createSubwayTileTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dce6df'; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#f6faf7';
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * 16;
      for (let col = -1; col < 9; col++) {
        ctx.fillRect(col * 32 + off + 2, r * 16 + 2, 28, 12);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
  }

  function createWindowVistaTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 160;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, '#6ec6f5'); g.addColorStop(0.65, '#d9f2ff'); g.addColorStop(1, '#fff3cf');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 160);
    // Fluffy Ghibli clouds
    ctx.fillStyle = 'rgba(255,253,245,0.92)';
    [[55, 44, 24], [78, 38, 28], [102, 46, 22], [186, 56, 20], [208, 52, 24]].forEach(cl => {
      ctx.beginPath(); ctx.arc(cl[0], cl[1], cl[2], 0, Math.PI * 2); ctx.fill();
    });
    // Distant emerald hills & cherry treetops
    ctx.fillStyle = '#6db36b';
    ctx.beginPath(); ctx.ellipse(72, 162, 115, 48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#539957';
    ctx.beginPath(); ctx.ellipse(196, 164, 105, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f9b7ca';
    [[48, 126, 22], [204, 128, 24]].forEach(bl => {
      ctx.beginPath(); ctx.arc(bl[0], bl[1], bl[2], 0, Math.PI * 2); ctx.fill();
    });
    return new THREE.CanvasTexture(c);
  }

  // =========================================================================
  // 2. LAILA & SALMA'S OFFICIAL BLUEPRINT 3D APARTMENT (home_apartment)
  //    1-to-1 Architectural Reconstruction from Blueprint & 3D Render!
  //    - North-Center: ENTRY (Front Door -> Open Plan)
  //    - West Wing: LIVING ROOM (Taupe L-Sectional w/ Mom & Dad, Coffee Table,
  //      Family Gallery & Sconces, Upright Piano) + SW Open-Sky BALCONY
  //    - South-Center-West: TV ROOM Alcove (TV + Dual Flanking Enchanted Bookshelves,
  //      3-Seat Sofa, Coffee Table, Sunny Picture Window)
  //    - Center: Open-Plan 6-Seat DINING + North-East CHEF KITCHEN (Espresso Cabinets,
  //      White-Veined Marble Counters & Waterfall Island w/ 3 Bar Stools)
  //    - North-East: MASTER BEDROOM + Private ENSUITE Bathroom
  //    - East-Center: Family BATHROOM
  //    - South-East: BEDROOM 2 (Laila & Salma's Twin Beds + Nightstand Lamp,
  //      Open Double Wardrobe, Study Desk & Chair, Toy Shelf, Magic World Globe!)
  // =========================================================================
  function buildHomeApartment(worldGroup) {
    const W = {
      id: 'home_apartment',
      isInterior: true,
      colliders: [],
      camWallBoxes: [],
      zones: [],
      hiddenAnimals: [],
      magicGlobe: null,
      globeRing: null,
      globeStars: [],
      bookshelfStars: [],
      tvScreenMat: null,
      tvCanvas: null,
      tvCtx: null,
      coffeeSteams: []
    };

    function addCol(x, z, hw, hd) {
      W.colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
    }

    W.getGroundHeight = function () { return 0; };

    // Luxury Rich Warm Walnut Hardwood Plank Floor Texture (1024x1024 + Bump Map!)
    function createWalnutPlankPack() {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 1024;
      const ctx = c.getContext('2d');
      const bc = document.createElement('canvas');
      bc.width = 1024; bc.height = 1024;
      const bctx = bc.getContext('2d');

      ctx.fillStyle = '#3a1f10'; ctx.fillRect(0, 0, 1024, 1024);
      bctx.fillStyle = '#202020'; bctx.fillRect(0, 0, 1024, 1024);

      const tones = [
        ['#6c3d20', '#7e4a28', '#562f17'],
        ['#7a4626', '#8d5531', '#62361b'],
        ['#5d331a', '#704023', '#492612'],
        ['#854f2c', '#985e38', '#6b3d20'],
        ['#66391e', '#784525', '#512b15']
      ];
      const rows = 12, rh = 1024 / rows;
      let seed = 4219;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        const offset = Math.floor(((r * 317) % 512));
        const plankW = 512;
        for (let col = -1; col < 3; col++) {
          const x = col * plankW + offset;
          const pal = tones[(r * 3 + col + 8) % tones.length];
          // Rich multi-stop linear wood sheen across each board
          const g = ctx.createLinearGradient(x, y, x + plankW, y + rh);
          g.addColorStop(0, pal[0]); g.addColorStop(0.45, pal[1]); g.addColorStop(1, pal[2]);
          ctx.fillStyle = g;
          ctx.fillRect(x + 2, y + 2, plankW - 4, rh - 4);

          // Bump map board elevation
          bctx.fillStyle = '#c8c8c8';
          bctx.fillRect(x + 3, y + 3, plankW - 6, rh - 6);

          // Flowing sinusoidal cathedral wood grain fibers!
          ctx.save();
          ctx.beginPath(); ctx.rect(x + 2, y + 2, plankW - 4, rh - 4); ctx.clip();
          const knotX = x + 90 + rnd() * (plankW - 180);
          const knotY = y + 18 + rnd() * (rh - 36);
          for (let f = 0; f < 16; f++) {
            const fy = y + 4 + (f / 16) * (rh - 8);
            ctx.strokeStyle = f % 3 === 0 ? 'rgba(34, 16, 6, 0.28)' : 'rgba(255, 214, 166, 0.10)';
            ctx.lineWidth = f % 4 === 0 ? 2.2 : 1.2;
            ctx.beginPath();
            ctx.moveTo(x, fy);
            const bend = (fy - knotY) * 0.22;
            ctx.bezierCurveTo(
              x + plankW * 0.33, fy + Math.sin(f + r) * 5 + bend * 0.25,
              x + plankW * 0.66, fy - Math.cos(f * 0.8 + col) * 5 - bend * 0.2,
              x + plankW, fy + Math.sin(f * 0.5) * 3
            );
            ctx.stroke();

            bctx.strokeStyle = f % 2 === 0 ? 'rgba(90,90,90,0.35)' : 'rgba(240,240,240,0.25)';
            bctx.lineWidth = 1.4;
            bctx.beginPath();
            bctx.moveTo(x, fy);
            bctx.lineTo(x + plankW, fy + Math.sin(f) * 3);
            bctx.stroke();
          }
          // Subtle realistic dark walnut knot swirl on ~55% of boards
          if (rnd() > 0.45) {
            ctx.fillStyle = 'rgba(38, 18, 8, 0.38)';
            ctx.beginPath(); ctx.ellipse(knotX, knotY, 16, 6, 0.08, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(44, 22, 10, 0.32)'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(knotX, knotY, 28, 10, 0.05, 0, Math.PI * 2); ctx.stroke();
          }
          // Subtle beveled top sunlit edge highlight + bottom micro-shadow
          ctx.fillStyle = 'rgba(255, 224, 182, 0.14)';
          ctx.fillRect(x + 2, y + 2, plankW - 4, 4);
          ctx.fillStyle = 'rgba(24, 10, 4, 0.32)';
          ctx.fillRect(x + 2, y + rh - 5, plankW - 4, 3);
          ctx.restore();

          // End-joint seam
          ctx.fillStyle = 'rgba(28, 13, 5, 0.62)';
          ctx.fillRect(x, y, 3, rh);
          bctx.fillStyle = '#303030';
          bctx.fillRect(x, y, 3, rh);
        }
        // Horizontal tongue-and-groove plank bevel line
        ctx.fillStyle = 'rgba(26, 12, 5, 0.65)';
        ctx.fillRect(0, y, 1024, 3);
        bctx.fillStyle = '#282828';
        bctx.fillRect(0, y, 1024, 3);
      }

      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.anisotropy = LS.maxAnisotropy || 8;
      map.encoding = THREE.sRGBEncoding;
      const bumpMap = new THREE.CanvasTexture(bc);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
      bumpMap.anisotropy = LS.maxAnisotropy || 8;
      bumpMap.encoding = THREE.LinearEncoding;
      return { map, bumpMap };
    }

    // Crisp Synchronous Warm Off-White / Soft Beige Plaster Wall Texture (guaranteed NEVER black!)
    function createBeigeWallTex(baseHex, strokeHex) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = baseHex || '#f5efe3';
      ctx.fillRect(0, 0, 512, 512);
      // Soft architectural warm plaster/linen texture
      for (let i = 0; i < 42; i++) {
        const x = (i * 97) % 512;
        const y = (i * 151) % 512;
        const r = 48 + (i % 5) * 24;
        const g = ctx.createRadialGradient(x, y, 4, x, y, r);
        g.addColorStop(0, i % 2 === 0 ? (strokeHex || 'rgba(232, 221, 202, 0.34)') : 'rgba(255, 252, 245, 0.30)');
        g.addColorStop(1, 'rgba(245, 239, 227, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2.0, 1.2);
      tex.anisotropy = LS.maxAnisotropy || 4;
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // Crisp White-Veined Carrara Marble Texture (Kitchen Island & Counters!)
    function createMarbleTex(repX, repY) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f6f3ee'; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(135, 130, 126, 0.24)';
      ctx.lineWidth = 2.5;
      [[0, 42, 95, 92, 188, 54, 256, 118],
       [0, 165, 82, 140, 162, 210, 256, 178],
       [24, 0, 110, 88, 148, 170, 220, 256]].forEach(v => {
        ctx.beginPath();
        ctx.moveTo(v[0], v[1]);
        ctx.bezierCurveTo(v[2], v[3], v[4], v[5], v[6], v[7]);
        ctx.stroke();
      });
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX || 1, repY || 1);
      tex.anisotropy = LS.maxAnisotropy || 4;
      return tex;
    }

    // Warm Stone / Ceramic Tile Texture (Bathrooms & Balcony!)
    function createStoneTileTex(c1, c2, grout, repX, repY) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = grout; ctx.fillRect(0, 0, 256, 256);
      const sz = 64;
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? c1 : c2;
          ctx.fillRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX, repY);
      tex.anisotropy = LS.maxAnisotropy || 4;
      return tex;
    }

    function createSkyBackdropTex() {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 512;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#4ca8e8');
      g.addColorStop(0.48, '#a0dcf8');
      g.addColorStop(0.74, '#fff1cc');
      g.addColorStop(1, '#6ea65e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
      ctx.fillStyle = 'rgba(255,253,246,0.92)';
      [[150, 130, 58], [214, 110, 76], [282, 132, 54],
       [520, 116, 62], [590, 96, 84], [664, 120, 58],
       [840, 146, 52], [900, 130, 68], [958, 148, 48]].forEach(cl => {
        ctx.beginPath(); ctx.arc(cl[0], cl[1], cl[2], 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#6da65f';
      ctx.beginPath(); ctx.ellipse(260, 468, 360, 92, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a9452';
      ctx.beginPath(); ctx.ellipse(780, 474, 380, 96, 0, 0, Math.PI * 2); ctx.fill();
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = LS.maxAnisotropy || 4;
      return tex;
    }

    // Unified Studio Ghibli × Modern Warm Walnut & Warm Off-White/Beige Palette!
    const wallTex = createBeigeWallTex('#f6f0e4', 'rgba(232, 220, 200, 0.32)');
    const extWallTex = createBeigeWallTex('#ebe0cf', 'rgba(214, 198, 174, 0.34)');
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: wallTex,
      roughness: 0.90,
      metalness: 0.0
    });
    const extWallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: extWallTex,
      roughness: 0.92,
      metalness: 0.0
    });
    const espressoMat = LS.makeToonMat(0x3a2417);
    const walnutMat = LS.makeToonMat(0x5c3721);
    const warmWoodMat = LS.makeToonMat(0x7c4d2e);
    const creamTrimMat = LS.makeToonMat(0xfdf7ee);
    const marbleMat = LS.makeSurfaceMat(createMarbleTex(1.5, 1.0));
    const sofaTaupeMat = LS.makeToonMat(0x9a8c80);
    const sofaDarkMat = LS.makeToonMat(0x7b6e63);
    const pillowNavyMat = LS.makeToonMat(0x283447);
    const pillowCreamMat = LS.makeToonMat(0xf3ebe0);
    const pillowTaupeMat = LS.makeToonMat(0x54453a);
    const ironMat = LS.makeToonMat(0x272a2f);
    const brassMat = LS.makeToonMat(0xe5bd5b);
    const steelMat = LS.makeToonMat(0xbcc6d0);
    const glassMat = LS.makeToonMat(0xc8eeff, { transparent: true, opacity: 0.28 });
    const ceilMat = LS.makeToonMat(0xfcf6ec);

    const walnutPack = createWalnutPlankPack();
    const walnutFloorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: walnutPack.map,
      bumpMap: walnutPack.bumpMap,
      bumpScale: 0.016,
      roughness: 0.44,
      metalness: 0.04
    });
    const bathStoneMat = LS.makeSurfaceMat(createStoneTileTex('#ebe6dd', '#dfd8cc', '#bfb7a8', 3.5, 3.0));
    const balconyFloorMat = LS.makeSurfaceMat(createStoneTileTex('#8c7a6b', '#7f6e60', '#5e5045', 3.5, 2.2));

    function addFloorSlab(x1, z1, x2, z2, mat, y, worldUvScale) {
      const geo = new THREE.PlaneGeometry(x2 - x1, z2 - z1);
      if (worldUvScale) {
        const uv = geo.attributes.uv;
        const pos = geo.attributes.position;
        const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
        for (let i = 0; i < uv.count; i++) {
          const wx = cx + pos.getX(i);
          const wz = cz - pos.getY(i);
          uv.setXY(i, wx / worldUvScale, wz / worldUvScale);
        }
        uv.needsUpdate = true;
      }
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set((x1 + x2) * 0.5, y || 0, (z1 + z2) * 0.5);
      m.receiveShadow = true;
      worldGroup.add(m);
      return m;
    }

    // Continuous Rich Warm Walnut Hardwood Floors with seamless world-space plank UVs!
    addFloorSlab(-3.7, -8.65, -0.5, -4.75, walnutFloorMat, 0, 2.8);     // Entry
    addFloorSlab(-12.05, -6.25, -3.55, 3.25, walnutFloorMat, 0, 2.8);   // Living Room
    addFloorSlab(-3.65, -7.65, 5.05, 3.25, walnutFloorMat, 0, 2.8);     // Open Dining + Chef Kitchen + Hall
    addFloorSlab(-5.85, 1.75, 0.65, 8.45, walnutFloorMat, 0, 2.8);      // TV Room Alcove
    addFloorSlab(4.95, -8.45, 10.85, -1.55, walnutFloorMat, 0, 2.8);    // Master Bedroom
    addFloorSlab(4.95, -1.65, 7.85, 1.25, walnutFloorMat, 0, 2.8);      // East Hallway
    addFloorSlab(3.35, 1.15, 12.45, 8.65, walnutFloorMat, 0, 2.8);      // Bedroom 2 (Laila & Salma!)
    // Warm Stone-Tiled Bathrooms & South-West Open-Sky Balcony
    addFloorSlab(10.75, -8.45, 13.05, -1.55, bathStoneMat, 0.004); // Master Ensuite
    addFloorSlab(7.75, -1.65, 12.45, 1.25, bathStoneMat, 0.004);   // Family Bathroom
    addFloorSlab(-12.05, 3.15, -6.15, 6.85, balconyFloorMat, 0);   // Open-Sky SW Balcony!

    // Sunlit Exterior Studio Ghibli Sky Panorama & Distant Garden Meadow outside the Balcony & Windows
    const skyCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(42, 42, 32, 32, 1, true),
      new THREE.MeshBasicMaterial({ map: createSkyBackdropTex(), side: THREE.DoubleSide })
    );
    skyCyl.position.set(0, 6.2, 0);
    worldGroup.add(skyCyl);
    const skyCap = new THREE.Mesh(
      new THREE.CircleGeometry(42.5, 28),
      new THREE.MeshBasicMaterial({ color: 0x4ca8e8, side: THREE.DoubleSide })
    );
    skyCap.rotation.x = Math.PI / 2; skyCap.position.set(0, 22.0, 0);
    worldGroup.add(skyCap);
    const extMeadow = new THREE.Mesh(
      new THREE.CircleGeometry(44, 32),
      new THREE.MeshBasicMaterial({ color: 0x6ea85e })
    );
    extMeadow.rotation.x = -Math.PI / 2; extMeadow.position.set(0, -1.8, 0);
    worldGroup.add(extMeadow);

    // -----------------------------------------------------------------------
    // ARCHITECTURAL WALL, DOORWAY, SCONCE & RAILING HELPERS
    // -----------------------------------------------------------------------
    const WALL_H = 4.45;
    const WALL_T = 0.24;

    function addWall(x1, z1, x2, z2, opts) {
      const cfg = opts || {};
      const h = cfg.height || WALL_H;
      const t = cfg.thickness || WALL_T;
      const dx = x2 - x1, dz = z2 - z1;
      const horiz = Math.abs(dx) >= Math.abs(dz);
      const len = horiz ? Math.abs(dx) : Math.abs(dz);
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const w = horiz ? len : t;
      const d = horiz ? t : len;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cfg.mat || wallMat);
      mesh.position.set(cx, h * 0.5, cz);
      mesh.receiveShadow = true;
      worldGroup.add(mesh);

      if (!cfg.noTrim) {
        const bb = new THREE.Mesh(
          new THREE.BoxGeometry(horiz ? len : t + 0.04, 0.14, horiz ? t + 0.04 : len),
          espressoMat
        );
        bb.position.set(cx, 0.07, cz); worldGroup.add(bb);
      }
      if (!cfg.noCollider) {
        // Exact flush doorway ends (zero length bloat!) for silky-smooth sliding
        addCol(cx, cz, horiz ? w * 0.5 : (t * 0.5 + 0.04), horiz ? (t * 0.5 + 0.04) : d * 0.5);
      }
      if (!cfg.noCamBlock && h >= 2.2 && len >= 1.5) {
        W.camWallBoxes.push(new THREE.Box3(
          new THREE.Vector3(cx - w * 0.5 - 0.04, 0, cz - d * 0.5 - 0.04),
          new THREE.Vector3(cx + w * 0.5 + 0.04, h, cz + d * 0.5 + 0.04)
        ));
      }
      return mesh;
    }

    function addDoorwayFrame(x1, z1, x2, z2, openH) {
      const dh = openH || 2.80;
      const dx = x2 - x1, dz = z2 - z1;
      const horiz = Math.abs(dx) >= Math.abs(dz);
      const len = horiz ? Math.abs(dx) : Math.abs(dz);
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const headerH = WALL_H - dh;
      const hdr = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? len : WALL_T, headerH, horiz ? WALL_T : len),
        wallMat
      );
      hdr.position.set(cx, dh + headerH * 0.5, cz); worldGroup.add(hdr);
      const trimT = WALL_T + 0.06;
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? len + 0.14 : trimT, 0.11, horiz ? trimT : len + 0.14),
        walnutMat
      );
      lintel.position.set(cx, dh + 0.04, cz); worldGroup.add(lintel);
      [0, 1].forEach(side => {
        const jamb = new THREE.Mesh(
          new THREE.BoxGeometry(horiz ? 0.09 : trimT, dh, horiz ? trimT : 0.09),
          walnutMat
        );
        jamb.position.set(side === 0 ? x1 : x2, dh * 0.5, side === 0 ? z1 : z2);
        worldGroup.add(jamb);
      });
    }

    function addWallSconce(x, y, z) {
      const fix = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.10), ironMat);
      fix.position.set(x, y, z); worldGroup.add(fix);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 7, 6), LS.makeEmissiveMat(0xfff4d4, 0xffcc70, 0.95));
      glow.position.set(x, y, z); worldGroup.add(glow);
      if (LS.createGlowSprite) {
        const halo = LS.createGlowSprite(0xffd28a, 1.35);
        halo.position.set(x, y, z); worldGroup.add(halo);
      }
    }

    function addBalconyRailing(x1, z1, x2, z2) {
      const dx = x2 - x1, dz = z2 - z1;
      const horiz = Math.abs(dx) >= Math.abs(dz);
      const len = horiz ? Math.abs(dx) : Math.abs(dz);
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const railH = 1.05;
      const curb = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len : 0.16, 0.14, horiz ? 0.16 : len), extWallMat);
      curb.position.set(cx, 0.07, cz); worldGroup.add(curb);
      [0.20, railH].forEach(ry => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len : 0.05, 0.05, horiz ? 0.05 : len), ironMat);
        bar.position.set(cx, ry, cz); worldGroup.add(bar);
      });
      // Sleek modern glass + dark bronze balcony balustrade
      const gPanel = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len - 0.08 : 0.02, railH - 0.24, horiz ? 0.02 : len - 0.08), glassMat);
      gPanel.position.set(cx, 0.62, cz); worldGroup.add(gPanel);
      const posts = Math.max(3, Math.round(len / 1.1));
      for (let i = 0; i <= posts; i++) {
        const t = i / posts;
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.045, railH - 0.12, 0.045), ironMat);
        p.position.set(x1 + dx * t, 0.12 + (railH - 0.12) * 0.5, z1 + dz * t);
        worldGroup.add(p);
      }
      addCol(cx, cz, horiz ? len * 0.5 : 0.12, horiz ? 0.12 : len * 0.5);
    }

    const portraitLoader = new THREE.TextureLoader();
    function addPortraitFrame(x, y, z, rotY, w, h, imgPath, fallbackTitle, fallbackBg) {
      const fg = new THREE.Group();
      fg.position.set(x, y, z); fg.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), espressoMat);
      fg.add(frame);
      const matB = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.07), creamTrimMat);
      fg.add(matB);
      let artMat;
      if (imgPath) {
        // Warm cream matte until image completes; NPOT-safe LinearFilter prevents black frames on mobile WebGL!
        artMat = new THREE.MeshBasicMaterial({ color: 0xf7efe2 });
        const url = imgPath + (imgPath.indexOf('?') === -1 ? '?v=202604o' : '');
        portraitLoader.load(url, function (tex) {
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.encoding = THREE.sRGBEncoding;
          tex.needsUpdate = true;
          artMat.color.setHex(0xffffff);
          artMat.map = tex;
          artMat.needsUpdate = true;
        });
      } else {
        artMat = new THREE.MeshBasicMaterial({
          map: LS.createSignTexture(fallbackTitle || '✨ Home', {
            bg: fallbackBg || '#f8efe2', border: '#7c4d2e', color: '#3b281c',
            font: 'bold 26px sans-serif', width: 320, height: 220
          })
        });
      }
      const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), artMat);
      art.userData.noBatch = true;
      art.position.z = 0.042; fg.add(art);
      worldGroup.add(fg);
    }

    function addPlant(x, z, kind, scale) {
      if (LS.ghibli && LS.ghibli.buildPaintedPottedPlant) {
        const pt = LS.ghibli.buildPaintedPottedPlant(kind || 'lemon', scale || 0.92);
        pt.position.set(x, 0, z); worldGroup.add(pt);
      } else {
        const pt = createPottedTree(0x5c3721, 0x3b7d48, null);
        pt.position.set(x, 0, z); pt.scale.setScalar(scale || 0.92); worldGroup.add(pt);
      }
    }

    // -----------------------------------------------------------------------
    // OUTER & PARTITION WALLS (EXACT BLUEPRINT SILHOUETTE!)
    // -----------------------------------------------------------------------
    // 1. ENTRY Alcove (North-Center: x -3.6..-0.6, z -8.6..-4.8)
    addWall(-3.6, -8.6, -0.6, -8.6);   // North Entry Door wall
    addWall(-3.6, -8.6, -3.6, -6.2);   // West Entry wall stepping into Living Room
    addWall(-0.6, -8.6, -0.6, -4.8);   // East Entry wall dividing Entry & Kitchen

    // 2. LIVING ROOM Outer Walls (West Wing: x -12.0..-3.6, z -6.2..+3.2)
    addWall(-12.0, -6.2, -3.6, -6.2);  // Living North wall (L-sectional back)
    addWall(-12.0, -6.2, -12.0, 3.2);  // Living West outer wall (L-sectional + Piano!)
    // Living South Balcony Wall (z = +3.2) with WIDE 3.2m OPEN SLIDING GLASS BALCONY DOORS!
    addWall(-12.0, 3.2, -10.8, 3.2);
    addDoorwayFrame(-10.8, 3.2, -7.6, 3.2, 2.95);
    addWall(-7.6, 3.2, -5.8, 3.2);

    // 3. SW OPEN-SKY BALCONY Railings (x -12.0..-6.2, z +3.2..+6.8)
    addBalconyRailing(-12.0, 3.2, -12.0, 6.8);
    addBalconyRailing(-12.0, 6.8, -6.2, 6.8);
    addBalconyRailing(-6.2, 3.2, -6.2, 6.8);

    // 4. TV ROOM Alcove Walls (South-Center-West: x -5.8..+0.6, z +1.8..+8.4)
    addWall(-5.8, 1.8, -5.8, 8.4);     // West TV & Dual Bookshelves wall!
    addWall(-5.8, 8.4, 0.6, 8.4);      // South TV Room window wall
    addWall(0.6, 3.2, 0.6, 8.4);       // East TV Room sofa-back wall!
    // Solid South Dining Wall sealing the gap between TV Room (x=0.6) & Bedroom 2 (x=3.4)!
    addWall(0.6, 3.2, 3.4, 3.2);
    addWallSconce(2.0, 2.35, 3.04);
    // (North side of TV Room is WIDE OPEN into Central Dining & Living Room!)

    // 5. CHEF KITCHEN North Outer Wall (x -0.6..+5.0, z = -7.6)
    addWall(-0.6, -7.6, 5.0, -7.6);
    // Partition wall separating Chef Kitchen & Master Bedroom (x = +5.0, z -8.4..-1.6, sealed flush!)
    addWall(5.0, -8.4, 5.0, -1.6);

    // 6. MASTER BEDROOM + PRIVATE ENSUITE Walls (NE: x +5.0..+13.0, z -8.4..-1.6)
    addWall(5.0, -8.4, 13.0, -8.4);    // Master + Ensuite North outer wall
    addWall(13.0, -8.4, 13.0, -1.6);   // Ensuite East outer wall
    // Master South partition wall (z = -1.6) with wide 2.0m hallway doorway (x +5.2..+7.2)!
    addDoorwayFrame(5.2, -1.6, 7.2, -1.6, 2.75);
    addWall(7.2, -1.6, 13.0, -1.6);
    // Master <-> Ensuite divider (x = +10.8) with open 1.9m doorway (z -3.8..-1.9)!
    addWall(10.8, -8.4, 10.8, -3.8);
    addDoorwayFrame(10.8, -3.8, 10.8, -1.9, 2.70);

    // 7. HALLWAY FAMILY BATHROOM Walls (East-Center: x +7.8..+12.4, z -1.6..+1.2)
    addWall(12.4, -1.6, 12.4, 1.2);    // Bath East outer wall
    addWall(7.8, 1.2, 12.4, 1.2);      // Bath South wall (backs Bedroom 2!)
    // Bath West wall (x = +7.8) with open 1.8m doorway from East Hallway (z -1.0..+0.8)!
    addWall(7.8, -1.6, 7.8, -1.0);
    addDoorwayFrame(7.8, -1.0, 7.8, 0.8, 2.65);

    // 8. BEDROOM 2 — LAILA & SALMA'S TWIN BEDROOM (SE: x +3.4..+12.4, z +1.2..+8.6)
    addWall(3.4, 1.2, 7.8, 1.2);       // North wall separating Hall & Bedroom 2
    addWall(12.4, 1.2, 12.4, 8.6);     // East outer wall
    addWall(3.4, 8.6, 12.4, 8.6);      // South outer wall (sunny bedroom window!)
    // West Bedroom 2 wall (x = +3.4) with wide 1.8m doorway strictly inside Dining Hall (z +1.3..+3.1)!
    addDoorwayFrame(3.4, 1.3, 3.4, 3.1, 2.80);
    addWall(3.4, 3.1, 3.4, 8.6);

    // -----------------------------------------------------------------------
    // CEILINGS (ONLY OVER INTERIOR ROOMS — SW BALCONY IS OPEN TO SUNLIT SKY!)
    // + Warm Recessed Glowing Ceiling Pendants!
    // -----------------------------------------------------------------------
    function addCeiling(x1, z1, x2, z2) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), ceilMat);
      m.rotation.x = Math.PI / 2;
      m.position.set((x1 + x2) * 0.5, WALL_H - 0.02, (z1 + z2) * 0.5);
      worldGroup.add(m);
    }
    addCeiling(-3.6, -8.6, -0.6, -4.8);
    addCeiling(-12.0, -6.2, -3.6, 3.2);
    addCeiling(-3.6, -7.6, 5.0, 3.2);
    addCeiling(-5.8, 1.8, 0.6, 8.4);
    addCeiling(5.0, -8.4, 13.0, -1.6);
    addCeiling(5.0, -1.6, 12.4, 1.2);
    addCeiling(3.4, 1.2, 12.4, 8.6);

    [
      [-7.6, -1.5, 0xffe4b0],  // Living Room
      [-0.1, 0.5, 0xffe2a8],   // Central Dining
      [2.2, -4.5, 0xfff0cc],   // Chef Kitchen Island
      [-2.8, 5.2, 0xffe0a8],   // TV Room
      [8.2, -4.8, 0xffdfb0],   // Master Bedroom
      [8.2, 4.8, 0xffe0cc],    // Bedroom 2 (Laila & Salma)
      [10.2, -0.2, 0xf2fbff]   // Family Bathroom
    ].forEach(lp => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.65, 5), ironMat);
      cord.position.set(lp[0], WALL_H - 0.34, lp[1]); worldGroup.add(cord);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 12), espressoMat);
      shade.position.set(lp[0], WALL_H - 0.68, lp[1]); worldGroup.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), LS.makeEmissiveMat(0xfff7dc, lp[2], 0.94));
      bulb.position.set(lp[0], WALL_H - 0.80, lp[1]); worldGroup.add(bulb);
      if (LS.createGlowSprite) {
        const halo = LS.createGlowSprite(lp[2], 1.5);
        halo.position.set(lp[0], WALL_H - 0.80, lp[1]); worldGroup.add(halo);
      }
    });

    // -----------------------------------------------------------------------
    // 1. ENTRY (North-Center: x -3.6..-0.6, z -8.6..-4.8)
    // Studio Ghibli Charcoal Front Door w/ Warm-Oak Frame, Lever/Deadbolt,
    // Keys & Umbrella, 2-Tier Shoe Rack, Wall Calendar, Peg Rail & Canvas Tote!
    // -----------------------------------------------------------------------
    const AF = LS.aptFurniture;
    if (AF && AF.buildGhibliFrontDoorEntry) {
      const frontEntry = AF.buildGhibliFrontDoorEntry();
      frontEntry.position.set(-2.1, 0, -8.46);
      frontEntry.scale.set(0.94, 1.0, 1.0);
      worldGroup.add(frontEntry);
    }
    addWallSconce(-3.44, 2.05, -7.15);
    W.zones.push({
      id: 'exit_interior',
      label: 'Step Outside to Gated Community 🚪🏡',
      pos: new THREE.Vector3(-2.1, 0, -7.65),
      radius: 1.75
    });

    // -----------------------------------------------------------------------
    // 2. LIVING ROOM (West Wing: x -12.0..-3.6, z -6.2..+3.2)
    // Sculpted Grey L-Sectional Sofa w/ Mom & 3D Dad, Round Oak Coffee Table,
    // Arch Floor Lamp, Vinyl Turntable Stand, Boho Rug w/ Sleeping Ginger Cat,
    // Potted Monstera, Family Portrait Gallery, & Sculpted Upright Walnut Piano!
    // -----------------------------------------------------------------------
    if (AF && AF.buildBalconyKilimRug) {
      const livingRug = AF.buildBalconyKilimRug('terracotta', 4.8, 3.4);
      livingRug.position.set(-7.80, 0, -2.55);
      worldGroup.add(livingRug);
    } else {
      const livingRug = new THREE.Mesh(
        new THREE.PlaneGeometry(5.2, 4.2),
        LS.makeSurfaceMat(LS.createWovenRugTexture('#6e6259', '#4d433c', '#a89684'))
      );
      livingRug.rotation.x = -Math.PI / 2;
      livingRug.position.set(-7.80, 0.014, -2.55);
      livingRug.receiveShadow = true;
      worldGroup.add(livingRug);
    }

    if (AF && AF.buildSculptedGreySectional) {
      worldGroup.add(AF.buildSculptedGreySectional());
    }
    addCol(-8.45, -5.32, 2.75, 0.56);
    addCol(-10.85, -3.20, 0.56, 1.65);

    // Sculpted Round Warm-Oak Coffee Table (Centered on Rug w/ Steaming Coffee Mugs & Open Book!)
    if (AF && AF.buildRoundOakCoffeeTable) {
      const ctG = AF.buildRoundOakCoffeeTable({ radius: 0.68, height: 0.44, mugs: true });
      ctG.position.set(-7.80, 0, -2.55);
      worldGroup.add(ctG);
    }
    [[-0.36, -0.22], [0.34, 0.18]].forEach((m, idx) => {
      const steam = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), LS.makeToonMat(0xffffff, { transparent: true, opacity: 0.44 }));
      steam.position.set(-7.80 + m[0], 0.66, -2.55 + m[1]);
      steam.userData = { baseY: 0.66, phase: idx * 2.1 };
      worldGroup.add(steam); W.coffeeSteams.push(steam);
    });
    W.colliders.push({ type: 'circle', x: -7.80, z: -2.55, r: 0.72 });

    // Curved Arch Floor Lamp beside NE corner of the Living Room Sectional!
    if (AF && AF.buildArchFloorLamp) {
      const lamp = AF.buildArchFloorLamp();
      lamp.position.set(-5.15, 0, -5.45);
      lamp.rotation.y = Math.PI * 0.85;
      worldGroup.add(lamp);
      W.colliders.push({ type: 'circle', x: -5.15, z: -5.45, r: 0.24 });
    }

    // Vintage Wooden Vinyl Turntable Stand + Record Sleeves along the East Living Wall!
    if (AF && AF.buildVinylTurntableStand) {
      const vinylStand = AF.buildVinylTurntableStand();
      vinylStand.position.set(-4.30, 0, -4.45);
      vinylStand.rotation.y = -0.65;
      worldGroup.add(vinylStand);
      W.colliders.push({ type: 'circle', x: -4.30, z: -4.45, r: 0.36 });
    }

    // Round boho rug and sleeping cat removed from Living Room per user request

    // Warm Wall Sconces above Living Room L-Sectional (empty portrait frames removed!)
    addWallSconce(-9.4, 2.25, -6.04);
    addWallSconce(-5.4, 2.25, -6.04);

    // Lush Potted Monstera Plant between L-Sectional & Piano!
    if (AF && AF.buildSculptedHouseplant) {
      const monstera = AF.buildSculptedHouseplant('monstera');
      monstera.position.set(-11.25, 0, -0.35);
      monstera.scale.setScalar(1.15);
      worldGroup.add(monstera);
    }
    W.colliders.push({ type: 'circle', x: -11.25, z: -0.35, r: 0.38 });

    // LAILA'S SCULPTED UPRIGHT WALNUT PIANO + BENCH + SHEET MUSIC + METRONOME!
    if (AF && AF.buildSculptedUprightPiano) {
      const pianoG = AF.buildSculptedUprightPiano();
      pianoG.position.set(-11.30, 0, 1.35);
      pianoG.rotation.y = Math.PI / 2; // Faces East into Living Room!
      worldGroup.add(pianoG);
    }
    addCol(-11.05, 1.35, 0.66, 0.96);
    W.zones.push({
      id: 'home_piano',
      label: "Play Laila's Piano for Mom & Dad 🎹✨",
      pos: new THREE.Vector3(-9.75, 0, 1.35),
      radius: 2.2
    });

    // MOM & 3D DAD SEATED TOGETHER ON THE LIVING ROOM L-SECTIONAL SOFA!
    LS.spawnWorldNPCs(worldGroup, [
      {
        name: 'Mom ☕',
        line: 'Good morning {leader}! Play us a song on the piano, or relax on our sunny balcony! 💛🎹🌿',
        lines: [
          'Good morning {leader}! Play us a song on the piano, or relax on our sunny balcony! 💛🎹🌿',
          'Our new apartment looks so warm and cozy, {leader}! ☀️☕',
          'Grab a healthy snack at the marble kitchen island whenever you want! 🍎💛'
        ],
        pos: new THREE.Vector3(-6.95, 0.0, -4.96),
        baseRot: -0.15,
        seated: true,
        seatedMode: 'sofa_sit',
        char: {
          scale: 1.00,
          portraitStyle: 'mom',
          topColor: 0xeba0ab,
          bottomColor: 0x3d5a80,
          shoeColor: 0x8b4c56,
          longHair: true
        }
      },
      {
        name: 'Dad ☕',
        line: 'Good morning {leader}! Open our Enchanted Bookshelves in the TV Room, or spin the Magic Globe in your bedroom! 🌍📚',
        lines: [
          'Good morning {leader}! Open our Enchanted Bookshelves in the TV Room, or spin the Magic Globe in your bedroom! 🌍📚',
          'Best coffee spot in the house right here on the sectional with Mom, {leader}! ☕☀️',
          'I can\'t wait to hear your next piano recital, {leader}! 🎹💛'
        ],
        pos: new THREE.Vector3(-8.55, 0.0, -5.02),
        baseRot: 0.15,
        seated: true,
        seatedMode: 'sofa_sit',
        char: {
          scale: 1.00,
          portraitStyle: 'dad',
          topColor: 0xf8f6f2,
          bottomColor: 0x2b3a4a,
          shoeColor: 0x4b3426,
          pants: true
        }
      }
    ]);

    // -----------------------------------------------------------------------
    // 3. OPEN-SKY SOUTH-WEST BALCONY (x -12.0..-6.2, z +3.2..+6.8)
    // Open sliding glass doors, 2 Sculpted Wooden Mid-Century Armchairs,
    // Round Oak Bistro Table, Potted Monstera & Variegated Snake Plant!
    // -----------------------------------------------------------------------
    [-10.45, -7.95].forEach(gx => {
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.06), ironMat);
      fTop.position.set(gx, 2.86, 3.24); worldGroup.add(fTop);
      const fBot = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.06), ironMat);
      fBot.position.set(gx, 0.06, 3.24); worldGroup.add(fBot);
      const gPane = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.72, 0.025), glassMat);
      gPane.position.set(gx, 1.46, 3.24); worldGroup.add(gPane);
    });

    if (AF && AF.buildWoodenArmchair) {
      [[-10.15, 5.15, 0.62, 0xe7d8c2], [-8.05, 5.15, -0.62, 0xd8c3a5]].forEach(ch => {
        const arm = AF.buildWoodenArmchair(ch[3]);
        arm.position.set(ch[0], 0, ch[1]);
        arm.rotation.y = ch[2];
        worldGroup.add(arm);
        W.colliders.push({ type: 'circle', x: ch[0], z: ch[1], r: 0.44 });
      });
    }
    if (AF && AF.buildRoundOakCoffeeTable) {
      const balTbl = AF.buildRoundOakCoffeeTable({ radius: 0.42, height: 0.48 });
      balTbl.position.set(-9.10, 0, 5.25);
      worldGroup.add(balTbl);
    }
    W.colliders.push({ type: 'circle', x: -9.10, z: 5.25, r: 0.40 });
    if (AF && AF.buildSculptedHouseplant) {
      const bMon = AF.buildSculptedHouseplant('monstera');
      bMon.position.set(-11.35, 0, 5.75); worldGroup.add(bMon);
      const bSnk = AF.buildSculptedHouseplant('snake');
      bSnk.position.set(-6.85, 0, 5.75); worldGroup.add(bSnk);
    }

    // -----------------------------------------------------------------------
    // 4. TV ROOM ALCOVE (South-Center-West: x -5.8..+0.6, z +1.8..+8.4)
    // Wall-mounted Animated TV + Mid-Century Oak Media Console centered directly
    // opposite the Turquoise-Teal 3-Seat Sofa (z = 5.35), ONE Enchanted Bookshelf
    // w/ Pothos, Glass Coffee Table, Snake Plant & Sunny Window!
    // -----------------------------------------------------------------------
    if (AF && AF.buildBalconyKilimRug) {
      const tvRug = AF.buildBalconyKilimRug('sage', 4.0, 3.8);
      tvRug.position.set(-2.75, 0, 5.35);
      tvRug.rotation.y = Math.PI / 2;
      worldGroup.add(tvRug);
    } else {
      const tvRug = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 3.8),
        LS.makeSurfaceMat(LS.createWovenRugTexture('#8c7f73', '#665b52', '#baa998'))
      );
      tvRug.rotation.x = -Math.PI / 2; tvRug.position.set(-2.75, 0.014, 5.35); worldGroup.add(tvRug);
    }

    const tvC = document.createElement('canvas');
    tvC.width = 256; tvC.height = 160;
    W.tvCanvas = tvC; W.tvCtx = tvC.getContext('2d');
    W.tvScreenMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tvC) });
    if (AF && AF.buildMidCenturyMediaConsole) {
      const tvStand = AF.buildMidCenturyMediaConsole({ tvScreenMat: W.tvScreenMat });
      tvStand.position.set(-5.36, 0, 5.35);
      tvStand.rotation.y = Math.PI / 2;
      worldGroup.add(tvStand);
    }
    addCol(-5.36, 5.35, 0.36, 1.12);
    W.zones.push({
      id: 'home_tv_room',
      label: 'Watch Cozy TV or Play Video Games 📺🎮',
      pos: new THREE.Vector3(-3.8, 0, 5.35),
      radius: 2.2
    });

    // SYMMETRICAL FLANKED STANDALONE WOODEN BOOKSHELVES (North Enchanted + South Clean Standalone!)
    if (AF && AF.buildStandaloneWoodenBookshelf) {
      const bsNorth = AF.buildStandaloneWoodenBookshelf(true, 0);
      bsNorth.position.set(-5.36, 0, 3.45);
      bsNorth.rotation.y = Math.PI / 2;
      worldGroup.add(bsNorth);
      addCol(-5.36, 3.45, 0.28, 0.58);

      const bsSouth = AF.buildStandaloneWoodenBookshelf(false, 3);
      bsSouth.position.set(-5.36, 0, 7.25);
      bsSouth.rotation.y = Math.PI / 2;
      worldGroup.add(bsSouth);
      addCol(-5.36, 7.25, 0.28, 0.58);
    } else if (AF && AF.buildSculptedIndustrialBookshelf) {
      const bsG = AF.buildSculptedIndustrialBookshelf(true);
      bsG.position.set(-5.36, 0, 3.45);
      bsG.rotation.y = Math.PI / 2;
      worldGroup.add(bsG);
      addCol(-5.36, 3.45, 0.28, 0.58);
    }
    if (LS.createGlowSprite) {
      const bHalo = LS.createGlowSprite(0xffd166, 2.0);
      bHalo.position.set(-4.95, 1.38, 3.45); worldGroup.add(bHalo);
    }
    for (let s = 0; s < 5; s++) {
      const st = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.06, 0),
        LS.makeEmissiveMat(s % 2 === 0 ? 0xfff3b0 : 0x93c5fd, s % 2 === 0 ? 0xffd166 : 0x38bdf8, 0.92)
      );
      st.userData = { phase: s * 1.25, bx: -4.92 + (s % 2) * 0.12, bz: 2.95 + s * 0.24 };
      worldGroup.add(st); W.bookshelfStars.push(st);
    }
    W.zones.push({
      id: 'magic_bookshelf',
      label: 'Open Enchanted Storybook Bookshelf (Ancient Egypt & Beyond) 📚✨',
      pos: new THREE.Vector3(-4.15, 0, 3.45),
      radius: 2.2
    });

    // Modern Rounded-Corner Wooden Coffee Table + Colorful Game Controllers centered with TV & Couch!
    if (AF && AF.buildGlassCoffeeTable) {
      const tvCt = AF.buildGlassCoffeeTable();
      tvCt.position.set(-2.75, 0, 5.35);
      worldGroup.add(tvCt);
    }
    [[-2.75, 4.92, 0xff5d8f], [-2.75, 5.78, 0x38bdf8]].forEach(gp => {
      const ctrl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.042, 0.24), LS.makeToonMat(gp[2]));
      ctrl.position.set(gp[0], 0.452, gp[1]); worldGroup.add(ctrl);
    });
    addCol(-2.75, 5.35, 0.46, 0.68);

    // Lush Turquoise-Teal 3-Seat Cozy Sofa w/ Cream Knit Throw facing the Centered TV!
    if (AF && AF.buildMustardCozySofa) {
      const tvSofaG = AF.buildMustardCozySofa('teal');
      tvSofaG.position.set(-0.35, 0, 5.35);
      tvSofaG.rotation.y = -Math.PI / 2;
      worldGroup.add(tvSofaG);
    }
    addCol(-0.35, 5.35, 0.54, 1.48);

    if (AF && AF.buildSculptedHouseplant) {
      const tvSnake = AF.buildSculptedHouseplant('snake');
      tvSnake.position.set(-0.42, 0, 7.65); worldGroup.add(tvSnake);
    }

    // Wide Sunny South Picture Window in TV Room!
    const vistaTex = (LS.aptFurniture && LS.aptFurniture.createGhibliWindowVistaTex)
      ? LS.aptFurniture.createGhibliWindowVistaTex()
      : createWindowVistaTexture();
    if (vistaTex) vistaTex.encoding = THREE.sRGBEncoding;
    const vistaMat = new THREE.MeshBasicMaterial({ map: vistaTex });
    const tvWin = createDetailedWindow(3.3, 1.85, vistaMat, espressoMat, null);
    tvWin.position.set(-2.65, 2.25, 8.24); tvWin.rotation.y = Math.PI; worldGroup.add(tvWin);

    // -----------------------------------------------------------------------
    // 5. OPEN CENTRAL HALLWAY (x -3.6..+3.4, z -1.8..+3.0)
    // Open, uncluttered central floor connecting Entry, Living Room, TV Room,
    // Chef Kitchen, and Laila & Salma's Bedroom (dining table removed!).
    // -----------------------------------------------------------------------

    // -----------------------------------------------------------------------
    // 6. STUDIO GHIBLI CHEF KITCHEN (North-Center-East: x -0.6..+4.9, z -7.6..-1.6)
    // All 11 bespoke sculpted kitchen pieces: Rounded Stainless Fridge w/ Magnets,
    // 4-Burner Stove/Oven w/ Copper Saucepan & Range Hood, Warm-Oak Sink Cabinet
    // w/ Gooseneck Faucet & 3 Potted Herbs, Microwave, Electric Kettle, Retro Cream
    // Coffee Maker, Copper 2-Slot Toaster, Glass Blender, Glass-Front Pantry Hutch,
    // & Warm-Oak Marble Kitchen Island w/ Fruit Bowl & 3 Industrial Bar Stools!
    // -----------------------------------------------------------------------
    const KF = LS.aptFurniture;
    if (KF && KF.buildKitchenFridge) {
      // 1) NW Corner: Rounded Stainless Fridge / Freezer w/ 3 Pastel Sticky-Notes & Magnets
      const fridge = KF.buildKitchenFridge();
      fridge.position.set(0.06, 0, -6.98);
      worldGroup.add(fridge);

      // 2) North Wall Left: Stainless 4-Burner Stove / Oven w/ Simmering Red-Copper Saucepan + Range Hood!
      const stove = KF.buildKitchenStoveOven();
      stove.position.set(1.06, 0, -7.02);
      worldGroup.add(stove);
      const hood = KF.buildRangeHood();
      hood.position.set(1.06, 2.02, -7.12);
      worldGroup.add(hood);

      // 3) North Wall Center: Warm-Oak Paneled Sink Base Cabinet w/ Marble Top, Faucet & 3 Potted Herbs!
      const sinkCab = KF.buildKitchenSinkCabinet();
      sinkCab.position.set(2.48, 0, -7.02);
      worldGroup.add(sinkCab);

      // 4) North-East Counter + Stainless Microwave & Brushed Stainless Electric Kettle!
      const neCounter = KF.buildKitchenCounterUnit(1.38, 0.78);
      neCounter.position.set(4.14, 0, -7.02);
      worldGroup.add(neCounter);

      const microwave = KF.buildMicrowave();
      microwave.position.set(3.84, 0.90, -7.06);
      worldGroup.add(microwave);

      const kettle = KF.buildElectricKettle();
      kettle.position.set(4.48, 0.90, -7.00);
      kettle.rotation.y = -0.38;
      worldGroup.add(kettle);

      // Sculpted Warm-Oak Shaker Upper Wall Cabinets + Warm Golden Under-Cabinet LED Glow!
      if (KF.buildSculptedUpperCabinets) {
        const upCab = KF.buildSculptedUpperCabinets(3.26, 4);
        upCab.position.set(3.20, 2.46, -7.24);
        worldGroup.add(upCab);
      }

      // 5) West Return Warm-Oak Counter (facing East!) w/ Retro Coffee Maker, Copper Toaster & Glass Blender!
      const westCounter = KF.buildKitchenCounterUnit(1.52, 0.72);
      westCounter.position.set(-0.06, 0, -5.66);
      westCounter.rotation.y = Math.PI / 2;
      worldGroup.add(westCounter);

      const coffeeMaker = KF.buildCoffeeMaker();
      coffeeMaker.position.set(-0.08, 0.90, -6.14);
      coffeeMaker.rotation.y = Math.PI / 2;
      worldGroup.add(coffeeMaker);

      const toaster = KF.buildCopperToaster();
      toaster.position.set(-0.04, 0.90, -5.62);
      toaster.rotation.y = Math.PI / 2;
      worldGroup.add(toaster);

      const blender = KF.buildBlender();
      blender.position.set(-0.06, 0.90, -5.14);
      blender.rotation.y = Math.PI / 2;
      worldGroup.add(blender);

      // 6) East Pantry Wall: Warm-Oak Glass-Front Pantry Hutch stocked w/ Jars, Canisters & Woven Baskets!
      const pantryHutch = KF.buildGlassPantryHutch();
      pantryHutch.position.set(4.56, 0, -5.30);
      pantryHutch.rotation.y = -Math.PI / 2;
      worldGroup.add(pantryHutch);

      // 7) Center Kitchen: Warm-Oak Paneled Marble Kitchen Island w/ Ceramic Fruit Bowl & Single Counter Stool!
      const island = KF.buildKitchenIsland();
      island.position.set(2.22, 0, -3.82);
      worldGroup.add(island);

      const stool = KF.buildIndustrialBarStool();
      stool.position.set(2.22, 0, -3.14);
      worldGroup.add(stool);
    }

    // Kitchen colliders (wide, smooth wrap-around walkways around all 4 sides of the Island!)
    addCol(2.22, -7.02, 2.66, 0.44);   // North Kitchen Wall (Fridge + Stove + Sink + NE Counter)
    addCol(-0.06, -5.66, 0.40, 0.78);  // West Return Appliance Counter
    addCol(4.56, -5.30, 0.30, 0.64);   // East Glass-Front Pantry Hutch
    addCol(2.22, -3.82, 1.13, 0.56);   // Kitchen Island (clean unobstructed 4-sided walkways)
    addCol(2.22, -3.14, 0.24, 0.24);   // Single Counter Stool in front of Island (no stool behind)
    W.zones.push({
      id: 'home_kitchen_snack',
      label: 'Grab a Healthy Snack at the Kitchen Island 🍎🫐',
      pos: new THREE.Vector3(2.22, 0, -2.35),
      radius: 2.40
    });

    // -----------------------------------------------------------------------
    // 7. PARENTS' MASTER BEDROOM + PRIVATE ENSUITE (NE: x +5.0..+13.0, z -8.4..-1.6)
    // Earthy Ghibli Parents' Suite: Walnut & Olive-Sage Master Bed, 2 Nightstands
    // w/ Lamps, Open-Center Oak Wardrobe w/ Hanging Clothes & Ivy, 6-Drawer Credenza
    // Dresser, Tall Vanity Chest w/ Tilt Mirror & Macrame, Leaning Floor Mirror &
    // Blanket Basket, Reading Armchair + Stump Side Table, Kilim Rug w/ Sleeping Cat,
    // Potted Rubber Plant, & Private Sculpted Ensuite Bathroom!
    // -----------------------------------------------------------------------
    if (AF && AF.buildParentsKilimRugWithCat) {
      const kilimCat = AF.buildParentsKilimRugWithCat();
      kilimCat.position.set(7.95, 0, -4.35);
      worldGroup.add(kilimCat);
    }

    if (AF && AF.buildSculptedMasterBed) {
      const mbG = AF.buildSculptedMasterBed();
      mbG.position.set(7.95, 0, -6.92);
      worldGroup.add(mbG);
    }
    addCol(7.95, -6.92, 1.15, 1.15);

    // Two Sculpted Walnut Nightstands w/ Lathe-Turned Ceramic Lamps flanking Master Bed!
    [6.30, 9.60].forEach(nx => {
      if (AF && AF.buildSculptedNightstandWithLamp) {
        const ns = AF.buildSculptedNightstandWithLamp(false);
        ns.position.set(nx, 0, -7.86);
        worldGroup.add(ns);
      }
      addCol(nx, -7.86, 0.34, 0.30);
    });

    // NW Corner Lush Potted Rubber Plant!
    if (AF && AF.buildRubberPlant) {
      const rub = AF.buildRubberPlant();
      rub.position.set(5.48, 0, -7.84);
      worldGroup.add(rub);
    }

    // West Wall: Open-Center Oak Sliding Wardrobe w/ Hanging Clothes & Cascading Ivy!
    if (AF && AF.buildParentsWardrobe) {
      const pWard = AF.buildParentsWardrobe();
      pWard.position.set(5.46, 0, -5.65);
      pWard.rotation.y = Math.PI / 2;
      worldGroup.add(pWard);
      addCol(5.46, -5.65, 0.34, 0.96);
    }

    // West Reading Corner (clear of South hallway doorway!): Wooden Armchair + Tree-Stump Side Table!
    if (AF && AF.buildParentsReadingNook) {
      const nook = AF.buildParentsReadingNook();
      nook.position.set(5.68, 0, -3.55);
      nook.rotation.y = Math.PI * 0.42;
      worldGroup.add(nook);
      W.colliders.push({ type: 'circle', x: 5.75, z: -3.55, r: 0.52 });
    }

    // East Wall (North of Ensuite Doorway): Tall 4-Drawer Vanity Chest w/ Tilt Mirror, Perfumes & Macrame!
    if (AF && AF.buildParentsVanityChest) {
      const vChest = AF.buildParentsVanityChest();
      vChest.position.set(10.36, 0, -5.55);
      vChest.rotation.y = -Math.PI / 2;
      worldGroup.add(vChest);
      addCol(10.36, -5.55, 0.30, 0.58);
    }

    // South Wall: Wide 6-Drawer Mid-Century Walnut Credenza Dresser w/ Books & Dried-Branch Vase!
    if (AF && AF.buildParentsCredenzaDresser) {
      const cred = AF.buildParentsCredenzaDresser();
      cred.position.set(8.35, 0, -2.06);
      cred.rotation.y = Math.PI;
      worldGroup.add(cred);
      addCol(8.35, -2.06, 0.86, 0.30);
    }

    // Leaning floor mirror and woven basket removed per user request

    // Private ENSUITE Bathroom (x +10.8..+13.0, z -8.4..-1.6) — All Sculpted!
    if (AF && AF.buildSculptedBathroomVanity) {
      const enVan = AF.buildSculptedBathroomVanity(1.48, false);
      enVan.position.set(12.56, 0, -4.45);
      enVan.rotation.y = -Math.PI / 2;
      worldGroup.add(enVan);
    }
    if (AF && AF.buildSculptedToilet) {
      const enToilet = AF.buildSculptedToilet();
      enToilet.position.set(12.52, 0, -2.55);
      enToilet.rotation.y = -Math.PI / 2;
      worldGroup.add(enToilet);
    }
    if (AF && AF.buildWalkInShowerUnit) {
      const enShower = AF.buildWalkInShowerUnit(1.38);
      enShower.position.set(12.05, 0, -6.15);
      worldGroup.add(enShower);
    }
    addCol(12.52, -4.45, 0.36, 0.78);

    // -----------------------------------------------------------------------
    // 8. HALLWAY FAMILY BATHROOM (East-Center: x +7.8..+12.4, z -1.6..+1.2)
    // Sculpted Double-Sink Marble Vanity, Brass Mirror, Toilet & Walk-In Shower!
    // -----------------------------------------------------------------------
    if (AF && AF.buildSculptedBathroomVanity) {
      const fbVan = AF.buildSculptedBathroomVanity(1.68, true);
      fbVan.position.set(9.45, 0, -1.16);
      worldGroup.add(fbVan);
    }
    if (AF && AF.buildSculptedToilet) {
      const fbToilet = AF.buildSculptedToilet();
      fbToilet.position.set(11.82, 0, 0.45);
      fbToilet.rotation.y = -Math.PI / 2;
      worldGroup.add(fbToilet);
    }
    if (AF && AF.buildWalkInShowerUnit) {
      const fbShower = AF.buildWalkInShowerUnit(1.42);
      fbShower.position.set(10.85, 0, -0.75);
      fbShower.rotation.y = Math.PI / 2;
      worldGroup.add(fbShower);
    }
    addCol(9.45, -1.16, 0.84, 0.34);

    // -----------------------------------------------------------------------
    // 9. BEDROOM 2 — LAILA & SALMA'S TWIN BEDROOM (SE: x +3.4..+12.4, z +1.2..+8.6)
    //  - One Two-Tone Natural Oak & Taupe-Grey Wardrobe (North Wall, away from door)
    //  - Salma's Slatted-Headboard Oak Twin Bed w/ Patchwork Quilt & Plush Bunny!
    //  - Laila's Colorful Floral Oak Platform Bed (closest to East wall!)
    //  - Sculpted Nightstand w/ Ceramic Lamp between Twin Beds
    //  - One Hairpin-Leg Laptop Study Desk & Tufted Cushioned Oak Chair (West Wall)
    //  - Colorful Botanical Medallion Carpet (no rainbow!), Toy Cubby & Magic Globe!
    // -----------------------------------------------------------------------
    const F = LS.aptFurniture;

    // Colorful Hand-Woven Botanical Medallion Bedroom Carpet (no rainbow!)
    const b2Rug = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 3.4),
      LS.makeSurfaceMat(
        (F && F.createColorfulSistersCarpetTex)
          ? F.createColorfulSistersCarpetTex()
          : LS.createWovenRugTexture('#3c989e', '#d86d80', '#e8ba58')
      )
    );
    b2Rug.rotation.x = -Math.PI / 2;
    b2Rug.position.set(8.45, 0.015, 5.25);
    b2Rug.receiveShadow = true;
    worldGroup.add(b2Rug);

    // ONE TWO-TONE NATURAL OAK & TAUPE-GREY WARDROBE (North Wall, away from doorway!)
    if (F && F.buildTwoToneWardrobe) {
      const ward = F.buildTwoToneWardrobe(true);
      ward.position.set(6.35, 0, 1.66);
      worldGroup.add(ward);
      addCol(6.35, 1.66, 0.58, 0.36);
    }

    // SALMA'S SLATTED OAK TWIN BED (Patchwork Quilt, Fringed Throw & Plush Bunny!)
    if (F && F.buildSalmaSlattedBed) {
      const salmaBed = F.buildSalmaSlattedBed();
      salmaBed.position.set(8.92, 0, 2.66);
      worldGroup.add(salmaBed);
      addCol(8.92, 2.66, 0.72, 1.10);
    }

    // LAILA'S COLORFUL FLORAL OAK TWIN BED (Closest to East Wall!)
    if (F && F.buildLailaPlatformBed) {
      const lailaBed = F.buildLailaPlatformBed();
      lailaBed.position.set(11.30, 0, 2.66);
      worldGroup.add(lailaBed);
      addCol(11.30, 2.66, 0.72, 1.10);
    }

    // Sculpted Warm Oak Nightstand + Lathe-Turned Ceramic Lamp right between Laila & Salma's Twin Beds!
    if (F && F.buildSculptedNightstandWithLamp) {
      const bNs = F.buildSculptedNightstandWithLamp(true);
      bNs.position.set(10.12, 0, 1.98);
      worldGroup.add(bNs);
    }
    addCol(10.12, 1.98, 0.30, 0.28);

    // CLEAN STANDALONE WOODEN BOOKSHELF + ONE HAIRPIN-LEG LAPTOP STUDY DESK (West Wall, Bedroom 2!)
    if (F && F.buildStandaloneWoodenBookshelf) {
      const b2Shelf = F.buildStandaloneWoodenBookshelf(false, 4);
      b2Shelf.position.set(3.72, 0, 4.18);
      b2Shelf.rotation.y = Math.PI / 2;
      worldGroup.add(b2Shelf);
      addCol(3.72, 4.18, 0.24, 0.58);
    }
    if (F && F.buildHairpinLaptopDesk) {
      const lapDesk = F.buildHairpinLaptopDesk();
      lapDesk.position.set(4.02, 0, 6.05);
      lapDesk.rotation.y = Math.PI / 2;
      worldGroup.add(lapDesk);
      addCol(4.24, 6.05, 0.68, 0.80);
    }

    // Sunny South Bedroom 2 Picture Window + Soft Pleated Linen Curtains! (empty portrait frames removed!)
    const b2Win = createDetailedWindow(2.65, 1.75, vistaMat, espressoMat, null);
    b2Win.position.set(6.65, 2.25, 8.44); b2Win.rotation.y = Math.PI; worldGroup.add(b2Win);
    if (F && F.buildPleatedCurtains) {
      const curtains = F.buildPleatedCurtains(2.65, 3.05, 0xd8c3a8);
      curtains.position.set(6.65, 1.65, 8.26);
      worldGroup.add(curtains);
    }

    // SCULPTED OAK TOY CUBBY SHELF & STICKER ALBUM (South-East Bedroom 2 Wall!)
    if (F && F.buildSculptedToyCubby) {
      const toyCubby = F.buildSculptedToyCubby();
      toyCubby.position.set(10.85, 0, 8.12);
      toyCubby.rotation.y = Math.PI;
      worldGroup.add(toyCubby);
    }
    addCol(10.85, 8.12, 1.08, 0.30);
    W.zones.push({
      id: 'toy_shelf_view',
      label: 'View Toy Shelf & Sticker Album 🎁',
      pos: new THREE.Vector3(10.85, 0, 6.95),
      radius: 2.0
    });

    // GLOWING SPINNING 3D MAGIC WORLD GLOBE tucked neatly against the East wall!
    const globeStandG = new THREE.Group();
    globeStandG.position.set(11.72, 0, 5.50);
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.46, 0.12, 18), espressoMat);
    pedBase.position.y = 0.06; globeStandG.add(pedBase);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.78, 16), walnutMat);
    pedestal.position.y = 0.47; pedestal.castShadow = true; globeStandG.add(pedestal);
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.036, 8, 28), LS.makeEmissiveMat(0xf5c542, 0xffd166, 0.62));
    brassRing.position.y = 1.40; brassRing.rotation.z = 0.35; globeStandG.add(brassRing);
    const eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.02, 6, 28), LS.makeEmissiveMat(0x72efdd, 0x72efdd, 0.68));
    eqRing.position.y = 1.40; eqRing.rotation.x = Math.PI / 2 - 0.25; globeStandG.add(eqRing);
    for (let i = 0; i < 4; i++) {
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), LS.makeEmissiveMat(0xfff3b0, 0xffd166, 0.9));
      st.userData = { angle: (i / 4) * Math.PI * 2 };
      globeStandG.add(st); W.globeStars.push(st);
    }
    const gc = document.createElement('canvas');
    gc.width = 256; gc.height = 128;
    const gctx = gc.getContext('2d');
    gctx.fillStyle = '#2d9cdb'; gctx.fillRect(0, 0, 256, 128);
    gctx.fillStyle = '#6fcf97';
    [[52, 46, 26, 18], [68, 84, 16, 22], [134, 42, 24, 18], [142, 78, 18, 22], [198, 48, 28, 22], [208, 92, 16, 12]].forEach(b => {
      gctx.beginPath(); gctx.ellipse(b[0], b[1], b[2], b[3], 0.2, 0, Math.PI * 2); gctx.fill();
    });
    gctx.fillStyle = 'rgba(255,255,255,0.65)';
    gctx.fillRect(0, 0, 256, 10); gctx.fillRect(0, 118, 256, 10);
    const globeTex = new THREE.CanvasTexture(gc);
    globeTex.encoding = THREE.sRGBEncoding;
    const globeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 20, 14),
      LS.makeEmissiveMat(0xffffff, 0x56cfe1, 0.34)
    );
    globeMesh.material.map = globeTex;
    globeMesh.position.y = 1.40;
    globeStandG.add(globeMesh);
    if (LS.createGlowSprite) {
      const gHalo = LS.createGlowSprite(0x72efdd, 1.95);
      gHalo.position.y = 1.40; globeStandG.add(gHalo);
    }
    worldGroup.add(globeStandG);
    W.magicGlobe = globeMesh;
    W.globeRing = brassRing;
    W.colliders.push({ type: 'circle', x: 11.72, z: 5.50, r: 0.44 });
    W.zones.push({
      id: 'magic_globe',
      label: 'Spin the Magic World Globe 🌍✨',
      pos: new THREE.Vector3(10.65, 0, 5.50),
      radius: 2.1
    });

    // -----------------------------------------------------------------------
    // ZONE LABELS, ANIMATION LOOP & OFFICIAL BLUEPRINT MINIMAP
    // -----------------------------------------------------------------------
    W.getZoneLabel = function (x, z) {
      if (x < -6.1 && z > 3.2) return 'Sunlit Balcony 🌿☀️';
      if (x >= -3.6 && x <= -0.6 && z < -4.8) return 'Apartment Entry 🚪';
      if (x < -3.6 && z <= 3.2) return 'Living Room & Piano 🎹☕';
      if (x >= -5.8 && x <= 0.6 && z >= 2.2) return 'TV Room & Enchanted Bookshelves 📺📚';
      if (x >= -0.6 && x <= 5.0 && z < -1.6) return 'Chef Kitchen & Marble Island 🍎🫐';
      if (x >= 10.8 && z < -1.6) return 'Master Ensuite 🛁';
      if (x >= 5.0 && z < -1.6) return "Mom & Dad's Master Bedroom 🛏️";
      if (x >= 7.8 && z >= -1.6 && z <= 1.2) return 'Family Bathroom 🛁';
      if (x >= 3.4 && z >= 1.2) return "Laila & Salma's Bedroom 🌍";
      return 'Open-Plan Dining Room 🍽️';
    };

    W.update = function (dt, elapsed) {
      if (W.magicGlobe) {
        W.magicGlobe.rotation.y = elapsed * 0.65;
        W.magicGlobe.position.y = 1.46 + Math.sin(elapsed * 2.2) * 0.05;
      }
      if (W.globeRing) W.globeRing.rotation.y = -elapsed * 0.45;
      W.globeStars.forEach((st, i) => {
        const a = elapsed * 1.15 + st.userData.angle;
        st.position.set(Math.cos(a) * 0.80, 1.46 + Math.sin(a * 2 + i) * 0.20, Math.sin(a) * 0.80);
        st.rotation.y = elapsed * 2.2;
      });
      if (W.bookshelfStars) {
        W.bookshelfStars.forEach((st, i) => {
          const u = st.userData;
          const cyc = (elapsed * 0.45 + u.phase) % 1.0;
          st.position.set(u.bx, 0.72 + cyc * 1.65, u.bz + Math.sin(elapsed * 1.8 + i) * 0.12);
          st.rotation.y = elapsed * 2.5 + i;
          st.scale.setScalar(0.55 + Math.sin(cyc * Math.PI) * 0.65);
        });
      }
      W.coffeeSteams.forEach(st => {
        const t = (elapsed * 0.55 + st.userData.phase) % 1.0;
        st.position.y = st.userData.baseY + t * 0.48;
        st.scale.setScalar(0.7 + t * 0.85);
        st.material.opacity = (1 - t) * 0.42;
      });
      if (W.tvCtx && W.tvScreenMat && Math.floor(elapsed * 12) !== W._lastTvFrame) {
        W._lastTvFrame = Math.floor(elapsed * 12);
        const ctx = W.tvCtx;
        const grad = ctx.createLinearGradient(0, 0, 0, 160);
        grad.addColorStop(0, '#38a3e8'); grad.addColorStop(0.68, '#a8e4ff'); grad.addColorStop(1, '#6ec46b');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 160);
        ctx.fillStyle = '#53a653';
        ctx.beginPath(); ctx.ellipse(75, 162, 110, 44, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(205, 166, 95, 38, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fffdf5';
        const cx = ((elapsed * 24) % 310) - 30;
        ctx.beginPath(); ctx.arc(cx, 50, 22, 0, Math.PI * 2); ctx.arc(cx + 22, 44, 26, 0, Math.PI * 2); ctx.arc(cx + 44, 52, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 26px sans-serif';
        ctx.fillText('⭐', 114, 110 + Math.sin(elapsed * 5) * 14);
        W.tvScreenMat.map.needsUpdate = true;
      }
    };

    W.drawMiniMap = function (ctx, Wpx, Hpx, toX, toY) {
      ctx.fillStyle = '#1f2d3d'; ctx.fillRect(0, 0, Wpx, Hpx);
      // Blueprint rooms
      const rooms = [
        [-3.6, -8.6, -0.6, -4.8, '#e8d7c0'],  // Entry
        [-12.0, -6.2, -3.6, 3.2, '#f5e4cd'],  // Living Room
        [-12.0, 3.2, -6.2, 6.8, '#cfe8c7'],   // SW Balcony
        [-5.8, 1.8, 0.6, 8.4, '#e9decb'],     // TV Room
        [-3.6, -7.6, 5.0, 3.2, '#f2e0c4'],    // Kitchen + Dining
        [5.0, -8.4, 10.8, -1.6, '#f3d8be'],   // Master Bedroom
        [10.8, -8.4, 13.0, -1.6, '#d9ebf5'],  // Ensuite
        [5.0, -1.6, 7.8, 1.2, '#eedbc0'],     // East Hall
        [7.8, -1.6, 12.4, 1.2, '#d9ebf5'],    // Family Bath
        [3.4, 1.2, 12.4, 8.6, '#fde2eb']      // Bedroom 2 (Sisters!)
      ];
      rooms.forEach(r => {
        ctx.fillStyle = r[4];
        ctx.fillRect(toX(r[0]), toY(r[1]), toX(r[2]) - toX(r[0]), toY(r[3]) - toY(r[1]));
        ctx.strokeStyle = '#5c3721'; ctx.lineWidth = 1.1;
        ctx.strokeRect(toX(r[0]), toY(r[1]), toX(r[2]) - toX(r[0]), toY(r[3]) - toY(r[1]));
      });
      ctx.fillStyle = '#2d1e14'; ctx.font = 'bold 6.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ENTRY', toX(-2.1), toY(-6.6));
      ctx.fillText('LIVING 🎹', toX(-7.8), toY(-1.5));
      ctx.fillText('BALCONY', toX(-9.1), toY(5.2));
      ctx.fillText('TV 📚', toX(-2.6), toY(5.4));
      ctx.fillText('KITCHEN', toX(2.2), toY(-4.6));
      ctx.fillText('DINING', toX(0.2), toY(0.6));
      ctx.fillText('MASTER', toX(7.9), toY(-5.0));
      ctx.fillText('BATH', toX(10.1), toY(0.1));
      ctx.fillText('BED 2 🌍', toX(7.9), toY(5.2));
    };

    return W;
  }

  LS.registerWorld('home_neighborhood', { build: buildHomeNeighborhood });
  LS.registerWorld('home_apartment', { build: buildHomeApartment });
})(window.LailaSalma);

