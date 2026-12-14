// ============================================================================
// CENTRALIZED GRAPHICS & ATMOSPHERE CONFIGURATION (LS.GRAPHICS_CONFIG)
// Single source of truth for bright, warm late-morning Studio Ghibli daylight,
// player-following PCFSoftShadowMap shadows, sky/horizon palette, 3-tone cel
// foliage canopies, grounded contact shadows, and shallow-to-deep water foam
// at a locked 60 FPS mobile budget (< 150 draw calls).
// ============================================================================
window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  'use strict';

  LS.GRAPHICS_CONFIG = {
    // 1. Renderer, Sun Direction & Player-Centered Shadow Frustum (ACESFilmic + SRGB + PCFSoftShadowMap)
    renderer: {
      toneMappingExposure: 0.90,
      toneMappingExposureInterior: 0.94,
      outputSRGB: true,
      shadowBias: -0.00032,
      shadowNormalBias: 0.024,
      shadowRadius: 2.4,
      sunAngle: {
        azimuthDeg: 40,     // Warm late-morning Studio Ghibli sun casting clear diagonal shadows across pier & lawns
        elevationDeg: 50,
        distance: 46
      },
      shadowFrustum: {
        home_neighborhood: { left: -36, right: 36, top: 36, bottom: -36, near: 2, far: 135, distScale: 1.0, followPlayer: true, snapStep: 0.5 },
        home_apartment:    { pos: [5, 11, 6], left: -16, right: 16, top: 14, bottom: -14, near: 0.5, far: 40 },
        interior_default:  { pos: [4, 9, 5],  left: -11, right: 11, top: 11, bottom: -11, near: 0.5, far: 35 },
        safari:            { left: -46, right: 46, top: 46, bottom: -46, near: 2, far: 155, distScale: 1.1, followPlayer: true, snapStep: 0.5 },
        kyoto:             { left: -46, right: 46, top: 46, bottom: -46, near: 2, far: 150, distScale: 1.05, followPlayer: true, snapStep: 0.5 },
        default_outdoor:   { left: -46, right: 46, top: 46, bottom: -46, near: 2, far: 150, distScale: 1.05, followPlayer: true, snapStep: 0.5 }
      }
    },

    // 2. Bright Warm Late-Morning Studio Ghibli Lighting Palettes
    lighting: {
      day: {
        hemiSky: 0x8fd3ff,
        hemiGround: 0x6b8e4e,
        hemiIntensity: 0.56,
        sunColor: 0xfff4dc,
        sunIntensity: 2.20,
        streetIntensity: 0.14,
        accentIntensity: 0.18
      },
      sunset: {
        hemiSky: 0xf6ad76,
        hemiGround: 0x5a3e58,
        hemiIntensity: 0.58,
        sunColor: 0xff9648,
        sunIntensity: 1.45,
        streetIntensity: 0.42,
        accentIntensity: 0.48
      },
      night: {
        hemiSky: 0x4462a0,
        hemiGround: 0x182238,
        hemiIntensity: 0.34,
        sunColor: 0x84a8ef,
        sunIntensity: 0.52,
        streetIntensity: 0.46,
        accentIntensity: 0.52
      },
      interior: {
        hemiSky: 0xf4e8d4,
        hemiGround: 0x856a4e,
        hemiIntensity: 0.68,
        sunColor: 0xffe8c2,
        sunIntensity: 0.92,
        streetIntensity: 0.22,
        accentIntensity: 0.18
      },
      warmWindowGlow: {
        dayColor: 0xffe29e,
        nightColor: 0xffc454,
        dayIntensity: 0.22,
        sunsetIntensity: 0.72,
        nightIntensity: 1.45
      }
    },

    // 3. Sky Dome & Matched Horizon Haze (Cerulean Zenith -> Soft Sky -> Warm Cream Horizon at Equator)
    sky: {
      day: {
        zenith: '#1668cc',
        upperMid: '#3d99eb',
        lowerMid: '#85cdfa',
        horizonMist: '#d9effb',
        horizonGlow: '#fff4dc',
        cloudTop: '#ffffff',
        cloudShade: '#c4def2'
      }
    },

    // 4. Exponential Distance Fog (Matched seamlessly to warm horizon haze)
    fog: {
      densityDay: 0.0014,
      densitySunset: 0.0044,
      densityNight: 0.0056,
      densityInterior: 0.0012,
      densityAfrica: 0.0038,
      colors: {
        dayDefault: 0xd9effb,
        dayKyoto: 0xd8ecf7,
        dayEgypt: 0xf3e0b8,
        dayMarrakech: 0xf2d2bc,
        daySafari: 0xeee0bc,
        sunsetDefault: 0xf0a672,
        sunsetKyoto: 0xe69262,
        sunsetAfrica: 0xe2834b,
        sunsetMarrakech: 0xdb7155,
        nightDefault: 0x1d2b4e,
        nightMarrakech: 0x241c42,
        interiorHome: 0xf2e8da,
        interiorEgypt: 0x462d16,
        interiorKyoto: 0x372822,
        interiorSafari: 0x563922
      }
    },

    // 5. Multi-Lobe 3-Tone Cel Foliage & Meadow Palette
    foliage: {
      sunTop: 0xb7e43e,       // Sunlit lime-yellow top clusters
      midEmerald: 0x2f9142,   // Lush emerald midtones
      shadeTeal: 0x16554b,    // Cool teal-jade underside shadows
      sakuraTop: 0xffe9f2,
      sakuraMid: 0xf7a8c6,
      sakuraShade: 0xb0688e,
      palmSun: 0x82c946,
      palmMid: 0x388e3e,
      palmShade: 0x1d5b44
    },

    // 6. Shallow-to-Deep Lagoon & River Water + Shoreline Foam Theme
    water: {
      deepTurquoise: 0x0f6a88,
      midTurquoise: 0x1fa4b8,
      shallowAqua: 0x62ebe0,
      sunShimmer: 0xc8fcff,
      foamWhite: 0xf7feff,
      sandyBasin: 0x8ecfc8
    },

    // 7. Grounded Radial Contact Shadow Decals
    contactShadow: {
      innerRgba: 'rgba(20, 30, 48, 0.58)',
      midRgba: 'rgba(20, 30, 48, 0.28)',
      outerRgba: 'rgba(20, 30, 48, 0.0)',
      propOpacity: 0.52
    },

    // 8. Lightweight Post-Processing (Selective High-Threshold Bloom + MSAA / FXAA)
    post: {
      bloomThresholdDay: 0.96,
      bloomThresholdSunset: 0.88,
      bloomThresholdNight: 0.82,
      bloomStrengthDay: 0.06,
      bloomStrengthSunset: 0.15,
      bloomStrengthNight: 0.20,
      bloomRadius: 0.34,
      msaaSamples: 4,
      aaMode: 'auto',
      useFXAA: true
    },

    // 9. Stylized Ghibli Material, Cel-Ramp & Wind-Sway Parameters
    shader: {
      rimStrength: 0.20,
      rimPower: 3.10,
      rimColorDay: 0xfff3d1,
      rimColorSunset: 0xffb87c,
      rimColorNight: 0x84aeff,
      toonWrapStrength: 0.18,
      microNormalScale: 0.46,
      matteRoughness: 0.86,
      woodRoughness: 0.56,
      glossyRoughness: 0.16
    },

    wind: {
      speed: 1.55,
      foliageAmp: 0.10,
      bushAmp: 0.07,
      grassAmp: 0.13
    },

    performance: {
      maxDrawCallsTarget: 150,
      targetFps: 60
    }
  };
})(window.LailaSalma);
