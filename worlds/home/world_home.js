window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  function safeRun(name, fn) {
    try { fn(); } catch (e) { console.error('[Home:' + name + ']', e); }
  }

  // Helper: Detailed Ghibli Wooden Park Bench (wood-grain slats, backrest, cast-iron armrests & ink outlines!)
  function createParkBench(woodHex, ironHex) {
    const g = new THREE.Group();
    const woodTex = (LS.ghibli && LS.ghibli.getPaintedTex) ? LS.ghibli.getPaintedTex('woodFloor', 1.4, 0.5) : null;
    const wood = LS.makeToonMat(woodHex || 0xb67b4d, woodTex ? { map: woodTex } : {});
    const iron = LS.makeToonMat(ironHex || 0x2c363f);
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

  // Helper: Detailed Ghibli Window with Mullions, Sill & Slatted Shutters
  function createDetailedWindow(w, h, winMat, frameMat, shutterHex) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.16), frameMat);
    g.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.19), winMat);
    g.add(glass);
    // Cross mullions
    const mV = new THREE.Mesh(new THREE.BoxGeometry(0.07, h + 0.04, 0.22), frameMat);
    g.add(mV);
    const mH = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.07, 0.22), frameMat);
    mH.position.y = 0.08; g.add(mH);
    // Sill ledge
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.42, 0.12, 0.34), frameMat);
    sill.position.set(0, -h * 0.5 - 0.12, 0.08); g.add(sill);
    // Wooden shutters on both sides
    if (shutterHex) {
      const shMat = LS.makeToonMat(shutterHex);
      const sw = Math.min(0.55, w * 0.34);
      [-1, 1].forEach(side => {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(sw, h + 0.1, 0.08), shMat);
        sh.position.set(side * (w * 0.5 + sw * 0.5 + 0.14), 0, 0.06);
        g.add(sh);
      });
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
      const sidewalkMat = LS.makeToonMat(0xeae0cc);
      const curbMat = LS.makeToonMat(0xcbbda4);
      const stripeMat = LS.makeToonMat(0xfffaf0);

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
      const stoneMat = LS.makeToonMat(0xebe3d5);
      const trimStone = LS.makeToonMat(0xd5c8b4);
      const brassMat = LS.makeToonMat(0xd4a359);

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

      const creamMat = LS.makeToonMat(0xffffff, { map: LS.createPlasterTexture('#fbf1df') });
      const stoneBaseMat = LS.makeToonMat(0xd9ccb8);
      const peachTrim = LS.makeToonMat(0xe8a87c);
      const terraRoof = LS.makeToonMat(0xffffff, { map: LS.createRoofTileTexture('#c25a3c') });
      const woodMat = LS.makeToonMat(0x6e472b);
      const railMat = LS.makeToonMat(0x32404d);
      const winMat = LS.makeEmissiveMat(0x9bd3f2, 0xffe4a0, 0.34);
      const ivyMat = LS.makeToonMat(0x3f8f47);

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

      // Warm terracotta cornice bands between stories
      [3.8, 7.6, 11.4].forEach(y => {
        const band = new THREE.Mesh(new THREE.BoxGeometry(20.3, 0.36, 12.2), peachTrim);
        band.position.y = y; g.add(band);
      });

      // Sloped terracotta roof + Chimney + Two Cute Dormer Windows!
      const roof = new THREE.Mesh(new THREE.ConeGeometry(15.0, 3.4, 4), terraRoof);
      roof.position.y = 13.1; roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1.0, 0.72);
      roof.castShadow = true; g.add(roof);

      const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.4, 1.15), LS.makeToonMat(0xb85842));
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

      // Cozy Archway Lobby Entrance, Stone Steps, Striped Teal/Cream Awning & Brass Wall Sconces
      const steps = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 1.6), stoneBaseMat);
      steps.position.set(0, 0.11, 6.4); steps.receiveShadow = true; g.add(steps);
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

      const wallMat = LS.makeToonMat(0xffffff, { map: LS.createPlasterTexture('#f7ead4') });
      const brickMat = LS.makeToonMat(0xb85842);
      const roofMat = LS.makeToonMat(0xffffff, { map: LS.createRoofTileTexture('#3f5c78') });
      const winMat = LS.makeEmissiveMat(0x9bd3f2, 0xffe8b0, 0.34);
      const trimMat = LS.makeToonMat(0xfffaf0);
      const brassMat = LS.makeToonMat(0xe9c46a);

      // Paved School Courtyard Pad
      const yard = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.06, 8.2), LS.makeToonMat(0xe5dbc8));
      yard.position.set(0, 0.03, 7.5); yard.receiveShadow = true; g.add(yard);

      const body = new THREE.Mesh(new THREE.BoxGeometry(15.4, 7.0, 9.4), wallMat);
      body.position.y = 3.5; body.castShadow = true; body.receiveShadow = true; g.add(body);

      const baseBrick = new THREE.Mesh(new THREE.BoxGeometry(15.7, 1.5, 9.7), brickMat);
      baseBrick.position.y = 0.75; g.add(baseBrick);

      const cornice = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.34, 10.0), trimMat);
      cornice.position.y = 7.0; g.add(cornice);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(12.0, 3.0, 4), roofMat);
      roof.position.y = 8.5; roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1.0, 0.72);
      roof.castShadow = true; g.add(roof);

      // School Clock & Open Brass Bell Tower!
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 2.8), wallMat);
      tower.position.set(0, 9.6, 2.1); tower.castShadow = true; g.add(tower);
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

      // Classical Entrance Portico (Steps + White Columns + Triangular Pediment!)
      const pSteps = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.32, 2.0), LS.makeToonMat(0xd6cbb8));
      pSteps.position.set(0, 0.16, 5.5); g.add(pSteps);
      [-1.9, 1.9].forEach(cx => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 3.3, 10), trimMat);
        col.position.set(cx, 1.9, 6.15); col.castShadow = true; g.add(col);
      });
      const pRoof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.32, 2.1), trimMat);
      pRoof.position.set(0, 3.65, 5.65); pRoof.castShadow = true; g.add(pRoof);

      const door = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.75, 0.24), LS.makeToonMat(0x2e6f5e));
      door.position.set(0, 1.55, 4.74); g.add(door);

      [-4.9, 4.9].forEach(wx => {
        [2.45, 5.15].forEach(wy => {
          const dw = createDetailedWindow(2.3, 1.45, winMat, trimMat, 0x3f5c78);
          dw.position.set(wx, wy, 4.74); g.add(dw);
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

      const wallMat = LS.makeToonMat(0xffffff, { map: LS.createPlasterTexture('#fdf1dc') });
      const stoneMat = LS.makeToonMat(0xd6c3aa);
      const roofMat = LS.makeToonMat(0xffffff, { map: LS.createRoofTileTexture('#b85236') });
      const woodMat = LS.makeToonMat(0x5e3a22);
      const winMat = LS.makeEmissiveMat(0xffe7b2, 0xffc663, 0.62);
      const vineMat = LS.makeToonMat(0x3f8f47);
      const bougMat = LS.makeToonMat(0xe65282);

      // Sunlit Garden Stone Terrace & Entry Path!
      const patioPad = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.08, 7.6), LS.makeToonMat(0xdfd0b8));
      patioPad.position.set(0, 0.04, 7.2); patioPad.receiveShadow = true; g.add(patioPad);

      const body = new THREE.Mesh(new THREE.BoxGeometry(12.8, 5.8, 8.8), wallMat);
      body.position.y = 2.9; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const base = new THREE.Mesh(new THREE.BoxGeometry(13.1, 1.15, 9.1), stoneMat);
      base.position.y = 0.58; g.add(base);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(9.9, 2.6, 4), roofMat);
      roof.position.y = 7.05; roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1.0, 0.76);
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

      // Warm glowing shuttered home windows & inviting mahogany front door
      [-3.8, 3.8].forEach(wx => {
        const dw = createDetailedWindow(2.5, 1.85, winMat, woodMat, 0x2a9d8f);
        dw.position.set(wx, 2.15, 4.46); g.add(dw);
      });
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.65, 0.24), woodMat);
      door.position.set(0, 1.34, 4.46); g.add(door);
      const doorWin = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.28), winMat);
      doorWin.position.set(0, 1.90, 4.48); g.add(doorWin);
      const brassKnob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 7, 6), LS.makeToonMat(0xe9c46a));
      brassKnob.position.set(0.68, 1.25, 4.62); g.add(brassKnob);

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
      const wallMat = LS.makeToonMat(0xebe2d3);
      const capMat = LS.makeToonMat(0xc46b4b);
      const ironMat = LS.makeToonMat(0x2d3748);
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
      const boothWin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 3.32), LS.makeEmissiveMat(0xa8e0ff, 0xffe4a0, 0.42));
      boothWin.position.set(9.4, 1.95, 34.2); worldGroup.add(boothWin);
      const boothWinS = new THREE.Mesh(new THREE.BoxGeometry(3.52, 1.2, 2.2), LS.makeEmissiveMat(0xa8e0ff, 0xffe4a0, 0.42));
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
      function addNeighborVilla(x, z, rotY, wallHex, roofHex, shutterHex) {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.rotation.y = rotY;
        const body = new THREE.Mesh(new THREE.BoxGeometry(10.8, 7.4, 7.8), LS.makeToonMat(0xffffff, { map: LS.createPlasterTexture(wallHex) }));
        body.position.y = 3.7; body.castShadow = true; body.receiveShadow = true; g.add(body);
        const trim = LS.makeToonMat(0xfffaf0);
        const band = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.28, 8.1), trim);
        band.position.y = 3.8; g.add(band);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 2.4, 4), LS.makeToonMat(0xffffff, { map: LS.createRoofTileTexture(roofHex) }));
        roof.position.y = 8.6; roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1, 0.78); roof.castShadow = true; g.add(roof);
        const chim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.6, 0.8), LS.makeToonMat(0xb85842));
        chim.position.set(2.6, 8.9, -1.0); g.add(chim);

        const winMat = LS.makeEmissiveMat(0x9bd3f2, 0xffe4a0, 0.30);
        [-2.9, 2.9].forEach(wx => {
          [2.15, 5.4].forEach(wy => {
            const dw = createDetailedWindow(1.85, 1.35, winMat, trim, shutterHex || 0x4a6b5d);
            dw.position.set(wx, wy, 3.92); g.add(dw);
          });
        });
        // Cozy front porch doorway + awning + potted tree
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.35, 0.2), LS.makeToonMat(0x7a4e2d));
        door.position.set(0, 1.18, 3.92); g.add(door);
        const porch = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.25), LS.makeToonMat(roofHex));
        porch.position.set(0, 2.65, 4.45); porch.rotation.x = 0.2; g.add(porch);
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

      // Cute low wooden picket fence framing North, East & South sides of playground!
      const fenceMat = LS.makeToonMat(0xfff7e8);
      for (let fx = 17.2; fx <= 31.8; fx += 1.2) {
        const pN = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.08), fenceMat);
        pN.position.set(fx, 0.38, 12.4); worldGroup.add(pN);
        const pS = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.08), fenceMat);
        pS.position.set(fx, 0.38, 23.6); worldGroup.add(pS);
      }
      const railN = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.08, 0.08), fenceMat);
      railN.position.set(24.5, 0.52, 12.4); worldGroup.add(railN);
      const railS = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.08, 0.08), fenceMat);
      railS.position.set(24.5, 0.52, 23.6); worldGroup.add(railS);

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
  // 2. LAILA & SALMA'S 6-ROOM + SUNLIT BALCONY 3D APARTMENT (home_apartment)
  //    Faithful Studio Ghibli × BotW Sunlit Architectural Reconstruction!
  //    South-Center: Entryway Foyer | South-West: Family Bathroom
  //    Center: Sunlit Living Room (Sofa, Family Gallery, Bookshelf, Piano, TV, Mom & Dad)
  //    North: Walkable Sunlit Potted-Plant Balcony (Open Sky!) & Kitchen Terrace
  //    East: Kitchen & Cozy Dining Room (4-Seat Table, White Stove, Washer Nook)
  //    West: Laila & Salma's Twin Bedroom (2 Patchwork Beds, Window Desk, Toys, Magic Globe)
  //    North-West: Mom & Dad's Master Bedroom (Double Bed, Armoire, Sunny Window)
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

    // Procedural floor & quilt textures for crisp room-by-room identity
    function createTileFloorTex(c1, c2, grout, repX, repY) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = grout; ctx.fillRect(0, 0, 256, 256);
      const sz = 64;
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? c1 : c2;
          ctx.fillRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
          // Subtle painterly tile sheen
          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.fillRect(col * sz + 4, r * sz + 4, sz - 10, 8);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX, repY);
      tex.anisotropy = LS.maxAnisotropy || 4;
      return tex;
    }

    function createPatchworkQuiltTex(palette) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      const cols = 4, rows = 4;
      const pw = 256 / cols, ph = 256 / rows;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          ctx.fillStyle = palette[(r * 3 + col) % palette.length];
          ctx.fillRect(col * pw, r * ph, pw, ph);
          ctx.strokeStyle = 'rgba(255,250,240,0.55)';
          ctx.lineWidth = 3;
          ctx.strokeRect(col * pw + 3, r * ph + 3, pw - 6, ph - 6);
          // Tiny stitched diamond center
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.beginPath();
          ctx.arc(col * pw + pw * 0.5, r * ph + ph * 0.5, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = LS.maxAnisotropy || 4;
      return tex;
    }

    function createBalconySkyBackdropTex() {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 512;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#4ca8e8');
      g.addColorStop(0.45, '#9edaf8');
      g.addColorStop(0.72, '#fff0c7');
      g.addColorStop(0.84, '#d9e8b8');
      g.addColorStop(1, '#79ae68');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
      // Big layered sunlit Studio Ghibli cumulus clouds
      ctx.fillStyle = 'rgba(255,253,246,0.94)';
      [[140, 140, 56], [202, 118, 76], [270, 142, 54],
       [510, 120, 62], [580, 98, 86], [656, 124, 60],
       [830, 152, 52], [890, 134, 68], [948, 154, 48]].forEach(cl => {
        ctx.beginPath(); ctx.arc(cl[0], cl[1], cl[2], 0, Math.PI * 2); ctx.fill();
      });
      // Soft atmospheric distant ridges
      ctx.fillStyle = '#9ec494';
      ctx.beginPath(); ctx.ellipse(240, 415, 360, 88, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(790, 422, 390, 95, 0, 0, Math.PI * 2); ctx.fill();
      // Foreground warm sunlit neighborhood trees & terracotta villas
      ctx.fillStyle = '#6da65f';
      ctx.beginPath(); ctx.ellipse(260, 470, 340, 85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a9452';
      ctx.beginPath(); ctx.ellipse(760, 476, 380, 92, 0, 0, Math.PI * 2); ctx.fill();
      [[175, 376, 68, 52], [305, 384, 56, 44], [665, 372, 78, 56], [815, 382, 64, 48]].forEach(b => {
        ctx.fillStyle = '#f5dfc0'; ctx.fillRect(b[0], b[1], b[2], b[3]);
        ctx.fillStyle = '#d36f4a'; ctx.fillRect(b[0] - 4, b[1] - 10, b[2] + 8, 12);
      });
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = LS.maxAnisotropy || 4;
      return tex;
    }

    // Shared Studio Ghibli Architectural Materials (Rich Warm Contrast!)
    const wallTex = (LS.ghibli && LS.ghibli.getPaintedTex)
      ? LS.ghibli.getPaintedTex('plaster', 2.8, 1.4)
      : LS.createPlasterTexture('#fbf0dc');
    const wallMat = LS.makeToonMat(0xfff1db, { map: wallTex });
    const extStuccoMat = LS.makeToonMat(0xead2b2, { map: wallTex });
    const wainscotMat = LS.makeToonMat(0xead2b2);
    const bathTileWallMat = LS.makeSurfaceMat(createTileFloorTex('#f7f4ec', '#ece6da', '#c8bfb0', 3, 2));
    const oakMat = LS.makeToonMat(0x84532e);
    const darkOakMat = LS.makeToonMat(0x54321c);
    const warmWoodMat = LS.makeToonMat(0xa66f40);
    const creamTrimMat = LS.makeToonMat(0xfff6e8);
    const ironMat = LS.makeToonMat(0x2f3439);
    const brassMat = LS.makeToonMat(0xe5bd5b);
    const steelMat = LS.makeToonMat(0xb8c4cf);
    const ceilMat = LS.makeToonMat(0xfff8eb);
    const woodFloorTex = (LS.ghibli && LS.ghibli.getPaintedTex)
      ? LS.ghibli.getPaintedTex('woodFloor', 4.5, 4.0)
      : LS.createCedarPlankTexture();

    // -----------------------------------------------------------------------
    // FLOOR SLABS BY ROOM (Warm Honey Wood, Cream Tiles, Ivory Bath Tiles, Terracotta Balcony)
    // -----------------------------------------------------------------------
    function addFloorSlab(x1, z1, x2, z2, mat, y) {
      const w = x2 - x1, d = z2 - z1;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set((x1 + x2) * 0.5, y || 0, (z1 + z2) * 0.5);
      m.receiveShadow = true;
      worldGroup.add(m);
      return m;
    }

    const warmTileMat = LS.makeSurfaceMat(createTileFloorTex('#f6e6cf', '#eedbc0', '#cfb898', 4.5, 3.8));
    const kitchenTileMat = LS.makeSurfaceMat(createTileFloorTex('#f5e6d0', '#ecd8bc', '#ccb392', 3.4, 4.6));
    const bathTileMat = LS.makeSurfaceMat(createTileFloorTex('#faf7f0', '#e8e2d7', '#bfb6a6', 3.2, 3.2));
    const balconyTileMat = LS.makeSurfaceMat(createTileFloorTex('#dfae82', '#d49d6e', '#a97952', 4.2, 2.2));
    const bedroomWoodMat = LS.makeSurfaceMat(woodFloorTex, { color: 0xf7d8ad });

    // Living Room floor (warm sunlit cream tiles)
    addFloorSlab(-4.45, -3.45, 4.65, 3.45, warmTileMat, 0);
    // Entryway Foyer floor
    addFloorSlab(0.15, 3.40, 4.65, 7.85, warmTileMat, 0);
    // Tiled Family Bathroom floor
    addFloorSlab(-4.45, 3.40, -0.15, 7.85, bathTileMat, 0.004);
    // Kitchen & Dining floor
    addFloorSlab(4.60, -3.45, 11.05, 5.65, kitchenTileMat, 0);
    // Laila & Salma's Twin Bedroom floor (warm honey wood planks!)
    addFloorSlab(-11.05, -0.65, -4.40, 5.85, bedroomWoodMat, 0);
    // Mom & Dad's Master Bedroom floor (warm honey wood planks!)
    addFloorSlab(-11.05, -7.45, -4.40, -0.60, bedroomWoodMat, 0);
    // Walkable North Sunlit Balcony & Kitchen Terrace floor (terracotta tiles!)
    addFloorSlab(-4.45, -7.45, 4.65, -3.40, balconyTileMat, 0);
    addFloorSlab(4.60, -7.05, 11.05, -3.40, balconyTileMat, 0);

    // Sunlit Exterior Sky & Neighborhood Panorama outside the Open-Sky Balconies!
    const skyBgMat = new THREE.MeshBasicMaterial({ map: createBalconySkyBackdropTex(), side: THREE.DoubleSide });
    const skyCyl = new THREE.Mesh(new THREE.CylinderGeometry(38, 38, 28, 32, 1, true), skyBgMat);
    skyCyl.position.set(0, 8.5, -3.5);
    worldGroup.add(skyCyl);
    const skyCap = new THREE.Mesh(new THREE.CircleGeometry(38.5, 28), new THREE.MeshBasicMaterial({ color: 0x58b4ec, side: THREE.DoubleSide }));
    skyCap.rotation.x = Math.PI / 2; skyCap.position.set(0, 22.5, -3.5);
    worldGroup.add(skyCap);

    // -----------------------------------------------------------------------
    // ARCHITECTURAL WALL & DOORWAY BUILDER (With Physics + Camera Wall Clamping!)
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
      const cx = (x1 + x2) * 0.5;
      const cz = (z1 + z2) * 0.5;
      const w = horiz ? len : t;
      const d = horiz ? t : len;

      const mat = cfg.mat || wallMat;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(cx, h * 0.5, cz);
      mesh.receiveShadow = true;
      worldGroup.add(mesh);

      if (!cfg.noTrim) {
        const bbW = horiz ? len : t + 0.04;
        const bbD = horiz ? t + 0.04 : len;
        const bb = new THREE.Mesh(new THREE.BoxGeometry(bbW, 0.16, bbD), creamTrimMat);
        bb.position.set(cx, 0.08, cz); worldGroup.add(bb);
        if (h >= 4.0) {
          const cr = new THREE.Mesh(new THREE.BoxGeometry(bbW, 0.14, bbD), creamTrimMat);
          cr.position.set(cx, h - 0.07, cz); worldGroup.add(cr);
        }
      }

      if (!cfg.noCollider) {
        addCol(cx, cz, horiz ? w * 0.5 : (t * 0.5 + 0.04), horiz ? (t * 0.5 + 0.04) : d * 0.5);
      }
      if (!cfg.noCamBlock && h >= 2.2 && len >= 1.35) {
        W.camWallBoxes.push(new THREE.Box3(
          new THREE.Vector3(cx - w * 0.5 - 0.04, 0, cz - d * 0.5 - 0.04),
          new THREE.Vector3(cx + w * 0.5 + 0.04, h, cz + d * 0.5 + 0.04)
        ));
      }
      return mesh;
    }

    // Framed Wood Doorway Lintel & Jambs (Clean walkable archway opening!)
    function addDoorwayFrame(x1, z1, x2, z2, openH) {
      const dh = openH || 2.75;
      const dx = x2 - x1, dz = z2 - z1;
      const horiz = Math.abs(dx) >= Math.abs(dz);
      const len = horiz ? Math.abs(dx) : Math.abs(dz);
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const headerH = WALL_H - dh;
      // Wall header above doorway
      const hdr = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? len : WALL_T, headerH, horiz ? WALL_T : len),
        wallMat
      );
      hdr.position.set(cx, dh + headerH * 0.5, cz);
      worldGroup.add(hdr);
      // Warm wood lintel & jamb trim
      const trimT = WALL_T + 0.06;
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? len + 0.14 : trimT, 0.12, horiz ? trimT : len + 0.14),
        oakMat
      );
      lintel.position.set(cx, dh + 0.04, cz); worldGroup.add(lintel);
      [0, 1].forEach(side => {
        const jx = side === 0 ? x1 : x2;
        const jz = side === 0 ? z1 : z2;
        const jamb = new THREE.Mesh(
          new THREE.BoxGeometry(horiz ? 0.10 : trimT, dh, horiz ? trimT : 0.10),
          oakMat
        );
        jamb.position.set(jx, dh * 0.5, jz); worldGroup.add(jamb);
      });
    }

    // Ornate Dark Wrought-Iron Balcony Railing (Matching the reference illustration!)
    function addBalconyRailing(x1, z1, x2, z2) {
      const dx = x2 - x1, dz = z2 - z1;
      const horiz = Math.abs(dx) >= Math.abs(dz);
      const len = horiz ? Math.abs(dx) : Math.abs(dz);
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const railH = 1.08;

      // Low stucco curb base
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? len : 0.18, 0.18, horiz ? 0.18 : len),
        extStuccoMat
      );
      curb.position.set(cx, 0.09, cz); worldGroup.add(curb);

      // Top & bottom iron bars
      [0.24, railH].forEach(ry => {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(horiz ? len : 0.06, 0.055, horiz ? 0.06 : len),
          ironMat
        );
        bar.position.set(cx, ry, cz); worldGroup.add(bar);
      });
      // Vertical iron balusters + decorative scroll rings!
      const count = Math.max(4, Math.round(len / 0.28));
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const px = x1 + dx * t;
        const pz = z1 + dz * t;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, railH - 0.18, 6), ironMat);
        post.position.set(px, 0.18 + (railH - 0.18) * 0.5, pz);
        worldGroup.add(post);
        if (i < count && i % 2 === 0) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 6, 12), ironMat);
          ring.position.set(px + (dx / count) * 0.5, 0.64, pz + (dz / count) * 0.5);
          if (!horiz) ring.rotation.y = Math.PI / 2;
          worldGroup.add(ring);
        }
      }
      addCol(cx, cz, (horiz ? len * 0.5 : 0.15) + 0.10, (horiz ? 0.15 : len * 0.5) + 0.10);
    }

    // Real Framed Studio Ghibli Family Portraits Loader!
    const portraitLoader = new THREE.TextureLoader();
    function addPortraitFrame(x, y, z, rotY, w, h, imgPath, fallbackTitle, fallbackBg) {
      const fg = new THREE.Group();
      fg.position.set(x, y, z);
      fg.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), darkOakMat);
      fg.add(frame);
      const matBoard = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.07), creamTrimMat);
      fg.add(matBoard);
      let artMat;
      if (imgPath) {
        const tex = portraitLoader.load(imgPath);
        tex.anisotropy = LS.maxAnisotropy || 4;
        artMat = new THREE.MeshBasicMaterial({ map: tex });
      } else {
        artMat = new THREE.MeshBasicMaterial({
          map: LS.createSignTexture(fallbackTitle || '✨ Home', {
            bg: fallbackBg || '#fff4e0', border: '#c98a5b', color: '#3b281c',
            font: 'bold 26px sans-serif', width: 320, height: 220
          })
        });
      }
      const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), artMat);
      art.position.z = 0.042;
      fg.add(art);
      worldGroup.add(fg);
    }

    // -----------------------------------------------------------------------
    // BUILD ALL OUTER & INTERIOR PARTITION WALLS (EXACT STEPPED FLOORPLAN!)
    // -----------------------------------------------------------------------
    // 1. Master Bedroom Outer Walls (NW: x -11.0..-4.4, z -7.4..-0.6)
    addWall(-11.0, -7.4, -4.4, -7.4);               // North wall (with sunny window)
    addWall(-11.0, -7.4, -11.0, 5.8);               // Full West outer wall (Master + Sisters' Bedroom)
    addWall(-4.4, -7.4, -4.4, -3.4, { mat: extStuccoMat }); // East Master wall facing Sunlit Balcony!

    // 2. Partition between Master Bedroom & Sisters' Bedroom (z = -0.6, wide 2.0m doorway at x -6.5..-4.5!)
    addWall(-11.0, -0.6, -6.5, -0.6);
    addDoorwayFrame(-6.5, -0.6, -4.5, -0.6, 2.75);

    // 3. Laila & Salma's Twin Bedroom Outer South Wall (z = +5.8, x -11.0..-4.4)
    addWall(-11.0, 5.8, -4.4, 5.8);

    // 4. West Living Room Partition Wall (x = -4.4, z -3.4..+3.4)
    // Solid sofa & family gallery wall (-3.4..+0.6), wide 2.4m bedroom archway (+0.6..+3.0), stub (+3.0..+3.4)
    addWall(-4.4, -3.4, -4.4, 0.6);
    addDoorwayFrame(-4.4, 0.6, -4.4, 3.0, 2.85);
    addWall(-4.4, 3.0, -4.4, 3.4);

    // 5. Tiled Family Bathroom Walls (x -4.4..-0.2, z +3.4..+7.8)
    addWall(-4.4, 3.4, -4.4, 7.8);                  // Bathroom West outer wall
    addWall(-4.4, 7.8, -0.2, 7.8);                  // Bathroom South outer wall
    addWall(-0.2, 3.4, -0.2, 7.8);                  // Wall between Bathroom & Entryway Foyer
    // Bathroom North wall (doorway at x -3.8..-2.0, solid TV wall at x -2.0..-0.2)
    addWall(-4.4, 3.4, -3.8, 3.4);
    addDoorwayFrame(-3.8, 3.4, -2.0, 3.4, 2.65);
    addWall(-2.0, 3.4, 0.2, 3.4);

    // 6. Entryway Foyer Walls (x +0.2..+4.6, z +3.4..+7.8)
    addWall(0.2, 3.4, 0.2, 7.8);                    // Foyer West wall (adjacent to Bathroom)
    addWall(0.2, 7.8, 4.6, 7.8);                    // Foyer South outer wall (Front Entry Door!)
    addWall(4.6, 3.4, 4.6, 7.8);                    // Foyer East wall (Coat hooks & Shoe rack!)
    // Foyer North wall (solid TV wall segment +0.2..+1.5, wide 2.3m Foyer archway +1.5..+3.8, stub +3.8..+4.6)
    addWall(0.2, 3.4, 1.5, 3.4);
    addDoorwayFrame(1.5, 3.4, 3.8, 3.4, 2.85);
    addWall(3.8, 3.4, 4.6, 3.4);

    // 7. Living Room North Balcony Wall (z = -3.4) with WIDE OPEN DOUBLE FRENCH GLASS DOORS!
    addWall(-4.4, -3.4, -1.7, -3.4);                // Left of French doors
    addDoorwayFrame(-1.7, -3.4, 1.3, -3.4, 3.05);   // 3.0m wide sunlit Balcony French Doors opening!
    addWall(1.3, -3.4, 4.6, -3.4);                  // Right of French doors (Laila's Piano sits here!)

    // 8. East Living / Kitchen Divider Wall (x = +4.6, z -3.4..+3.4)
    // Solid tall Bookshelf wall (-3.4..+1.2), wide 2.2m open Kitchen/Dining archway (+1.2..+3.4)!
    addWall(4.6, -3.4, 4.6, 1.2);
    addDoorwayFrame(4.6, 1.2, 4.6, 3.4, 2.95);

    // 9. Kitchen & Dining Outer Walls (x +4.6..+11.0, z -3.4..+5.6)
    addWall(11.0, -3.4, 11.0, 5.6);                 // East Kitchen outer wall
    addWall(4.6, 5.6, 11.0, 5.6);                   // South Kitchen outer wall
    // North Kitchen Wall (z = -3.4) with open glass doorway to Kitchen Terrace (x +6.2..+8.0)!
    addWall(4.6, -3.4, 6.2, -3.4);
    addDoorwayFrame(6.2, -3.4, 8.0, -3.4, 2.85);
    addWall(8.0, -3.4, 11.0, -3.4);

    // 10. Open-Sky Balcony & Kitchen Terrace Wrought-Iron Railings!
    addBalconyRailing(-4.35, -7.25, 4.6, -7.25);    // Living Balcony North railing
    addBalconyRailing(4.6, -7.25, 4.6, -3.45);      // Low divider railing between Main Balcony & Kitchen Terrace
    addBalconyRailing(4.6, -6.85, 10.9, -6.85);     // Kitchen Terrace North railing
    addBalconyRailing(10.9, -6.85, 10.9, -3.45);    // Kitchen Terrace East railing

    // -----------------------------------------------------------------------
    // CEILINGS (ONLY OVER INTERIOR ROOMS — BALCONIES ARE OPEN TO SUNLIT SKY!)
    // + Warm Exposed Oak Ceiling Beams & Glowing Pendant Lamps!
    // -----------------------------------------------------------------------
    function addCeilingSlab(x1, z1, x2, z2) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), ceilMat);
      m.rotation.x = Math.PI / 2;
      m.position.set((x1 + x2) * 0.5, WALL_H - 0.02, (z1 + z2) * 0.5);
      worldGroup.add(m);
    }
    addCeilingSlab(-11.0, -7.4, -4.4, 5.8);  // West Wing (Master + Sisters' Bedroom)
    addCeilingSlab(-4.4, -3.4, 4.6, 7.8);    // Center (Living Room + Bathroom + Foyer)
    addCeilingSlab(4.6, -3.4, 11.0, 5.6);    // East Wing (Kitchen & Dining)

    // Warm Ceiling Beams in Living Room & Kitchen
    [-2.4, 0.2, 2.8].forEach(bx => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 6.8), oakMat);
      beam.position.set(bx, WALL_H - 0.12, 0); worldGroup.add(beam);
    });

    // Warm Glowing Studio Ghibli Pendant Lamps across every room!
    [
      [0.0, -0.4, 0xffe4b0],   // Living Room center
      [7.4, 0.8, 0xffe0a3],    // Kitchen & Dining
      [2.4, 5.6, 0xffe6b8],    // Entryway Foyer
      [-2.3, 5.5, 0xf2fbff],   // Family Bathroom
      [-7.7, 2.5, 0xffd9e8],   // Sisters' Twin Bedroom
      [-7.7, -4.2, 0xffe0b2]   // Master Bedroom
    ].forEach(lp => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 5), darkOakMat);
      cord.position.set(lp[0], WALL_H - 0.38, lp[1]); worldGroup.add(cord);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.24, 12), creamTrimMat);
      shade.position.set(lp[0], WALL_H - 0.76, lp[1]); worldGroup.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), LS.makeEmissiveMat(0xfff7dc, lp[2], 0.92));
      bulb.position.set(lp[0], WALL_H - 0.88, lp[1]); worldGroup.add(bulb);
      if (LS.createGlowSprite) {
        const halo = LS.createGlowSprite(lp[2], 1.45);
        halo.position.set(lp[0], WALL_H - 0.88, lp[1]); worldGroup.add(halo);
      }
    });

    // -----------------------------------------------------------------------
    // ROOM 1: ENTRYWAY FOYER (South-Center: x +0.2..+4.6, z +3.4..+7.8)
    // Wooden front door, coat hooks with hanging jackets, wooden shoe rack,
    // Laila & Salma's mint-green & burgundy school backpacks, woven foyer rug!
    // -----------------------------------------------------------------------
    const foyerRug = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.1),
      LS.makeSurfaceMat(LS.createWovenRugTexture('#e6d2b5', '#a66d47', '#d9a45b'))
    );
    foyerRug.rotation.x = -Math.PI / 2; foyerRug.position.set(2.35, 0.014, 5.65); worldGroup.add(foyerRug);

    // Warm Paneled Wooden Front Entry Door (South Foyer Wall)
    const fDoor = new THREE.Mesh(new THREE.BoxGeometry(1.68, 2.52, 0.16), darkOakMat);
    fDoor.position.set(2.4, 1.26, 7.64); worldGroup.add(fDoor);
    const fDoorInset1 = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.92, 0.18), oakMat);
    fDoorInset1.position.set(2.4, 1.84, 7.64); worldGroup.add(fDoorInset1);
    const fDoorInset2 = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.82, 0.18), oakMat);
    fDoorInset2.position.set(2.4, 0.72, 7.64); worldGroup.add(fDoorInset2);
    const fKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), brassMat);
    fKnob.position.set(3.04, 1.18, 7.52); worldGroup.add(fKnob);
    const exitMat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.035, 0.95), LS.makeToonMat(0x2a9d8f));
    exitMat.position.set(2.4, 0.018, 7.05); worldGroup.add(exitMat);
    W.zones.push({
      id: 'exit_interior',
      label: 'Step Outside to Gated Community 🚪🏡',
      pos: new THREE.Vector3(2.4, 0, 6.95),
      radius: 1.8
    });

    // Wall Coat Rack with 3 Hanging Jackets (Blue, Warm Tan & Coral) on East Foyer Wall!
    const coatBoard = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 1.95), darkOakMat);
    coatBoard.position.set(4.44, 1.92, 5.55); worldGroup.add(coatBoard);
    [[5.0, 0x456b8a], [5.55, 0xc79253], [6.1, 0xc8645c]].forEach(ct => {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), brassMat);
      peg.rotation.z = Math.PI / 2; peg.position.set(4.36, 1.92, ct[0]); worldGroup.add(peg);
      const jacket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.78, 0.36), LS.makeToonMat(ct[1]));
      jacket.position.set(4.30, 1.48, ct[0]); jacket.castShadow = true; worldGroup.add(jacket);
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.12, 7, 6), LS.makeToonMat(ct[1]));
      hood.position.set(4.32, 1.88, ct[0]); worldGroup.add(hood);
    });

    // Low Wooden Shoe Rack lined with colorful family shoes beneath the coats!
    const shoeRack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 1.88), oakMat);
    shoeRack.position.set(4.22, 0.22, 5.55); shoeRack.castShadow = true; worldGroup.add(shoeRack);
    const shoeShelfTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 1.92), darkOakMat);
    shoeShelfTop.position.set(4.22, 0.46, 5.55); worldGroup.add(shoeShelfTop);
    const shoeCols = [0x3d5a80, 0xe07a5f, 0x2a9d8f, 0xff8fab, 0x6b4c35];
    for (let s = 0; s < 5; s++) {
      const sz = 4.82 + s * 0.36;
      [-0.08, 0.08].forEach(off => {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.11), LS.makeToonMat(shoeCols[s]));
        sh.position.set(4.14, 0.54, sz + off); worldGroup.add(sh);
      });
    }
    addCol(4.22, 5.55, 0.34, 1.0);

    // Laila & Salma's Mint-Green & Burgundy School Backpacks right by the entryway!
    function addBackpack(x, z, rotY, bodyHex, pocketHex) {
      const bp = new THREE.Group();
      bp.position.set(x, 0, z); bp.rotation.y = rotY;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.24), LS.makeToonMat(bodyHex));
      body.position.y = 0.24; body.castShadow = true; bp.add(body);
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.36, 8), LS.makeToonMat(bodyHex));
      topCap.rotation.z = Math.PI / 2; topCap.position.y = 0.46; bp.add(topCap);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.20, 0.08), LS.makeToonMat(pocketHex));
      pocket.position.set(0, 0.16, 0.14); bp.add(pocket);
      worldGroup.add(bp);
    }
    addBackpack(0.78, 6.72, 0.55, 0x68b89a, 0xfff3d6);   // Mint-green kids' backpack!
    addBackpack(3.88, 6.86, -0.65, 0x8f3f52, 0xf4c27a);  // Burgundy kids' backpack!

    // Entryway Mirror & Small Key Shelf on West Foyer Wall
    const fMirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 0.72), darkOakMat);
    fMirrorFrame.position.set(0.36, 1.95, 5.25); worldGroup.add(fMirrorFrame);
    const fMirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.98, 0.56), LS.makeToonMat(0xdff4ff));
    fMirrorGlass.position.set(0.37, 1.95, 5.25); worldGroup.add(fMirrorGlass);
    const keyShelf = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, 0.92), oakMat);
    keyShelf.position.set(0.52, 0.36, 5.25); worldGroup.add(keyShelf);
    addCol(0.52, 5.25, 0.25, 0.5);

    // -----------------------------------------------------------------------
    // ROOM 2: CENTRAL SUNLIT LIVING ROOM (x -4.4..+4.6, z -3.4..+3.4)
    // Dark charcoal tufted sofa, Family Portrait Gallery, Burgundy Persian Rug,
    // Coffee table + Mom & Dad, Enchanted Tall Bookshelf w/ Baskets, Piano, TV,
    // Open Double French Glass Doors + Draped Linen Curtains + Golden Sunbeams!
    // -----------------------------------------------------------------------
    // Rich Ornate Burgundy-Terracotta Persian Rug in Living Room center!
    const livingRugTex = (LS.ghibli && LS.ghibli.getPaintedTex)
      ? LS.ghibli.getPaintedTex('wovenRug', 1, 1)
      : LS.createWovenRugTexture('#b54a4a', '#7c2d2d', '#e9c46a');
    const livingRug = new THREE.Mesh(
      new THREE.PlaneGeometry(4.5, 3.6),
      LS.makeSurfaceMat(livingRugTex, { color: 0xf4c8be })
    );
    livingRug.rotation.x = -Math.PI / 2;
    livingRug.position.set(-1.1, 0.015, -1.0);
    livingRug.receiveShadow = true;
    worldGroup.add(livingRug);

    // PLUSH DARK CHARCOAL-BROWN TUFTED SOFA against West Wall (x = -3.6, z = -1.25, facing East!)
    const sofaG = new THREE.Group();
    sofaG.position.set(-3.62, 0, -1.25);
    const sofaDarkMat = LS.makeToonMat(0x3b322f);
    const sofaCushMat = LS.makeToonMat(0x4b403c);
    // Tapered dark oak sofa feet
    [[-0.45, -1.32], [0.45, -1.32], [-0.45, 1.32], [0.45, 1.32]].forEach(fp => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.18, 7), darkOakMat);
      leg.position.set(fp[0], 0.09, fp[1]); sofaG.add(leg);
    });
    // Base frame + 3 thick tufted seat cushions
    const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 2.86), sofaDarkMat);
    sBase.position.set(0, 0.26, 0); sBase.castShadow = true; sofaG.add(sBase);
    [-0.86, 0, 0.86].forEach(cz => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.84), sofaCushMat);
      seat.position.set(0.06, 0.44, cz); seat.castShadow = true; sofaG.add(seat);
      const backC = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.84), sofaCushMat);
      backC.position.set(-0.34, 0.82, cz); backC.rotation.z = 0.08; sofaG.add(backC);
    });
    const sBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.86, 2.86), sofaDarkMat);
    sBack.position.set(-0.46, 0.72, 0); sBack.castShadow = true; sofaG.add(sBack);
    [-1.40, 1.40].forEach(az => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 0.22), sofaDarkMat);
      arm.position.set(0, 0.54, az); arm.castShadow = true; sofaG.add(arm);
      const armRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.06, 10), sofaDarkMat);
      armRoll.rotation.z = Math.PI / 2; armRoll.position.set(0, 0.82, az); sofaG.add(armRoll);
    });
    // Cozy warm throw pillows & folded terracotta-cream blanket on sofa corner!
    [[-1.12, 0xd97d65], [-0.25, 0xf2d08c], [1.08, 0xe8dfd1]].forEach(pl => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.36), LS.makeToonMat(pl[1]));
      pil.position.set(-0.18, 0.68, pl[0]); pil.rotation.z = -0.22; sofaG.add(pil);
    });
    const throwBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.34, 0.54), LS.makeToonMat(0xc96f4d));
    throwBlanket.position.set(0.18, 0.52, 1.24); sofaG.add(throwBlanket);
    worldGroup.add(sofaG);
    addCol(-3.62, -1.25, 0.54, 1.44);

    // Side Table + Warm Glowing Table Lamp beside Sofa (NW corner of Living Room)
    const sideTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.64, 12), oakMat);
    sideTbl.position.set(-3.75, 0.32, -3.0); sideTbl.castShadow = true; worldGroup.add(sideTbl);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.30, 10), LS.makeToonMat(0xd99b66));
    lampBase.position.set(-3.75, 0.78, -3.0); worldGroup.add(lampBase);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 12), LS.makeEmissiveMat(0xfff5dc, 0xffd680, 0.72));
    lampShade.position.set(-3.75, 1.05, -3.0); worldGroup.add(lampShade);
    W.colliders.push({ type: 'circle', x: -3.75, z: -3.0, r: 0.34 });

    // REAL FRAMED STUDIO GHIBLI FAMILY PORTRAIT GALLERY WALL ABOVE SOFA!
    addPortraitFrame(-4.24, 2.38, -1.25, Math.PI / 2, 0.88, 1.04, 'assets/ghibli_showcase/portraits/laila_card.jpg');
    addPortraitFrame(-4.24, 2.52, -2.28, Math.PI / 2, 0.62, 0.74, 'assets/ghibli_showcase/portraits/salma_card.jpg');
    addPortraitFrame(-4.24, 2.52, -0.22, Math.PI / 2, 0.62, 0.74, 'assets/ghibli_showcase/portraits/mom_card.jpg');
    addPortraitFrame(-4.24, 1.66, -2.28, Math.PI / 2, 0.56, 0.64, 'assets/ghibli_showcase/portraits/dad_card.jpg');
    addPortraitFrame(-4.24, 1.66, -0.22, Math.PI / 2, 0.56, 0.64, 'assets/ghibli_showcase/portraits/gedo_mahmoud_card.jpg');

    // WOODEN COFFEE TABLE centered on Burgundy Rug (Teapot, Steaming Mugs, Tray & Books!)
    const ctG = new THREE.Group();
    ctG.position.set(-1.15, 0, -1.25);
    const ctTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 1.46), warmWoodMat);
    ctTop.position.y = 0.46; ctTop.castShadow = true; ctG.add(ctTop);
    const ctShelf = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.04, 1.28), oakMat);
    ctShelf.position.y = 0.18; ctG.add(ctShelf);
    [[-0.35, -0.64], [0.35, -0.64], [-0.35, 0.64], [0.35, 0.64]].forEach(lp => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.07), darkOakMat);
      leg.position.set(lp[0], 0.22, lp[1]); ctG.add(leg);
    });
    // Serving tray, teapot, 2 steaming mugs, & stacked coffee-table art books
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.64), creamTrimMat);
    tray.position.set(0.0, 0.51, -0.18); ctG.add(tray);
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), LS.makeToonMat(0xd96f4d));
    teapot.position.set(-0.08, 0.62, -0.22); ctG.add(teapot);
    const mugMat = LS.makeToonMat(0xfff7ed);
    [[0.12, -0.34], [0.12, -0.02]].forEach((m, idx) => {
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.11, 10), mugMat);
      mug.position.set(m[0], 0.58, m[1]); ctG.add(mug);
      const cof = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 10), LS.makeToonMat(0x4a2c1d));
      cof.position.set(m[0], 0.64, m[1]); ctG.add(cof);
      const steam = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), LS.makeToonMat(0xffffff, { transparent: true, opacity: 0.46 }));
      steam.position.set(-1.15 + m[0], 0.78, -1.25 + m[1]);
      steam.userData = { baseY: 0.78, phase: idx * 2.1 };
      worldGroup.add(steam);
      W.coffeeSteams.push(steam);
    });
    const ctBook = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.42), LS.makeToonMat(0x3a6b8c));
    ctBook.position.set(-0.04, 0.53, 0.42); ctBook.rotation.y = 0.18; ctG.add(ctBook);
    worldGroup.add(ctG);
    addCol(-1.15, -1.25, 0.45, 0.74);

    // MOM & DAD SEATED COMFORTABLY TOGETHER ON THE LIVING ROOM SOFA!
    LS.spawnWorldNPCs(worldGroup, [
      {
        name: 'Mom ☕',
        line: 'Good morning {leader}! Play us a song on the piano, or step out onto our sunny balcony! 💛🎹🌿',
        lines: [
          'Good morning {leader}! Play us a song on the piano, or step out onto our sunny balcony! 💛🎹🌿',
          'Isn\'t the morning sunshine pouring through our balcony doors so cozy, {leader}? ☀️☕',
          'Grab a healthy snack from the kitchen whenever you feel hungry, {leader}! 🍎💛'
        ],
        pos: new THREE.Vector3(-3.16, 0.16, -1.78),
        baseRot: Math.PI / 2 - 0.12,
        seated: true,
        char: {
          scale: 0.88,
          portraitStyle: 'mom',
          topColor: 0xeba0ab,
          bottomColor: 0x3d5a80,
          shoeColor: 0x8b4c56,
          longHair: true
        }
      },
      {
        name: 'Dad ☕',
        line: 'Good morning {leader}! Open our Enchanted Bookshelf for Ancient Egypt, or spin the Magic Globe in your bedroom! 🌍📚',
        lines: [
          'Good morning {leader}! Open our Enchanted Bookshelf for Ancient Egypt, or spin the Magic Globe in your bedroom! 🌍📚',
          'Best coffee spot in the house right here on the sofa with Mom, {leader}! ☕☀️',
          'I can\'t wait to hear your next piano recital, {leader}! 🎹💛'
        ],
        pos: new THREE.Vector3(-3.16, 0.14, -0.72),
        baseRot: Math.PI / 2 + 0.12,
        seated: true,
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

    // OPEN DOUBLE FRENCH GLASS BALCONY DOORS + DRAPED WARM LINEN CURTAINS + SUNBEAMS!
    const glassMat = LS.makeToonMat(0xc8eeff, { transparent: true, opacity: 0.28 });
    // Left & Right hollow-framed mullioned French door panels swung wide onto the balcony!
    [[-1.68, -1.32, 1], [1.28, 1.32, -1]].forEach(dp => {
      const panel = new THREE.Group();
      panel.position.set(dp[0], 0, -3.45);
      panel.rotation.y = dp[1];
      const cx = dp[2] * 0.56;
      // Hollow 4-piece door frame (top rail, bottom kickplate, inner & outer stiles)
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 0.08), creamTrimMat);
      topRail.position.set(cx, 2.82, 0); panel.add(topRail);
      const botRail = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.36, 0.08), creamTrimMat);
      botRail.position.set(cx, 0.18, 0); panel.add(botRail);
      [-0.51, 0.51].forEach(sx => {
        const stile = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.88, 0.08), creamTrimMat);
        stile.position.set(cx + sx, 1.44, 0); panel.add(stile);
      });
      // Translucent see-through glass pane + crisp grid mullions + brass door handle!
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.38, 0.025), glassMat);
      pane.position.set(cx, 1.56, 0); panel.add(pane);
      const vMul = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.40, 0.055), creamTrimMat);
      vMul.position.set(cx, 1.56, 0); panel.add(vMul);
      [0.95, 1.56, 2.18].forEach(my => {
        const hMul = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.035, 0.055), creamTrimMat);
        hMul.position.set(cx, my, 0); panel.add(hMul);
      });
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.12), brassMat);
      handle.position.set(cx + dp[2] * 0.44, 1.05, 0); panel.add(handle);
      worldGroup.add(panel);
    });
    // Draped Warm Beige Linen Curtains on Wood Rod inside Living Room!
    const curRod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.85, 8), darkOakMat);
    curRod.rotation.z = Math.PI / 2; curRod.position.set(-0.2, 3.24, -3.20); worldGroup.add(curRod);
    const linenMat = LS.makeToonMat(0xebd8be);
    [-1.88, 1.48].forEach(cx => {
      const curt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 3.05, 0.18), linenMat);
      curt.position.set(cx, 1.66, -3.18); worldGroup.add(curt);
    });
    // Slanted Golden BotW Morning Sunbeam streaming through French Doors onto Living Rug!
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff4c2, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false });
    const frenchBeam = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 4.8), beamMat);
    frenchBeam.position.set(-0.2, 1.65, -1.65); frenchBeam.rotation.x = -0.82; worldGroup.add(frenchBeam);

    // TALL DARK-OAK ENCHANTED STORYBOOK BOOKSHELF + WOVEN BASKETS ON TOP (East Divider Wall!)
    const bsG = new THREE.Group();
    bsG.position.set(4.18, 0, -0.25);
    bsG.rotation.y = -Math.PI / 2; // Faces West into Living Room!
    const bsBody = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.62, 0.56), darkOakMat);
    bsBody.position.y = 1.31; bsBody.castShadow = true; bsG.add(bsBody);
    const bsCrown = new THREE.Mesh(new THREE.BoxGeometry(2.70, 0.14, 0.64), LS.makeToonMat(0x5a3720));
    bsCrown.position.y = 2.66; bsG.add(bsCrown);
    // 3 Hand-Woven Rattan Storage Baskets sitting neatly on top of the bookshelf (from the reference photo!)
    const basketMat = LS.makeToonMat(0xc89a64);
    [-0.82, 0, 0.82].forEach(bx => {
      const bsk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.44), basketMat);
      bsk.position.set(bx, 2.90, 0); bsk.castShadow = true; bsG.add(bsk);
    });
    // 4 Shelves of colorful books + glowing Golden Ancient Egypt & Sky-Blue Space storybooks!
    const bCols = [0xe63946, 0xf4a261, 0x2a9d8f, 0x457b9d, 0xa855f7, 0xffd166, 0xc8645c];
    [0.48, 1.04, 1.60, 2.16].forEach((by, bi) => {
      const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.05, 0.52), oakMat);
      shelfBoard.position.set(0, by - 0.22, 0.02); bsG.add(shelfBoard);
      for (let i = 0; i < 8; i++) {
        const isGoldEgypt = (bi === 2 && i === 3);
        const isSpaceAtlas = (bi === 2 && i === 4);
        const bMat = isGoldEgypt
          ? LS.makeEmissiveMat(0xffd166, 0xffaa00, 0.85)
          : (isSpaceAtlas
            ? LS.makeEmissiveMat(0x7dd3fc, 0x38bdf8, 0.80)
            : LS.makeToonMat(bCols[(i + bi * 2) % bCols.length]));
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36 + (i % 2) * 0.08, 0.34), bMat);
        bk.position.set(-0.96 + i * 0.275, by, (isGoldEgypt || isSpaceAtlas) ? 0.24 : 0.16);
        if (i === 7 && bi === 3) bk.rotation.z = -0.22;
        bsG.add(bk);
      }
    });
    worldGroup.add(bsG);
    if (LS.createGlowSprite) {
      const bHalo = LS.createGlowSprite(0xffd166, 2.15);
      bHalo.position.set(3.75, 1.62, -0.25);
      worldGroup.add(bHalo);
    }
    for (let s = 0; s < 5; s++) {
      const st = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.06, 0),
        LS.makeEmissiveMat(s % 2 === 0 ? 0xfff3b0 : 0x93c5fd, s % 2 === 0 ? 0xffd166 : 0x38bdf8, 0.92)
      );
      st.userData = { phase: s * 1.25, bx: 3.68 + (s % 2) * 0.14, bz: -1.05 + s * 0.42 };
      worldGroup.add(st);
      W.bookshelfStars.push(st);
    }
    addCol(4.18, -0.25, 0.42, 1.38);
    W.zones.push({
      id: 'magic_bookshelf',
      label: 'Open Enchanted Storybook Bookshelf (Ancient Egypt & Beyond) 📚✨',
      pos: new THREE.Vector3(3.15, 0, -0.25),
      radius: 2.25
    });

    // LAILA'S UPRIGHT MAHOGANY PIANO (North-East Living Room Wall right by Sunlit Balcony Doors!)
    const pianoG = new THREE.Group();
    pianoG.position.set(2.85, 0, -2.86);
    const mahogMat = LS.makeToonMat(0x4a2518);
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.48, 0.74), mahogMat);
    pBody.position.y = 0.74; pBody.castShadow = true; pianoG.add(pBody);
    const pCrown = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.10, 0.82), mahogMat);
    pCrown.position.y = 1.50; pianoG.add(pCrown);
    const pKeyBed = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.14, 0.46), mahogMat);
    pKeyBed.position.set(0, 0.80, 0.46); pianoG.add(pKeyBed);
    const whiteKeys = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.30), LS.makeToonMat(0xfffdf8));
    whiteKeys.position.set(0, 0.89, 0.48); pianoG.add(whiteKeys);
    for (let k = -0.76; k <= 0.76; k += 0.24) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.18), LS.makeToonMat(0x1a1a1a));
      bk.position.set(k, 0.92, 0.41); pianoG.add(bk);
    }
    [-0.16, 0, 0.16].forEach(px => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.16), brassMat);
      ped.position.set(px, 0.08, 0.38); pianoG.add(ped);
    });
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.44, 0.04), LS.makeToonMat(0xfffaf0));
    sheet.position.set(0, 1.26, 0.39); sheet.rotation.x = -0.18; pianoG.add(sheet);
    const metro = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), oakMat);
    metro.position.set(-0.68, 1.66, 0); pianoG.add(metro);
    const pVase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.22, 8), LS.makeToonMat(0x90e0ef));
    pVase.position.set(0.68, 1.66, 0); pianoG.add(pVase);
    const pBloom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), LS.makeToonMat(0xff8fab));
    pBloom.position.set(0.68, 1.82, 0); pianoG.add(pBloom);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.46, 0.42), mahogMat);
    bench.position.set(0, 0.23, 1.00); pianoG.add(bench);
    const bCush = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.38), LS.makeToonMat(0xb8333a));
    bCush.position.set(0, 0.50, 1.00); pianoG.add(bCush);
    worldGroup.add(pianoG);
    addCol(2.85, -2.55, 1.12, 0.72);
    W.zones.push({
      id: 'home_piano',
      label: "Play Laila's Piano for Mom & Dad 🎹✨",
      pos: new THREE.Vector3(2.55, 0, -1.55),
      radius: 2.2
    });

    // COZY LOW WOODEN TV CONSOLE + ANIMATED GHIBLI TV (South Living Room Wall, x = -0.2, z = +2.92!)
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.58, 0.68), oakMat);
    tvStand.position.set(-0.2, 0.29, 2.94); tvStand.castShadow = true; worldGroup.add(tvStand);
    const soundBar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.09, 0.16), LS.makeToonMat(0x222730));
    soundBar.position.set(-0.2, 0.63, 2.74); worldGroup.add(soundBar);
    const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.34), LS.makeToonMat(0x3a4654));
    consoleBox.position.set(0.75, 0.64, 2.92); worldGroup.add(consoleBox);
    [[-0.85, 0xff5d8f], [-0.45, 0x38bdf8]].forEach(gp => {
      const ctrl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.18), LS.makeToonMat(gp[1]));
      ctrl.position.set(gp[0], 0.62, 2.86); worldGroup.add(ctrl);
    });
    const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.38, 0.14), LS.makeToonMat(0x222730));
    tvFrame.position.set(-0.2, 1.56, 3.16); worldGroup.add(tvFrame);
    const tvC = document.createElement('canvas');
    tvC.width = 256; tvC.height = 160;
    W.tvCanvas = tvC; W.tvCtx = tvC.getContext('2d');
    const tvTex = new THREE.CanvasTexture(tvC);
    W.tvScreenMat = new THREE.MeshBasicMaterial({ map: tvTex });
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.06, 1.20), W.tvScreenMat);
    tvScreen.rotation.y = Math.PI; // Faces North into Living Room!
    tvScreen.position.set(-0.2, 1.56, 3.08);
    worldGroup.add(tvScreen);
    addCol(-0.2, 3.00, 1.15, 0.34);
    W.zones.push({
      id: 'home_tv_room',
      label: 'Watch Cozy TV or Play Video Games 📺🎮',
      pos: new THREE.Vector3(-0.2, 0, 1.75),
      radius: 2.2
    });

    // -----------------------------------------------------------------------
    // ROOM 3: WALKABLE SUNLIT POTTED-PLANT BALCONY (x -4.4..+4.6, z -7.4..-3.4)
    // Open sky above! Terracotta potted plants, flowering planter boxes, wicker chair!
    // -----------------------------------------------------------------------
    function addBalconyPlant(x, z, kind, scale) {
      if (LS.ghibli && LS.ghibli.buildPaintedPottedPlant) {
        const pt = LS.ghibli.buildPaintedPottedPlant(kind || 'flowers', scale || 0.85);
        pt.position.set(x, 0, z);
        worldGroup.add(pt);
      } else {
        const pt = createPottedTree(0xc9623f, 0x3b8a4e, 0xffc83d);
        pt.position.set(x, 0, z);
        pt.scale.setScalar(scale || 0.85);
        worldGroup.add(pt);
      }
    }
    // Lush potted plants lining the sunlit balcony railing & corners (just like all 4 views!)
    addBalconyPlant(-3.65, -6.55, 'lemon', 0.96);
    addBalconyPlant(-2.35, -6.68, 'flowers', 0.84);
    addBalconyPlant(-0.85, -6.68, 'flowers', 0.78);
    addBalconyPlant(0.75, -6.68, 'flowers', 0.82);
    addBalconyPlant(2.35, -6.68, 'flowers', 0.86);
    addBalconyPlant(3.85, -6.45, 'lemon', 0.98);
    addBalconyPlant(-3.75, -4.15, 'flowers', 0.82);
    addBalconyPlant(3.85, -4.15, 'flowers', 0.84);
    // Low terracotta planter troughs overflowing with greenery along the North railing
    [-1.6, 0.0, 1.6].forEach(px => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.36), LS.makeToonMat(0xc46945));
      box.position.set(px, 0.17, -6.85); box.castShadow = true; worldGroup.add(box);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), LS.makeToonMat(0x4b8f4c));
      bush.scale.set(1.6, 0.72, 0.8); bush.position.set(px, 0.44, -6.85); worldGroup.add(bush);
    });
    // Cozy Wicker Bistro Table & Chair on West Balcony nook
    const bTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.40, 0.06, 14), warmWoodMat);
    bTbl.position.set(-3.05, 0.68, -5.25); worldGroup.add(bTbl);
    const bStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.66, 8), ironMat);
    bStem.position.set(-3.05, 0.34, -5.25); worldGroup.add(bStem);
    W.colliders.push({ type: 'circle', x: -3.05, z: -5.25, r: 0.40 });

    // -----------------------------------------------------------------------
    // ROOM 4: KITCHEN & COZY DINING AREA (East Wing: x +4.6..+11.0, z -3.4..+5.6)
    // + Sunlit Kitchen Terrace (x +4.6..+11.0, z -7.0..-3.4)
    // -----------------------------------------------------------------------
    // Square Wooden Dining Table + 4 Spindle-Back Chairs (x = +6.95, z = +0.25)
    const dTblG = new THREE.Group();
    dTblG.position.set(6.95, 0, 0.25);
    const dtTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 1.36), warmWoodMat);
    dtTop.position.y = 0.76; dtTop.castShadow = true; dTblG.add(dtTop);
    const dtRunner = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.015, 1.38), creamTrimMat);
    dtRunner.position.y = 0.805; dTblG.add(dtRunner);
    [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]].forEach(lp => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.08), darkOakMat);
      leg.position.set(lp[0], 0.37, lp[1]); dTblG.add(leg);
    });
    // Breakfast teapot, mugs & fruit plate on dining table
    const dPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.05, 12), creamTrimMat);
    dPlate.position.set(0, 0.83, 0); dTblG.add(dPlate);
    [[0.07, 0.04, 0xe63946], [-0.08, 0.03, 0xffd166], [0.0, -0.07, 0x70e000]].forEach(fr => {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 6), LS.makeToonMat(fr[2]));
      f.position.set(fr[0], 0.89, fr[1]); dTblG.add(f);
    });
    const dPot = new THREE.Mesh(new THREE.SphereGeometry(0.10, 9, 8), LS.makeToonMat(0x4cc9f0));
    dPot.position.set(0.30, 0.88, -0.24); dTblG.add(dPot);
    // 4 Wooden Dining Chairs neatly tucked around all 4 sides!
    [[0, -0.78, 0], [0, 0.78, Math.PI], [-0.78, 0, Math.PI / 2], [0.78, 0, -Math.PI / 2]].forEach(ch => {
      const cg = new THREE.Group();
      cg.position.set(ch[0], 0, ch[1]); cg.rotation.y = ch[2];
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.42), oakMat);
      seat.position.y = 0.46; cg.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.06), oakMat);
      back.position.set(0, 0.72, -0.18); cg.add(back);
      [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(lp => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.45, 6), darkOakMat);
        leg.position.set(lp[0], 0.225, lp[1]); cg.add(leg);
      });
      dTblG.add(cg);
    });
    worldGroup.add(dTblG);
    addCol(6.95, 0.25, 0.86, 0.86);

    // Kitchen Wall Chalkboard & Framed Postcard on West Kitchen Wall (above dining area)
    const kitchenSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.54, 2.25),
      new THREE.MeshBasicMaterial({ map: LS.createSignTexture('🍎 HEALTHY KITCHEN', { bg: '#233a2d', border: '#c48b57', color: '#fff8ec', font: 'bold 28px sans-serif' }) })
    );
    kitchenSign.position.set(4.76, 2.55, -0.65); worldGroup.add(kitchenSign);

    // FULL EAST-WALL KITCHEN COUNTER, HONEY-OAK CABINETS, SINK, WHITE 4-BURNER STOVE & WASHER!
    const kCabMat = LS.makeToonMat(0xb8814a);
    const kCabDoorMat = LS.makeToonMat(0xc7925b);
    const kTopMat = LS.makeToonMat(0xf5ead8);
    const copperMat = LS.makeToonMat(0xd47d42);

    // Retro Cream-Mint Fridge (NE Kitchen corner, x = 10.22, z = -2.42) with Laila & Salma's drawings!
    const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.38, 1.24), LS.makeToonMat(0xa8d8d0));
    fridge.position.set(10.22, 1.19, -2.42); fridge.castShadow = true; worldGroup.add(fridge);
    const fHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.08), steelMat);
    fHandle.position.set(9.62, 1.34, -2.02); worldGroup.add(fHandle);
    [[-2.58, 1.98, 0xffd166], [-2.22, 1.92, 0xff8fab], [-2.40, 1.38, 0xb5e48c]].forEach(dr => {
      const pic = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.32, 0.26), LS.makeToonMat(dr[2]));
      pic.position.set(9.64, dr[1], dr[0]); worldGroup.add(pic);
    });

    // Lower Counter & Upper Oak Cabinets along East Wall (z = -1.6 .. +3.8)
    const kLower1 = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.90, 2.35), kCabMat);
    kLower1.position.set(10.32, 0.45, -0.52); kLower1.castShadow = true; worldGroup.add(kLower1);
    const kTop1 = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.08, 2.40), kTopMat);
    kTop1.position.set(10.30, 0.94, -0.52); worldGroup.add(kTop1);
    [-1.25, -0.52, 0.22].forEach(cz => {
      const dr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.68, 0.62), kCabDoorMat);
      dr.position.set(9.78, 0.44, cz); worldGroup.add(dr);
      const kb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), brassMat);
      kb.position.set(9.74, 0.68, cz); worldGroup.add(kb);
    });

    // White 4-Burner Gas Stove & Oven (exact match to the white stove in the reference photo!)
    const stoveBody = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.94, 1.18), LS.makeToonMat(0xfaf8f2));
    stoveBody.position.set(10.30, 0.47, 1.28); stoveBody.castShadow = true; worldGroup.add(stoveBody);
    const ovenWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.78), LS.makeToonMat(0x3a4048));
    ovenWin.position.set(9.76, 0.42, 1.28); worldGroup.add(ovenWin);
    [[-0.24, -0.26], [0.22, -0.26], [-0.24, 0.26], [0.22, 0.26]].forEach(b => {
      const brn = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.04, 10), ironMat);
      brn.position.set(10.30 + b[0], 0.96, 1.28 + b[1]); worldGroup.add(brn);
    });
    const soupPot = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.22, 12), copperMat);
    soupPot.position.set(10.12, 1.09, 1.02); worldGroup.add(soupPot);

    // South Prep Counter (Healthy Snack Fruit Bowl, Cutting Board & Cookie Jar!)
    const kLower2 = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.90, 1.85), kCabMat);
    kLower2.position.set(10.32, 0.45, 2.82); kLower2.castShadow = true; worldGroup.add(kLower2);
    const kTop2 = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.08, 1.90), kTopMat);
    kTop2.position.set(10.30, 0.94, 2.82); worldGroup.add(kTop2);
    [2.38, 3.24].forEach(cz => {
      const dr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.68, 0.72), kCabDoorMat);
      dr.position.set(9.78, 0.44, cz); worldGroup.add(dr);
      const kb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), brassMat);
      kb.position.set(9.74, 0.68, cz); worldGroup.add(kb);
    });

    // Ceramic Sink & Curved Faucet
    const kSink = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.92), steelMat);
    kSink.position.set(10.26, 0.99, -0.52); worldGroup.add(kSink);
    const kFaucet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.36, 7), steelMat);
    kFaucet.position.set(10.66, 1.18, -0.52); worldGroup.add(kFaucet);

    // Subway-Tile Backsplash & Upper Honey-Oak Wall Cabinets with Paneled Doors & Brass Knobs!
    const kSplash = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.82, 5.45), LS.makeSurfaceMat(createSubwayTileTexture()));
    kSplash.position.set(10.82, 1.38, 1.05); worldGroup.add(kSplash);
    const kUpCab = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.18, 4.95), kCabMat);
    kUpCab.position.set(10.56, 2.48, 0.85); kUpCab.castShadow = true; worldGroup.add(kUpCab);
    [-1.15, -0.35, 0.45, 1.25, 2.05, 2.85].forEach(cz => {
      const udr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.98, 0.68), kCabDoorMat);
      udr.position.set(10.27, 2.48, cz); worldGroup.add(udr);
      const ukb = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), brassMat);
      ukb.position.set(10.23, 2.18, cz + 0.16); worldGroup.add(ukb);
    });

    // Healthy Snack Fruit Bowl, Cutting Board, Turquoise Kettle & Cookie Jar on Prep Counter!
    const snackBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.20, 0.14, 12), creamTrimMat);
    snackBowl.position.set(10.22, 1.05, 2.55); worldGroup.add(snackBowl);
    [[0, 0, 0xe63946], [0.10, 0.06, 0x70e000], [-0.10, 0.05, 0xffd166], [0.02, -0.10, 0xff5d8f], [-0.06, -0.04, 0x7b2cbf]].forEach(fr => {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), LS.makeToonMat(fr[2]));
      f.position.set(10.22 + fr[0], 1.16, 2.55 + fr[1]); worldGroup.add(f);
    });
    const cutBoard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.52), warmWoodMat);
    cutBoard.position.set(10.22, 1.00, 3.22); worldGroup.add(cutBoard);
    const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 9, 8), LS.makeToonMat(0x4cc9f0));
    kettle.position.set(10.24, 1.12, -1.28); worldGroup.add(kettle);
    const cookieJar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.24, 10), LS.makeToonMat(0xffd166));
    cookieJar.position.set(10.28, 1.10, 0.24); worldGroup.add(cookieJar);

    // Washing Machine Utility Nook at SE Kitchen Corner (exact match to the photo!)
    const washer = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.94, 0.92), LS.makeToonMat(0xf4f6f8));
    washer.position.set(10.28, 0.47, 4.65); washer.castShadow = true; worldGroup.add(washer);
    const wDoorRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 18), steelMat);
    wDoorRing.rotation.y = Math.PI / 2; wDoorRing.position.set(9.80, 0.46, 4.65); worldGroup.add(wDoorRing);
    const wDoorGlass = new THREE.Mesh(new THREE.CircleGeometry(0.22, 14), LS.makeToonMat(0x90c2d8));
    wDoorGlass.rotation.y = -Math.PI / 2; wDoorGlass.position.set(9.79, 0.46, 4.65); worldGroup.add(wDoorGlass);
    const soapBot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.26, 8), LS.makeToonMat(0x52b788));
    soapBot.position.set(10.22, 1.07, 4.82); worldGroup.add(soapBot);
    addCol(10.26, 1.25, 0.72, 4.15);

    W.zones.push({
      id: 'home_kitchen_snack',
      label: 'Grab a Healthy Snack in the Kitchen 🍎🫐',
      pos: new THREE.Vector3(8.75, 0, 2.25),
      radius: 2.35
    });

    // Kitchen Terrace Potted Herbs & Sunlit Window (x +4.6..+11.0, z -7.0..-3.4)
    const vistaMat = new THREE.MeshBasicMaterial({ map: createWindowVistaTexture() });
    const kWin = createDetailedWindow(1.9, 1.45, vistaMat, oakMat, null);
    kWin.position.set(9.5, 2.35, -3.28); worldGroup.add(kWin);
    addBalconyPlant(5.4, -6.25, 'flowers', 0.78);
    addBalconyPlant(8.2, -6.25, 'flowers', 0.80);
    addBalconyPlant(10.1, -6.10, 'lemon', 0.88);
    addBalconyPlant(10.1, -4.35, 'flowers', 0.72);

    // -----------------------------------------------------------------------
    // ROOM 5: TILED FAMILY BATHROOM (South-West: x -4.4..-0.2, z +3.4..+7.8)
    // Ivory checkered tiles, pedestal sink + oval mirror, white toilet,
    // glass-screened shower nook, folded pastel towels, frosted window!
    // -----------------------------------------------------------------------
    // Half-height bathroom ceramic tile wainscot along outer bathroom walls
    [[-4.25, 5.6, 0.06, 4.2], [-2.3, 7.65, 4.0, 0.06], [-0.35, 5.6, 0.06, 4.2]].forEach(bw => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw[2], 1.55, bw[3]), bathTileWallMat);
      m.position.set(bw[0], 0.78, bw[1]); worldGroup.add(m);
    });
    const ceramicMat = LS.makeToonMat(0xfdfcf9);

    // Pedestal Ceramic Sink + Chrome Faucet + Oval Mirror (West Bath Wall)
    const sinkPed = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.76, 10), ceramicMat);
    sinkPed.position.set(-3.92, 0.38, 4.95); worldGroup.add(sinkPed);
    const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.74), ceramicMat);
    sinkBasin.position.set(-3.92, 0.82, 4.95); sinkBasin.castShadow = true; worldGroup.add(sinkBasin);
    const bFaucet = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.22, 6), steelMat);
    bFaucet.position.set(-4.12, 1.00, 4.95); worldGroup.add(bFaucet);
    const ovalMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 18), LS.makeToonMat(0xdff5ff));
    ovalMirror.rotation.z = Math.PI / 2; ovalMirror.scale.set(1.32, 1, 0.88);
    ovalMirror.position.set(-4.22, 1.72, 4.95); worldGroup.add(ovalMirror);
    addCol(-3.92, 4.95, 0.38, 0.48);

    // White Ceramic Toilet (West Bath Wall, z = 6.55)
    const tTank = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.64, 0.50), ceramicMat);
    tTank.position.set(-4.08, 0.68, 6.55); worldGroup.add(tTank);
    const tBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 12), ceramicMat);
    tBowl.position.set(-3.76, 0.22, 6.55); tBowl.castShadow = true; worldGroup.add(tBowl);
    const tLid = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 12), ceramicMat);
    tLid.position.set(-3.76, 0.44, 6.55); worldGroup.add(tLid);
    addCol(-3.86, 6.55, 0.44, 0.36);

    // Tiled Shower / Tub Nook + Glass Screen + Towel Rack (East Bath Side)
    const tubBase = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.32, 1.85), ceramicMat);
    tubBase.position.set(-1.02, 0.16, 6.45); worldGroup.add(tubBase);
    const showerGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 1.25), glassMat);
    showerGlass.position.set(-1.62, 1.22, 6.68); worldGroup.add(showerGlass);
    const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 0.08, 8), steelMat);
    showerHead.position.set(-0.62, 2.15, 7.15); showerHead.rotation.x = 0.45; worldGroup.add(showerHead);
    // Pastel bath mat & folded towels
    const bMat = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.025, 0.54), LS.makeToonMat(0xa8dadc));
    bMat.position.set(-2.35, 0.016, 6.25); worldGroup.add(bMat);
    const towelBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 6), steelMat);
    towelBar.rotation.x = Math.PI / 2; towelBar.position.set(-0.42, 1.38, 4.75); worldGroup.add(towelBar);
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.48), LS.makeToonMat(0xf7c6ce));
    towel.position.set(-0.44, 1.12, 4.75); worldGroup.add(towel);
    // Small frosted window on South bathroom wall
    const bWin = createDetailedWindow(1.15, 0.95, new THREE.MeshBasicMaterial({ color: 0xe6f7ff }), creamTrimMat, null);
    bWin.position.set(-2.35, 2.45, 7.64); bWin.rotation.y = Math.PI; worldGroup.add(bWin);
    addCol(-1.02, 6.45, 0.72, 1.0);

    // -----------------------------------------------------------------------
    // ROOM 6: LAILA & SALMA'S TWIN BEDROOM (West Wing: x -11.0..-4.4, z -0.6..+5.8)
    // Two twin wooden beds with colorful patchwork quilts & cute plushies,
    // Shared study/art desk RIGHT UNDER SUNNY WEST WINDOW between the beds,
    // Colorful framed posters, Toy Shelf & Spinning Magic World Globe!
    // -----------------------------------------------------------------------
    const sisRug = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.2),
      LS.makeSurfaceMat(LS.createWovenRugTexture('#fde9ef', '#e27d9c', '#ffd166'))
    );
    sisRug.rotation.x = -Math.PI / 2; sisRug.position.set(-7.45, 0.015, 2.55); worldGroup.add(sisRug);

    function addTwinBed(x, z, quiltPalette, plushHex, isBunny) {
      const bg = new THREE.Group();
      bg.position.set(x, 0, z);
      bg.rotation.y = Math.PI / 2; // Headboard flush against West wall, facing East!
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.42, 2.12), warmWoodMat);
      frame.position.y = 0.21; frame.castShadow = true; bg.add(frame);
      const headb = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.06, 0.14), oakMat);
      headb.position.set(0, 0.54, -1.02); bg.add(headb);
      const footb = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.64, 0.12), oakMat);
      footb.position.set(0, 0.32, 1.02); bg.add(footb);
      const quilt = new THREE.Mesh(
        new THREE.BoxGeometry(1.32, 0.26, 1.62),
        LS.makeSurfaceMat(createPatchworkQuiltTex(quiltPalette))
      );
      quilt.position.set(0, 0.49, 0.18); bg.add(quilt);
      const fold = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.28, 0.28), LS.makeToonMat(0xfffdf8));
      fold.position.set(0, 0.50, -0.44); bg.add(fold);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.44), LS.makeToonMat(0xfffdf8));
      pillow.position.set(0, 0.54, -0.74); bg.add(pillow);
      // Cute sculpted plushie sitting on pillow!
      const pl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 7), LS.makeToonMat(plushHex));
      pl.position.set(0.22, 0.72, -0.68); bg.add(pl);
      const plH = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 7), LS.makeToonMat(plushHex));
      plH.position.set(0.22, 0.88, -0.68); bg.add(plH);
      [-0.05, 0.05].forEach(ex => {
        const ear = new THREE.Mesh(isBunny ? new THREE.CylinderGeometry(0.025, 0.03, 0.14, 6) : new THREE.ConeGeometry(0.038, 0.08, 4), LS.makeToonMat(plushHex));
        ear.position.set(0.22 + ex, isBunny ? 1.01 : 0.97, -0.68); bg.add(ear);
      });
      worldGroup.add(bg);
      addCol(x, z, 1.12, 0.78);
    }
    // Laila's Twin Bed (SW) & Salma's Twin Bed (NW) flanking the sunlit window desk!
    addTwinBed(-9.45, 4.45, ['#ff8fab', '#ffd166', '#b5e48c', '#fff3d6', '#e07a5f'], 0xf4a261, false);
    addTwinBed(-9.45, 0.55, ['#72c8f5', '#ffd6e0', '#b5e48c', '#ffe699', '#a8dadc'], 0xfff0f5, true);

    // Shared Wooden Study & Art Desk + Chair RIGHT UNDER THE SUNNY WEST WINDOW!
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.74, 1.85), warmWoodMat);
    desk.position.set(-10.35, 0.37, 2.50); desk.castShadow = true; worldGroup.add(desk);
    const sketch = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.56), LS.makeToonMat(0xfffdf8));
    sketch.position.set(-10.28, 0.76, 2.42); worldGroup.add(sketch);
    const pCup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.14, 8), LS.makeToonMat(0xff8fab));
    pCup.position.set(-10.42, 0.81, 2.98); worldGroup.add(pCup);
    const deskLamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 7), LS.makeEmissiveMat(0xfff5c0, 0xffd166, 0.9));
    deskLamp.position.set(-10.46, 0.96, 1.88); worldGroup.add(deskLamp);
    // Cute wooden desk chair tucked at the desk
    const dChair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.46), LS.makeToonMat(0x74b3a7));
    dChair.position.set(-9.52, 0.22, 2.50); worldGroup.add(dChair);
    const dChairBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.44), LS.makeToonMat(0x74b3a7));
    dChairBack.position.set(-9.30, 0.62, 2.50); worldGroup.add(dChairBack);
    addCol(-10.12, 2.50, 0.74, 0.96);

    // Sunny West Bedroom Window above the Study Desk + Sunbeam!
    const sisWin = createDetailedWindow(2.05, 1.55, vistaMat, oakMat, null);
    sisWin.position.set(-10.84, 2.35, 2.50); sisWin.rotation.y = Math.PI / 2; worldGroup.add(sisWin);
    const sisBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.6), beamMat);
    sisBeam.position.set(-9.35, 1.45, 2.50); sisBeam.rotation.y = Math.PI / 2; sisBeam.rotation.x = -0.82; worldGroup.add(sisBeam);

    // Colorful Framed Posters, Portraits & Bunting Garland in Sisters' Bedroom!
    addPortraitFrame(-10.84, 2.25, 4.45, Math.PI / 2, 0.68, 0.82, 'assets/ghibli_showcase/portraits/laila_card.jpg');
    addPortraitFrame(-10.84, 2.25, 0.55, Math.PI / 2, 0.68, 0.82, 'assets/ghibli_showcase/portraits/salma_card.jpg');
    addPortraitFrame(-8.65, 2.32, -0.44, 0, 0.95, 0.72, null, '🌈 Sisters Art', '#fff1f5');
    addPortraitFrame(-8.65, 2.32, 5.64, Math.PI, 0.95, 0.72, null, '🦁 Safari Dream', '#fff5d6');
    const penCols = [0xff8fab, 0xffd166, 0x72c8f5, 0xb5e48c, 0xc77dff];
    for (let i = 0; i < 7; i++) {
      const pen = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.30, 3), LS.makeToonMat(penCols[i % penCols.length]));
      pen.rotation.x = Math.PI;
      pen.position.set(-10.76, 3.32 - Math.sin((i / 6) * Math.PI) * 0.24, 0.4 + i * 0.70);
      worldGroup.add(pen);
    }

    // POPULATED 3D TOY SHELF & STICKER ALBUM (South Bedroom Wall, x = -7.35, z = +5.42)
    const toyShelf = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.98, 0.48), oakMat);
    toyShelf.position.set(-7.35, 0.99, 5.42); toyShelf.castShadow = true; worldGroup.add(toyShelf);
    [0.58, 1.15, 1.70].forEach((sy, si) => {
      [-7.90, -7.35, -6.80].forEach((tx, ti) => {
        const toy = new THREE.Mesh(
          (si + ti) % 2 === 0 ? new THREE.SphereGeometry(0.14, 8, 6) : new THREE.BoxGeometry(0.22, 0.26, 0.18),
          LS.makeToonMat(penCols[(si + ti) % penCols.length])
        );
        toy.position.set(tx, sy, 5.15); worldGroup.add(toy);
      });
    });
    addCol(-7.35, 5.42, 0.94, 0.28);
    W.zones.push({
      id: 'toy_shelf_view',
      label: 'View Toy Shelf & Sticker Album 🎁',
      pos: new THREE.Vector3(-7.35, 0, 4.35),
      radius: 1.95
    });

    // GLOWING SPINNING 3D MAGIC WORLD GLOBE + ORBITING GOLDEN STARS (SE Bedroom Corner, x = -5.35, z = +4.45)
    const globeStandG = new THREE.Group();
    globeStandG.position.set(-5.35, 0, 4.45);
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.14, 14), darkOakMat);
    pedBase.position.y = 0.07; globeStandG.add(pedBase);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 0.80, 12), oakMat);
    pedestal.position.y = 0.48; pedestal.castShadow = true; globeStandG.add(pedestal);
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.038, 8, 28), LS.makeEmissiveMat(0xf5c542, 0xffd166, 0.62));
    brassRing.position.y = 1.46; brassRing.rotation.z = 0.35; globeStandG.add(brassRing);
    const eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.02, 6, 28), LS.makeEmissiveMat(0x72efdd, 0x72efdd, 0.68));
    eqRing.position.y = 1.46; eqRing.rotation.x = Math.PI / 2 - 0.25; globeStandG.add(eqRing);
    for (let i = 0; i < 4; i++) {
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), LS.makeEmissiveMat(0xfff3b0, 0xffd166, 0.9));
      st.userData = { angle: (i / 4) * Math.PI * 2 };
      globeStandG.add(st);
      W.globeStars.push(st);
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
    const globeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 20, 14),
      LS.makeEmissiveMat(0xffffff, 0x56cfe1, 0.34)
    );
    globeMesh.material.map = new THREE.CanvasTexture(gc);
    globeMesh.position.y = 1.46;
    globeStandG.add(globeMesh);
    if (LS.createGlowSprite) {
      const gHalo = LS.createGlowSprite(0x72efdd, 2.05);
      gHalo.position.y = 1.46;
      globeStandG.add(gHalo);
    }
    worldGroup.add(globeStandG);
    W.magicGlobe = globeMesh;
    W.globeRing = brassRing;
    W.colliders.push({ type: 'circle', x: -5.35, z: 4.45, r: 0.44 });
    W.zones.push({
      id: 'magic_globe',
      label: 'Spin the Magic World Globe 🌍✨',
      pos: new THREE.Vector3(-5.65, 0, 3.25),
      radius: 2.1
    });

    // -----------------------------------------------------------------------
    // ROOM 7: MOM & DAD'S MASTER BEDROOM (North-West: x -11.0..-4.4, z -7.4..-0.6)
    // Cozy double bed with warm cream & terracotta quilt, tall classic oak armoire,
    // framed landscape art, sunlit North window with curtains & windowsill blooms!
    // -----------------------------------------------------------------------
    const masterRug = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.2),
      LS.makeSurfaceMat(LS.createWovenRugTexture('#f5e5cc', '#c26c4f', '#e5b869'))
    );
    masterRug.rotation.x = -Math.PI / 2; masterRug.position.set(-7.75, 0.015, -4.35); worldGroup.add(masterRug);

    // Cozy Wooden Double Bed (headboard against West wall, facing East!)
    const mbG = new THREE.Group();
    mbG.position.set(-9.15, 0, -4.35);
    const mbFrame = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.44, 2.15), oakMat);
    mbFrame.position.y = 0.22; mbFrame.castShadow = true; mbG.add(mbFrame);
    const mbHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.24, 2.22), darkOakMat);
    mbHead.position.set(-1.08, 0.62, 0); mbG.add(mbHead);
    const mbQuilt = new THREE.Mesh(
      new THREE.BoxGeometry(1.70, 0.28, 2.06),
      LS.makeSurfaceMat(createPatchworkQuiltTex(['#e9d8be', '#d48462', '#f5ead6', '#c69a6b']))
    );
    mbQuilt.position.set(0.20, 0.52, 0); mbG.add(mbQuilt);
    const mbSheet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 2.08), creamTrimMat);
    mbSheet.position.set(-0.52, 0.53, 0); mbG.add(mbSheet);
    [-0.50, 0.50].forEach(pz => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.20, 0.76), LS.makeToonMat(0xfffdf8));
      pil.position.set(-0.80, 0.58, pz); mbG.add(pil);
    });
    worldGroup.add(mbG);
    addCol(-9.15, -4.35, 1.20, 1.15);

    // Nightstands & Warm Bedside Lamps flanking Master Bed
    [-5.85, -2.85].forEach(nz => {
      const ns = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), oakMat);
      ns.position.set(-10.42, 0.28, nz); worldGroup.add(ns);
      const nl = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, 0.24, 10), LS.makeEmissiveMat(0xfff5dc, 0xffd680, 0.72));
      nl.position.set(-10.42, 0.74, nz); worldGroup.add(nl);
      addCol(-10.42, nz, 0.34, 0.34);
    });

    // Tall Classic Wooden Armoire / Wardrobe (North Wall, exact match to photo!)
    const armBody = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.38, 0.72), oakMat);
    armBody.position.set(-5.65, 1.19, -6.82); armBody.castShadow = true; worldGroup.add(armBody);
    const armCrown = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 0.80), darkOakMat);
    armCrown.position.set(-5.65, 2.42, -6.82); worldGroup.add(armCrown);
    [-0.36, 0.36].forEach(dx => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.98, 0.04), warmWoodMat);
      panel.position.set(-5.65 + dx, 1.22, -6.45); worldGroup.add(panel);
      const handle = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), brassMat);
      handle.position.set(-5.65 + (dx < 0 ? -0.06 : 0.06), 1.24, -6.41); worldGroup.add(handle);
    });
    addCol(-5.65, -6.82, 0.82, 0.46);

    // Sunny North Master Bedroom Window + Draped Curtains + Windowsill Flower Pot!
    const mWin = createDetailedWindow(2.15, 1.65, vistaMat, oakMat, null);
    mWin.position.set(-8.35, 2.38, -7.24); worldGroup.add(mWin);
    [-9.52, -7.18].forEach(cx => {
      const curt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.25, 0.14), linenMat);
      curt.position.set(cx, 2.28, -7.12); worldGroup.add(curt);
    });
    if (LS.ghibli && LS.ghibli.buildPaintedPottedPlant) {
      const mPot = LS.ghibli.buildPaintedPottedPlant('flowers', 0.42);
      mPot.position.set(-8.35, 1.48, -7.10); worldGroup.add(mPot);
    }
    const mBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.8), beamMat);
    mBeam.position.set(-8.35, 1.48, -5.65); mBeam.rotation.x = -0.82; worldGroup.add(mBeam);

    // Framed Landscape Art above Master Bed Headboard & Potted Plant in Corner
    addPortraitFrame(-10.84, 2.38, -4.35, Math.PI / 2, 1.42, 0.92, null, '🌅 Nile Sunset', '#fff0d8');
    addBalconyPlant(-5.15, -4.85, 'flowers', 0.78);

    // -----------------------------------------------------------------------
    // ZONE LABELS, ANIMATION LOOP & ARCHITECTURAL 6-ROOM MINIMAP
    // -----------------------------------------------------------------------
    W.getZoneLabel = function (x, z) {
      if (z < -3.45 && x >= -4.4 && x < 4.6) return 'Sunlit Potted-Plant Balcony 🌿☀️';
      if (z < -3.45 && x >= 4.6) return 'Kitchen Terrace 🌿☀️';
      if (x < -4.4 && z < -0.6) return "Mom & Dad's Bedroom 🛏️";
      if (x < -4.4 && z >= -0.6) return "Laila & Salma's Twin Bedroom 🌍";
      if (x >= -4.4 && x < 0.0 && z >= 3.4) return 'Family Bathroom 🛁';
      if (x >= 0.0 && x < 4.6 && z >= 3.4) return 'Entryway Foyer 🚪🎒';
      if (x >= 4.6) return 'Kitchen & Cozy Dining 🍎🍽️';
      return 'Sunlit Living Room & Piano 🎹☕';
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
          st.position.set(u.bx, 0.72 + cyc * 1.65, u.bz + Math.sin(elapsed * 1.8 + i) * 0.14);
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
      ctx.fillStyle = '#e8dcc8'; ctx.fillRect(0, 0, Wpx, Hpx);
      // Master Bedroom (NW)
      ctx.fillStyle = '#f3dfc8'; ctx.fillRect(toX(-11), toY(-7.4), toX(-4.4) - toX(-11), toY(-0.6) - toY(-7.4));
      // Sisters' Twin Bedroom (SW)
      ctx.fillStyle = '#fde2eb'; ctx.fillRect(toX(-11), toY(-0.6), toX(-4.4) - toX(-11), toY(5.8) - toY(-0.6));
      // Sunlit Balcony & Kitchen Terrace (N)
      ctx.fillStyle = '#cfe8c7'; ctx.fillRect(toX(-4.4), toY(-7.4), toX(11) - toX(-4.4), toY(-3.4) - toY(-7.4));
      // Central Sunlit Living Room
      ctx.fillStyle = '#fbe9d2'; ctx.fillRect(toX(-4.4), toY(-3.4), toX(4.6) - toX(-4.4), toY(3.4) - toY(-3.4));
      // Kitchen & Dining (East)
      ctx.fillStyle = '#dce8dc'; ctx.fillRect(toX(4.6), toY(-3.4), toX(11) - toX(4.6), toY(5.6) - toY(-3.4));
      // Bathroom (South-West)
      ctx.fillStyle = '#e1eff5'; ctx.fillRect(toX(-4.4), toY(3.4), toX(-0.2) - toX(-4.4), toY(7.8) - toY(3.4));
      // Entryway Foyer (South-Center)
      ctx.fillStyle = '#ebd4b7'; ctx.fillRect(toX(0.2), toY(3.4), toX(4.6) - toX(0.2), toY(7.8) - toY(3.4));
      // Crisp room outlines
      ctx.strokeStyle = '#7c5a3e'; ctx.lineWidth = 1.2;
      [[-11, -7.4, -4.4, -0.6], [-11, -0.6, -4.4, 5.8], [-4.4, -7.4, 4.6, -3.4],
       [-4.4, -3.4, 4.6, 3.4], [4.6, -3.4, 11, 5.6], [-4.4, 3.4, -0.2, 7.8], [0.2, 3.4, 4.6, 7.8]].forEach(r => {
        ctx.strokeRect(toX(r[0]), toY(r[1]), toX(r[2]) - toX(r[0]), toY(r[3]) - toY(r[1]));
      });
      ctx.fillStyle = '#3d2c1e'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('MASTER', toX(-7.7), toY(-3.8));
      ctx.fillText('SISTERS 🌍', toX(-7.7), toY(2.6));
      ctx.fillText('BALCONY 🌿', toX(0.1), toY(-5.2));
      ctx.fillText('LIVING 🎹', toX(0.1), toY(0.2));
      ctx.fillText('KITCHEN 🍎', toX(7.8), toY(1.2));
      ctx.fillText('BATH', toX(-2.3), toY(5.8));
      ctx.fillText('FOYER', toX(2.4), toY(5.8));
    };

    return W;
  }

  LS.registerWorld('home_neighborhood', { build: buildHomeNeighborhood });
  LS.registerWorld('home_apartment', { build: buildHomeApartment });
})(window.LailaSalma);

