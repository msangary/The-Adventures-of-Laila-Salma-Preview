// ============================================================================
// OPEN-HUB WORLD CONFIGURATION (LS.OPEN_HUB_CONFIG)
// Single centralized source of truth for spatial layout, road widths, river
// shoreline geometry, elevated corridors, camera ~45deg framing, FogExp2
// horizon culling, and InstancedMesh performance budgets (< 150 draw calls).
// ============================================================================
window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  'use strict';

  LS.OPEN_HUB_CONFIG = {
    version: 'phase1',

    // 1. Unified Hub World Bounds & Initial Spawn (Inside / South of Home Gate)
    worldBounds: {
      minX: -98,
      maxX: 98,
      minZ: -92,
      maxZ: 84
    },
    mapBounds: {
      minX: -102,
      maxX: 102,
      minZ: -96,
      maxZ: 88
    },
    spawn: {
      x: -2.0,
      y: 0,
      z: 10.5,
      rotY: Math.PI
    },

    // 2. ~45 deg Bird's-Eye Camera Preset & Zoom Envelope for the Open Hub
    camera: {
      followPitchRad: 0.75,   // ~43 deg isometric-friendly bird's-eye angle
      followDist: 10.8,
      minDist: 4.2,
      maxDist: 21.0,
      interiorPitchRad: 0.36
    },

    // 3. Horizon Exponential Fog (FogExp2 smoothly culls far skyline past ~120m)
    fog: {
      densityDay: 0.0036,
      densitySunset: 0.0044,
      densityNight: 0.0054,
      skyDomeRadius: 270
    },

    // 4. Street Network, Boulevard & Riverfront Proportions
    roads: {
      boulevardWidth: 7.4,
      sidewalkMargin: 2.2,
      crossAvenueWidth: 6.8,
      crossAvenueZ: -17.5,       // Main E-W Avenue dividing North Districts from Home/Dining/East
      southCrossZ: 17.5,         // E-W Promenade connecting Dining -> Home Gate -> Lagoon/Park
      cornicheZBase: 41.5,       // Riverfront Corniche along South & SE edge
      cornicheWidth: 6.2,
      townSquareCenter: { x: 2.0, z: -38.0, radius: 13.5 },
      westSpineX: -22.5,         // N-S Avenue between West Promenade / NGSC & Home Community
      eastSpineX: 21.5           // N-S Avenue between Home Community & Nana/Gedo / Cosmo
    },

    // 5. Southern River Shoreline Curve (slopes gently SE matching layout image)
    river: {
      shoreZAt: function (x) {
        return 46.5 + (x + 45) * 0.075;
      },
      southExtendZ: 118,
      waterLevelY: -0.35
    },

    // 6. Northern Elevated Corridors (Overpass Highway & Town Square Monorail)
    elevated: {
      overpassHeightY: 8.4,
      overpassWidth: 8.6,
      monorailHeightY: 6.1,
      monorailBeamWidth: 1.35,
      monorailStationPos: { x: 11.5, z: -38.5, rotY: 0.56 }
    },

    // 7. Landmark & District Anchor Coordinates (Exact match to illustrated map)
    districts: {
      homeCourtyard:   { x: -1.0,  z: -2.0,  w: 27.0, d: 24.0 },
      homeApartment:   { x: -1.0,  z: -8.6,  rotY: 0 },
      mochiDoghouse:   { x: -10.5, z: -4.8,  rotY: 1.15 },
      qashqaiCar:      { x: 7.8,   z: 13.8,  rotY: Math.PI * 0.5 },
      bakeryNorth:     { x: 14.5,  z: -10.0, rotY: -0.35 },
      bakerySouth:     { x: -14.8, z: 12.6,  rotY: 0.35 },

      airport:         { x: -62.0, z: -72.0, rotY: 0.32 },
      townSquareFount: { x: 2.0,   z: -38.0 },
      quizKiosk:       { x: -6.8,  z: -35.8, rotY: 0.45 },

      ngsc:            { x: -53.0, z: -27.5, rotY: 0 },
      cosmoCity:       { x: 58.0,  z: -33.0, rotY: -0.18 },
      prizeOutfitShop: { x: 76.5,  z: -28.0, rotY: -0.34 },

      eatery:          { x: -73.0, z: 4.5,   rotY: 0.25 },
      yiwan:           { x: -56.0, z: 9.2,   rotY: 0.22 },
      libraryMuseum:   { x: -38.5, z: 13.5,  rotY: 0.18 },
      gelatoCart:      { x: -46.5, z: 18.0,  rotY: -0.38 },

      nanaGedoHouse:   { x: 52.0,  z: -3.5,  rotY: -0.15 },
      lagoonPond:      { x: 42.5,  z: 18.5 },
      lagoonPier:      { x: 49.0,  z: 14.2,  rotY: -0.25 },
      communityPark:   { x: 76.0,  z: 14.0,  rotY: 0 },

      galleria:        { x: 4.0,   z: 31.0,  rotY: 0 },
      marina:          { x: -56.0, z: 44.5,  rotY: 0.08 },
      maiMostafaTower: { x: 60.0,  z: 40.5,  rotY: -0.22 }
    },

    // 8. InstancedMesh Budget Targets (keeps draw calls < 150 for 60 FPS mobile)
    instancing: {
      boulevardTreesTarget: 64,
      palmTreesTarget: 22,
      streetLampsTarget: 24,
      hedgesTarget: 42,
      shrubsTarget: 48,
      grassTuftsCount: 360,
      pebblesCount: 240,
      overpassTrafficCount: 10,
      parkedCarsCount: 8,
      maxDrawCallsTarget: 150
    }
  };
})(window.LailaSalma);
