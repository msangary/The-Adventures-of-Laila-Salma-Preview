window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  /**
   * Real-world calibrated character heights (in scene meters) aligned with
   * apartment doors (2.15m), chairs (0.46m seat), and dining tables (0.76m).
   */
  LS.GLB_TARGET_HEIGHTS = {
    laila: 1.24,
    salma: 1.04,
    mom: 1.54,
    dad: 1.76,
    gedo_mahmoud: 1.68,
    nana_omaima: 1.6,
    bibo: 0.99,
    nouzi: 1.22,
    mai: 1.6,
    mostafa: 1.72
  };

  /**
   * Active .glb character manifest.
   * Characters with a .glb path upgrade seamlessly to full 3D rigged models across
   * every world; entries set to `null` remain Animated HD-2D until their .glb is ready.
   */
  LS.GLB_CHARACTER_MANIFEST = {
    laila: 'assets/models/laila.glb?v=3',
    salma: 'assets/models/salma.glb?v=3',
    mom: 'assets/models/mom.glb?v=2',
    dad: 'assets/models/dad.glb?v=1',
    gedo_mahmoud: null,
    nana_omaima: null,
    bibo: null,
    nouzi: null,
    mai: null,
    mostafa: null
  };

  const activeRigs = new Set();

  function matchClip(animations, patterns) {
    if (!animations || !animations.length) return null;
    for (let p = 0; p < patterns.length; p++) {
      const rx = patterns[p];
      for (let i = 0; i < animations.length; i++) {
        if (rx.test(animations[i].name || '')) return animations[i];
      }
    }
    return null;
  }

  function buildClipStateMap(animations) {
    const map = {};
    if (!animations || !animations.length) return map;
    map.idle = matchClip(animations, [/^idle$/i, /idle/i, /stand/i, /breath/i, /rest/i]) || animations[0];
    map.wait = matchClip(animations, [/^wait$/i, /wait/i]) || null;
    map.look_around = matchClip(animations, [/look.?around/i, /look/i]) || null;
    map.walk = matchClip(animations, [/^walk$/i, /walk/i, /stride/i, /stroll/i, /move/i, /locomot/i]) || null;
    map.run = matchClip(animations, [/^run$/i, /run/i, /sprint/i, /jog/i, /dash/i]) || map.walk || null;
    map.jump = matchClip(animations, [/^jump$/i, /jump/i, /hop/i, /leap/i, /air/i]) || null;
    const sitClip = matchClip(animations, [/^sit$/i, /sit/i, /chair/i, /seat/i]) || null;
    map.sit = sitClip;
    map.chair_sit = sitClip;
    map.floor_sit = sitClip;
    map.wave = matchClip(animations, [/wave/i, /goodbye/i, /greet/i, /hello/i, /cheer/i, /happy/i, /dance/i]) || map.idle;
    return map;
  }

  function computeModelBounds(object3D) {
    object3D.updateMatrixWorld(true);
    const box = new THREE.Box3();
    box.setFromObject(object3D);
    if (!box.isEmpty()) {
      const sz = new THREE.Vector3();
      box.getSize(sz);
      if (sz.y > 0.001 && Number.isFinite(sz.y)) return box;
    }
    const fallback = new THREE.Box3();
    object3D.traverse(node => {
      if (node.isMesh && node.geometry) {
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
        if (node.geometry.boundingBox) {
          const b = node.geometry.boundingBox.clone();
          b.applyMatrix4(node.matrixWorld);
          fallback.union(b);
        }
      }
    });
    return fallback;
  }

  /**
   * Anatomically calibrated 60 FPS Mixamo / Humanoid Procedural Bone Animator.
   * Uses rest-pose world-to-parent-local axis projection so every shoulder, elbow,
   * thigh, knee, spine, and head bends along exact character-space axes (+X left,
   * +Y up, +Z forward) on ANY Tripo3D / Mixamo rigged .glb!
   */
  function createHumanoidBoneAnimator(model, portraitStyle) {
    const bones = {};
    const names = {
      hips: /hips$/i,
      spine: /spine$/i,
      spine1: /spine1$/i,
      spine2: /spine2$/i,
      neck: /neck$/i,
      head: /head$/i,
      lShoulder: /leftshoulder$/i,
      lArm: /leftarm$/i,
      lForeArm: /leftforearm$/i,
      lHand: /lefthand$/i,
      rShoulder: /rightshoulder$/i,
      rArm: /rightarm$/i,
      rForeArm: /rightforearm$/i,
      rHand: /righthand$/i,
      lUpLeg: /leftupleg$/i,
      lLeg: /leftleg$/i,
      lFoot: /leftfoot$/i,
      rUpLeg: /rightupleg$/i,
      rLeg: /rightleg$/i,
      rFoot: /rightfoot$/i
    };

    model.updateMatrixWorld(true);
    const modelInvWorld = new THREE.Quaternion();
    model.getWorldQuaternion(modelInvWorld).invert();

    const entries = {};
    model.traverse(node => {
      if (!node.isBone) return;
      const cleanName = String(node.name || '').replace(/^mixamorig[:_]?/i, '').replace(/_\d+$/, '');
      Object.keys(names).forEach(key => {
        if (!entries[key] && names[key].test(cleanName)) {
          const parentWorldQ = new THREE.Quaternion();
          if (node.parent) node.parent.getWorldQuaternion(parentWorldQ);
          // Parent orientation in model-root space
          const parentInModel = modelInvWorld.clone().multiply(parentWorldQ);
          const parentInModelInv = parentInModel.clone().invert();
          entries[key] = {
            bone: node,
            restQ: node.quaternion.clone(),
            restPos: node.position.clone(),
            parentInModelInv
          };
          bones[key] = node;
        }
      });
    });

    if (!entries.hips || !entries.lArm || !entries.rArm || !entries.lUpLeg || !entries.rUpLeg) {
      return null;
    }

    // Measure rest arm drop & leg proportions in model-root space so both Mom & Dad
    // drop their arms cleanly beside their hips and place their shoes right on the floor!
    const _vA = new THREE.Vector3(), _vB = new THREE.Vector3(), _vC = new THREE.Vector3();
    let measuredArmAngle = 0.30;
    if (entries.lArm && entries.lForeArm) {
      entries.lArm.bone.getWorldPosition(_vA);
      entries.lForeArm.bone.getWorldPosition(_vB);
      const dx = Math.abs(_vB.x - _vA.x), dy = Math.max(0.01, _vA.y - _vB.y);
      measuredArmAngle = Math.atan2(dx, dy);
    }
    const autoRelaxArmZ = Math.max(0.08, measuredArmAngle + 0.02);

    let sofaHipDropLocal = -0.15;
    let isAdultChar = false;
    let isTallMale = false;
    let isYoungerKid = false;
    if (entries.hips && entries.lUpLeg && entries.lLeg) {
      entries.hips.bone.getWorldPosition(_vC);
      entries.lUpLeg.bone.getWorldPosition(_vA);
      entries.lLeg.bone.getWorldPosition(_vB);
      const modelS = Math.max(0.05, model.scale ? model.scale.y : 1.0);
      // Living room sectional seat cushion crown is ~0.468m.
      // Anchor relative to hip joint (lUpLeg) so thighs sink ~1-2 cm into cushion and adult shoes rest cleanly on the rug/floor!
      isTallMale = portraitStyle === 'dad' || _vC.y > 0.80;
      isAdultChar = portraitStyle === 'mom' || isTallMale || _vC.y >= 0.68;
      isYoungerKid = portraitStyle === 'salma' || (!isAdultChar && _vC.y < 0.58);
      const hipsAboveUpLeg = Math.max(0, _vC.y - _vA.y);
      const targetUpLegWorldY = isTallMale ? 0.472 : (isAdultChar ? 0.446 : 0.476);
      const targetHipsWorldY = targetUpLegWorldY + hipsAboveUpLeg;
      const hipDropWorld = targetHipsWorldY - _vC.y;
      sofaHipDropLocal = hipDropWorld / modelS;
    }
    const personaPhase = portraitStyle === 'mom' ? 2.15 : (portraitStyle === 'laila' ? 4.30 : (portraitStyle === 'salma' ? 5.85 : 0.35));

    const _axis = new THREE.Vector3();
    const _qStep = new THREE.Quaternion();
    const _qTotal = new THREE.Quaternion();
    const _targetQ = new THREE.Quaternion();

    // Rotate bone by sequential character-space (rx, ry, rz) angles around (+X left, +Y up, +Z forward)
    // and smoothly slerp into place for silky transitions between Idle / Walk / Run / Jump / Sit / Wave!
    function poseBone(key, rx, ry, rz, lerpAlpha) {
      const e = entries[key];
      if (!e) return;
      _qTotal.identity();

      // Apply Z (roll/arm-lower), then X (pitch/swing), then Y (twist) in model-root space
      if (rz) {
        _axis.set(0, 0, 1).applyQuaternion(e.parentInModelInv).normalize();
        _qStep.setFromAxisAngle(_axis, rz);
        _qTotal.premultiply(_qStep);
      }
      if (rx) {
        _axis.set(1, 0, 0).applyQuaternion(e.parentInModelInv).normalize();
        _qStep.setFromAxisAngle(_axis, rx);
        _qTotal.premultiply(_qStep);
      }
      if (ry) {
        _axis.set(0, 1, 0).applyQuaternion(e.parentInModelInv).normalize();
        _qStep.setFromAxisAngle(_axis, ry);
        _qTotal.premultiply(_qStep);
      }

      _targetQ.copy(_qTotal).multiply(e.restQ);
      if (lerpAlpha >= 0.999) {
        e.bone.quaternion.copy(_targetQ);
      } else {
        e.bone.quaternion.slerp(_targetQ, lerpAlpha);
      }
    }

    let walkPhase = 0;
    let firstFrame = true;

    return {
      bones,
      snapNext() {
        firstFrame = true;
      },
      update(dt, elapsed, stateName, speed) {
        const safeDt = Math.min(dt || 0.016, 0.05);
        const t = elapsed !== undefined ? elapsed : performance.now() * 0.001;
        const pt = t + personaPhase;
        const alpha = firstFrame ? 1.0 : Math.min(1, safeDt * 12.5);
        firstFrame = false;

        const isSitSofa = stateName === 'sofa_sit';
        const isSitChair = !isSitSofa && (stateName === 'chair_sit' || stateName === 'sit');
        const isSitFloor = stateName === 'floor_sit';
        const isJump = stateName === 'jump';
        const isWave = stateName === 'wave';
        const isBike = stateName === 'bike_pedal';
        const isFish = Boolean(stateName && stateName.indexOf('fish_') === 0);
        const isMoving = !isSitSofa && !isSitChair && !isSitFloor && !isJump && !isFish && (speed > 0.16 || stateName === 'walk' || stateName === 'run');
        const isRun = isMoving && (stateName === 'run' || (stateName !== 'walk' && speed > 6.4));

        // Natural relaxed arm drop calibrated from each GLB's rest A-Pose angle
        const RELAX_ARM_Z = autoRelaxArmZ;

        // Reset hip height subtly by default
        let hipDropY = 0;
        let hipSwayX = 0;

        if (isSitSofa) {
          const breath = Math.sin(pt * 1.45);
          const glance = Math.sin(pt * 0.42) * 0.12 + Math.sin(pt * 0.19) * 0.06;
          const microFidget = Math.sin(pt * 1.15);
          hipDropY = sofaHipDropLocal;

          if (isTallMale) {
            // DAD: Relaxed lounge — slight open knee stance, torso reclined (~12 deg) & angled subtly toward Mom,
            // left arm casually draped sideways along the couch backrest crest, right hand resting loosely on thigh!
            poseBone('hips', -0.06, 0.05, 0, alpha);
            poseBone('spine', -0.065, 0.04, -0.02, alpha);
            poseBone('spine1', -0.05 + breath * 0.012, 0.03, -0.015, alpha);
            poseBone('spine2', -0.035 + breath * 0.014, 0.02, 0, alpha);
            poseBone('neck', 0.08, 0.06 + glance * 0.35, 0.01, alpha);
            poseBone('head', 0.12, 0.12 + glance * 0.75, Math.sin(pt * 0.55) * 0.03, alpha);

            poseBone('lUpLeg', -1.51, 0.13, -0.02, alpha);
            poseBone('rUpLeg', -1.51, -0.10, 0.02, alpha);
            poseBone('lLeg', 1.49, 0, 0, alpha);
            poseBone('rLeg', 1.44 + microFidget * 0.015, 0, 0, alpha);
            poseBone('lFoot', 0.05, 0.04, 0, alpha);
            poseBone('rFoot', 0.08 + microFidget * 0.025, -0.04, 0, alpha);

            // Left arm resting casually with bent elbow along the couch backrest cushion; right hand loose on right thigh
            poseBone('lShoulder', -0.04, -0.06, 0.04 + breath * 0.015, alpha);
            poseBone('rShoulder', 0.02, 0, 0.06 + breath * 0.012, alpha);
            poseBone('lArm', 0.22, 0.20, 0.48, alpha);
            poseBone('lForeArm', -0.78, 0.34, -0.22, alpha);
            poseBone('lHand', 0.12, 0, -0.10 + microFidget * 0.03, alpha);
            poseBone('rArm', -0.02, -0.08, RELAX_ARM_Z + 0.04, alpha);
            poseBone('rForeArm', -0.62, 0.18, 0.14, alpha);
            poseBone('rHand', 0.14 + microFidget * 0.02, 0, 0.08, alpha);
          } else if (isAdultChar) {
            // MOM: Graceful, relaxed asymmetric sit — knees together & softly angled toward Dad (-X),
            // dropped relaxed shoulders, right hand resting softly in lap, left hand resting casually on top of the cushion beside her!
            poseBone('hips', -0.06, -0.05, 0, alpha);
            poseBone('spine', -0.065, -0.04, 0.025, alpha);
            poseBone('spine1', -0.05 + breath * 0.012, -0.03, 0.02, alpha);
            poseBone('spine2', -0.035 + breath * 0.014, -0.02, 0, alpha);
            poseBone('neck', 0.08, -0.06 + glance * 0.35, -0.015, alpha);
            poseBone('head', 0.11, -0.11 + glance * 0.75, Math.sin(pt * 0.62) * 0.032, alpha);

            poseBone('lUpLeg', -1.51, -0.05, 0.03, alpha);
            poseBone('rUpLeg', -1.51, -0.08, 0.03, alpha);
            poseBone('lLeg', 1.44 + microFidget * 0.012, 0, 0, alpha);
            poseBone('rLeg', 1.45, 0, 0, alpha);
            poseBone('lFoot', 0.07 + microFidget * 0.022, -0.03, 0, alpha);
            poseBone('rFoot', 0.06, -0.03, 0, alpha);

            // Right hand gently in lap; left arm relaxed outward so palm rests cleanly atop the seat cushion beside her thigh
            poseBone('lShoulder', 0.02, 0, -0.08 - breath * 0.014, alpha);
            poseBone('rShoulder', 0.02, 0, 0.08 + breath * 0.014, alpha);
            poseBone('lArm', -0.06, -0.12, -(RELAX_ARM_Z - 0.26), alpha);
            poseBone('lForeArm', -0.24, -0.12, -0.10, alpha);
            poseBone('lHand', 0.14 + microFidget * 0.025, 0, -0.06, alpha);
            poseBone('rArm', 0.06, -0.06, RELAX_ARM_Z + 0.05, alpha);
            poseBone('rForeArm', -0.74, 0.28, 0.22, alpha);
            poseBone('rHand', 0.12, 0, 0.10 + microFidget * 0.02, alpha);
          } else {
            // KIDS (Laila & Salma): Playful, relaxed sit — curled slightly toward parent/center,
            // outer hand resting casually on cushion clear of skirt, inner hand on lap, gently swinging one foot!
            const sideSign = isYoungerKid ? 1 : -1;
            const footSwing = Math.sin(pt * 2.15) * 0.15;
            poseBone('hips', -0.055, sideSign * 0.06, 0, alpha);
            poseBone('spine', -0.06, sideSign * 0.04, sideSign * 0.045, alpha);
            poseBone('spine1', -0.045 + breath * 0.012, sideSign * 0.03, sideSign * 0.035, alpha);
            poseBone('spine2', -0.03 + breath * 0.012, 0, 0, alpha);
            poseBone('neck', 0.07, -sideSign * 0.05 + glance * 0.35, -sideSign * 0.02, alpha);
            poseBone('head', 0.10, -sideSign * 0.09 + glance * 0.80, -sideSign * 0.04 + Math.sin(pt * 0.7) * 0.03, alpha);

            poseBone('lUpLeg', -1.52, sideSign * 0.05 + 0.02, -0.01, alpha);
            poseBone('rUpLeg', -1.52, sideSign * 0.05 - 0.02, 0.01, alpha);
            poseBone('lLeg', isYoungerKid ? (1.16 + footSwing) : 1.26, 0, 0, alpha);
            poseBone('rLeg', isYoungerKid ? 1.26 : (1.16 + footSwing), 0, 0, alpha);
            poseBone('lFoot', 0.14 + (isYoungerKid ? footSwing * 0.25 : 0), 0, 0, alpha);
            poseBone('rFoot', 0.14 + (isYoungerKid ? 0 : footSwing * 0.25), 0, 0, alpha);

            poseBone('lShoulder', 0, 0, -0.06 - breath * 0.015, alpha);
            poseBone('rShoulder', 0, 0, 0.06 + breath * 0.015, alpha);
            if (isYoungerKid) {
              // Salma: leans playfully right/center, right hand on cushion clear of dress, left hand softly on lap
              poseBone('lArm', 0.05, 0.06, -(RELAX_ARM_Z + 0.04), alpha);
              poseBone('lForeArm', -0.68, -0.22, -0.18, alpha);
              poseBone('lHand', 0.12, 0, -0.08, alpha);
              poseBone('rArm', -0.06, 0.12, RELAX_ARM_Z - 0.22, alpha);
              poseBone('rForeArm', -0.26, 0.12, 0.10, alpha);
              poseBone('rHand', 0.14 + microFidget * 0.025, 0, 0.06, alpha);
            } else {
              // Laila: curled gently toward Dad/center, left hand resting on cushion outside dress, right hand on lap
              poseBone('lArm', -0.06, -0.12, -(RELAX_ARM_Z - 0.22), alpha);
              poseBone('lForeArm', -0.26, -0.12, -0.10, alpha);
              poseBone('lHand', 0.14 + microFidget * 0.025, 0, -0.06, alpha);
              poseBone('rArm', 0.05, -0.06, RELAX_ARM_Z + 0.04, alpha);
              poseBone('rForeArm', -0.68, 0.22, 0.18, alpha);
              poseBone('rHand', 0.12, 0, 0.08, alpha);
            }
          }
        } else if (isSitChair) {
          const breath = Math.sin(pt * 1.65);
          const glance = Math.sin(pt * 0.48) * 0.10;
          hipDropY = sofaHipDropLocal;
          poseBone('hips', -0.03, 0.03, 0, alpha);
          poseBone('spine', -0.05, 0.02, 0, alpha);
          poseBone('spine1', -0.04 + breath * 0.012, 0, 0, alpha);
          poseBone('spine2', -0.02 + breath * 0.012, 0, 0, alpha);
          poseBone('neck', 0.05, glance * 0.3, 0, alpha);
          poseBone('head', 0.07, glance * 0.75, Math.sin(pt * 0.8) * 0.025, alpha);
          const thighAngle = isAdultChar ? -1.51 : -1.52;
          const kneeAngle = isTallMale ? 1.48 : (isAdultChar ? 1.44 : 1.22);
          const legSwing = isAdultChar ? 0 : Math.sin(pt * 2.0) * 0.10;
          poseBone('lUpLeg', thighAngle, 0.06, 0.01, alpha);
          poseBone('rUpLeg', thighAngle, -0.03, -0.01, alpha);
          poseBone('lLeg', kneeAngle + legSwing, 0, 0, alpha);
          poseBone('rLeg', kneeAngle, 0, 0, alpha);
          poseBone('lFoot', isAdultChar ? 0.05 : 0.14, 0, 0, alpha);
          poseBone('rFoot', isAdultChar ? 0.05 : 0.14, 0, 0, alpha);
          poseBone('lShoulder', 0, 0, -0.05 - breath * 0.012, alpha);
          poseBone('rShoulder', 0, 0, 0.05 + breath * 0.012, alpha);
          poseBone('lArm', -0.10, 0.04, -RELAX_ARM_Z - 0.03, alpha);
          poseBone('rArm', -0.16, -0.04, RELAX_ARM_Z + 0.03, alpha);
          poseBone('lForeArm', -0.62, 0.22, -0.14, alpha);
          poseBone('rForeArm', -0.70, -0.22, 0.14, alpha);
        } else if (isSitFloor) {
          hipDropY = -0.34;
          poseBone('hips', -0.06, 0, 0, alpha);
          poseBone('spine', 0.08, 0, 0, alpha);
          poseBone('spine1', 0.04, 0, 0, alpha);
          poseBone('head', 0.05, Math.sin(t * 0.7) * 0.08, 0, alpha);
          poseBone('lUpLeg', -1.48, 0.42, 0.25, alpha);
          poseBone('rUpLeg', -1.48, -0.42, -0.25, alpha);
          poseBone('lLeg', 1.65, 0, 0, alpha);
          poseBone('rLeg', 1.65, 0, 0, alpha);
          poseBone('lArm', -0.32, 0, -RELAX_ARM_Z + 0.08, alpha);
          poseBone('rArm', -0.32, 0, RELAX_ARM_Z - 0.08, alpha);
          poseBone('lForeArm', -0.48, 0.22, 0, alpha);
          poseBone('rForeArm', -0.48, -0.22, 0, alpha);
        } else if (isJump) {
          hipDropY = 0.02;
          poseBone('hips', 0.08, 0, 0, alpha);
          poseBone('spine', -0.06, 0, 0, alpha);
          poseBone('spine1', -0.04, 0, 0, alpha);
          poseBone('head', -0.08, 0, 0, alpha);
          poseBone('lUpLeg', -0.58, 0, 0.05, alpha);
          poseBone('rUpLeg', -0.32, 0, -0.05, alpha);
          poseBone('lLeg', 0.85, 0, 0, alpha);
          poseBone('rLeg', 0.55, 0, 0, alpha);
          poseBone('lArm', -0.45, 0, 0.55, alpha);
          poseBone('rArm', -0.45, 0, -0.55, alpha);
          poseBone('lForeArm', -0.55, 0, 0, alpha);
          poseBone('rForeArm', -0.55, 0, 0, alpha);
        } else if (isFish) {
          const castP = stateName === 'fish_cast';
          const fightP = stateName === 'fish_fight' || stateName === 'fish_bite';
          const catchP = stateName === 'fish_catch';
          const pull = stateName === 'fish_fight' ? Math.sin(pt * 9.0) * 0.18 : (stateName === 'fish_bite' ? Math.sin(pt * 18.0) * 0.06 : 0);
          const breath = Math.sin(pt * 1.8) * 0.025;
          poseBone('hips', 0.03, -0.08, 0, alpha);
          poseBone('spine', -0.02, -0.06, 0, alpha);
          poseBone('spine1', -0.02 + breath, -0.04, 0, alpha);
          poseBone('head', 0.06, 0.06, 0, alpha);
          poseBone('lUpLeg', -0.06, 0, 0.04, alpha);
          poseBone('rUpLeg', 0.04, 0, -0.04, alpha);
          poseBone('lLeg', 0.1, 0, 0, alpha);
          poseBone('rLeg', 0.04, 0, 0, alpha);
          poseBone('rShoulder', 0, 0, 0.05, alpha);
          poseBone('rArm', (castP ? -1.3 : (fightP ? -1.04 : (catchP ? -1.2 : -0.78))) + pull + breath, -0.06, RELAX_ARM_Z * 0.96, alpha);
          poseBone('rForeArm', (castP ? -0.22 : (fightP ? -0.78 : -0.58)) + pull * 0.5, 0, 0, alpha);
          poseBone('lShoulder', 0, 0, -0.05, alpha);
          if (catchP) {
            poseBone('lArm', -0.35, 0, -RELAX_ARM_Z + 0.85, alpha);
            poseBone('lForeArm', -0.42, 0, 0, alpha);
          } else if (fightP) {
            poseBone('lArm', -0.68 + pull * 0.6, 0.28, -RELAX_ARM_Z * 0.96, alpha);
            poseBone('lForeArm', -0.68, 0, 0, alpha);
          } else {
            poseBone('lArm', 0.05, 0, -RELAX_ARM_Z - breath * 0.5, alpha);
            poseBone('lForeArm', -0.22, 0.06, 0, alpha);
          }
        } else if (isBike) {
          if (speed > 0.25) walkPhase += safeDt * Math.min(14.0, 5.0 + speed * 0.72);
          const p = speed > 0.25 ? Math.sin(walkPhase) : 0;
          hipDropY = -0.10;
          poseBone('hips', 0.14, 0, 0, alpha);
          poseBone('spine', 0.12, 0, 0, alpha);
          poseBone('head', -0.16, 0, 0, alpha);
          poseBone('lUpLeg', -0.95 + p * 0.42, 0, 0.08, alpha);
          poseBone('rUpLeg', -0.95 - p * 0.42, 0, -0.08, alpha);
          poseBone('lLeg', 0.95 - p * 0.42, 0, 0, alpha);
          poseBone('rLeg', 0.95 + p * 0.42, 0, 0, alpha);
          poseBone('lShoulder', 0, 0, -0.05, alpha);
          poseBone('rShoulder', 0, 0, 0.05, alpha);
          poseBone('lArm', -0.88, 0.14, -RELAX_ARM_Z * 0.94, alpha);
          poseBone('rArm', -0.88, -0.14, RELAX_ARM_Z * 0.94, alpha);
          poseBone('lForeArm', -0.34, 0, 0, alpha);
          poseBone('rForeArm', -0.34, 0, 0, alpha);
        } else if (isMoving) {
          // Match footstep cadence directly to world speed so shoes grip the ground (zero roller-skating!)
          const effSpeed = speed > 0.25 ? speed : (isRun ? 6.2 : 2.8);
          const strideDist = isRun ? 0.92 : 0.66;
          const rate = isRun
            ? Math.min(15.2, Math.max(10.8, (effSpeed / strideDist) * Math.PI * 0.62))
            : Math.min(11.8, Math.max(7.6, (effSpeed / strideDist) * Math.PI * 0.66));
          walkPhase += safeDt * rate;

          const s = Math.sin(walkPhase);
          const strideAmp = isRun ? 0.78 : 0.56;
          const armAmp = isRun ? 0.84 : 0.52;

          // True inverted-pendulum walk height:
          // Tallest (0) when standing straight over planted mid-stance leg (s = 0),
          // dipping naturally into wide double-support split (|s| = 1). Never hops upward!
          hipDropY = -Math.abs(s) * (isRun ? 0.024 : 0.018);
          hipSwayX = -s * (isRun ? 0.010 : 0.012);

          const leanFwd = isRun ? 0.14 : 0.045;
          poseBone('hips', leanFwd * 0.45, -s * 0.11, -s * 0.035, alpha);
          poseBone('spine', leanFwd * 0.45, s * 0.08, s * 0.025, alpha);
          poseBone('spine1', 0.02, s * 0.07, 0, alpha);
          poseBone('spine2', 0.0, s * 0.04, 0, alpha);
          poseBone('head', -leanFwd * 0.65, -s * 0.04, 0, alpha);

          // Correct human gait phase:
          // lThigh = -s * strideAmp:
          //   p = -PI/2 (s=-1): Left toe-off (leg behind)
          //   p =  0    (s= 0, cos>0): Left MID-SWING (leg passing forward -> KNEE BENDS BACKWARD!)
          //   p = +PI/2 (s=+1): Left heel-strike (leg extended forward -> KNEE STRAIGHT!)
          //   p =  PI   (s= 0, cos<0): Left MID-STANCE (planted supporting leg -> KNEE STRAIGHT!)
          const lSwing = Math.max(0, Math.cos(walkPhase + 0.32));
          const rSwing = Math.max(0, -Math.cos(walkPhase + 0.32));
          const lKnee = 0.05 + Math.pow(lSwing, 1.35) * (isRun ? 1.36 : 0.92);
          const rKnee = 0.05 + Math.pow(rSwing, 1.35) * (isRun ? 1.36 : 0.92);

          // Slight knee-drive thigh lift during mid-swing so the stepping foot clears the floor cleanly
          const lThigh = -s * strideAmp - lSwing * (isRun ? 0.18 : 0.11);
          const rThigh = s * strideAmp - rSwing * (isRun ? 0.18 : 0.11);

          // Heel-to-toe ankle roll: toe lifts gently at heel-strike, pushes off at toe-off, flat at mid-stance
          const lFoot = -s * 0.24 - lSwing * 0.16;
          const rFoot = s * 0.24 - rSwing * 0.16;

          poseBone('lUpLeg', lThigh, 0, 0.015, alpha);
          poseBone('rUpLeg', rThigh, 0, -0.015, alpha);
          poseBone('lLeg', lKnee, 0, 0, alpha);
          poseBone('rLeg', rKnee, 0, 0, alpha);
          poseBone('lFoot', lFoot, 0, 0, alpha);
          poseBone('rFoot', rFoot, 0, 0, alpha);

          // Counter-swinging arms with natural elbow bend (bends more on forward upswing, relaxes on backswing)
          const lArmSwing = s * armAmp;
          const rArmSwing = -s * armAmp;
          const lElbow = isRun ? (-1.05 - Math.max(0, -s) * 0.38) : (-0.22 - Math.max(0, -s) * 0.38);
          const rElbow = isRun ? (-1.05 - Math.max(0, s) * 0.38) : (-0.22 - Math.max(0, s) * 0.38);

          poseBone('lShoulder', 0, 0, -0.04, alpha);
          poseBone('rShoulder', 0, 0, 0.04, alpha);
          poseBone('lArm', lArmSwing, 0, -RELAX_ARM_Z + (isRun ? 0.08 : 0.04), alpha);
          poseBone('rArm', rArmSwing, 0, RELAX_ARM_Z - (isRun ? 0.08 : 0.04), alpha);
          poseBone('lForeArm', lElbow, 0.06, 0, alpha);
          poseBone('rForeArm', rElbow, -0.06, 0, alpha);
        } else {
          // Alive relaxed Studio Ghibli Idle (arms gently lowered from A-Pose, soft breathing & warm head motion)
          const breath = Math.sin(t * 2.1);
          const sway = Math.sin(t * 0.85);

          poseBone('hips', 0, sway * 0.02, sway * 0.012, alpha);
          poseBone('spine', breath * 0.015, -sway * 0.015, -sway * 0.01, alpha);
          poseBone('spine1', breath * 0.020, 0, 0, alpha);
          poseBone('spine2', breath * 0.015, 0, 0, alpha);
          poseBone('neck', -breath * 0.01, Math.sin(t * 0.55) * 0.05, 0, alpha);
          poseBone('head', -breath * 0.015, Math.sin(t * 0.55) * 0.08, Math.sin(t * 0.72) * 0.035, alpha);

          poseBone('lUpLeg', 0.02, 0.04, 0.02, alpha);
          poseBone('rUpLeg', -0.02, -0.04, -0.02, alpha);
          poseBone('lLeg', 0.04, 0, 0, alpha);
          poseBone('rLeg', 0.04, 0, 0, alpha);
          poseBone('lFoot', -0.03, 0, 0, alpha);
          poseBone('rFoot', -0.03, 0, 0, alpha);

          poseBone('lShoulder', 0, 0, -0.05 - breath * 0.012, alpha);
          poseBone('rShoulder', 0, 0, 0.05 + breath * 0.012, alpha);
          poseBone('lArm', 0.04 + sway * 0.02, 0, -RELAX_ARM_Z - breath * 0.015, alpha);
          poseBone('lForeArm', -0.18, 0.06, 0, alpha);

          if (isWave) {
            poseBone('rShoulder', 0, 0, -0.18, alpha);
            poseBone('rArm', -0.25, 0, -1.08, alpha);
            poseBone('rForeArm', -0.22, 0, -1.25 + Math.sin(t * 9.5) * 0.34, alpha);
            poseBone('head', -0.04, 0.12, -0.06, alpha);
          } else {
            poseBone('rArm', 0.04 - sway * 0.02, 0, RELAX_ARM_Z + breath * 0.015, alpha);
            poseBone('rForeArm', -0.18, -0.06, 0, alpha);
          }
        }

        // Apply subtle hip vertical bob & sway cleanly relative to bind rest position
        const h = entries.hips;
        h.bone.position.set(
          h.restPos.x + hipSwayX,
          h.restPos.y + hipDropY,
          h.restPos.z
        );
      }
    };
  }

  function prepareMaterials(modelRoot, ghibliMatteDefault) {
    const records = [];
    let meshCount = 0;
    let triangleCount = 0;
    let boneCount = 0;
    let hasSkinnedMesh = false;

    modelRoot.traverse(node => {
      if (node.isBone) boneCount++;
      if (!node.isMesh) return;
      meshCount++;
      if (node.isSkinnedMesh) hasSkinnedMesh = true;
      if (node.geometry) {
        const idx = node.geometry.index;
        const pos = node.geometry.attributes && node.geometry.attributes.position;
        if (idx) triangleCount += Math.floor(idx.count / 3);
        else if (pos) triangleCount += Math.floor(pos.count / 3);
      }
      node.visible = true;
      node.castShadow = true;
      node.receiveShadow = true;
      node.frustumCulled = false;

      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.forEach(mat => {
        if (!mat) return;
        const orig = {
          mat,
          roughness: mat.roughness !== undefined ? mat.roughness : 0.7,
          metalness: mat.metalness !== undefined ? mat.metalness : 0.0,
          envMapIntensity: mat.envMapIntensity !== undefined ? mat.envMapIntensity : 1.0,
          emissiveIntensity: mat.emissiveIntensity !== undefined ? mat.emissiveIntensity : 0.0,
          colorHex: mat.color ? mat.color.getHex() : 0xffffff
        };
        if (mat.map) {
          mat.map.encoding = THREE.sRGBEncoding;
          if (mat.map.image) mat.map.needsUpdate = true;
        }
        records.push(orig);
      });
    });

    function applyMatteStyle(enabled) {
      records.forEach(rec => {
        const m = rec.mat;
        if (enabled) {
          // Official "Studio Ghibli × Breath of the Wild Sunlit" Look:
          // Rich hand-painted matte Ghibli surface + gentle warm shadow lift +
          // subtle golden BotW Fresnel rim-glow along hair & shoulders!
          if (m.roughness !== undefined) m.roughness = Math.max(rec.roughness, 0.84);
          if (m.metalness !== undefined) m.metalness = Math.min(rec.metalness, 0.03);
          if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.58;
          if (m.color) m.color.setHex(rec.colorHex);
          if (m.emissive && m.emissive.setHex) {
            m.emissive.setHex(0x261b12);
            m.emissiveIntensity = 0.06;
          }
          if (m.isMeshStandardMaterial && !m.userData._botwRimPatched && typeof m.onBeforeCompile === 'function') {
            m.userData._botwRimPatched = true;
            m.userData._botwRimActive = true;
            m.onBeforeCompile = shader => {
              const cfgRim = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.shader && LS.GRAPHICS_CONFIG.shader.rimStrength) || 0.22;
              shader.uniforms.uBotwRimStrength = { value: m.userData._botwRimActive ? cfgRim : 0.0 };
              shader.uniforms.uBotwRimCol = (LS.ghibli && LS.ghibli.GLOBAL && LS.ghibli.GLOBAL.uRimCol)
                ? LS.ghibli.GLOBAL.uRimCol
                : { value: new THREE.Color(0xfff0c8) };
              m.userData._botwRimUniform = shader.uniforms.uBotwRimStrength;
              shader.fragmentShader = shader.fragmentShader.replace(
                '#include <common>',
                '#include <common>\nuniform float uBotwRimStrength;\nuniform vec3 uBotwRimCol;'
              ).replace(
                '#include <dithering_fragment>',
                `vec3 botwViewDir = normalize(vViewPosition);
                float botwRim = pow(1.0 - max(dot(normalize(normal), botwViewDir), 0.0), 3.0);
                gl_FragColor.rgb += uBotwRimCol * botwRim * uBotwRimStrength;
                #include <dithering_fragment>`
              );
            };
            m.customProgramCacheKey = () => 'ls_ghibli_botw_sunlit_v3';
          }
          if (m.userData._botwRimUniform) {
            m.userData._botwRimUniform.value = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.shader && LS.GRAPHICS_CONFIG.shader.rimStrength) || 0.22;
          }
          m.userData._botwRimActive = true;
        } else {
          if (m.roughness !== undefined) m.roughness = rec.roughness;
          if (m.metalness !== undefined) m.metalness = rec.metalness;
          if (m.envMapIntensity !== undefined) m.envMapIntensity = rec.envMapIntensity;
          if (m.color) m.color.setHex(rec.colorHex);
          if (m.emissive && m.emissive.setHex) {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = rec.emissiveIntensity;
          }
          if (m.userData._botwRimUniform) m.userData._botwRimUniform.value = 0.0;
          m.userData._botwRimActive = false;
        }
        m.needsUpdate = true;
      });
    }

    applyMatteStyle(ghibliMatteDefault !== false);

    return {
      applyMatteStyle,
      stats: { meshCount, triangleCount, boneCount, hasSkinnedMesh }
    };
  }

  function buildRigController(gltf, opts) {
    const options = opts || {};
    const targetHeight = options.targetHeight || 1.24;
    const ghibliMatte = options.ghibliMatte !== false;

    const group = new THREE.Group();
    group.name = 'glb_character_root';

    const modelPivot = new THREE.Group();
    modelPivot.name = 'glb_model_pivot';

    const model = gltf.scene || (gltf.scenes && gltf.scenes[0]);
    if (!model) {
      throw new Error('GLB file contains no 3D scene.');
    }

    const matInfo = prepareMaterials(model, ghibliMatte);
    modelPivot.add(model);
    group.add(modelPivot);

    const rawBox = computeModelBounds(model);
    const rawSize = new THREE.Vector3();
    const rawCenter = new THREE.Vector3();
    rawBox.getSize(rawSize);
    rawBox.getCenter(rawCenter);
    const rawHeight = rawSize.y > 0.001 ? rawSize.y : 1.0;

    let currentTargetHeight = targetHeight;
    let yawOffset = options.yawOffset || 0;

    function applyNormalization() {
      const s = currentTargetHeight / rawHeight;
      model.scale.setScalar(s);
      model.position.set(
        -rawCenter.x * s,
        -rawBox.min.y * s,
        -rawCenter.z * s
      );
      modelPivot.rotation.y = yawOffset;
    }
    applyNormalization();

    // Detect standard Mixamo / Humanoid skeleton for 60 FPS procedural animation when clips aren't baked!
    const humanoidAnimator = createHumanoidBoneAnimator(model, options.portraitStyle);

    // Real-world meter-scaled 3D Head Accessory Slot synced cleanly to bones.head!
    const headAccessoryGroup = new THREE.Group();
    headAccessoryGroup.userData = { dynamic: true, noBatch: true };
    modelPivot.add(headAccessoryGroup);
    const headBone = (humanoidAnimator && humanoidAnimator.bones && humanoidAnimator.bones.head) || null;
    const _accWorldP = new THREE.Vector3();
    const _accWorldQ = new THREE.Quaternion();
    const _pivWorldQ = new THREE.Quaternion();
    const restHeadLocalPos = new THREE.Vector3(0, currentTargetHeight * 0.80, 0);
    const restHeadInPivotInvQ = new THREE.Quaternion();
    let currentAccType = 'none';
    let currentAccColor = null;

    function measureRestHeadInPivot() {
      modelPivot.updateMatrixWorld(true);
      if (headBone) {
        headBone.getWorldPosition(_accWorldP);
        restHeadLocalPos.copy(_accWorldP);
        modelPivot.worldToLocal(restHeadLocalPos);
        headBone.getWorldQuaternion(_accWorldQ);
        modelPivot.getWorldQuaternion(_pivWorldQ);
        restHeadInPivotInvQ.copy(_pivWorldQ).invert().multiply(_accWorldQ).invert();
      } else {
        restHeadLocalPos.set(0, currentTargetHeight * 0.80, 0);
        restHeadInPivotInvQ.identity();
      }
      headAccessoryGroup.position.copy(restHeadLocalPos);
      headAccessoryGroup.quaternion.identity();
    }
    measureRestHeadInPivot();

    function syncHeadAccessory() {
      if (!headAccessoryGroup.children.length) return;
      if (headBone) {
        modelPivot.updateMatrixWorld(true);
        headBone.getWorldPosition(_accWorldP);
        headAccessoryGroup.position.copy(_accWorldP);
        modelPivot.worldToLocal(headAccessoryGroup.position);
        headBone.getWorldQuaternion(_accWorldQ);
        modelPivot.getWorldQuaternion(_pivWorldQ);
        headAccessoryGroup.quaternion.copy(_pivWorldQ).invert().multiply(_accWorldQ).multiply(restHeadInPivotInvQ);
      } else {
        headAccessoryGroup.position.set(0, currentTargetHeight * 0.80, 0);
        headAccessoryGroup.quaternion.identity();
      }
    }

    const animations = gltf.animations || [];
    const mixer = animations.length ? new THREE.AnimationMixer(model) : null;
    const clipMap = buildClipStateMap(animations);
    const actions = new Map();
    let activeAction = null;
    let currentState = 'idle';
    let manualClipIndex = -1;
    let isGhibliMatte = ghibliMatte;
    let idleElapsed = 0;
    let idleVariantIdx = 0;
    const idleVariants = [clipMap.idle, clipMap.look_around, clipMap.idle, clipMap.wait].filter(Boolean);

    const _worldPos = new THREE.Vector3();
    let lastX = null;
    let lastZ = null;
    let smoothSpeed = 0;

    function getAction(clip) {
      if (!mixer || !clip) return null;
      if (!actions.has(clip)) {
        const act = mixer.clipAction(clip);
        actions.set(clip, act);
      }
      return actions.get(clip);
    }

    let lastTransitionTime = -1;

    function fadeToClip(clip, fadeSec, timeScale) {
      const next = getAction(clip);
      if (!next) return;
      const dur = Math.max(0.06, Math.min(0.45, fadeSec !== undefined ? fadeSec : 0.20));
      const ts = timeScale !== undefined ? timeScale : 1.0;

      if (activeAction === next) {
        next.paused = false;
        next.enabled = true;
        if (!next.isRunning()) next.play();
        if (next.getEffectiveWeight() < 0.99) {
          next.stopFading();
          next.setEffectiveWeight(1.0);
        }
        next.setEffectiveTimeScale(ts);
        return;
      }

      const prev = activeAction;
      // Stop any 3rd+ stale action so overlapping fade interpolants NEVER fight or zero-out bones!
      actions.forEach(act => {
        if (act !== next && act !== prev) {
          act.stopFading();
          act.stop();
          act.setEffectiveWeight(0.0);
        }
      });

      next.stopFading();
      next.reset();
      next.paused = false;
      next.enabled = true;
      next.setEffectiveTimeScale(ts);
      next.setEffectiveWeight(1.0);
      next.play();

      if (prev) {
        prev.stopFading();
        prev.paused = false;
        prev.enabled = true;
        if (!prev.isRunning()) {
          prev.stop();
          prev.setEffectiveWeight(0.0);
        } else {
          prev.crossFadeTo(next, dur, false);
        }
      }
      activeAction = next;
      lastTransitionTime = performance.now() * 0.001;
    }

    if (clipMap.idle) {
      fadeToClip(clipMap.idle, 0.06, 1.0);
    }

    const rig = {
      group,
      modelPivot,
      model,
      mixer,
      animations,
      clipMap,
      headAccessoryGroup,
      bones: humanoidAnimator ? humanoidAnimator.bones : null,
      stats: Object.assign({}, matInfo.stats, {
        clipCount: animations.length,
        clipNames: animations.map((c, idx) => c.name || ('Clip ' + (idx + 1))),
        proceduralHumanoid: Boolean(humanoidAnimator),
        rawHeight: Number(rawHeight.toFixed(3)),
        targetHeight: currentTargetHeight
      }),
      setHeadAccessory(hatType, hatColor) {
        currentAccType = hatType || 'none';
        currentAccColor = hatColor;
        while (headAccessoryGroup.children.length > 0) {
          headAccessoryGroup.remove(headAccessoryGroup.children[0]);
        }
        if (!hatType || hatType === 'none' || typeof LS.buildHatMeshes !== 'function') return;
        const hatMesh = LS.buildHatMeshes(hatType, hatColor);
        const rawSpan = Math.max(0.16, currentTargetHeight - restHeadLocalPos.y);
        const effSpan = options.portraitStyle === 'laila' ? Math.max(0.16, rawSpan - 0.024) : rawSpan;
        const hatScale = Math.max(0.38, Math.min(0.56, (effSpan * 0.56) / 0.30));
        hatMesh.scale.setScalar(hatScale);
        hatMesh.position.set(0, effSpan - 0.305 * hatScale, 0.008);
        hatMesh.traverse(n => {
          n.userData.dynamic = true;
          n.userData.noBatch = true;
        });
        headAccessoryGroup.add(hatMesh);
        syncHeadAccessory();
      },
      playState(stateName) {
        manualClipIndex = -1;
        const normalized = stateName || 'idle';
        const stateChanged = normalized !== currentState;
        const isAnySit = normalized === 'sofa_sit' || normalized === 'chair_sit' || normalized === 'sit';
        if (!mixer) {
          currentState = normalized;
          if (stateChanged && humanoidAnimator && isAnySit && humanoidAnimator.snapNext) {
            humanoidAnimator.snapNext();
            humanoidAnimator.update(0.016, 0, normalized, 0);
          }
          syncHeadAccessory();
          return;
        }
        // Prevent rapid sub-100ms locomotion ping-ponging (walk <-> idle <-> run) from thrashing crossfades
        const nowSec = performance.now() * 0.001;
        const isLoco = (s) => s === 'idle' || s === 'walk' || s === 'run';
        if (stateChanged && isLoco(normalized) && isLoco(currentState) && (nowSec - lastTransitionTime) < 0.11) {
          return;
        }
        currentState = normalized;
        if (normalized !== 'idle') {
          idleElapsed = 0;
          idleVariantIdx = 0;
        }
        const clip = (isAnySit && humanoidAnimator) ? null : clipMap[normalized];
        if (clip) {
          if (normalized === 'idle' && !stateChanged && activeAction && idleVariants.includes(activeAction.getClip())) {
            return;
          }
          const ts = normalized === 'jump' ? 1.65 : 1.0;
          fadeToClip(clip, normalized === 'jump' ? 0.10 : 0.20, ts);
        } else if (humanoidAnimator) {
          if (activeAction) {
            actions.forEach(act => { act.stopFading(); act.stop(); act.setEffectiveWeight(0.0); });
            activeAction = null;
          }
          if (stateChanged && isAnySit && humanoidAnimator.snapNext) {
            humanoidAnimator.snapNext();
            humanoidAnimator.update(0.016, 0, normalized, 0);
          }
        } else if (!humanoidAnimator && clipMap.idle) {
          fadeToClip(clipMap.idle, 0.20, 1.0);
        }
      },
      playClipByIndex(idx) {
        if (!mixer || idx < 0 || idx >= animations.length) return;
        manualClipIndex = idx;
        fadeToClip(animations[idx], 0.18, 1.0);
      },
      setGhibliMatte(enabled) {
        isGhibliMatte = Boolean(enabled);
        matInfo.applyMatteStyle(isGhibliMatte);
      },
      isGhibliMatte() {
        return isGhibliMatte;
      },
      setTargetHeight(h) {
        currentTargetHeight = Math.max(0.4, Math.min(2.6, Number(h) || targetHeight));
        rig.stats.targetHeight = currentTargetHeight;
        applyNormalization();
        measureRestHeadInPivot();
        if (currentAccType && currentAccType !== 'none') {
          rig.setHeadAccessory(currentAccType, currentAccColor);
        }
      },
      setYawOffset(rad) {
        yawOffset = Number(rad) || 0;
        modelPivot.rotation.y = yawOffset;
      },
      getState() {
        return currentState;
      },
      update(dt, elapsed, moveSpeed) {
        const safeDt = Math.min(dt || 0.016, 0.05);
        const t = elapsed !== undefined ? elapsed : performance.now() * 0.001;

        // Measure actual world movement speed automatically if not explicitly provided
        group.getWorldPosition(_worldPos);
        let speed = 0;
        if (moveSpeed !== undefined && moveSpeed !== null) {
          speed = moveSpeed;
        } else if (lastX !== null && safeDt > 0.0001) {
          speed = Math.min(8.0, Math.hypot(_worldPos.x - lastX, _worldPos.z - lastZ) / safeDt);
        }
        lastX = _worldPos.x;
        lastZ = _worldPos.z;
        smoothSpeed += (speed - smoothSpeed) * Math.min(1, safeDt * 12);

        if (mixer && (manualClipIndex >= 0 || clipMap[currentState])) {
          // Alive idle variety: softly cycle idle -> look_around -> idle -> wait when standing still
          if (manualClipIndex < 0 && currentState === 'idle' && idleVariants.length > 1) {
            idleElapsed += safeDt;
            const curClip = activeAction ? activeAction.getClip() : clipMap.idle;
            const cycleDur = curClip === clipMap.wait ? 6.0 : 12.0;
            if (idleElapsed >= cycleDur) {
              idleElapsed = 0;
              idleVariantIdx = (idleVariantIdx + 1) % idleVariants.length;
              fadeToClip(idleVariants[idleVariantIdx], 0.45, 1.0);
            }
          }
          // Keep mocap walk/run playback speed smoothly locked to ground speed
          if (manualClipIndex < 0 && activeAction) {
            if (currentState === 'walk') {
              const walkScale = smoothSpeed > 0.3 ? Math.max(0.85, Math.min(1.55, smoothSpeed / 2.6)) : 1.05;
              activeAction.setEffectiveTimeScale(walkScale);
            } else if (currentState === 'run') {
              const runScale = smoothSpeed > 0.5 ? Math.max(0.95, Math.min(1.45, smoothSpeed / 5.4)) : 1.08;
              activeAction.setEffectiveTimeScale(runScale);
            }
          }
          mixer.update(safeDt);
          modelPivot.position.y = 0;
          modelPivot.rotation.z = 0;
          modelPivot.rotation.x = 0;
          modelPivot.scale.set(1, 1, 1);
        } else if (humanoidAnimator) {
          // Real 60 FPS articulated Mixamo skeleton fallback (e.g. bike_pedal or unbaked GLBs)
          humanoidAnimator.update(safeDt, t, currentState, smoothSpeed);
          modelPivot.position.y = 0;
          modelPivot.rotation.z = 0;
          modelPivot.rotation.x = 0;
          modelPivot.scale.set(1, 1, 1);
        } else {
          // Gentle fallback for unrigged static test GLBs
          const spd = smoothSpeed > 0.15 ? smoothSpeed : (currentState === 'run' ? 4.2 : currentState === 'walk' ? 2.4 : 0);
          if (spd > 0.15) {
            const freq = spd > 3.2 ? 12.0 : 8.5;
            modelPivot.position.y = Math.abs(Math.sin(t * freq)) * 0.065;
            modelPivot.rotation.z = Math.sin(t * freq) * 0.045;
            modelPivot.rotation.x = 0.04;
          } else {
            modelPivot.position.y = 0;
            modelPivot.rotation.z *= 0.85;
            modelPivot.rotation.x *= 0.85;
            modelPivot.scale.set(1, 1.0 + Math.sin(t * 2.2) * 0.008, 1);
          }
        }
        syncHeadAccessory();
      },
      dispose() {
        activeRigs.delete(rig);
        if (mixer) mixer.stopAllAction();
        group.traverse(node => {
          if (node.isMesh) {
            if (node.geometry) node.geometry.dispose();
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            mats.forEach(m => {
              if (!m) return;
              if (m.map) m.map.dispose();
              m.dispose();
            });
          }
        });
      }
    };

    // Pose immediately on first load so character starts in natural relaxed Idle (not stiff A-Pose!)
    if (humanoidAnimator && !mixer) {
      humanoidAnimator.update(0.016, 0, 'idle', 0);
      syncHeadAccessory();
    }

    return rig;
  }

  const glbBufferCache = new Map();
  const glbFetchPromises = new Map();

  function fetchGLBBuffer(url) {
    const cleanUrl = String(url || '').replace(/([?&])retry=\d+&?/, '$1').replace(/[?&]$/, '');
    if (glbBufferCache.has(cleanUrl)) {
      return Promise.resolve(glbBufferCache.get(cleanUrl));
    }
    if (glbFetchPromises.has(cleanUrl)) {
      return glbFetchPromises.get(cleanUrl);
    }
    const p = fetch(url)
      .then(res => {
        if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 0) + ' for ' + url);
        return res.arrayBuffer();
      })
      .then(buf => {
        glbBufferCache.set(cleanUrl, buf);
        glbFetchPromises.delete(cleanUrl);
        return buf;
      })
      .catch(err => {
        glbFetchPromises.delete(cleanUrl);
        throw err;
      });
    glbFetchPromises.set(cleanUrl, p);
    return p;
  }

  LS.loadGLBCharacter = function (source, opts) {
    return new Promise((resolve, reject) => {
      if (typeof THREE === 'undefined' || typeof THREE.GLTFLoader !== 'function') {
        reject(new Error('THREE.GLTFLoader is not loaded.'));
        return;
      }
      const loader = new THREE.GLTFLoader();
      const timeoutMs = (opts && opts.timeoutMs) || 16000;
      let settled = false;
      const timer = (typeof source === 'string' && timeoutMs > 0)
        ? setTimeout(() => {
            if (settled) return;
            settled = true;
            reject(new Error('Timed out loading GLB after ' + timeoutMs + 'ms: ' + source));
          }, timeoutMs)
        : null;

      const finishResolve = val => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        resolve(val);
      };
      const finishReject = err => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        reject(err);
      };

      const onParsed = gltf => {
        try {
          const rig = buildRigController(gltf, opts);
          finishResolve(rig);
        } catch (err) {
          finishReject(err);
        }
      };

      if (typeof source === 'string') {
        fetchGLBBuffer(source)
          .then(buf => {
            if (settled) return;
            loader.parse(buf.slice(0), '', onParsed, err => finishReject(err || new Error('Failed to parse GLB: ' + source)));
          })
          .catch(() => {
            if (settled) return;
            loader.load(source, onParsed, undefined, err => finishReject(err || new Error('Failed to load GLB: ' + source)));
          });
      } else if (source instanceof ArrayBuffer) {
        loader.parse(source, '', onParsed, err => finishReject(err || new Error('Failed to parse GLB ArrayBuffer')));
      } else if (typeof Blob !== 'undefined' && source instanceof Blob) {
        const reader = new FileReader();
        reader.onload = () => {
          loader.parse(reader.result, '', onParsed, err => finishReject(err || new Error('Failed to parse GLB file')));
        };
        reader.onerror = () => finishReject(new Error('Failed to read GLB file'));
        reader.readAsArrayBuffer(source);
      } else {
        finishReject(new Error('Unsupported GLB source. Pass a URL string, File, Blob, or ArrayBuffer.'));
      }
    });
  };

  LS.attachGLBRigToCharacter = function (charObj, rig, portraitStyle) {
    if (!charObj || !charObj.root || !rig) return null;
    charObj.glbPending = false;
    if (charObj._glbFallbackTimer) {
      clearTimeout(charObj._glbFallbackTimer);
      charObj._glbFallbackTimer = null;
    }
    if (charObj.glbRig && charObj.glbRig.group && charObj.glbRig.group.parent) {
      charObj.glbRig.group.parent.remove(charObj.glbRig.group);
      charObj.glbRig.dispose();
    }
    if (charObj.hd2dRig && charObj.hd2dRig.group && charObj.hd2dRig.group.parent) {
      charObj.hd2dRig.group.parent.remove(charObj.hd2dRig.group);
      if (charObj.hd2dRig.dispose) charObj.hd2dRig.dispose();
      charObj.hd2dRig = null;
    }
    charObj.root.visible = true;
    rig.group.visible = true;
    const rootScale = charObj.root.scale.x > 0.01 ? charObj.root.scale.x : 1.0;
    rig.group.scale.setScalar(1.0 / rootScale);
    charObj.root.add(rig.group);
    if (charObj.bodyPivot) {
      charObj.bodyPivot.visible = false;
    }
    charObj.glbRig = rig;
    charObj.glbKey = portraitStyle || null;
    activeRigs.add(rig);
    if (charObj._equippedStyle && typeof rig.setHeadAccessory === 'function') {
      rig.setHeadAccessory(charObj._equippedStyle.hatType, charObj._equippedStyle.hatColor);
    }
    if (charObj._desiredPoseMode) {
      rig.playState(charObj._desiredPoseMode);
      rig.update(0.016, 0, 0);
    }
    return rig;
  };

  const pendingGLBPromises = [];
  const playableGLBPromises = [];
  let pendingGLBCount = 0;
  let pendingPlayableGLBCount = 0;

  function isPlayableStyle(portraitStyle) {
    return portraitStyle === 'laila' || portraitStyle === 'salma';
  }

  function ensureInterimCharacterVisible(charObj, portraitStyle) {
    if (!charObj || charObj.glbRig) return;
    charObj.glbPending = false;
    if (charObj.root) charObj.root.visible = true;
    if (charObj.bodyPivot) {
      charObj.bodyPivot.visible = true;
    }
  }

  LS.ensurePlayableCharactersVisible = function () {
    if (!LS.chars) return;
    ensureInterimCharacterVisible(LS.chars.laila, 'laila');
    ensureInterimCharacterVisible(LS.chars.salma, 'salma');
  };

  LS.preloadCoreGLBs = function () {
    const manifest = LS.GLB_CHARACTER_MANIFEST || {};
    const playableUrls = ['laila', 'salma'].map(k => manifest[k]).filter(Boolean);
    const npcUrls = Object.keys(manifest)
      .filter(k => !isPlayableStyle(k))
      .map(k => manifest[k])
      .filter(Boolean);
    return Promise.all(playableUrls.map(u => fetchGLBBuffer(u).catch(() => null))).then(() => {
      // Stream background NPC GLBs (e.g. mom.glb 10MB, dad.glb 3.6MB) after Laila & Salma finish
      setTimeout(() => {
        npcUrls.forEach(u => { fetchGLBBuffer(u).catch(() => null); });
      }, 250);
    });
  };

  LS.areCoreGLBsReady = function () {
    return pendingPlayableGLBCount === 0;
  };

  LS.attachGLBIfConfigured = function (charObj, portraitStyle) {
    if (!charObj || !portraitStyle) return null;
    const url = LS.GLB_CHARACTER_MANIFEST && LS.GLB_CHARACTER_MANIFEST[portraitStyle];
    if (!url) return null;
    const playable = isPlayableStyle(portraitStyle);

    // Keep the old procedural body hidden while the updated 3D .glb downloads so
    // characters NEVER flash an outdated design at boot or across world changes!
    charObj.glbPending = true;
    if (charObj.root) charObj.root.visible = true;
    if (charObj.bodyPivot) charObj.bodyPivot.visible = false;
    if (charObj._glbFallbackTimer) {
      clearTimeout(charObj._glbFallbackTimer);
      charObj._glbFallbackTimer = null;
    }
    charObj._glbFallbackTimer = setTimeout(() => {
      ensureInterimCharacterVisible(charObj, portraitStyle);
    }, 15000);

    const targetHeight = LS.GLB_TARGET_HEIGHTS[portraitStyle] || 1.24;
    const loadWithRetry = (attempt) => {
      const attemptUrl = attempt === 0 ? url : (url + (url.indexOf('?') >= 0 ? '&' : '?') + 'retry=' + attempt);
      return LS.loadGLBCharacter(attemptUrl, { targetHeight, ghibliMatte: true, timeoutMs: 30000, portraitStyle })
        .catch(err => {
          if (attempt < 1) {
            return new Promise(resolve => setTimeout(resolve, 650)).then(() => loadWithRetry(attempt + 1));
          }
          throw err;
        });
    };

    // Let Laila & Salma download at full speed before fetching large background NPC GLBs
    const startFetch = () => {
      if (playable || !playableGLBPromises.length) return loadWithRetry(0);
      return Promise.race([
        Promise.all(playableGLBPromises.slice()),
        new Promise(resolve => setTimeout(resolve, 2200))
      ]).then(() => loadWithRetry(0));
    };

    pendingGLBCount++;
    if (playable) pendingPlayableGLBCount++;
    const p = startFetch()
      .then(rig => LS.attachGLBRigToCharacter(charObj, rig, portraitStyle))
      .catch(err => {
        console.warn('[GLB] Keeping visible fallback character for', portraitStyle, err);
        ensureInterimCharacterVisible(charObj, portraitStyle);
        return null;
      })
      .finally(() => {
        pendingGLBCount = Math.max(0, pendingGLBCount - 1);
        if (playable) pendingPlayableGLBCount = Math.max(0, pendingPlayableGLBCount - 1);
      });
    pendingGLBPromises.push(p);
    if (playable) playableGLBPromises.push(p);
    return p;
  };

  LS.waitForCoreGLBs = function (timeoutMs) {
    const list = playableGLBPromises.length ? playableGLBPromises : pendingGLBPromises;
    if (!list.length) return Promise.resolve();
    const all = Promise.all(list.slice());
    const limit = timeoutMs || 1500;
    return Promise.race([
      all,
      new Promise(resolve => setTimeout(resolve, limit))
    ]);
  };

  LS.updateGLBCharacters = function (dt, elapsed) {
    activeRigs.forEach(rig => {
      if (rig && rig.group && rig.group.parent) {
        rig.update(dt, elapsed);
      } else {
        activeRigs.delete(rig);
      }
    });
    // Per-frame Visibility Watchdog: guarantee Laila & Salma ALWAYS have an active visible rig!
    if (LS.chars) {
      [LS.chars.laila, LS.chars.salma].forEach(ch => {
        if (!ch || !ch.root) return;
        ch.root.visible = true;
        const hasGlb = Boolean(ch.glbRig && ch.glbRig.group && ch.glbRig.group.parent);
        const hasHd2d = Boolean(ch.hd2dRig && ch.hd2dRig.group && ch.hd2dRig.group.parent);
        if (hasGlb) {
          ch.glbRig.group.visible = true;
          if (ch.bodyPivot) ch.bodyPivot.visible = false;
        } else if (hasHd2d) {
          ch.hd2dRig.group.visible = true;
        } else if (ch.bodyPivot && !ch.glbPending) {
          ch.bodyPivot.visible = true;
        }
      });
    }
  };
})(window.LailaSalma);
