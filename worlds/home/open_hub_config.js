// ============================================================================
// OPEN-HUB WORLD CONFIGURATION (LS.OPEN_HUB_CONFIG)
// Organic circular ring + curved radiating CatmullRom spline metropolitan layout.
// Single centralized source of truth for spatial layout, curved roads, curved
// river coastline, elevated corridors, camera ~43deg framing, FogExp2 culling,
// and InstancedMesh performance budgets (< 150 draw calls).
// ============================================================================
window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  'use strict';

  function shoreZAt(x) {
    // Sweeping natural S-curve bay: SW Marina cove (~41.5), center headland (~49.2), SE bend (~53.8)
    return 47.0 + Math.sin((x + 25) * 0.022) * 4.5 + x * 0.04;
  }

  function shoreSlopeAt(x) {
    return 4.5 * 0.022 * Math.cos((x + 25) * 0.022) + 0.04;
  }

  LS.OPEN_HUB_CONFIG = {
    version: 'phase1-organic',

    // 1. Unified Hub World Bounds & Initial Spawn (Inside Home Community Roundabout)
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
      x: 0.0,
      y: 0,
      z: 11.4,
      rotY: Math.PI
    },

    // 2. ~43 deg Bird's-Eye Camera Preset & Zoom Envelope for the Open Hub
    camera: {
      followPitchRad: 0.75,
      followDist: 10.8,
      minDist: 4.2,
      maxDist: 21.0,
      interiorPitchRad: 0.36
    },

    // 3. Horizon Exponential Fog (synced with LS.GRAPHICS_CONFIG.fog)
    fog: {
      densityDay: 0.0014,
      densitySunset: 0.0044,
      densityNight: 0.0054,
      skyDomeRadius: 270
    },

    // 4. Organic Circular Ring Road & Radiating Curved Spline Roads
    roads: {
      sidewalkMargin: 2.0,
      ring: {
        x: 0.0,
        z: 0.0,
        innerRadius: 15.5,
        outerRadius: 22.5,
        width: 7.0
      },
      townSquareCenter: { x: -1.0, z: -41.5, radius: 13.5 },
      cornicheWidth: 6.2,
      splines: [
        {
          id: 'north_town_square',
          width: 7.2,
          pts: [[0.0, -20.5], [-2.2, -26.5], [-1.0, -34.0]]
        },
        {
          id: 'nw_airport_parkway',
          width: 6.4,
          pts: [[-9.0, -49.5], [-24.0, -56.0], [-42.0, -60.5], [-56.0, -64.0]]
        },
        {
          id: 'nw_ngsc_arc',
          width: 6.4,
          pts: [[-15.5, -13.0], [-28.0, -18.5], [-42.5, -22.5], [-59.0, -21.0]]
        },
        {
          id: 'ne_cosmo_arc',
          width: 6.4,
          pts: [[15.5, -13.0], [29.0, -20.5], [45.0, -26.0], [60.5, -24.5], [71.2, -24.2]]
        },
        {
          id: 'east_garden_road',
          width: 5.8,
          pts: [[20.5, -2.0], [34.5, 1.5], [50.0, 4.5], [64.0, 9.0], [77.0, 10.5]]
        },
        {
          id: 'east_mahmoud_lane',
          width: 4.6,
          pts: [[64.0, 9.0], [69.5, 3.8], [74.3, 0.4]]
        },
        {
          id: 'east_lagoon_loop',
          width: 5.0,
          pts: [[21.0, 6.0], [29.5, 17.5], [37.5, 29.5], [52.0, 32.0], [66.0, 26.5]]
        },
        {
          id: 'west_dining_promenade',
          width: 6.4,
          pts: [[-20.0, 5.5], [-34.5, 11.5], [-50.5, 17.5], [-64.5, 25.5], [-59.0, 38.5]]
        },
        {
          id: 'west_school_lane',
          width: 5.8,
          pts: [[-19.5, -4.5], [-36.0, -7.8], [-53.5, -8.2], [-66.0, -5.0]]
        },
        {
          id: 'south_galleria_w',
          width: 5.8,
          pts: [[-13.0, 16.5], [-16.5, 27.5], [-15.5, 38.0], [-14.0, 45.5]]
        },
        {
          id: 'south_galleria_e',
          width: 5.8,
          pts: [[13.0, 16.5], [17.5, 27.5], [19.5, 38.0], [21.5, 46.5]]
        },
        {
          id: 'south_gate_plaza',
          width: 6.8,
          pts: [[0.0, 12.5], [0.5, 19.5], [1.5, 25.5]]
        }
      ]
    },

    // 5. Southern River Shoreline Curve
    river: {
      shoreZAt: shoreZAt,
      shoreSlopeAt: shoreSlopeAt,
      southExtendZ: 118,
      waterLevelY: -0.18
    },

    // 6. Northern Elevated Corridors (Sweeping Overpass Highway & Town Square Monorail)
    elevated: {
      overpassHeightY: 8.6,
      overpassWidth: 8.4,
      monorailHeightY: 6.1,
      monorailBeamWidth: 1.35,
      monorailStationPos: { x: 6.2, z: -55.3, rotY: 0.0 }
    },

    // 7. Radial & Organic District Anchor Coordinates + Angled Rotations
    districts: {
      homeCourtyard:   { x: 0.0,   z: 0.0,   radius: 13.4 },
      homeApartment:   { x: 0.0,   z: -6.0,  rotY: 0 },
      mochiDoghouse:   { x: -8.6,  z: -1.8,  rotY: 1.15 },
      bakeryNorth:     { x: 20.5,  z: -18.5, rotY: -0.78 },
      bakerySouth:     { x: -20.5, z: 16.5,  rotY: 0.78 },

      airport:         { x: -60.0, z: -74.0, rotY: 0.28 },
      townSquareFount: { x: -1.0,  z: -41.5 },
      quizKiosk:       { x: -10.2, z: -38.8, rotY: 0.56 },

      ngsc:            { x: -50.0, z: -31.5, rotY: 0.34 },
      sunnyOaksSchool: { x: -73.0, z: -6.0,  rotY: 1.45 },
      cosmoCity:       { x: 54.0,  z: -36.5, rotY: -0.34 },
      prizeOutfitShop: { x: 73.5,  z: -29.5, rotY: -0.52 },

      eatery:          { x: -70.0, z: 18.0,  rotY: 0.52 },
      yiwan:           { x: -53.5, z: 10.5,  rotY: 0.40 },
      libraryMuseum:   { x: -37.5, z: 5.0,   rotY: 0.32 },
      gelatoCart:      { x: -46.5, z: 14.8,  rotY: -0.25 },

      nanaGedoHouse:   { x: 50.0,  z: -6.5,  rotY: -0.26 },
      gedoMahmoudHouse:{ x: 77.0,  z: -8.0,  rotY: -0.25 },
      lagoonPond:      { x: 42.5,  z: 17.5 },
      lagoonPier:      { x: 47.4,  z: 8.0,   rotY: -0.18 },
      communityPark:   { x: 75.0,  z: 16.0,  rotY: -0.22 },

      galleria:        { x: 2.0,   z: 33.5,  rotY: 0.08 },
      marina:          { x: -56.0, z: 41.5,  rotY: -0.14 },
      maiMostafaTower: { x: 60.0,  z: 42.0,  rotY: -0.32 }
    },

    // 8. InstancedMesh Budget Targets (keeps draw calls < 150)
    instancing: {
      overpassTrafficCount: 10,
      maxDrawCallsTarget: 150
    }
  };
})(window.LailaSalma);
