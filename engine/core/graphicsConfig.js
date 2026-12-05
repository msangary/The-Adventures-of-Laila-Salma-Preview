// ============================================================================
// CENTRALIZED GRAPHICS & ATMOSPHERE CONFIGURATION (LS.GRAPHICS_CONFIG)
// All tunable visual parameters for Studio Ghibli × Breath of the Wild fidelity
// at a steady 60 FPS target (< 150 draw calls).
// ============================================================================
window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  'use strict';

  LS.GRAPHICS_CONFIG = {
    // 1. Renderer, Sun Direction & Shadow Tuning (ACESFilmic + SRGBColorSpace + PCFSoftShadowMap)
    renderer: {
      toneMappingExposure: 1.05,
      toneMappingExposureInterior: 0.94,
      outputSRGB: true,
      shadowBias: -0.00028,
      shadowNormalBias: 0.026,
      shadowRadius: 2.6,
      sunAngle: {
        azimuthDeg: 38,     // Afternoon sunlit golden angle across courtyard & facades
        elevationDeg: 46,
        distance: 42
      },
      shadowFrustum: {
        home_neighborhood: { left: -46, right: 46, top: 44, bottom: -44, near: 2, far: 145, distScale: 1.0 },
        home_apartment:    { pos: [5, 11, 6], left: -16, right: 16, top: 14, bottom: -14, near: 0.5, far: 40 },
        interior_default:  { pos: [4, 9, 5],  left: -11, right: 11, top: 11, bottom: -11, near: 0.5, far: 35 },
        safari:            { left: -58, right: 58, top: 54, bottom: -56, near: 2, far: 165, distScale: 1.15 },
        kyoto:             { left: -64, right: 64, top: 54, bottom: -58, near: 2, far: 160, distScale: 1.05 },
        default_outdoor:   { left: -64, right: 64, top: 54, bottom: -58, near: 2, far: 160, distScale: 1.05 }
      }
    },

    // 2. Three-Layer Lighting Palettes (Calibrated with per-timeMode PMREM + ACESFilmic!)
    lighting: {
      day: {
        hemiSky: 0x8cc6fa,
        hemiGround: 0x627347,
        hemiIntensity: 0.26,
        sunColor: 0xffe4b6,
        sunIntensity: 0.50,
        streetIntensity: 0.14,
        accentIntensity: 0.18
      },
      sunset: {
        hemiSky: 0xf2a26c,
        hemiGround: 0x48324c,
        hemiIntensity: 0.25,
        sunColor: 0xff8c44,
        sunIntensity: 0.54,
        streetIntensity: 0.38,
        accentIntensity: 0.46
      },
      night: {
        hemiSky: 0x3b548c,
        hemiGround: 0x141b2c,
        hemiIntensity: 0.16,
        sunColor: 0x7698e0,
        sunIntensity: 0.24,
        streetIntensity: 0.38,
        accentIntensity: 0.44
      },
      interior: {
        hemiSky: 0xefe2cc,
        hemiGround: 0x7c6248,
        hemiIntensity: 0.25,
        sunColor: 0xffe5ba,
        sunIntensity: 0.28,
        streetIntensity: 0.16,
        accentIntensity: 0.14
      },
      warmWindowGlow: {
        dayColor: 0xffdc8e,
        nightColor: 0xffc454,
        dayIntensity: 0.26,
        sunsetIntensity: 0.72,
        nightIntensity: 1.45
      }
    },

    // 3. Exponential Distance Fog (FogExp2 matched to horizon sky gradient)
    fog: {
      densityDay: 0.0044,
      densitySunset: 0.0054,
      densityNight: 0.0066,
      densityInterior: 0.0014,
      densityAfrica: 0.0050,
      colors: {
        dayDefault: 0xcbe6f8,
        dayKyoto: 0xc4e0f2,
        dayEgypt: 0xf0dab0,
        dayMarrakech: 0xefcbb4,
        daySafari: 0xead7b0,
        sunsetDefault: 0xed9f6a,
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

    // 4. Lightweight Post-Processing (Selective High-Threshold Bloom + MSAA / Fallback FXAA)
    post: {
      bloomThresholdDay: 0.94,
      bloomThresholdSunset: 0.87,
      bloomThresholdNight: 0.82,
      bloomStrengthDay: 0.08,
      bloomStrengthSunset: 0.16,
      bloomStrengthNight: 0.20,
      bloomRadius: 0.36,
      msaaSamples: 4,
      aaMode: 'auto', // 'auto' uses MSAA4x on WebGL2, falling back to FXAA when MSAA is unavailable
      useFXAA: true
    },

    // 5. Stylized Ghibli × BOTW Material, Cel-Ramp & Wind-Sway Parameters
    shader: {
      rimStrength: 0.22,
      rimPower: 3.00,
      rimColorDay: 0xfff0c8,
      rimColorSunset: 0xffb87c,
      rimColorNight: 0x84aeff,
      toonWrapStrength: 0.18,
      microNormalScale: 0.42,
      matteRoughness: 0.84,
      woodRoughness: 0.54,
      glossyRoughness: 0.15
    },

    wind: {
      speed: 1.45,
      foliageAmp: 0.11,
      bushAmp: 0.075,
      grassAmp: 0.13
    },

    performance: {
      maxDrawCallsTarget: 150,
      targetFps: 60
    }
  };
})(window.LailaSalma);
