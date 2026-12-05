// ============================================================================
// OPEN-HUB EXTERIOR DISTRICTS BUILDER (Phase 1 — Layout & Architecture)
// Builds Grand Central Boulevard infrastructure, Riverfront Corniche & Marina,
// Airport + Overpass Highway, Town Square + Monorail Station/Track, NGSC,
// Cosmo City + Outfit Stall, Dining Promenade, Nana & Gedo's Cottage,
// Landscaped Lagoon + Pier, Community Park, Galleria, and Mai & Mostafa Tower.
// Uses THREE.InstancedMesh + shared materials for < 150 draw calls / 60 FPS!
// ============================================================================
window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  'use strict';

  LS.buildOpenHubDistricts = function (worldGroup, W, helpers) {
    const CFG = LS.OPEN_HUB_CONFIG;
    if (!CFG) return;
    const D = CFG.districts;
    const R = CFG.roads;
    const EL = CFG.elevated;
    const RIV = CFG.river;
    const addCol = helpers.addCollider;
    const addCircleCol = helpers.addCircleCol;
    const addObbCol = helpers.addObbCol;
    const makeWarmWin = helpers.makeWarmWindowMat;
    const createBench = helpers.createParkBench;
    const createLamp = helpers.createStreetLamp;
    const createPlanter = helpers.createFlowerPlanter;
    const createDetailedWin = helpers.createDetailedWindow;
    const createPotted = helpers.createPottedTree;

    // Shared PBR / Toon Materials (allows batchStaticWorldMeshes to collapse static parts!)
    const roadMat = LS.makeSurfaceMat(LS.createGravelPathTexture(), { color: 0xe6dbc5 });
    const asphaltMat = LS.makeStylizedPBRMat(0x525b68, { microKind: 'stone', microRepX: 6, microRepY: 6, roughness: 0.86 });
    const sidewalkMat = LS.makeStylizedPBRMat(0xebe2cf, { microKind: 'stone', microRepX: 10, microRepY: 10, roughness: 0.84 });
    const curbMat = LS.makeStylizedPBRMat(0xcbbda4, { microKind: 'stone', microRepX: 6, microRepY: 1, roughness: 0.80 });
    const stripeMat = LS.makeStylizedPBRMat(0xfffaf0, { microKind: 'stone', roughness: 0.86 });
    const woodDeckMat = LS.makeStylizedPBRMat(0x9a6b43, { microKind: 'wood', microRepX: 4, microRepY: 4, roughness: 0.62 });
    const darkWoodMat = LS.makeStylizedPBRMat(0x694227, { microKind: 'wood', microRepX: 2, microRepY: 2, roughness: 0.56 });
    const creamStucco = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#fbf1df'), microKind: 'stucco', microRepX: 3, microRepY: 2, roughness: 0.86 });
    const warmTrim = LS.makeStylizedPBRMat(0xf4ead8, { microKind: 'stucco', roughness: 0.82 });
    const sandstoneMat = LS.makeStylizedPBRMat(0xead6b8, { microKind: 'stone', microRepX: 3, microRepY: 2, roughness: 0.84 });
    const glassMat = LS.makeStylizedPBRMat(0x99d9f5, { roughness: 0.14, metalness: 0.18, transparent: true, opacity: 0.48 });
    const solidGlassMat = makeWarmWin(0x9bd3f2, 1.0);
    const steelMat = LS.makeStylizedPBRMat(0x3a4756, { roughness: 0.36, metalness: 0.52 });
    const silverMat = LS.makeStylizedPBRMat(0xdce2ea, { roughness: 0.28, metalness: 0.65 });
    const roofTerraMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createRoofTileTexture('#be593a'), microKind: 'roof', microRepX: 4, microRepY: 3, roughness: 0.68 });
    const roofSlateMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createRoofTileTexture('#44647e'), microKind: 'roof', microRepX: 4, microRepY: 3, roughness: 0.68 });
    const concreteMat = LS.makeStylizedPBRMat(0xd9d4ca, { microKind: 'stone', microRepX: 4, microRepY: 2, roughness: 0.84 });

    function makeSign(text, bg, border, col, w, h, font) {
      const tex = LS.createSignTexture(text, {
        bg: bg || '#fff9ef',
        border: border || '#2a9d8f',
        color: col || '#1f2937',
        font: font || 'bold 26px sans-serif',
        width: w || 512,
        height: h || 96
      });
      if (tex) tex.encoding = THREE.sRGBEncoding;
      return new THREE.MeshBasicMaterial({ map: tex });
    }

    // -----------------------------------------------------------------------
    // 1. UNIFIED ROADS, SIDEWALKS, TOWN SQUARE PIAZZA & RIVERFRONT CORNICHE
    // -----------------------------------------------------------------------
    (function buildRoadNetworkAndRiver() {
      const addRoadStrip = (x, z, w, d, rotY, yBase) => {
        const y = yBase || 0.016;
        const sw = new THREE.Mesh(new THREE.BoxGeometry(w + R.sidewalkMargin * 2, 0.03, d + R.sidewalkMargin * 2), sidewalkMat);
        sw.position.set(x, y, z);
        sw.rotation.y = rotY || 0;
        sw.receiveShadow = true;
        worldGroup.add(sw);

        const rd = new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, d), roadMat);
        rd.position.set(x, y + 0.015, z);
        rd.rotation.y = rotY || 0;
        rd.receiveShadow = true;
        worldGroup.add(rd);
      };

      // West & East North-South Avenues (flanking Home Community, linking North <-> Riverfront!)
      addRoadStrip(R.westSpineX, -2.0, R.boulevardWidth, 86.0, 0, 0.015);
      addRoadStrip(R.eastSpineX, -2.0, R.boulevardWidth, 92.0, 0, 0.015);

      // North-South Connector from Town Square down to Home Community North Gate
      addRoadStrip(0.5, -24.0, 7.6, 22.0, 0, 0.017);

      // South Gate Connector from Home Community Gate (z=10) onto South Promenade (z=17.5)
      addRoadStrip(-1.0, 14.0, 7.6, 10.5, 0, 0.017);

      // Main East-West Boulevard (NGSC <-> Town Square / Home North <-> Cosmo City)
      addRoadStrip(0, R.crossAvenueZ, 162.0, R.crossAvenueWidth, 0, 0.018);

      // South-Center Promenade (Dining West <-> Home South Gate <-> Lagoon & Park East)
      addRoadStrip(1.0, R.southCrossZ, 164.0, 6.2, 0, 0.018);

      // Promenade diagonal spur West behind Eatery & Yiwan
      addRoadStrip(-55.0, 17.5, 48.0, 7.2, 0.22, 0.019);

      // Riverfront Corniche stone promenade along entire South / SE shoreline!
      const cornicheLen = 188.0;
      const cornicheAng = -Math.atan(0.075);
      const cornicheMidZ = RIV.shoreZAt(0) - 3.6;
      const cornicheWalk = new THREE.Mesh(new THREE.BoxGeometry(cornicheLen, 0.14, R.cornicheWidth + 2.4), sidewalkMat);
      cornicheWalk.position.set(0, 0.07, cornicheMidZ);
      cornicheWalk.rotation.y = cornicheAng;
      cornicheWalk.receiveShadow = true;
      worldGroup.add(cornicheWalk);

      const cornicheRoad = new THREE.Mesh(new THREE.BoxGeometry(cornicheLen, 0.04, R.cornicheWidth * 0.65), roadMat);
      cornicheRoad.position.set(0, 0.15, cornicheMidZ - 1.0);
      cornicheRoad.rotation.y = cornicheAng;
      cornicheRoad.receiveShadow = true;
      worldGroup.add(cornicheRoad);

      // Wooden Riverside Safety Railings + Low Stone Seawall along Riverfront (prevents walking in water!)
      const railGroup = new THREE.Group();
      const postPts = [];
      for (let rx = -88; rx <= 88; rx += 4.0) {
        const rz = RIV.shoreZAt(rx) - 0.6;
        postPts.push([rx, rz]);
      }
      const seawall = new THREE.Mesh(new THREE.BoxGeometry(194, 0.72, 1.1), curbMat);
      seawall.position.set(0, -0.05, RIV.shoreZAt(0) - 0.45);
      seawall.rotation.y = cornicheAng;
      seawall.receiveShadow = true;
      worldGroup.add(seawall);

      const railBar = new THREE.Mesh(new THREE.BoxGeometry(184, 0.09, 0.10), woodDeckMat);
      railBar.position.set(0, 0.88, RIV.shoreZAt(0) - 0.58);
      railBar.rotation.y = cornicheAng;
      railBar.castShadow = true;
      railGroup.add(railBar);

      const pGeo = new THREE.BoxGeometry(0.14, 0.92, 0.14);
      const pIM = new THREE.InstancedMesh(pGeo, darkWoodMat, postPts.length);
      const dm = new THREE.Object3D();
      postPts.forEach((pt, idx) => {
        dm.position.set(pt[0], 0.46, pt[1]);
        dm.rotation.set(0, cornicheAng, 0);
        dm.scale.set(1, 1, 1);
        dm.updateMatrix();
        pIM.setMatrixAt(idx, dm.matrix);
      });
      pIM.instanceMatrix.needsUpdate = true;
      pIM.castShadow = true;
      worldGroup.add(pIM);
      worldGroup.add(railGroup);

      // Invisible Riverfront Boundary Colliders so players never step off seawall except marina boardwalk
      for (let rx = -92; rx <= 92; rx += 8) {
        addCol(rx, RIV.shoreZAt(rx) + 2.0, 4.4, 2.4);
      }

      // Shimmering Southern / Southeastern River Surface
      const riverShape = new THREE.Shape();
      riverShape.moveTo(-135, -RIV.shoreZAt(-135));
      riverShape.lineTo(135, -RIV.shoreZAt(135));
      riverShape.lineTo(135, -RIV.southExtendZ);
      riverShape.lineTo(-135, -RIV.southExtendZ);
      riverShape.closePath();
      const riverGeo = new THREE.ShapeGeometry(riverShape);
      riverGeo.rotateX(-Math.PI / 2);
      if (riverGeo.attributes.uv) {
        const uv = riverGeo.attributes.uv;
        const posAttr = riverGeo.attributes.position;
        for (let i = 0; i < uv.count; i++) {
          const px = posAttr.getX(i), pz = posAttr.getZ(i);
          const sz = RIV.shoreZAt(px);
          const t = Math.max(0, Math.min(1, (pz - sz) / Math.max(1, RIV.southExtendZ - sz)));
          uv.setXY(i, 0.02 + t * 0.48, (px + 135) / 270);
        }
        uv.needsUpdate = true;
      }
      const riverMesh = new THREE.Mesh(riverGeo, LS.makeWaterMat(0.94));
      riverMesh.position.y = Math.max(RIV.waterLevelY, -0.18);
      riverMesh.receiveShadow = true;
      worldGroup.add(riverMesh);

      // North-Center Town Square Radial Cobblestone Piazza
      const ts = R.townSquareCenter;
      const tsRim = new THREE.Mesh(new THREE.CylinderGeometry(ts.radius + 0.7, ts.radius + 0.9, 0.08, 40), curbMat);
      tsRim.position.set(ts.x, 0.04, ts.z); tsRim.receiveShadow = true; worldGroup.add(tsRim);
      const cobbleTex = (LS.ghibli && LS.ghibli.getPaintedTex)
        ? LS.ghibli.getPaintedTex('cobble', 7, 7)
        : LS.createStonePathTexture();
      const tsFloor = new THREE.Mesh(new THREE.CylinderGeometry(ts.radius, ts.radius, 0.09, 40), LS.makeSurfaceMat(cobbleTex));
      tsFloor.position.set(ts.x, 0.055, ts.z); tsFloor.receiveShadow = true; worldGroup.add(tsFloor);

      // Zebra Crosswalks at Major Intersections
      function addCrosswalk(x, z, rotY, width) {
        const cw = new THREE.Group();
        cw.position.set(x, 0.045, z);
        cw.rotation.y = rotY;
        const n = Math.floor(width / 1.15);
        for (let i = 0; i < n; i++) {
          const sx = -((n - 1) * 0.5) * 1.1 + i * 1.1;
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.02, 2.0), stripeMat);
          bar.position.x = sx;
          cw.add(bar);
        }
        worldGroup.add(cw);
      }
      addCrosswalk(R.westSpineX, -12.0, 0, 6.2);
      addCrosswalk(R.eastSpineX, -12.0, 0, 6.2);
      addCrosswalk(R.westSpineX, 12.0, 0, 6.2);
      addCrosswalk(R.eastSpineX, 12.0, 0, 6.2);
      addCrosswalk(0.5, -22.5, 0, 6.4);
      addCrosswalk(-15.0, R.southCrossZ, Math.PI / 2, 5.4);
      addCrosswalk(15.0, R.southCrossZ, Math.PI / 2, 5.4);
    })();

    // -----------------------------------------------------------------------
    // 2. FAR NORTH: ELEVATED HIGHWAY OVERPASS + ANIMATED BACKGROUND TRAFFIC
    // -----------------------------------------------------------------------
    (function buildOverpassHighway() {
      const ovCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-115, EL.overpassHeightY, -34),
        new THREE.Vector3(-68,  EL.overpassHeightY + 0.3, -53),
        new THREE.Vector3(-18,  EL.overpassHeightY + 0.4, -67),
        new THREE.Vector3(38,   EL.overpassHeightY + 0.2, -77),
        new THREE.Vector3(115,  EL.overpassHeightY, -86)
      ]);
      W.overpassCurve = ovCurve;

      const segs = 38;
      const hwW = EL.overpassWidth;
      const pts = ovCurve.getSpacedPoints(segs);
      for (let i = 0; i < segs; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        const mid = p0.clone().add(p1).multiplyScalar(0.5);
        const len = p0.distanceTo(p1) + 0.12;
        const ang = Math.atan2(p1.x - p0.x, p1.z - p0.z);
        const seg = new THREE.Mesh(new THREE.BoxGeometry(hwW, 0.55, len), concreteMat);
        seg.position.copy(mid);
        seg.rotation.y = ang;
        seg.castShadow = true;
        seg.receiveShadow = true;
        worldGroup.add(seg);

        const deck = new THREE.Mesh(new THREE.BoxGeometry(hwW - 0.8, 0.08, len), asphaltMat);
        deck.position.set(mid.x, mid.y + 0.29, mid.z);
        deck.rotation.y = ang;
        worldGroup.add(deck);

        // Guardrails
        [-hwW * 0.47, hwW * 0.47].forEach(rx => {
          const gr = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, len), concreteMat);
          gr.position.set(mid.x + Math.cos(ang) * rx, mid.y + 0.56, mid.z - Math.sin(ang) * rx);
          gr.rotation.y = ang;
          worldGroup.add(gr);
        });
      }

      // Concrete T-Piers supporting the Overpass
      [0.12, 0.28, 0.44, 0.60, 0.76, 0.90].forEach(u => {
        const p = ovCurve.getPointAt(u);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, p.y - 0.2, 10), concreteMat);
        col.position.set(p.x, (p.y - 0.2) * 0.5, p.z);
        col.castShadow = true;
        worldGroup.add(col);
        addCircleCol(p.x, p.z, 1.05);
      });

      // Instanced Animated Background Vehicles gliding on the Overpass!
      const tc = (CFG.instancing && CFG.instancing.overpassTrafficCount) || 10;
      const carBodyGeo = new THREE.BoxGeometry(1.75, 0.72, 3.6);
      const carCabinGeo = new THREE.BoxGeometry(1.45, 0.54, 1.9);
      carCabinGeo.translate(0, 0.58, -0.1);
      const carBodyIM = new THREE.InstancedMesh(carBodyGeo, LS.makeStylizedPBRMat(0xffffff, { roughness: 0.35 }), tc);
      const carCabinIM = new THREE.InstancedMesh(carCabinGeo, solidGlassMat, tc);
      const palette = [0xe76f51, 0x2a9d8f, 0xf4a261, 0x457b9d, 0xf6bd60, 0x72efdd];
      const colObj = new THREE.Color();
      const trafficMeta = [];
      for (let i = 0; i < tc; i++) {
        colObj.setHex(palette[i % palette.length]);
        carBodyIM.setColorAt(i, colObj);
        trafficMeta.push({
          lane: i % 2 === 0 ? 1 : -1,
          u0: (i / tc),
          speed: 0.028 + (i % 3) * 0.008
        });
      }
      if (carBodyIM.instanceColor) carBodyIM.instanceColor.needsUpdate = true;
      worldGroup.add(carBodyIM);
      worldGroup.add(carCabinIM);
      W.overpassTraffic = { curve: ovCurve, bodyIM: carBodyIM, cabinIM: carCabinIM, meta: trafficMeta };
    })();

    // -----------------------------------------------------------------------
    // 3. NORTH-CENTER: TOWN SQUARE FOUNTAIN, QUIZ KIOSK & ELEVATED MONORAIL
    // -----------------------------------------------------------------------
    (function buildTownSquareAndMonorail() {
      const ts = R.townSquareCenter;

      // Ornate Multi-Tier Centerpiece 3D Fountain
      const fg = new THREE.Group();
      fg.position.set(ts.x, 0.08, ts.z);
      const stone = concreteMat;
      const waterMat = LS.makeWaterMat(0.94);
      const step = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.7, 0.24, 32), sandstoneMat);
      step.position.y = 0.12; step.receiveShadow = true; fg.add(step);
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.95, 0.56, 32), stone);
      wall.position.y = 0.44; wall.castShadow = true; fg.add(wall);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(3.82, 0.28, 10, 32), stone);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.72; fg.add(rim);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(3.62, 30), waterMat);
      pool.rotation.x = -Math.PI / 2; pool.position.y = 0.68; fg.add(pool);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 1.85, 16), stone);
      stem.position.y = 1.4; stem.castShadow = true; fg.add(stem);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 0.62, 0.42, 20), stone);
      bowl.position.y = 2.35; bowl.castShadow = true; fg.add(bowl);
      const bowlWater = new THREE.Mesh(new THREE.CircleGeometry(1.5, 18), waterMat);
      bowlWater.rotation.x = -Math.PI / 2; bowlWater.position.y = 2.57; fg.add(bowlWater);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.34, 0.95, 12), stone);
      spire.position.y = 2.95; fg.add(spire);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), LS.makeStylizedPBRMat(0xd4a359, { roughness: 0.28, metalness: 0.72 }));
      finial.position.y = 3.55; fg.add(finial);
      worldGroup.add(fg);
      addCircleCol(ts.x, ts.z, 4.35);

      // Quiz Kiosk Booth on West edge of Town Square (`home_school`)
      const qk = D.quizKiosk;
      const kg = new THREE.Group();
      kg.position.set(qk.x, 0.08, qk.z);
      kg.rotation.y = qk.rotY;
      const kBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.3, 1.9), sandstoneMat);
      kBody.position.y = 1.15; kBody.castShadow = true; kg.add(kBody);
      const kWin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.95, 1.96), makeWarmWin(0xfff1bf, 1.2));
      kWin.position.y = 1.45; kg.add(kWin);
      const kAwning = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 1.1), LS.makeToonMat(0xe07a5f));
      kAwning.position.set(0, 2.15, 0.95); kAwning.rotation.x = 0.28; kg.add(kAwning);
      const kRoof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 1.15, 4), roofTerraMat);
      kRoof.position.y = 2.85; kRoof.rotation.y = Math.PI / 4; kRoof.castShadow = true; kg.add(kRoof);
      const kSign = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.56, 0.12),
        makeSign('❓ QUIZ KIOSK', '#264653', '#ffd166', '#fffdf7', 320, 88, 'bold 28px sans-serif')
      );
      kSign.position.set(0, 2.55, 1.05); kg.add(kSign);
      worldGroup.add(kg);
      addCircleCol(qk.x, qk.z, 1.55);

      W.zones.push({
        id: 'home_school',
        label: 'Take Town Square Quiz at Kiosk (Ms. Nadia) ❓🏫',
        pos: new THREE.Vector3(qk.x + 1.4, 0, qk.z + 1.6),
        radius: 3.4
      });

      // Town Square Seating Benches facing the Fountain
      [[ts.x - 8.2, ts.z + 5.2, 0.72], [ts.x + 7.2, ts.z + 6.4, -0.58], [ts.x - 5.2, ts.z - 8.4, 2.65]].forEach(b => {
        const bn = createBench();
        bn.position.set(b[0], 0.08, b[1]);
        bn.rotation.y = b[2];
        worldGroup.add(bn);
        addObbCol(b[0], b[1], b[2], 1.12, 0.36);
      });

      // Elevated Monorail Station Platform + Canopy + Viaduct Track (Phase 1 static geometry!)
      const st = EL.monorailStationPos;
      const stG = new THREE.Group();
      stG.position.set(st.x, 0, st.z);
      stG.rotation.y = st.rotY;
      const plat = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.45, 3.6), concreteMat);
      plat.position.set(0, EL.monorailHeightY - 0.1, 2.2); plat.castShadow = true; stG.add(plat);
      const stCanopy = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.24, 5.2), LS.makeStylizedPBRMat(0x2a9d8f, { roughness: 0.45 }));
      stCanopy.position.set(0, EL.monorailHeightY + 2.8, 1.4); stCanopy.castShadow = true; stG.add(stCanopy);
      [-4.6, 0, 4.6].forEach(cx => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, EL.monorailHeightY + 2.7, 10), concreteMat);
        leg.position.set(cx, (EL.monorailHeightY + 2.7) * 0.5, 3.3); leg.castShadow = true; stG.add(leg);
      });
      const stSign = new THREE.Mesh(
        new THREE.BoxGeometry(5.8, 0.82, 0.14),
        makeSign('🚝 TOWN SQUARE MONORAIL', '#1d3557', '#72efdd', '#ffffff', 480, 88, 'bold 26px sans-serif')
      );
      stSign.position.set(0, EL.monorailHeightY + 2.15, 4.02); stG.add(stSign);
      worldGroup.add(stG);
      addCircleCol(st.x + 2.5, st.z + 2.0, 1.4);

      // Sweeping Curved Elevated Monorail Beam (NE Loop -> Town Square Station -> N Highway Curve -> Airport Corridor)
      const monoCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-110, EL.monorailHeightY, -44),
        new THREE.Vector3(-56,  EL.monorailHeightY, -54),
        new THREE.Vector3(-2,   EL.monorailHeightY, -49),
        new THREE.Vector3(11.5, EL.monorailHeightY, -38.5),
        new THREE.Vector3(38,   EL.monorailHeightY, -56),
        new THREE.Vector3(76,   EL.monorailHeightY, -82),
        new THREE.Vector3(112,  EL.monorailHeightY, -90)
      ]);
      W.monorailCurve = monoCurve;
      const mSegs = 44;
      const mPts = monoCurve.getSpacedPoints(mSegs);
      for (let i = 0; i < mSegs; i++) {
        const p0 = mPts[i], p1 = mPts[i + 1];
        const mid = p0.clone().add(p1).multiplyScalar(0.5);
        const len = p0.distanceTo(p1) + 0.12;
        const ang = Math.atan2(p1.x - p0.x, p1.z - p0.z);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(EL.monorailBeamWidth, 0.85, len), concreteMat);
        beam.position.copy(mid); beam.rotation.y = ang; beam.castShadow = true; worldGroup.add(beam);
      }
      // Monorail Viaduct Pillars
      [0.08, 0.24, 0.40, 0.56, 0.72, 0.88].forEach(u => {
        const p = monoCurve.getPointAt(u);
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, p.y - 0.3, 10), concreteMat);
        pil.position.set(p.x, (p.y - 0.3) * 0.5, p.z); pil.castShadow = true; worldGroup.add(pil);
        addCircleCol(p.x, p.z, 0.75);
      });
    })();

    // -----------------------------------------------------------------------
    // 4. FAR NORTHWEST: INTERNATIONAL AIRPORT (Terminal, Runway & Parked Jets)
    // -----------------------------------------------------------------------
    (function buildAirportExterior() {
      const ap = D.airport;
      const g = new THREE.Group();
      g.position.set(ap.x, 0, ap.z);
      g.rotation.y = ap.rotY;

      // Asphalt Apron & Painted Striped Runway!
      const apron = new THREE.Mesh(new THREE.BoxGeometry(44, 0.08, 22), asphaltMat);
      apron.position.set(0, 0.04, -3); apron.receiveShadow = true; g.add(apron);
      const runway = new THREE.Mesh(new THREE.BoxGeometry(66, 0.09, 10.5), asphaltMat);
      runway.position.set(-6, 0.045, -14.5); runway.receiveShadow = true; g.add(runway);
      for (let rx = -34; rx <= 22; rx += 5.5) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 0.45), stripeMat);
        dash.position.set(rx, 0.10, -14.5); g.add(dash);
      }

      // Curved Modern Airport Terminal Hall
      const term = new THREE.Mesh(new THREE.BoxGeometry(24, 6.2, 10.5), creamStucco);
      term.position.set(0, 3.1, 4.5); term.castShadow = true; term.receiveShadow = true; g.add(term);
      const glassWall = new THREE.Mesh(new THREE.BoxGeometry(22.2, 4.4, 10.75), solidGlassMat);
      glassWall.position.set(0, 2.8, 4.5); g.add(glassWall);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.42, 12.6), silverMat);
      roof.position.set(0, 6.35, 4.3); roof.castShadow = true; g.add(roof);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(11.0, 1.25, 0.22),
        makeSign('✈️ INTERNATIONAL AIRPORT', '#0369a1', '#ffd166', '#ffffff', 580, 110, 'bold 30px sans-serif')
      );
      sign.position.set(0, 5.2, 9.95); g.add(sign);

      // Control Tower with Radar Dish
      const atc = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 12.5, 12), concreteMat);
      atc.position.set(-14.5, 6.25, 3.5); atc.castShadow = true; g.add(atc);
      const cab = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.0, 2.2, 12), solidGlassMat);
      cab.position.set(-14.5, 13.0, 3.5); g.add(cab);
      const cabCap = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.0, 12), roofSlateMat);
      cabCap.position.set(-14.5, 14.5, 3.5); g.add(cabCap);

      // 4 Parked Blue-and-White Ghibli Airliners
      const whiteJet = LS.makeToonMat(0xfdfaf3);
      const blueJet = LS.makeToonMat(0x2892d7);
      [-16, -5, 6, 17].forEach((px, idx) => {
        const jg = new THREE.Group();
        jg.position.set(px, 0.85, idx % 2 === 0 ? -4.5 : -11.5);
        jg.rotation.y = -0.35;
        const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 6.4, 12), whiteJet);
        fuse.rotation.z = Math.PI / 2; fuse.castShadow = true; jg.add(fuse);
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 6.8), silverMat);
        wing.position.set(0.3, -0.1, 0); wing.castShadow = true; jg.add(wing);
        const fin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.75, 0.16), blueJet);
        fin.position.set(-2.6, 1.0, 0); jg.add(fin);
        g.add(jg);
      });

      worldGroup.add(g);
      addObbCol(ap.x, ap.z + 3.8, ap.rotY, 13.0, 6.2);

      // Airport Terminal Departures Entrance Trigger!
      const doorX = ap.x + Math.sin(ap.rotY) * 11.4;
      const doorZ = ap.z + Math.cos(ap.rotY) * 11.4;
      W.zones.push({
        id: 'airport_departures',
        label: 'Fly Worldwide at International Airport ✈️🌍',
        pos: new THREE.Vector3(doorX, 0, doorZ),
        radius: 4.4
      });
    })();

    // -----------------------------------------------------------------------
    // 5. NORTHWEST: NGSC SPORTS CLUB (Glass Squash Courts, Pool & Field)
    // -----------------------------------------------------------------------
    (function buildNGSCDistrict() {
      const ng = D.ngsc;
      const g = new THREE.Group();
      g.position.set(ng.x, 0, ng.z);

      // Campus Base Deck & Perimeter Stone Wall
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(36, 0.10, 20), LS.makeStylizedPBRMat(0x7ac36a, { microKind: 'grass', roughness: 0.86 }));
      lawn.position.y = 0.05; lawn.receiveShadow = true; g.add(lawn);

      const wallN = new THREE.Mesh(new THREE.BoxGeometry(36.2, 1.35, 0.45), creamStucco);
      wallN.position.set(0, 0.68, -10.0); wallN.castShadow = true; g.add(wallN);
      const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 20.0), creamStucco);
      wallW.position.set(-18.0, 0.68, 0); g.add(wallW);
      const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 20.0), creamStucco);
      wallE.position.set(18.0, 0.68, 0); g.add(wallE);

      // A. Glass-Walled Squash Courts (West side of NGSC campus)
      const sqDeck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.14, 11.5), woodDeckMat);
      sqDeck.position.set(-11.2, 0.12, -1.5); sqDeck.receiveShadow = true; g.add(sqDeck);
      const sqFrame = new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.2, 11.6), glassMat);
      sqFrame.position.set(-11.2, 2.7, -1.5); g.add(sqFrame);
      const sqRoof = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.24, 12.0), LS.makeStylizedPBRMat(0x2a9d8f, { roughness: 0.5 }));
      sqRoof.position.set(-11.2, 5.35, -1.5); sqRoof.castShadow = true; g.add(sqRoof);
      // Steel vertical mullions around squash pavilion
      [-16.4, -13.0, -9.4, -6.0].forEach(mx => {
        [-7.2, 4.2].forEach(mz => {
          const mul = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.2, 0.16), steelMat);
          mul.position.set(mx, 2.7, mz); g.add(mul);
        });
      });

      // B. Olympic Swimming Pool (Center of NGSC campus)
      const pDeck = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.14, 14.5), sandstoneMat);
      pDeck.position.set(-0.2, 0.11, -1.2); pDeck.receiveShadow = true; g.add(pDeck);
      const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 11.6), LS.makeWaterMat(0.95));
      poolWater.rotation.x = -Math.PI / 2; poolWater.position.set(-0.2, 0.20, -1.2); g.add(poolWater);
      const laneRope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 11.4, 8), LS.makeToonMat(0xf4a261));
      laneRope.rotation.x = Math.PI / 2; laneRope.position.set(-0.2, 0.22, -1.2); g.add(laneRope);

      // C. Striped Green Sports Field + Goalposts (East side of NGSC campus)
      const pitch = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.12, 15.0), LS.makeToonMat(0x52a648));
      pitch.position.set(11.2, 0.10, -1.0); pitch.receiveShadow = true; g.add(pitch);
      const pitchRing = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.78, 24), stripeMat);
      pitchRing.rotation.x = -Math.PI / 2; pitchRing.position.set(11.2, 0.17, -1.0); g.add(pitchRing);
      [-7.8, 5.8].forEach(gz => {
        const barTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.10, 0.10), stripeMat);
        barTop.position.set(11.2, 1.5, gz); g.add(barTop);
        [-1.65, 1.65].forEach(gx => {
          const gp = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.5, 0.10), stripeMat);
          gp.position.set(11.2 + gx, 0.75, gz); g.add(gp);
        });
      });

      const ngSign = new THREE.Mesh(
        new THREE.BoxGeometry(8.2, 1.05, 0.2),
        makeSign('🎾 NGSC SPORTS CLUB 🏊‍♀️', '#0284c7', '#fde047', '#ffffff', 520, 96, 'bold 28px sans-serif')
      );
      ngSign.position.set(0, 2.2, 9.2); g.add(ngSign);

      worldGroup.add(g);
      // Colliders keep the open walkway in front of NGSC clear while protecting buildings
      addCol(ng.x - 11.2, ng.z - 2.5, 5.5, 5.5);
      addCol(ng.x - 0.2, ng.z - 1.2, 4.2, 6.2);

      // Preserve live Squash & Swim interaction triggers right at NGSC front promenade!
      W.ngscSquashCenter = { x: ng.x - 11.2, z: ng.z - 1.5 };
      W.ngscPoolCenter   = { x: ng.x - 0.2,  z: ng.z - 1.2 };
      W.zones.push(
        { id: 'ngsc_squash', label: 'Play Squash at NGSC Courts 🎾', pos: new THREE.Vector3(ng.x - 11.2, 0, ng.z + 6.8), radius: 3.6 },
        { id: 'ngsc_swim',   label: 'Swim Together in NGSC Pool 🏊‍♀️', pos: new THREE.Vector3(ng.x - 0.2,  0, ng.z + 7.2), radius: 3.6 }
      );
    })();

    // -----------------------------------------------------------------------
    // 6. NORTHEAST: COSMO CITY ARCADE + ADJACENT PRIZE & OUTFIT SHOP
    // -----------------------------------------------------------------------
    (function buildCosmoAndBoutique() {
      const cc = D.cosmoCity;
      const g = new THREE.Group();
      g.position.set(cc.x, 0, cc.z);
      g.rotation.y = cc.rotY;

      // Pastel Piazza & Cosmo City Arcade Pavilion
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 13.8, 0.09, 28), LS.makeStylizedPBRMat(0xf4dce8, { microKind: 'stone', roughness: 0.78 }));
      pad.position.set(2, 0.045, 2.5); pad.receiveShadow = true; g.add(pad);

      const hall = new THREE.Mesh(new THREE.BoxGeometry(16.0, 6.2, 10.2), LS.makeStylizedPBRMat(0xd4b6e6, { microKind: 'stucco', roughness: 0.76 }));
      hall.position.y = 3.1; hall.castShadow = true; hall.receiveShadow = true; g.add(hall);
      const band = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.45, 10.7), LS.makeEmissiveMat(0xff99c8, 0xff7aa2, 0.55));
      band.position.y = 6.25; g.add(band);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.32, 3.4), LS.makeStylizedPBRMat(0x52c7f2, { roughness: 0.4 }));
      canopy.position.set(0, 3.6, 6.4); canopy.castShadow = true; g.add(canopy);
      const cDoor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.9, 0.24), makeWarmWin(0xffe066, 1.3));
      cDoor.position.set(0, 1.45, 5.15); g.add(cDoor);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(7.8, 1.55, 0.24),
        makeSign('🕹️ COSMO CITY', '#2b194d', '#f472b6', '#72efdd', 512, 128, 'bold 42px sans-serif')
      );
      sign.position.set(0, 5.15, 5.25); g.add(sign);

      // Cute colorful outdoor parasol tables in Cosmo plaza!
      [[-5.2, 8.6, 0xff8fab], [5.2, 8.6, 0x72efdd]].forEach(pt => {
        const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 12), warmTrim);
        tbl.position.set(pt[0], 0.78, pt[1]); g.add(tbl);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.5, 7), silverMat);
        pole.position.set(pt[0], 1.25, pt[1]); g.add(pole);
        const umb = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.55, 8), LS.makeToonMat(pt[2]));
        umb.position.set(pt[0], 2.55, pt[1]); umb.castShadow = true; g.add(umb);
      });

      worldGroup.add(g);
      addObbCol(cc.x, cc.z, cc.rotY, 8.2, 5.3);

      const cosmoDoorX = cc.x + Math.sin(cc.rotY) * 6.8;
      const cosmoDoorZ = cc.z + Math.cos(cc.rotY) * 6.8;
      W.zones.push({
        id: 'enter_cosmo_city',
        label: 'Step Inside Cosmo City Arcade 🕹️🚀',
        pos: new THREE.Vector3(cosmoDoorX, 0, cosmoDoorZ),
        radius: 3.8
      });

      // Adjacent Prize & Outfit Shop Stall (NE East side)
      const po = D.prizeOutfitShop;
      const sg = new THREE.Group();
      sg.position.set(po.x, 0, po.z);
      sg.rotation.y = po.rotY;
      const sBox = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.8, 5.2), LS.makeStylizedPBRMat(0xffe5d9, { microKind: 'stucco', roughness: 0.80 }));
      sBox.position.y = 1.9; sBox.castShadow = true; sg.add(sBox);
      const sAwning = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 1.8), LS.makeToonMat(0xf4a261));
      sAwning.position.set(0, 3.25, 3.15); sAwning.rotation.x = 0.25; sg.add(sAwning);
      const sWin = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.9, 0.22), makeWarmWin(0xffe9b5, 1.2));
      sWin.position.set(0, 1.45, 2.62); sg.add(sWin);
      const sSign = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.88, 0.16),
        makeSign('🎀 PRIZE & OUTFIT SHOP', '#fff5f7', '#ec4899', '#831843', 460, 88, 'bold 24px sans-serif')
      );
      sSign.position.set(0, 4.1, 2.68); sg.add(sSign);
      worldGroup.add(sg);
      addObbCol(po.x, po.z, po.rotY, 3.6, 2.8);
    })();

    // -----------------------------------------------------------------------
    // 7. WEST: DINING PROMENADE (Eatery, Yiwan, Kids' Library & Museum, Gelato)
    // -----------------------------------------------------------------------
    (function buildDiningPromenade() {
      function addStorefront(pos, rotY, w, h, d, bodyHex, trimHex, signTxt, signBg, signBorder, doorZoneId, doorLabel) {
        const g = new THREE.Group();
        g.position.set(pos.x, 0, pos.z);
        g.rotation.y = rotY;
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture(bodyHex), microKind: 'stucco', roughness: 0.84 }));
        body.position.y = h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.36, d + 0.8), LS.makeToonMat(trimHex));
        roof.position.y = h + 0.18; roof.castShadow = true; g.add(roof);
        const awn = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, 0.2, 1.8), LS.makeToonMat(trimHex));
        awn.position.set(0, 2.95, d * 0.5 + 0.75); awn.rotation.x = 0.25; awn.castShadow = true; g.add(awn);
        const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 2.0, 0.24), makeWarmWin(0xffebb5, 1.15));
        win.position.set(0, 1.55, d * 0.5 + 0.08); g.add(win);
        const sign = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.72, 0.96, 0.18),
          makeSign(signTxt, signBg, signBorder, '#1f2937', 520, 96, 'bold 26px sans-serif')
        );
        sign.position.set(0, h - 0.55, d * 0.5 + 0.16); g.add(sign);

        // Patio Umbrella & Table in front
        const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.07, 10), warmTrim);
        tbl.position.set(-w * 0.22, 0.75, d * 0.5 + 2.4); g.add(tbl);
        const umb = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.45, 8), LS.makeToonMat(trimHex));
        umb.position.set(-w * 0.22, 2.42, d * 0.5 + 2.4); g.add(umb);

        worldGroup.add(g);
        addObbCol(pos.x, pos.z, rotY, w * 0.52, d * 0.54);

        if (doorZoneId) {
          const dx = pos.x + Math.sin(rotY) * (d * 0.5 + 2.6);
          const dz = pos.z + Math.cos(rotY) * (d * 0.5 + 2.6);
          W.zones.push({ id: doorZoneId, label: doorLabel, pos: new THREE.Vector3(dx, 0, dz), radius: 3.4 });
        }
      }

      addStorefront(
        D.eatery, D.eatery.rotY, 12.2, 5.2, 8.2, '#f9e3c6', 0xc97b36,
        '🍲 EATERY RESTAURANT', '#fff7eb', '#c97b36',
        'enter_eatery', 'Dine Inside Eatery Restaurant 🍲'
      );
      addStorefront(
        D.yiwan, D.yiwan.rotY, 12.6, 5.4, 8.2, '#f3ebd3', 0x3b8c66,
        '🥟 YIWAN RESTAURANT', '#f2fbf5', '#2a9d8f',
        'enter_yiwan', 'Dine Inside Yiwan Restaurant 🥟'
      );
      addStorefront(
        D.libraryMuseum, D.libraryMuseum.rotY, 11.4, 5.6, 7.8, '#f6eedc', 0x4f759b,
        "📚 KIDS' LIBRARY & MUSEUM", '#f0f7ff', '#3b82f6',
        'home_school', "Visit Kids' Library & Quiz Desk 📚✨"
      );

      // Cute Pastel Pink Gelato Pushcart outside Yiwan & Library!
      const gc = D.gelatoCart;
      const gcg = new THREE.Group();
      gcg.position.set(gc.x, 0, gc.z);
      gcg.rotation.y = gc.rotY;
      const cartBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.0, 1.25), LS.makeToonMat(0xffb3c6));
      cartBody.position.y = 0.72; cartBody.castShadow = true; gcg.add(cartBody);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.55, 8), LS.makeToonMat(0xfff5d6));
      canopy.position.y = 2.55; canopy.castShadow = true; gcg.add(canopy);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 7), darkWoodMat);
      pole.position.y = 1.75; gcg.add(pole);
      worldGroup.add(gcg);
      addCircleCol(gc.x, gc.z, 1.25);
    })();

    // -----------------------------------------------------------------------
    // 8. CENTER-SOUTH: NEIGHBORHOOD BAKERY & CAFE KIOSKS (Flanking Home)
    // -----------------------------------------------------------------------
    (function buildBakeryKiosks() {
      [D.bakeryNorth, D.bakerySouth].forEach((bk, idx) => {
        const bg = new THREE.Group();
        bg.position.set(bk.x, 0, bk.z);
        bg.rotation.y = bk.rotY;
        const box = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 3.0), sandstoneMat);
        box.position.y = 1.5; box.castShadow = true; bg.add(box);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.25, 4), roofTerraMat);
        roof.position.y = 3.6; roof.rotation.y = Math.PI / 4; bg.add(roof);
        const awn = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 1.25), LS.makeToonMat(0xe76f51));
        awn.position.set(0, 2.55, 1.85); awn.rotation.x = 0.25; bg.add(awn);
        const sg = new THREE.Mesh(
          new THREE.BoxGeometry(3.8, 0.68, 0.12),
          makeSign('🥐 BAKERY & CAFE', '#fff7eb', '#d97706', '#78350f', 420, 80, 'bold 24px sans-serif')
        );
        sg.position.set(0, 3.15, 1.56); bg.add(sg);
        worldGroup.add(bg);
        addCircleCol(bk.x, bk.z, 2.2);
      });
    })();

    // -----------------------------------------------------------------------
    // 9. EAST: NANA & GEDO'S COTTAGE, LANDSCAPED LAGOON + PIER, PARK & GAZEBO
    // -----------------------------------------------------------------------
    (function buildEastDistrict() {
      // A. Nana & Gedo's Cottage (`nanaGedoHouse`)
      const ng = D.nanaGedoHouse;
      const g = new THREE.Group();
      g.position.set(ng.x, 0, ng.z);
      g.rotation.y = ng.rotY;

      const cottage = new THREE.Mesh(new THREE.BoxGeometry(12.2, 5.2, 8.6), creamStucco);
      cottage.position.y = 2.6; cottage.castShadow = true; cottage.receiveShadow = true; g.add(cottage);
      const cBase = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.1, 9.0), sandstoneMat);
      cBase.position.y = 0.55; g.add(cBase);
      const cRoof = new THREE.Mesh(new THREE.ConeGeometry(9.2, 3.0, 4), roofTerraMat);
      cRoof.position.y = 6.6; cRoof.rotation.y = Math.PI / 4; cRoof.scale.set(1.06, 1.0, 0.78);
      cRoof.castShadow = true; g.add(cRoof);
      const veranda = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.24, 3.2), woodDeckMat);
      veranda.position.set(0, 0.14, 5.7); veranda.receiveShadow = true; g.add(veranda);
      const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.20, 3.4), darkWoodMat);
      porchRoof.position.set(0, 3.2, 5.7); porchRoof.rotation.x = 0.14; porchRoof.castShadow = true; g.add(porchRoof);

      [-3.8, 3.8].forEach(wx => {
        const dw = createDetailedWin(2.2, 1.65, makeWarmWin(0xffe7b2, 1.15), darkWoodMat, 0x2a9d8f);
        dw.position.set(wx, 2.0, 4.35); g.add(dw);
      });
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.55, 0.22), darkWoodMat);
      door.position.set(0, 1.35, 4.36); g.add(door);
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.96, 0.18),
        makeSign("🏡 NANA & GEDO'S HOUSE 💛", '#fff9ef', '#c66b47', '#4a2b14', 560, 96, 'bold 25px sans-serif')
      );
      sign.position.set(0, 4.4, 4.46); g.add(sign);

      worldGroup.add(g);
      addObbCol(ng.x, ng.z, ng.rotY, 6.4, 4.8);

      const dX = ng.x + Math.sin(ng.rotY) * 6.8;
      const dZ = ng.z + Math.cos(ng.rotY) * 6.8;
      W.zones.push({
        id: 'enter_grandparents',
        label: "Step Inside Nana & Gedo's House 🫖💛",
        pos: new THREE.Vector3(dX - 1.5, 0, dZ),
        radius: 3.4
      });
      W.zones.push({
        id: 'enter_gedo_mahmoud',
        label: "Visit Gedo Mahmoud & Nana Omaima's Living Room 🏡",
        pos: new THREE.Vector3(dX + 2.2, 0, dZ),
        radius: 3.2
      });

      // B. Landscaped Lagoon & Wooden Fishing Pier (Phase 1 geometry only — Phase 2 adds fishing!)
      const lg = D.lagoonPond;
      const lagShape = new THREE.Shape();
      lagShape.moveTo(-11.5, 0);
      lagShape.bezierCurveTo(-12.5, 7.8, -3.5, 10.2, 2.2, 9.6);
      lagShape.bezierCurveTo(10.8, 8.8, 12.6, 2.8, 11.0, -3.5);
      lagShape.bezierCurveTo(9.2, -9.2, -0.5, -10.0, -6.2, -7.8);
      lagShape.bezierCurveTo(-10.5, -6.0, -10.8, -3.0, -11.5, 0);
      const lagGeo = new THREE.ShapeGeometry(lagShape, 24);
      lagGeo.rotateX(-Math.PI / 2);
      if (lagGeo.attributes.uv) {
        const luv = lagGeo.attributes.uv;
        for (let i = 0; i < luv.count; i++) luv.setXY(i, 0.5, 0.5);
        luv.needsUpdate = true;
      }
      const lagWater = new THREE.Mesh(lagGeo, LS.makeWaterMat(0.94));
      lagWater.position.set(lg.x, 0.06, lg.z);
      lagWater.receiveShadow = true;
      worldGroup.add(lagWater);

      // Reeds & Lily Pads around the Lagoon edge
      const padMat = LS.makeToonMat(0x3f8f47);
      [[-5.5, 4.2], [-2.2, -5.0], [5.5, 3.8], [3.5, -4.5], [-6.8, -1.5]].forEach(lp => {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 10), padMat);
        pad.position.set(lg.x + lp[0], 0.09, lg.z + lp[1]);
        worldGroup.add(pad);
      });
      addCircleCol(lg.x, lg.z, 9.5);

      // Wooden Fishing Pier extending onto the north/east shore
      const pr = D.lagoonPier;
      const pierG = new THREE.Group();
      pierG.position.set(pr.x, 0, pr.z);
      pierG.rotation.y = pr.rotY;
      const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 6.8), woodDeckMat);
      pierDeck.position.set(0, 0.42, 1.8); pierDeck.castShadow = true; pierDeck.receiveShadow = true; pierG.add(pierDeck);
      [[-1.45, -1.2], [1.45, -1.2], [-1.45, 4.8], [1.45, 4.8]].forEach(pp => {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.9, 8), darkWoodMat);
        pil.position.set(pp[0], 0.3, pp[1]); pierG.add(pil);
      });
      const pierBench = createBench();
      pierBench.scale.set(0.82, 0.82, 0.82);
      pierBench.position.set(-0.6, 0.52, 3.6);
      pierBench.rotation.y = Math.PI * 0.25;
      pierG.add(pierBench);
      worldGroup.add(pierG);

      // C. Community Park & Pet Corner (East Fenced Lawn + Gazebo)
      const cp = D.communityPark;
      const parkPad = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.08, 22.0), LS.makeToonMat(0x7ac36a));
      parkPad.position.set(cp.x, 0.04, cp.z); parkPad.receiveShadow = true; worldGroup.add(parkPad);

      // Corner Octagonal Gazebo in Community Park
      const gaz = new THREE.Group();
      gaz.position.set(cp.x + 6.5, 0.06, cp.z - 6.5);
      const gFloor = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.2, 0.24, 8), sandstoneMat);
      gFloor.position.y = 0.12; gaz.add(gFloor);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.9, 8), darkWoodMat);
        post.position.set(Math.cos(a) * 2.55, 1.55, Math.sin(a) * 2.55); gaz.add(post);
      }
      const gRoof = new THREE.Mesh(new THREE.ConeGeometry(3.55, 1.65, 6), LS.makeToonMat(0x3f6e5c));
      gRoof.position.y = 3.75; gRoof.castShadow = true; gaz.add(gRoof);
      worldGroup.add(gaz);
      addCircleCol(cp.x + 6.5, cp.z - 6.5, 2.75);

      const pSign = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.88, 0.16),
        makeSign('🐾 COMMUNITY PARK & PET CORNER', '#eef7ed', '#2a9d8f', '#1b4332', 460, 88, 'bold 22px sans-serif')
      );
      pSign.position.set(cp.x - 2.0, 2.2, cp.z - 10.6); worldGroup.add(pSign);

      // Park benches
      [[cp.x - 6.2, cp.z + 1.0, Math.PI / 2], [cp.x + 2.0, cp.z + 6.8, Math.PI]].forEach(b => {
        const bn = createBench();
        bn.position.set(b[0], 0.06, b[1]); bn.rotation.y = b[2]; worldGroup.add(bn);
        addObbCol(b[0], b[1], b[2], 1.12, 0.36);
      });
    })();

    // -----------------------------------------------------------------------
    // 10. SOUTH-CENTER: PEDESTRIAN PLAZA & GALLERIA (Multi-Level + Escalators)
    // -----------------------------------------------------------------------
    (function buildGalleriaComplex() {
      const gl = D.galleria;
      const g = new THREE.Group();
      g.position.set(gl.x, 0, gl.z);

      // Open-air stone plaza court
      const court = new THREE.Mesh(new THREE.BoxGeometry(28, 0.10, 18), sidewalkMat);
      court.position.y = 0.05; court.receiveShadow = true; g.add(court);

      // West & East Two-Story Galleria Wings with Green Rooftop Terraces
      [-9.5, 9.5].forEach((wx, idx) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(8.2, 6.2, 14.5), creamStucco);
        wing.position.set(wx, 3.1, 0); wing.castShadow = true; wing.receiveShadow = true; g.add(wing);
        const roofGrass = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 13.4), LS.makeToonMat(0x52a648));
        roofGrass.position.set(wx, 6.26, 0); g.add(roofGrass);
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.55, 14.7), glassMat);
        parapet.position.set(wx, 6.5, 0); g.add(parapet);
        const shops = new THREE.Mesh(new THREE.BoxGeometry(8.35, 2.2, 11.2), makeWarmWin(0xffe7b2, 1.1));
        shops.position.set(wx, 1.4, 0); g.add(shops);
        const awn = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 12.2), LS.makeToonMat(idx === 0 ? 0xe76f51 : 0x2a9d8f));
        awn.position.set(wx > 0 ? wx - 4.7 : wx + 4.7, 2.7, 0);
        g.add(awn);
        addCol(gl.x + wx, gl.z, 4.2, 7.4);
      });

      // Connecting North Skybridge & Upper Promenade
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(12.0, 1.4, 5.2), creamStucco);
      bridge.position.set(0, 5.4, -4.6); bridge.castShadow = true; g.add(bridge);
      const bridgeParapet = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.6, 5.4), glassMat);
      bridgeParapet.position.set(0, 6.4, -4.6); g.add(bridgeParapet);

      // Twin Diagonal Outdoor Escalators ascending from Plaza Center to Upper Wings!
      [-3.2, 3.2].forEach(ex => {
        const esc = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.45, 9.2), silverMat);
        esc.position.set(ex, 2.95, 1.0);
        esc.rotation.x = 0.58;
        esc.castShadow = true;
        g.add(esc);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.85, 9.2), glassMat);
        rail.position.set(ex, 3.45, 1.0);
        rail.rotation.x = 0.58;
        g.add(rail);
      });

      const galSign = new THREE.Mesh(
        new THREE.BoxGeometry(8.8, 1.05, 0.2),
        makeSign('🛍️ PEDESTRIAN PLAZA & GALLERIA', '#fffaf0', '#2a9d8f', '#1e293b', 560, 96, 'bold 26px sans-serif')
      );
      galSign.position.set(0, 6.8, -1.9); g.add(galSign);
      worldGroup.add(g);
    })();

    // -----------------------------------------------------------------------
    // 11. SOUTHWEST: WATERFRONT MARINA (Boardwalk, Docks, Swan & Felucca Boats)
    // -----------------------------------------------------------------------
    (function buildWaterfrontMarina() {
      const mr = D.marina;
      const g = new THREE.Group();
      g.position.set(mr.x, 0, mr.z);
      g.rotation.y = mr.rotY;

      // Timber Boardwalk Deck overlooking SW River
      const bw = new THREE.Mesh(new THREE.BoxGeometry(38, 0.24, 6.2), woodDeckMat);
      bw.position.set(0, 0.14, 0); bw.receiveShadow = true; g.add(bw);

      // 4 Projecting Wooden Finger Docks extending South into River!
      const pierXs = [-14, -5, 4, 13];
      pierXs.forEach((px, idx) => {
        const dk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 11.5), woodDeckMat);
        dk.position.set(px, 0.10, 8.2); dk.receiveShadow = true; g.add(dk);
      });

      // Instanced Dock Pilings
      const pileGeo = new THREE.CylinderGeometry(0.15, 0.17, 1.6, 8);
      const pileIM = new THREE.InstancedMesh(pileGeo, darkWoodMat, pierXs.length * 4);
      const dm = new THREE.Object3D();
      let pi = 0;
      pierXs.forEach(px => {
        [4.5, 13.5].forEach(pz => {
          [-1.35, 1.35].forEach(ox => {
            dm.position.set(px + ox, 0.35, pz);
            dm.rotation.set(0, 0, 0);
            dm.scale.set(1, 1, 1);
            dm.updateMatrix();
            pileIM.setMatrixAt(pi++, dm.matrix);
          });
        });
      });
      pileIM.instanceMatrix.needsUpdate = true;
      g.add(pileIM);

      // Moored Swan Pedal Boats (West piers)
      const whiteMat = LS.makeToonMat(0xfffdf8);
      const pinkMat = LS.makeToonMat(0xff99c8);
      [-10.2, -1.2].forEach((bx, bi) => {
        const sw = new THREE.Group();
        sw.position.set(bx, -0.05, 8.8);
        sw.rotation.y = 0.18;
        const hull = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.65, 2.75), bi === 0 ? whiteMat : pinkMat);
        hull.castShadow = true; sw.add(hull);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.15, 8), whiteMat);
        neck.position.set(0, 0.72, 1.15); neck.rotation.x = 0.25; sw.add(neck);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), whiteMat);
        head.position.set(0, 1.32, 1.35); sw.add(head);
        g.add(sw);
      });

      // 2 White-Sailed Nile Felucca Boats moored at East Marina Docks
      [8.2, 16.5].forEach((fx, fi) => {
        const fl = new THREE.Group();
        fl.position.set(fx, -0.02, 10.5 + fi * 1.4);
        fl.rotation.y = -0.35;
        const fHull = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.72, 4.8), darkWoodMat);
        fHull.castShadow = true; fl.add(fHull);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.2, 8), darkWoodMat);
        mast.position.set(0, 2.7, 0.2); fl.add(mast);
        const sail = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.6, 3), whiteMat);
        sail.position.set(0, 3.0, -0.2);
        sail.scale.set(0.18, 1.0, 1.1);
        sail.castShadow = true; fl.add(sail);
        g.add(fl);
      });

      const mSign = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.96, 0.18),
        makeSign('⛵ WATERFRONT MARINA', '#e0f2fe', '#0284c7', '#0c4a6e', 480, 92, 'bold 28px sans-serif')
      );
      mSign.position.set(-1.5, 2.1, -2.5); g.add(mSign);

      worldGroup.add(g);
    })();

    // -----------------------------------------------------------------------
    // 12. SOUTHEAST: MAI & MOSTAFA'S APARTMENTS TOWER
    // -----------------------------------------------------------------------
    (function buildMaiMostafaTower() {
      const mm = D.maiMostafaTower;
      const g = new THREE.Group();
      g.position.set(mm.x, 0, mm.z);
      g.rotation.y = mm.rotY;

      // 5-Story Modern Riverfront Apartment Tower
      const tower = new THREE.Mesh(new THREE.BoxGeometry(14.5, 16.5, 11.2), creamStucco);
      tower.position.y = 8.25; tower.castShadow = true; tower.receiveShadow = true; g.add(tower);
      const base = new THREE.Mesh(new THREE.BoxGeometry(14.9, 3.0, 11.6), sandstoneMat);
      base.position.y = 1.5; g.add(base);

      // Floor-to-ceiling windows & planted balconies across floors 2-5
      [4.2, 7.6, 11.0, 14.4].forEach(by => {
        const winRow = new THREE.Mesh(new THREE.BoxGeometry(12.2, 2.1, 11.35), solidGlassMat);
        winRow.position.y = by + 0.3; g.add(winRow);
        const bal = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.24, 12.4), woodDeckMat);
        bal.position.y = by - 0.85; bal.castShadow = true; g.add(bal);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(15.7, 0.68, 12.5), glassMat);
        rail.position.y = by - 0.42; g.add(rail);
      });

      // Green Rooftop Garden Crown
      const roof = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.42, 11.6), LS.makeToonMat(0x52a648));
      roof.position.y = 16.7; g.add(roof);

      const mmAwning = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 2.6), LS.makeToonMat(0xe07a5f));
      mmAwning.position.set(0, 3.2, 6.7); g.add(mmAwning);
      const mmSign = new THREE.Mesh(
        new THREE.BoxGeometry(7.8, 1.02, 0.18),
        makeSign("🏙️ MAI & MOSTAFA'S APARTMENTS", '#fff7ed', '#e07a5f', '#7c2d12', 580, 96, 'bold 24px sans-serif')
      );
      mmSign.position.set(0, 4.1, 5.9); g.add(mmSign);

      worldGroup.add(g);
      addObbCol(mm.x, mm.z, mm.rotY, 7.6, 6.0);

      const lobbyX = mm.x - Math.sin(mm.rotY) * 7.6;
      const lobbyZ = mm.z - Math.cos(mm.rotY) * 7.6; // North/Street side lobby facing Plaza!
      W.zones.push({
        id: 'enter_mai_mostafa',
        label: "Take Elevator to Mai & Mostafa's Home 🏙️🎲",
        pos: new THREE.Vector3(mm.x - 1.2, 0, mm.z - 8.2),
        radius: 3.8
      });
    })();

    // -----------------------------------------------------------------------
    // 13. INSTANCED BOULEVARD TREES, CORNICHE PALMS & STREET LAMPS (<10 draw calls!)
    // -----------------------------------------------------------------------
    (function buildInstancedFoliageAndLamps() {
      const dm = new THREE.Object3D();

      // Boulevard Deciduous Trees (2 InstancedMeshes: Trunk + Lush Canopy!)
      const treeCoords = [];
      // West & East Avenues + Boulevards
      [-31, -27, -17, -14, -7, 0, 8, 15, 25, 32].forEach(z => {
        if (Math.abs(z + 17.5) > 4.2) {
          treeCoords.push([R.westSpineX - 5.2, z], [R.eastSpineX + 5.2, z]);
        }
      });
      // E-W Avenue Trees
      [-68, -56, -44, -32, 30, 44, 58, 74].forEach(x => {
        treeCoords.push([x, R.crossAvenueZ - 5.2], [x, R.crossAvenueZ + 5.2]);
      });
      // Around Town Square & East Park
      [[15, -49], [-12, -49], [16, -28], [-12, -28], [62, 6], [85, 6], [85, 22], [65, 24]].forEach(p => treeCoords.push(p));

      function mergeGeos(geos) {
        const nonIdx = geos.map(g => (g.index ? g.toNonIndexed() : g));
        let totalVerts = 0;
        nonIdx.forEach(g => { totalVerts += g.attributes.position.count; });
        const pos = new Float32Array(totalVerts * 3);
        const norm = new Float32Array(totalVerts * 3);
        let off = 0;
        nonIdx.forEach(g => {
          pos.set(g.attributes.position.array, off);
          if (g.attributes.normal) norm.set(g.attributes.normal.array, off);
          off += g.attributes.position.array.length;
        });
        const merged = new THREE.BufferGeometry();
        merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
        return merged;
      }

      const tBase = new THREE.CylinderGeometry(0.20, 0.34, 2.8, 7); tBase.translate(0, 1.4, 0);
      const tBr1 = new THREE.CylinderGeometry(0.10, 0.16, 1.35, 6); tBr1.rotateZ(0.55); tBr1.translate(-0.42, 2.75, 0);
      const tBr2 = new THREE.CylinderGeometry(0.10, 0.16, 1.25, 6); tBr2.rotateZ(-0.52); tBr2.translate(0.42, 2.85, 0.15);
      const trunkGeo = mergeGeos([tBase, tBr1, tBr2]);

      const cTop = new THREE.DodecahedronGeometry(1.55, 1); cTop.scale(1.1, 0.88, 1.05); cTop.translate(0, 4.35, 0);
      const cL = new THREE.DodecahedronGeometry(1.25, 1); cL.scale(1.15, 0.85, 1.1); cL.translate(-1.05, 3.35, 0.25);
      const cR = new THREE.DodecahedronGeometry(1.22, 1); cR.scale(1.15, 0.85, 1.1); cR.translate(1.05, 3.40, -0.2);
      const cF = new THREE.DodecahedronGeometry(1.18, 1); cF.scale(1.1, 0.82, 1.1); cF.translate(0.1, 3.25, 0.95);
      const canopyGeo = mergeGeos([cTop, cL, cR, cF]);

      const trunkIM = new THREE.InstancedMesh(trunkGeo, darkWoodMat, treeCoords.length);
      const canopyIM = new THREE.InstancedMesh(canopyGeo, LS.makeStylizedPBRMat(0x52a648, { microKind: 'grass', roughness: 0.78 }), treeCoords.length);
      trunkIM.castShadow = true; canopyIM.castShadow = true; canopyIM.receiveShadow = true;
      const col = new THREE.Color();
      const foliageColors = [0x4c9e47, 0x62b354, 0x3f8f47, 0xf7a8c4]; // lush greens + sakura accents!
      treeCoords.forEach((pt, i) => {
        const s = 0.85 + (i % 4) * 0.14;
        dm.position.set(pt[0], 0, pt[1]);
        dm.rotation.set(0, i * 0.9, 0);
        dm.scale.set(s, s, s);
        dm.updateMatrix();
        trunkIM.setMatrixAt(i, dm.matrix);
        canopyIM.setMatrixAt(i, dm.matrix);
        col.setHex(foliageColors[i % 9 === 0 ? 3 : (i % 3)]);
        canopyIM.setColorAt(i, col);
        addCircleCol(pt[0], pt[1], 0.55 * s);
      });
      trunkIM.instanceMatrix.needsUpdate = true;
      canopyIM.instanceMatrix.needsUpdate = true;
      if (canopyIM.instanceColor) canopyIM.instanceColor.needsUpdate = true;
      worldGroup.add(trunkIM);
      worldGroup.add(canopyIM);

      // Riverfront Corniche Palm Trees (2 InstancedMeshes: Slender Trunk + 6-Frond Crown!)
      const palmXs = [];
      for (let px = -82; px <= 82; px += 9.5) {
        if (px > -10 && px < 18) continue; // keep Galleria South facade unobstructed
        palmXs.push(px);
      }
      const pTrunkGeo = new THREE.CylinderGeometry(0.15, 0.28, 4.9, 7);
      pTrunkGeo.translate(0, 2.45, 0);
      const frondParts = [];
      for (let f = 0; f < 7; f++) {
        const a = (f / 7) * Math.PI * 2;
        const fr = new THREE.BoxGeometry(0.52, 0.08, 2.25);
        fr.translate(0, 0, 1.05);
        fr.rotateX(0.34);
        fr.rotateY(a);
        fr.translate(0, 4.95, 0);
        frondParts.push(fr);
      }
      const pCrownGeo = mergeGeos(frondParts);
      const palmTrunkIM = new THREE.InstancedMesh(pTrunkGeo, woodDeckMat, palmXs.length);
      const palmCrownIM = new THREE.InstancedMesh(pCrownGeo, LS.makeToonMat(0x459c4a), palmXs.length);
      palmTrunkIM.castShadow = true; palmCrownIM.castShadow = true;
      palmXs.forEach((px, i) => {
        const pz = RIV.shoreZAt(px) - 6.8;
        dm.position.set(px, 0, pz);
        dm.rotation.set(0, i * 1.1, 0);
        dm.scale.set(1, 0.92 + (i % 3) * 0.1, 1);
        dm.updateMatrix();
        palmTrunkIM.setMatrixAt(i, dm.matrix);
        palmCrownIM.setMatrixAt(i, dm.matrix);
        addCircleCol(px, pz, 0.42);
      });
      palmTrunkIM.instanceMatrix.needsUpdate = true;
      palmCrownIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(palmTrunkIM);
      worldGroup.add(palmCrownIM);

      // Street Lamps lining Corniche & Avenues (Instanced Pole + Emissive Globe!)
      const lampPts = [];
      for (let lx = -78; lx <= 78; lx += 16) lampPts.push([lx, RIV.shoreZAt(lx) - 1.5]);
      [-28, -14, 2, 18, 30].forEach(z => lampPts.push([R.westSpineX - 4.4, z], [R.eastSpineX + 4.4, z]));
      const lpPoleGeo = new THREE.CylinderGeometry(0.06, 0.11, 3.6, 7);
      lpPoleGeo.translate(0, 1.8, 0);
      const lpGlobeGeo = new THREE.SphereGeometry(0.24, 8, 6);
      lpGlobeGeo.translate(0, 3.8, 0);
      const lpPoleIM = new THREE.InstancedMesh(lpPoleGeo, steelMat, lampPts.length);
      const lpGlobeIM = new THREE.InstancedMesh(lpGlobeGeo, LS.makeEmissiveMat(0xfff4cf, 0xffd57a, 0.85), lampPts.length);
      lampPts.forEach((pt, i) => {
        dm.position.set(pt[0], 0, pt[1]);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(1, 1, 1);
        dm.updateMatrix();
        lpPoleIM.setMatrixAt(i, dm.matrix);
        lpGlobeIM.setMatrixAt(i, dm.matrix);
      });
      lpPoleIM.instanceMatrix.needsUpdate = true;
      lpGlobeIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(lpPoleIM);
      worldGroup.add(lpGlobeIM);
    })();
  };
})(window.LailaSalma);
