// ============================================================================
// CENTRALIZED GRAPHICS & ATMOSPHERE CONFIGURATION (LS.GRAPHICS_CONFIG)
// All tunable visual parameters for Studio Ghibli × Breath of the Wild fidelity
// at a steady 60 FPS target (< 150 draw calls).
// ============================================================================
window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  'use strict';

  LS.GRAPHICS_CONFIG = {
    // 1. Renderer & Shadow Tuning (ACESFilmic + sRGB + PCFSoftShadowMap)
    renderer: {
      toneMappingExposure: 1.05,
      toneMappingExposureInterior: 0.94,
      outputSRGB: true,
      shadowBias: -0.00025,
      shadowNormalBias: 0.028,
      shadowRadius: 2.5,
      shadowFrustum: {
        home_neighborhood: { pos: [28, 30, 20], left: -46, right: 46, top: 44, bottom: -44, near: 2, far: 145 },
        home_apartment:    { pos: [5, 11, 6],   left: -16, right: 16, top: 14, bottom: -14, near: 0.5, far: 40 },
        interior_default:  { pos: [4, 9, 5],    left: -11, right: 11, top: 11, bottom: -11, near: 0.5, far: 35 },
        safari:            { pos: [36, 30, 22], left: -58, right: 58, top: 54, bottom: -56, near: 2, far: 165 },
        kyoto:             { pos: [28, 26, 20], left: -64, right: 64, top: 54, bottom: -58, near: 2, far: 160 },
        default_outdoor:   { pos: [32, 28, 18], left: -64, right: 64, top: 54, bottom: -58, near: 2, far: 160 }
      }
    },

    // 2. Three-Layer Lighting Palettes (Calibrated for ACESFilmic + sRGB output!)
    lighting: {
      day: {
        hemiSky: 0x86c0f8,
        hemiGround: 0x5c6e42,
        hemiIntensity: 0.24,
        sunColor: 0xffe4b2,
        sunIntensity: 0.48,
        streetIntensity: 0.14,
        accentIntensity: 0.16
      },
      sunset: {
        hemiSky: 0xf2a068,
        hemiGround: 0x45304a,
        hemiIntensity: 0.24,
        sunColor: 0xff883d,
        sunIntensity: 0.54,
        streetIntensity: 0.36,
        accentIntensity: 0.42
      },
      night: {
        hemiSky: 0x385085,
        hemiGround: 0x161d2d,
        hemiIntensity: 0.22,
        sunColor: 0x7696e2,
        sunIntensity: 0.32,
        streetIntensity: 0.52,
        accentIntensity: 0.56
      },
      interior: {
        hemiSky: 0xeee0ca,
        hemiGround: 0x785e44,
        hemiIntensity: 0.24,
        sunColor: 0xffe4b8,
        sunIntensity: 0.26,
        streetIntensity: 0.14,
        accentIntensity: 0.12
      },
      warmWindowGlow: {
        dayColor: 0xffd682,
        dayIntensity: 0.26,
        sunsetIntensity: 0.62,
        nightIntensity: 0.88
      }
    },

    // 3. Exponential Distance Fog (FogExp2 matched to horizon sky gradient)
    fog: {
      densityDay: 0.0046,
      densitySunset: 0.0056,
      densityNight: 0.0068,
      densityInterior: 0.0014,
      densityAfrica: 0.0052,
      colors: {
        dayDefault: 0xc5e3f6,
        dayKyoto: 0xbeddf0,
        dayEgypt: 0xecd6aa,
        dayMarrakech: 0xebc6ae,
        daySafari: 0xe6d2a8,
        sunsetDefault: 0xea9862,
        sunsetKyoto: 0xe38d5c,
        sunsetAfrica: 0xdf7d44,
        sunsetMarrakech: 0xd86b4e,
        nightDefault: 0x1f2d4e,
        nightMarrakech: 0x221a3e,
        interiorHome: 0xefe5d6,
        interiorEgypt: 0x422a14,
        interiorKyoto: 0x332520,
        interiorSafari: 0x523620
      }
    },

    // 4. Lightweight Post-Processing (Selective High-Threshold Bloom + MSAA / FXAA)
    post: {
      bloomThresholdDay: 0.96,
      bloomThresholdSunset: 0.90,
      bloomThresholdNight: 0.80,
      bloomStrengthDay: 0.08,
      bloomStrengthSunset: 0.16,
      bloomStrengthNight: 0.24,
      bloomRadius: 0.36,
      msaaSamples: 4,
      useFXAA: true
    },

    // 5. Stylized Ghibli × BOTW Material & Wind-Sway Parameters
    shader: {
      rimStrength: 0.22,
      rimPower: 3.10,
      rimColorDay: 0xffecc0,
      rimColorSunset: 0xffb478,
      rimColorNight: 0x7ea8f5,
      microNormalScale: 0.38,
      matteRoughness: 0.84,
      woodRoughness: 0.56,
      glossyRoughness: 0.16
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
