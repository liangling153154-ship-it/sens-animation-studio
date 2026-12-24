/**
 * Deterministic 3D Cinematography, Camera Director & Editor Driver (VN Vision — 9:16 Native Vertical, 129.20s Exact)
 *   "Mẹo Đi Xe Máy Cao Bằng — Honda Vision 110" — Sen's Homestay
 *
 * Strictly 9:16 native vertical (1080x1920 @ 30fps, 129.20s exact):
 *   - 66 shots synced 1:1 to `caobang-moto-safety-vn-vision-9x16/timeline-spec.json` (`vn-vision-v1-nhap-yooo-gu`)
 *   - Pearl White Honda Vision 110cc scooter (flat footboard, front perforated disc, dual handlebar levers, Smart Key I/O/SEAT knob)
 *   - Anh Nam (Vietnamese rider, black hair, grounded sneakers, flat footboard posture, both-hand braking & Smart Key knob rotation)
 *   - Real 3-story Sen's Homestay townhouse (daytime & warm lit dusk modes) across Tip 8, Checklist, and 7.25s End Card!
 *   - Pure deterministic `hf-seek` contract — zero RAF, zero timers, zero unseeded RNG, zero network I/O.
 */
import * as THREE from './vendor/three.module.min.js';
import { createCaoBangWorld, WORLD_CONSTANTS } from './caobang-world.js';
import { createHondaVision, createContactShadow } from './honda-vision.js';
import { createNamRider } from './nam-rider.js';
import { createActorsAndFX } from './actors-fx.js';

const WHEEL_RADIUS = 0.262;
const RIGHT_LANE_Z = WORLD_CONSTANTS.RIGHT_LANE_Z; // +1.45
const LEFT_LANE_Z = WORLD_CONSTANTS.LEFT_LANE_Z; // -1.45
const SHOULDER_PARK_Z = 2.08;

// ==================== LOCKED VN VISION TIMELINE SCHEDULE (129.20s @ 30fps) ====================
// Matches `caobang-moto-safety-vn-vision-9x16/timeline-spec.json` 1:1 (66 shots, vn-vision-v1-nhap-yooo-gu).
export const V2_TIMELINE = {
  version: 'vn-vision-v1-nhap-yooo-gu',
  fps: 30,
  totalDuration: 129.2,
  rewindDuration: 0.3,
  shots: [
    // HOOK (0.00 - 4.85s)
    { id: 'H1', sectionId: 'hook', tipNum: 0, beat: 'hook', start: 0.0, end: 1.55 },
    { id: 'H2', sectionId: 'hook', tipNum: 0, beat: 'hook', start: 1.55, end: 3.0 },
    { id: 'H3', sectionId: 'hook', tipNum: 0, beat: 'hook', start: 3.0, end: 4.85 },

    // MẸO 01/09 — TẮT KHÓA (4.85 - 15.85s, 11.00s — Smart Key rotary knob I -> O!)
    { id: 'T1-CARD', sectionId: 'tip-1', tipNum: 1, beat: 'card', start: 4.85, end: 6.05 },
    { id: 'T1-A', sectionId: 'tip-1', tipNum: 1, beat: 'wrong', start: 6.05, end: 8.35 },
    { id: 'T1-B', sectionId: 'tip-1', tipNum: 1, beat: 'impact', start: 8.35, end: 12.35 },
    { id: 'T1-R', sectionId: 'tip-1', tipNum: 1, beat: 'rewind', start: 12.35, end: 12.65 },
    { id: 'T1-C', sectionId: 'tip-1', tipNum: 1, beat: 'right', start: 12.65, end: 14.35 },
    { id: 'T1-D', sectionId: 'tip-1', tipNum: 1, beat: 'right', start: 14.35, end: 15.85 },

    // MẸO 02/09 — XUỐNG DỐC (15.85 - 29.10s, 13.25s — Honda Vision 110 dual-brake rebuild!)
    { id: 'T2-CARD', sectionId: 'tip-2', tipNum: 2, beat: 'card', start: 15.85, end: 17.05 },
    { id: 'T2-A', sectionId: 'tip-2', tipNum: 2, beat: 'wrong', start: 17.05, end: 20.05 },
    { id: 'T2-B', sectionId: 'tip-2', tipNum: 2, beat: 'impact', start: 20.05, end: 23.3 },
    { id: 'T2-R', sectionId: 'tip-2', tipNum: 2, beat: 'rewind', start: 23.3, end: 23.6 },
    { id: 'T2-C', sectionId: 'tip-2', tipNum: 2, beat: 'right', start: 23.6, end: 25.6 },
    { id: 'T2-D', sectionId: 'tip-2', tipNum: 2, beat: 'right', start: 25.6, end: 27.6 },
    { id: 'T2-E', sectionId: 'tip-2', tipNum: 2, beat: 'right', start: 27.6, end: 29.1 },

    // MẸO 03/09 — CUA KHUẤT (29.10 - 39.10s, 10.00s)
    { id: 'T3-CARD', sectionId: 'tip-3', tipNum: 3, beat: 'card', start: 29.1, end: 30.3 },
    { id: 'T3-A', sectionId: 'tip-3', tipNum: 3, beat: 'wrong', start: 30.3, end: 32.3 },
    { id: 'T3-B', sectionId: 'tip-3', tipNum: 3, beat: 'impact', start: 32.3, end: 35.8 },
    { id: 'T3-R', sectionId: 'tip-3', tipNum: 3, beat: 'rewind', start: 35.8, end: 36.1 },
    { id: 'T3-C', sectionId: 'tip-3', tipNum: 3, beat: 'right', start: 36.1, end: 37.6 },
    { id: 'T3-D', sectionId: 'tip-3', tipNum: 3, beat: 'right', start: 37.6, end: 39.1 },

    // MẸO 04/09 — ĐỘNG VẬT (39.10 - 57.90s, 18.80s — Buffalo "YOOOOO~ PON!" + GỪ KHÓ CHỊU + 2 chasing dogs!)
    { id: 'T4-CARD', sectionId: 'tip-4', tipNum: 4, beat: 'card', start: 39.1, end: 40.0 },
    { id: 'T4-A', sectionId: 'tip-4', tipNum: 4, beat: 'wrong', start: 40.0, end: 41.9 },
    { id: 'T4-B', sectionId: 'tip-4', tipNum: 4, beat: 'impact', start: 41.9, end: 49.5 },
    { id: 'T4-R', sectionId: 'tip-4', tipNum: 4, beat: 'rewind', start: 49.5, end: 49.8 },
    { id: 'T4-C', sectionId: 'tip-4', tipNum: 4, beat: 'right', start: 49.8, end: 51.5 },
    { id: 'T4-D', sectionId: 'tip-4', tipNum: 4, beat: 'right', start: 51.5, end: 53.2 },
    { id: 'T4-E', sectionId: 'tip-4', tipNum: 4, beat: 'right-dogs', start: 53.2, end: 56.3 },
    { id: 'T4-F', sectionId: 'tip-4', tipNum: 4, beat: 'right-dogs', start: 56.3, end: 57.9 },

    // MẸO 05/09 — TRỜI MƯA (57.90 - 68.00s, 10.10s)
    { id: 'T5-CARD', sectionId: 'tip-5', tipNum: 5, beat: 'card', start: 57.9, end: 59.1 },
    { id: 'T5-A', sectionId: 'tip-5', tipNum: 5, beat: 'wrong', start: 59.1, end: 61.1 },
    { id: 'T5-B', sectionId: 'tip-5', tipNum: 5, beat: 'impact', start: 61.1, end: 64.7 },
    { id: 'T5-R', sectionId: 'tip-5', tipNum: 5, beat: 'rewind', start: 64.7, end: 65.0 },
    { id: 'T5-C', sectionId: 'tip-5', tipNum: 5, beat: 'right', start: 65.0, end: 66.5 },
    { id: 'T5-D', sectionId: 'tip-5', tipNum: 5, beat: 'right', start: 66.5, end: 68.0 },

    // MẸO 06/09 — ĐƯỜNG TẮT (68.00 - 78.00s, 10.00s)
    { id: 'T6-CARD', sectionId: 'tip-6', tipNum: 6, beat: 'card', start: 68.0, end: 69.2 },
    { id: 'T6-A', sectionId: 'tip-6', tipNum: 6, beat: 'wrong', start: 69.2, end: 71.2 },
    { id: 'T6-B', sectionId: 'tip-6', tipNum: 6, beat: 'impact', start: 71.2, end: 74.7 },
    { id: 'T6-R', sectionId: 'tip-6', tipNum: 6, beat: 'rewind', start: 74.7, end: 75.0 },
    { id: 'T6-C', sectionId: 'tip-6', tipNum: 6, beat: 'right', start: 75.0, end: 76.5 },
    { id: 'T6-D', sectionId: 'tip-6', tipNum: 6, beat: 'right', start: 76.5, end: 78.0 },

    // MẸO 07/09 — ĐỔ XĂNG (78.00 - 88.45s, 10.45s)
    { id: 'T7-CARD', sectionId: 'tip-7', tipNum: 7, beat: 'card', start: 78.0, end: 79.2 },
    { id: 'T7-A', sectionId: 'tip-7', tipNum: 7, beat: 'wrong', start: 79.2, end: 81.2 },
    { id: 'T7-B', sectionId: 'tip-7', tipNum: 7, beat: 'impact', start: 81.2, end: 85.15 },
    { id: 'T7-R', sectionId: 'tip-7', tipNum: 7, beat: 'rewind', start: 85.15, end: 85.45 },
    { id: 'T7-C', sectionId: 'tip-7', tipNum: 7, beat: 'right', start: 85.45, end: 86.95 },
    { id: 'T7-D', sectionId: 'tip-7', tipNum: 7, beat: 'right', start: 86.95, end: 88.45 },

    // MẸO 08/09 — ĐI ĐÊM (88.45 - 102.45s, 14.00s — ZERO strobing + daytime arrival at 3-story Sen's Homestay!)
    { id: 'T8-CARD', sectionId: 'tip-8', tipNum: 8, beat: 'card', start: 88.45, end: 89.65 },
    { id: 'T8-A', sectionId: 'tip-8', tipNum: 8, beat: 'wrong', start: 89.65, end: 91.65 },
    { id: 'T8-B1', sectionId: 'tip-8', tipNum: 8, beat: 'impact', start: 91.65, end: 94.15 },
    { id: 'T8-B2', sectionId: 'tip-8', tipNum: 8, beat: 'impact', start: 94.15, end: 96.65 },
    { id: 'T8-B3', sectionId: 'tip-8', tipNum: 8, beat: 'impact', start: 96.65, end: 99.15 },
    { id: 'T8-R', sectionId: 'tip-8', tipNum: 8, beat: 'rewind', start: 99.15, end: 99.45 },
    { id: 'T8-C', sectionId: 'tip-8', tipNum: 8, beat: 'right', start: 99.45, end: 100.95 },
    { id: 'T8-D', sectionId: 'tip-8', tipNum: 8, beat: 'right', start: 100.95, end: 102.45 },

    // MẸO 09/09 — LUẬT ĐƯỜNG (102.45 - 116.95s, 14.50s — Pass on left + VN breathalyzer!)
    { id: 'T9-CARD', sectionId: 'tip-9', tipNum: 9, beat: 'card', start: 102.45, end: 103.65 },
    { id: 'T9-A', sectionId: 'tip-9', tipNum: 9, beat: 'right', start: 103.65, end: 107.65 },
    { id: 'T9-B1', sectionId: 'tip-9', tipNum: 9, beat: 'impact', start: 107.65, end: 110.25 },
    { id: 'T9-B2', sectionId: 'tip-9', tipNum: 9, beat: 'right', start: 110.25, end: 112.95 },
    { id: 'T9-C', sectionId: 'tip-9', tipNum: 9, beat: 'right', start: 112.95, end: 116.95 },

    // TRƯỚC KHI ĐI (116.95 - 121.95s, 5.00s, ZERO VO — 3-story Sen's Homestay courtyard!)
    { id: 'C1', sectionId: 'checklist', tipNum: 9.5, beat: 'checklist', start: 116.95, end: 119.45 },
    { id: 'C2', sectionId: 'checklist', tipNum: 9.5, beat: 'checklist', start: 119.45, end: 121.95 },

    // KẾT — 3-STORY SEN'S HOMESTAY (121.95 - 129.20s, 7.25s: E0 2.2s + E1+E2 5.05s crane-up!)
    { id: 'E0', sectionId: 'endcard', tipNum: 10, beat: 'right', start: 121.95, end: 124.15 },
    { id: 'E1', sectionId: 'endcard', tipNum: 10, beat: 'endcard', start: 124.15, end: 126.35 },
    { id: 'E2', sectionId: 'endcard', tipNum: 10, beat: 'endcard', start: 126.35, end: 129.2 },
  ],
};

// ==================== DETERMINISTIC MATH HELPERS ====================

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerp3(a, b, u) {
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
}

function smoothstep(e0, e1, x) {
  if (Math.abs(e1 - e0) < 1e-6) return x >= e1 ? 1 : 0;
  const u = clamp01((x - e0) / (e1 - e0));
  return u * u * (3 - 2 * u);
}

function easeOutCubic(x) {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(x) {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function bell(x, start, peak, end) {
  if (x <= start || x >= end) return 0;
  if (x < peak) return smoothstep(start, peak, x);
  return 1 - smoothstep(peak, end, x);
}

function findShotAt(t) {
  const shots = V2_TIMELINE.shots;
  const ct = clamp(t, 0, V2_TIMELINE.totalDuration - 1e-5);
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    if (ct >= s.start && ct < s.end) {
      const dur = Math.max(1e-5, s.end - s.start);
      const lt = ct - s.start;
      return { shot: s, lt, u: clamp01(lt / dur), dur };
    }
  }
  const last = shots[shots.length - 1];
  const dur = Math.max(1e-5, last.end - last.start);
  return { shot: last, lt: dur, u: 1, dur };
}

// ==================== PURE DETERMINISTIC FRAME STATE ====================

function computeFrameState(t) {
  const safeT = clamp(Number(t) || 0, 0, V2_TIMELINE.totalDuration);
  const { shot, lt, u, dur } = findShotAt(safeT);
  const id = shot.id;
  const pulse = 0.5 + 0.5 * Math.sin(safeT * Math.PI * 4.2);

  const worldState = {
    t: safeT,
    slopeDeg: 0,
    curveAmount: 0,
    doubleYellow: null,
    mood: 'morning',
    moodTo: null,
    moodBlend: 0,
    wetness: 0,
    bikeLaneZ: RIGHT_LANE_Z,
    headlightBeam: null,
    headlightRange: 1.0,
    setpiece: 'none',
    homestayLights: undefined,
    potholeOffset: null,
    potholeZ: RIGHT_LANE_Z,
    shutterClosed: 0,
    shortcutOffset: 0,
    gasStationOffset: 6,
    signOffset: null,
    checkpointOffset: 5,
    gateOffset: -3.4,
    gateZ: 0,
    gateYaw: 0,
    villageOffset: 0,
  };

  const bikeTransform = {
    x: 0,
    y: 0,
    yaw: 0,
    roll: 0,
  };

  const bikeState = {
    t: safeT,
    speed: 0,
    displaySpeed: 0,
    fuelLevel: 0.78,
    keyState: 'on',
    knobProgress: 0.0,
    brakeHeat: 0,
    batteryLow: 0,
    phoneMode: 'off',
    phoneVisible: false,
    phoneProgress: 0.35,
    throttle: 0,
    frontBrake: 0,
    rearBrake: 0,
    starterPress: 0,
    hornPress: 0,
    steer: 0,
    kickstand: 0,
    headlight: true,
    blinker: 'off',
    blinkerOnPhase: null, // Auto-flash deterministically at 2.2 Hz using t: safeT
    highlight: null,
    highlightPulse: pulse,
  };

  const namState = {
    visible: true,
    t: safeT,
    expression: 'focused',
    visorUp: 0.82,
    headYaw: 0,
    headPitch: 0,
    headShake: 0,
    headlightSpill: 0,
    leanPitch: 0,
    leanRoll: 0,
    shrink: 0,
    nod: 0,
    eyeLookY: 0,
    eyeLookZ: 0,
    steer: 0,
    throttle: 0,
    frontBrake: 0,
    rearBrake: 0,
    leftFootDown: 0,
    rightHandAction: 'grip',
    leftHandAction: 'grip',
    knobProgress: 0.0,
    standing: false,
    standingPos: [-0.26, 0, -0.74],
    standingYaw: 0.32,
    groundY: 0.0,
  };

  const actors = {
    buffaloes: null,
    farmer: null,
    dogs: null,
    truck: null,
    truckRoad: null,
    police: null,
    breathalyzer: null,
    fx: {
      brakeSmoke: 0,
      rainIntensity: 0,
      hornPulse: 0,
      hornStyle: 'safe',
      nightGlare: 0,
      nightCarX: null,
      nightCarZ: null,
      mothSwarm: 0,
      visorMoths: 0,
      visorMothCenter: null,
      exhaustSputter: 0,
      tireSkid: 0,
      mudSplash: 0,
      engineBrakeChevrons: 0,
    },
  };

  let cam = {
    space: 'bike',
    pos: [-2.8, 2.1, 0.5],
    look: [2.0, 0.7, 0.0],
    fov: 54,
    roll: 0,
  };

  let isFrozen = false;

  // ==================== STANDALONE 1.2s FULL-SCREEN CHAPTER CARDS ====================
  if (shot.beat === 'card') {
    const cardMoods = {
      1: ['sunset', 'none', 0, 2.0, 0.35],
      2: ['morning', 'downhill', 0, -15.0, 0.14],
      3: ['morning', 'blindBend', 0, 3.0, 0.92],
      4: ['midday', 'village', 0, 0.0, 0.08],
      5: ['rain', 'none', 1.0, -3.0, -0.65],
      6: ['midday', 'mudShortcut', 0, 1.0, 0.12],
      7: ['sunset', 'gasStation', 0, 0.0, 0.0],
      8: ['night', 'none', 0, 0.0, 0.35],
      9: ['midday', ['village', 'r420Sign'], 0, 0.0, 0.0],
    };
    const cfg = cardMoods[shot.tipNum] || ['morning', 'none', 0, 0, 0];
    worldState.mood = cfg[0];
    worldState.setpiece = cfg[1];
    worldState.wetness = cfg[2];
    worldState.slopeDeg = cfg[3];
    worldState.curveAmount = cfg[4];
    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    return {
      t: safeT,
      shot,
      lt,
      u,
      dur,
      isFrozen: false,
      isRewind: false,
      worldState,
      bikeTransform,
      bikeState,
      namState,
      actors,
      cam,
    };
  }

  // ==================== SECTION-BY-SECTION VN VISION CHOREOGRAPHY ====================

  if (id === 'H1') {
    // HOOK 1 (1.55s): Dead starter struggle on Pearl White Honda Vision — thumb jabbing starter, dim dash!
    worldState.mood = 'sunset';
    worldState.slopeDeg = 2.0;
    worldState.curveAmount = 0.35;
    worldState.bikeLaneZ = SHOULDER_PARK_Z;
    worldState.headlightBeam = 0.25 * (0.4 + 0.6 * Math.abs(Math.sin(safeT * 19.0)));

    bikeState.speed = 0;
    bikeState.keyState = 'on';
    bikeState.knobProgress = 0.0;
    bikeState.batteryLow = lerp(0.86, 0.94, u);
    bikeState.fuelLevel = 0.72;
    bikeState.starterPress = Math.max(0, Math.sin(u * Math.PI * 6.0));
    bikeState.highlight = 'starter';

    namState.expression = 'panicked';
    namState.rightHandAction = 'starter';
    namState.leftHandAction = 'grip';
    namState.leftFootDown = 1.0;
    namState.headPitch = -0.18;

    const microShake = Math.sin(u * Math.PI * 14.0) * 0.008;
    cam = {
      space: 'bike',
      pos: lerp3([0.04, 1.30 + microShake, 0.44], [0.06, 1.27 - microShake, 0.40], easeOutCubic(u)),
      look: [0.30, 0.99, 0.12],
      fov: lerp(45, 42, u),
      roll: 0,
    };
  } else if (id === 'H2') {
    // HOOK 2 (1.45s): Expressive front-3/4 portrait of panicked Anh Nam on empty dusk mountain pass!
    worldState.mood = 'sunset';
    worldState.slopeDeg = 2.0;
    worldState.curveAmount = 0.35;
    worldState.bikeLaneZ = SHOULDER_PARK_Z;
    worldState.headlightBeam = lerp(0.18, 0.0, smoothstep(0.0, 0.7, u));

    bikeState.speed = 0;
    bikeState.keyState = 'on';
    bikeState.knobProgress = 0.0;
    bikeState.batteryLow = 1.0;
    bikeState.fuelLevel = 0.72;

    namState.expression = 'panicked';
    namState.visorUp = 0.90;
    namState.leftFootDown = 1.0;
    namState.rightHandAction = 'starter';
    namState.headYaw = Math.sin(u * Math.PI * 1.8) * 0.42;
    namState.headPitch = 0.06;

    cam = {
      space: 'bike',
      pos: lerp3([1.88, 1.56, 0.78], [1.56, 1.52, 0.62], easeOutCubic(u)),
      look: [-0.04, 1.44, 0.04],
      fov: lerp(46, 42, u),
      roll: 0,
    };
  } else if (id === 'H3') {
    // HOOK 3 (1.85s): Sweeping vertical drone pullback revealing stranded Pearl White Vision on Cao Bang dusk pass!
    worldState.mood = 'sunset';
    worldState.slopeDeg = 2.0;
    worldState.curveAmount = 0.35;
    worldState.bikeLaneZ = SHOULDER_PARK_Z;
    worldState.headlightBeam = 0.0;

    bikeState.speed = 0;
    bikeState.keyState = 'on';
    bikeState.knobProgress = 0.0;
    bikeState.batteryLow = 1.0;
    bikeState.fuelLevel = 0.72;

    namState.expression = 'panicked';
    namState.leftFootDown = 1.0;
    namState.headYaw = Math.sin(u * Math.PI * 1.5) * 0.45;

    const e = easeInOutCubic(u);
    cam = {
      space: 'bike',
      pos: lerp3([-2.1, 2.05, -0.35], [-7.8, 6.6, -2.4], e),
      look: lerp3([1.5, 0.85, 0.0], [11.5, 1.1, 2.6], e),
      fov: lerp(54, 60, e),
      roll: 0,
    };
  } else if (id === 'T1-A') {
    // MẸO 01A (2.30s, Wrong — Smart Key left at "I"!):
    // Anh Nam stops Vision, steps away taking karst photo (remote stays in pocket!) ->
    // fluid push-in directly onto Smart Key rotary knob STILL at "I" (8-9 o'clock, glowing blue LED ring) & lit dash!
    worldState.mood = 'sunset';
    worldState.slopeDeg = 2.0;
    worldState.curveAmount = 0.35;
    worldState.bikeLaneZ = SHOULDER_PARK_Z;
    worldState.headlightBeam = 0.65;

    bikeState.speed = 0;
    bikeState.kickstand = 1.0;
    bikeState.keyState = 'on';
    bikeState.knobProgress = 0.0; // Knob still at "I" (ON)!
    bikeState.batteryLow = 0.0;
    bikeState.fuelLevel = 0.72;
    bikeState.highlight = 'smartKey';
    bikeTransform.roll = -0.09;

    namState.standing = true;
    namState.standingPos = [-0.34, 0, -0.78];
    namState.standingYaw = 0.45;
    namState.expression = 'happy';
    namState.rightHandAction = 'photo';
    namState.leftHandAction = 'grip';
    namState.headYaw = 0.16;

    const pushU = smoothstep(0.20, 0.86, u);
    const e = easeInOutCubic(pushU);
    cam = {
      space: 'bike',
      pos: lerp3([-2.05, 1.46, 1.72], [-0.26, 0.88, -0.18], e),
      look: lerp3([-0.20, 1.02, -0.40], [0.252, 0.733, 0.015], e),
      fov: lerp(54, 44, e),
      roll: 0,
    };
  } else if (id === 'T1-B') {
    // MẸO 01B (4.00s, Impact · Click 9.05s FIRST -> WHY VO 10.00s "Quên tắt khóa là hết bình."):
    const dimU = smoothstep(0.0, 0.85, lt);
    const returnU = smoothstep(0.65, 1.05, lt);
    worldState.mood = 'sunset';
    worldState.moodTo = 'night';
    worldState.moodBlend = dimU * 0.36;
    worldState.slopeDeg = 2.0;
    worldState.curveAmount = 0.35;
    worldState.bikeLaneZ = SHOULDER_PARK_Z;
    worldState.headlightBeam = lerp(0.65, 0.0, dimU);

    bikeState.speed = 0;
    bikeState.kickstand = 1.0 - returnU;
    bikeState.keyState = 'on';
    bikeState.knobProgress = 0.0; // Still left on "I"!
    bikeState.batteryLow = smoothstep(0.05, 0.85, lt);
    bikeState.fuelLevel = 0.72;
    bikeState.starterPress =
      bell(lt, 0.70, 0.94, 1.22) + bell(lt, 1.25, 1.48, 1.72) + bell(lt, 2.35, 2.55, 2.78) * 0.65;
    bikeState.highlight = lt < 0.75 ? 'dashboard' : 'starter';

    namState.visible = lt >= 0.70;
    namState.expression = 'wince';
    namState.rightHandAction = 'starter';
    namState.leftFootDown = 1.0;
    namState.headPitch = -0.15;

    const camSlide = easeInOutCubic(returnU);
    cam = {
      space: 'bike',
      pos: lerp3([-0.24, 1.16, 0.14], [0.08, 1.32, 0.44], camSlide),
      look: lerp3([0.32, 0.99, 0.02], [0.28, 0.99, 0.14], camSlide),
      fov: lerp(44, 45, camSlide),
      roll: 0,
    };
  } else if (id === 'T1-R') {
    // MẸO 01 TUA LẠI (0.30s)
    worldState.mood = 'sunset';
    worldState.moodTo = 'night';
    worldState.moodBlend = lerp(0.36, 0.0, u);
    worldState.slopeDeg = 2.0;
    worldState.curveAmount = 0.35;
    worldState.bikeLaneZ = SHOULDER_PARK_Z;

    bikeState.speed = 0;
    bikeState.keyState = 'on';
    bikeState.knobProgress = 0.0;
    bikeState.batteryLow = lerp(1.0, 0.0, u);
    bikeState.fuelLevel = 0.72;

    namState.expression = 'focused';
    namState.rightHandAction = 'knobTurn';
    namState.knobProgress = 0.0;
    namState.leftFootDown = 1.0;

    const jit = Math.sin(u * Math.PI * 10.0) * 0.03;
    cam = {
      space: 'bike',
      pos: [-0.12 + jit, 0.88, -0.10],
      look: [0.252, 0.728, 0.088],
      fov: 42 + Math.sin(u * Math.PI) * 5,
      roll: Math.sin(u * Math.PI * 6.0) * 0.035,
    };
  } else if (id === 'T1-C') {
    // MẸO 01C (1.70s, Right — Smart Key macro!):
    // Unobstructed left-cockpit macro onto Smart Key panel (0.252, 0.728, 0.088):
    // Anh Nam's right gloved hand rotates black rotary knob cleanly from "I" down to "O" (6 o'clock, white line pointing straight DOWN!),
    // blue ring & dashboard switch completely OFF! (ZERO mechanical key!)
    worldState.mood = 'sunset';
    worldState.slopeDeg = 2.0;
    worldState.curveAmount = 0.35;
    worldState.bikeLaneZ = SHOULDER_PARK_Z;

    const turnU = smoothstep(0.24, 0.92, lt); // Syncs crisply with sfx-smartkey-turn.mp3 at 13.00s (lt = 0.35s)!
    const isOff = turnU >= 0.72;
    worldState.headlightBeam = isOff ? 0.0 : 0.65;

    bikeState.speed = 0;
    bikeState.kickstand = 1.0;
    bikeState.keyState = isOff ? 'off' : 'on';
    bikeState.knobProgress = turnU;
    bikeState.batteryLow = 0.0;
    bikeState.fuelLevel = 0.72;
    bikeState.highlight = 'smartKey';

    namState.expression = 'relieved';
    namState.rightHandAction = 'knobTurn';
    namState.knobProgress = turnU;
    namState.leftFootDown = 1.0;

    // Camera on -Z left side looking slightly across to Smart Key (0.252, 0.728, 0.088) so right arm NEVER blocks the rotating white line!
    cam = {
      space: 'bike',
      pos: lerp3([-0.14, 0.88, -0.14], [-0.10, 0.86, -0.11], easeOutCubic(u)),
      look: [0.252, 0.732, 0.088],
      fov: lerp(42, 37, u),
      roll: 0,
    };
  } else if (id === 'T1-D') {
    // MẸO 01D (1.50s, Right): Smiling Anh Nam gives confident thumbs-up beside parked Pearl White Vision!
    worldState.mood = 'sunset';
    worldState.slopeDeg = 2.0;
    worldState.curveAmount = 0.35;
    worldState.bikeLaneZ = SHOULDER_PARK_Z;
    worldState.headlightBeam = 0.0;

    bikeState.speed = 0;
    bikeState.kickstand = 1.0;
    bikeState.keyState = 'off';
    bikeState.knobProgress = 1.0;
    bikeState.fuelLevel = 0.72;

    namState.expression = 'smiling';
    namState.visorUp = 0.90;
    namState.rightHandAction = 'thumbsUp';
    namState.leftFootDown = 1.0;
    namState.headYaw = 0.14;

    cam = {
      space: 'bike',
      pos: lerp3([2.15, 1.62, 0.96], [1.95, 1.58, 0.86], easeOutCubic(u)),
      look: [-0.04, 1.44, 0.08],
      fov: 48,
      roll: 0,
    };
  } else if (id === 'T2-A') {
    // MẸO 02A (3.00s, Wrong — Steep -15 deg downhill, right hand squeezing front brake nonstop inside green->yellow->red timer ring!):
    worldState.mood = 'morning';
    worldState.slopeDeg = -15.0;
    worldState.curveAmount = 0.12;
    worldState.setpiece = 'downhill';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = lerp(44, 52, u);
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.85;
    bikeState.frontBrake = 1.0;
    bikeState.rearBrake = 0.90;
    bikeState.brakeHeat = lerp(0.10, 0.55, u);
    bikeState.highlight = 'frontBrake';

    namState.expression = 'wince';
    namState.rightHandAction = 'brake';
    namState.leftHandAction = 'brake';
    namState.frontBrake = 1.0;
    namState.rearBrake = 0.90;

    actors.fx.brakeSmoke = lerp(0.0, 0.22, smoothstep(0.55, 1.0, u));

    // Tight front-right macro showing all 4 gloved fingers clamping silver brake lever centered cleanly inside the circular timer ring!
    cam = {
      space: 'bike',
      pos: lerp3([0.64, 1.14, 0.62], [0.61, 1.13, 0.59], easeInOutCubic(u)),
      look: [0.27, 0.94, 0.25],
      fov: 45,
      roll: 0,
    };
  } else if (id === 'T2-B') {
    // MẸO 02B (3.25s, Impact · Screech FIRST -> WHY VO "Bóp phanh lâu, phanh nóng, mất ăn."):
    // Front-LEFT (-Z) low-to-high boom: Vision's perforated front disc rotor is at (0.625, 0.262, -0.062)!
    // Shows cherry-red glowing front disc + MODERATE smoke (0.55, NEVER blocks Anh Nam's panicked face!) + climbing speed 50 -> 66 km/h!
    worldState.mood = 'morning';
    worldState.slopeDeg = -15.0;
    worldState.curveAmount = 0.14;
    worldState.setpiece = 'downhill';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = lerp(50, 66, easeOutCubic(u));
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.85;
    bikeState.frontBrake = 1.0;
    bikeState.rearBrake = 1.0;
    bikeState.brakeHeat = lerp(0.76, 1.0, smoothstep(0.0, 0.30, u));
    bikeState.highlight = u < 0.48 ? 'brakeDisc' : 'frontBrake';

    namState.expression = 'panicked';
    namState.visorUp = 0.90;
    namState.rightHandAction = 'brake';
    namState.leftHandAction = 'brake';
    namState.frontBrake = 1.0;
    namState.rearBrake = 1.0;
    namState.headPitch = -0.06;

    // Strictly moderate smoke (<= 0.55) rising cleanly below y = 0.75m so Anh Nam's panicked face stays 100% clear!
    actors.fx.brakeSmoke = lerp(0.42, 0.55, smoothstep(0.0, 0.25, u));

    const vib = Math.sin(safeT * 42.0) * 0.009;
    const boomU = easeInOutCubic(smoothstep(0.32, 0.84, u));
    cam = {
      space: 'bike',
      pos: lerp3([1.34, 0.50 + vib, -1.04], [1.72, 1.62 - vib, -1.24], boomU),
      look: lerp3([0.46, 0.40, -0.06], [0.02, 1.38, -0.04], boomU),
      fov: lerp(46, 52, boomU),
      roll: 0,
    };
  } else if (id === 'T2-R') {
    // MẸO 02 TUA LẠI (0.30s)
    worldState.mood = 'morning';
    worldState.slopeDeg = -15.0;
    worldState.curveAmount = 0.14;
    worldState.setpiece = 'downhill';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = -42;
    bikeState.displaySpeed = lerp(64, 25, u);
    bikeState.fuelLevel = 0.85;
    bikeState.brakeHeat = lerp(0.85, 0.0, u);

    namState.expression = 'focused';
    actors.fx.brakeSmoke = lerp(0.4, 0.0, u);

    cam = {
      space: 'bike',
      pos: [-1.4 + Math.sin(u * 25) * 0.05, 0.92, -0.95],
      look: [-0.15, 0.48, 0.0],
      fov: 52 + Math.sin(u * Math.PI) * 6,
      roll: Math.sin(u * Math.PI * 6) * 0.04,
    };
  } else if (id === 'T2-C') {
    // MẸO 02C (2.00s, Right Shot 1 — Riding SLOWLY right from the TOP OF THE SLOPE on Vision, both sneakers flat on footboard!):
    worldState.mood = 'morning';
    worldState.slopeDeg = -15.0;
    worldState.curveAmount = 0.12;
    worldState.setpiece = 'downhill';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = lerp(30, 25, smoothstep(0.0, 0.85, u));
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.85;
    bikeState.frontBrake = 0.25;
    bikeState.rearBrake = 0.25;

    namState.expression = 'focused';
    namState.visorUp = 0.88;
    namState.rightHandAction = 'brake';
    namState.leftHandAction = 'brake';
    namState.frontBrake = 0.25;
    namState.rearBrake = 0.25;

    // Front-left 3/4 wide shot showcasing Pearl White Vision flat footboard + sneakers + calm slow descent from top of steep slope!
    // Raised look.y (+0.60m) & wider pullback keep Anh Nam's full helmet & face cleanly BELOW top HUD card + phase pill!
    cam = {
      space: 'bike',
      pos: lerp3([3.15, 2.02, -2.50], [2.75, 1.90, -2.20], easeOutCubic(u)),
      look: [-0.10, 1.44, 0.0],
      fov: 56,
      roll: 0,
    };
  } else if (id === 'T2-D') {
    // MẸO 02D (2.00s, Right Shot 2 — BOTH HANDS visibly squeezing & releasing BOTH handlebar brake levers: BÓP, NHẢ, BÓP, NHẢ!):
    worldState.mood = 'morning';
    worldState.slopeDeg = -15.0;
    worldState.curveAmount = 0.12;
    worldState.setpiece = 'downhill';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    const cycle1 = smoothstep(0.05, 0.28, lt) * (1.0 - smoothstep(0.54, 0.78, lt));
    const cycle2 = smoothstep(1.04, 1.28, lt) * (1.0 - smoothstep(1.54, 1.78, lt));
    const pump = clamp01(cycle1 + cycle2);

    bikeState.speed = lerp(26, 23, pump * 0.45);
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.85;
    bikeState.frontBrake = pump;
    bikeState.rearBrake = pump;
    bikeState.highlight = pump > 0.35 ? 'frontBrake' : null;

    namState.expression = 'focused';
    namState.rightHandAction = 'brake';
    namState.leftHandAction = 'brake';
    namState.frontBrake = pump;
    namState.rearBrake = pump;

    // Wide elevated front-center handlebar macro framing BOTH left & right gloved hands + BOTH silver brake levers (z = +/-0.28) 100% unclipped!
    cam = {
      space: 'bike',
      pos: lerp3([1.46, 1.64, 0.02], [1.40, 1.60, 0.00], easeInOutCubic(u)),
      look: [0.26, 0.97, 0.0],
      fov: 58,
      roll: 0,
    };
  } else if (id === 'T2-E') {
    // MẸO 02E (1.50s, Right Shot 3 — Smooth controlled steady 25 km/h descent down steep -15 deg pass!):
    worldState.mood = 'morning';
    worldState.slopeDeg = -15.0;
    worldState.curveAmount = 0.12;
    worldState.setpiece = 'downhill';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = 25;
    bikeState.displaySpeed = 25;
    bikeState.fuelLevel = 0.85;
    bikeState.frontBrake = 0.18;
    bikeState.rearBrake = 0.18;

    namState.expression = 'relieved';
    namState.visorUp = 0.88;
    namState.rightHandAction = 'brake';
    namState.leftHandAction = 'brake';
    namState.frontBrake = 0.18;
    namState.rearBrake = 0.18;

    cam = {
      space: 'bike',
      pos: lerp3([-2.95, 2.38, 2.55], [-2.65, 2.22, 2.30], u),
      look: [0.58, 1.14, -0.15],
      fov: 56,
      roll: 0,
    };
  } else if (id === 'T3-A') {
    // MẸO 03A (2.00s, Wrong — Truck 100% hidden behind gap-free inner cliff wall!):
    worldState.mood = 'morning';
    worldState.slopeDeg = 3.0;
    worldState.curveAmount = 0.92;
    worldState.setpiece = 'blindBend';
    worldState.doubleYellow = true;
    worldState.bikeLaneZ = lerp(RIGHT_LANE_Z, 0.12, smoothstep(0.08, 0.88, u));

    bikeState.speed = 42;
    bikeState.displaySpeed = 42;
    bikeState.fuelLevel = 0.82;
    bikeState.steer = -0.06 * (1 - u) + 0.08 * u;
    bikeTransform.roll = lerp(-0.08, 0.12, u);

    namState.expression = 'focused';
    namState.steer = bikeState.steer;
    namState.leanRoll = bikeTransform.roll;

    actors.truckRoad = null;
    actors.truck = null;

    cam = {
      space: 'bike',
      pos: lerp3([-3.4, 2.55, -0.55], [-3.05, 2.40, -0.65], u),
      look: [5.4, 1.05, 3.25],
      fov: 56,
      roll: 0,
    };
  } else if (id === 'T3-B') {
    // MẸO 03B (3.50s, Impact · Air horn FIRST -> WHY VO "Xe tải không thấy bạn sau khúc cua."):
    worldState.mood = 'morning';
    worldState.slopeDeg = 3.0;
    worldState.curveAmount = 0.92;
    worldState.setpiece = 'blindBend';
    worldState.doubleYellow = true;
    worldState.bikeLaneZ = lerp(0.12, 1.25, smoothstep(0.32, 0.92, u));

    bikeState.speed = lerp(42, 24, smoothstep(0.2, 0.9, u));
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.82;
    bikeState.frontBrake = smoothstep(0.15, 0.65, u);
    bikeState.rearBrake = bikeState.frontBrake;
    bikeState.steer = bell(u, 0.25, 0.55, 0.9) * 0.22;
    bikeTransform.yaw = bell(u, 0.25, 0.55, 0.9) * -0.18;
    bikeTransform.roll = bell(u, 0.25, 0.55, 0.9) * 0.18;

    namState.expression = 'surprised';
    namState.rightHandAction = 'brake';
    namState.leftHandAction = 'brake';
    namState.frontBrake = bikeState.frontBrake;
    namState.rearBrake = bikeState.rearBrake;
    namState.leanRoll = bikeTransform.roll;

    const truckIn = easeOutCubic(smoothstep(0.0, 1.85, lt));
    actors.truckRoad = {
      x: lerp(14.5, 4.9, truckIn),
      laneZ: -0.65,
      yawOffset: 0,
      headlights: 1.0,
      hornBlast: 1.0 - smoothstep(1.35, 2.1, lt) * 0.45,
    };

    const shake = Math.sin(safeT * 36.0) * 0.025 * smoothstep(0.1, 0.5, u);
    cam = {
      space: 'bike',
      pos: lerp3([-1.75, 1.24 + shake, 0.65], [-1.52, 1.16 - shake, 0.48], u),
      look: lerp3([6.5, 1.48, -0.2], [4.5, 1.42, -0.35], u),
      fov: lerp(52, 48, u),
      roll: shake * 0.8,
    };
  } else if (id === 'T3-R') {
    // MẸO 03 TUA LẠI (0.30s)
    worldState.mood = 'morning';
    worldState.slopeDeg = 3.0;
    worldState.curveAmount = 0.92;
    worldState.setpiece = 'blindBend';
    worldState.doubleYellow = true;
    worldState.bikeLaneZ = lerp(0.5, RIGHT_LANE_Z, u);

    bikeState.speed = -36;
    bikeState.displaySpeed = 30;
    bikeState.fuelLevel = 0.82;

    actors.truckRoad = {
      x: lerp(5.5, 18.0, u),
      laneZ: -1.1,
      yawOffset: 0,
      headlights: 0.7,
      hornBlast: 0,
    };

    cam = {
      space: 'bike',
      pos: [-2.4 + Math.sin(u * 24) * 0.06, 1.95, 0.45],
      look: [4.2, 1.05, 0.8],
      fov: 54 + Math.sin(u * Math.PI) * 5,
      roll: Math.sin(u * Math.PI * 6) * 0.04,
    };
  } else if (id === 'T3-C') {
    // MẸO 03C (1.50s, Right — Anh Nam stays RIGHT & beeps horn FIRST while truck is STILL hidden!):
    worldState.mood = 'morning';
    worldState.slopeDeg = 3.0;
    worldState.curveAmount = 0.92;
    worldState.setpiece = 'blindBend';
    worldState.doubleYellow = true;
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    const beepEnv = bell(u, 0.04, 0.30, 0.92);
    bikeState.speed = 30;
    bikeState.displaySpeed = 30;
    bikeState.fuelLevel = 0.82;
    bikeState.hornPress = beepEnv;

    namState.expression = 'focused';
    namState.leftHandAction = 'horn';

    actors.fx.hornPulse = beepEnv;
    actors.fx.hornStyle = 'safe';
    actors.truckRoad = null;
    actors.truck = null;

    cam = {
      space: 'bike',
      pos: lerp3([-0.46, 1.44, -0.44], [-0.42, 1.42, -0.40], u),
      look: [3.20, 0.96, 0.62],
      fov: 58,
      roll: 0,
    };
  } else if (id === 'T3-D') {
    // MẸO 03D (1.50s, Right): After beep, truck rounds cliff smoothly & passes wide while Anh Nam glides safely RIGHT!
    worldState.mood = 'morning';
    worldState.slopeDeg = 3.0;
    worldState.curveAmount = 0.92;
    worldState.setpiece = 'blindBend';
    worldState.doubleYellow = true;
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = 30;
    bikeState.displaySpeed = 30;
    bikeState.fuelLevel = 0.82;
    bikeTransform.roll = 0.08;

    namState.expression = 'relieved';
    namState.leanRoll = 0.08;

    actors.truckRoad = {
      x: lerp(14.5, -2.5, u),
      laneZ: LEFT_LANE_Z - 0.25,
      yawOffset: 0,
      headlights: 0.65,
      hornBlast: 0,
    };

    cam = {
      space: 'bike',
      pos: lerp3([-3.4, 3.85, 0.4], [-3.9, 4.35, 0.2], u),
      look: [3.8, 0.75, 0.6],
      fov: 58,
      roll: 0,
    };
  } else if (id === 'T4-A') {
    // MẸO 04A (1.60s, Wrong): Anh Nam honks loudly at black water buffalo herd!
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.08;
    worldState.setpiece = 'village';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    const loudHonk = bell(u, 0.14, 0.34, 0.56) + bell(u, 0.60, 0.76, 0.96);
    bikeState.speed = lerp(24, 6, smoothstep(0.35, 0.95, u));
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.76;
    bikeState.hornPress = loudHonk;

    namState.expression = 'focused';
    namState.leftHandAction = 'horn';

    actors.buffaloes = {
      visible: true,
      mode: 'calm',
      baseX: lerp(6.8, 5.4, u),
      baseZ: 1.15,
      progress: lerp(0.34, 0.44, u),
    };
    actors.fx.hornPulse = loudHonk;
    actors.fx.hornStyle = 'harsh';

    cam = {
      space: 'bike',
      pos: lerp3([-2.9, 2.38, 0.32], [-2.5, 2.15, 0.26], u),
      look: [4.8, 0.95, -0.05],
      fov: 54,
      roll: 0,
    };
  } else if (id === 'T4-B') {
    // MẸO 04B (7.60s, 41.90-49.50s / local 2.80-10.40s — Buffalo "YOOOOO~ PON!" + GỪ KHÓ CHỊU + GIẢI THÍCH!):
    //   0.000-0.130s (41.90-42.03s | local 2.80-2.93s): Pre-SFX dead silence freeze (camera 100% STATIC!)
    //   0.150s       (42.050s | local 2.95s, DRUM ±1f): Startled snap head-turn to camera, eyes WIDE OPEN (camera 100% STATIC!)
    //   0.150-1.100s (42.05-43.00s | local 2.95-3.90s): Dead freeze, eyes STILL WIDE OPEN (camera 100% STATIC, 0 zoom!)
    //   1.100-3.550s (43.00-45.45s | local 3.90-6.35s): "YOOOOO~" -> slow squint + angled brows + downward scowl + CONTINUOUS ZOOM-IN!
    //   3.550s       (45.450s | local 6.35s, "PON!" ±1f): HARD INSTANT ZOOM STOP + brow jerk down 1 notch + TOTAL FREEZE!
    //   3.550-4.200s (45.45-46.10s | local 6.35-7.00s): Frozen glare hold (100% STATIC!)
    //   4.200-5.900s (46.10-47.80s | local 7.00-8.70s): GỪ KHÓ CHỊU -> wide nostrils, vibrating muzzle/cheeks, jittering grass, twin side steam puffs, unblinking glare!
    //   5.900-7.600s (47.80-49.50s | local 8.70-10.40s): GIẢI THÍCH -> hold glare rock-steady for WHY VO ("Còi làm trâu giật mình.")!
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.08;
    worldState.setpiece = 'village';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.76;

    namState.expression = 'sheepish';
    namState.shrink = 0.85;
    namState.leftFootDown = 1.0;
    namState.headPitch = 0.06;

    actors.buffaloes = {
      visible: true,
      mode: 'yooo',
      reactionTime: lt,
      baseX: 5.4,
      baseZ: 1.45,
      progress: 0.44,
      stareYaw: -1.58,
      starePitch: -0.04,
    };

    // 100% STATIC through lt=1.100s (43.00s / local 3.90s); smooth ease-in -> steady continuous dolly+FOV zoom across 43.00-45.45s;
    // HARD DEAD STOP right on "PON!" (45.450s / local 6.35s, ±1 frame!) and rock-steady hold through GỪ KHÓ CHỊU (46.10-47.80s) & GIẢI THÍCH (47.80-49.50s)!
    const zRaw = clamp01((lt - 1.100) / (3.550 - 1.100));
    const zoomU = zRaw < 0.08 ? ((zRaw * zRaw) / (2 * 0.08)) / 0.96 : (zRaw - 0.04) / 0.96;
    isFrozen = lt >= 3.550 && lt <= 4.200;

    cam = {
      space: 'road',
      pos: lerp3([1.92, 1.59, 2.86], [2.90, 1.49, 2.74], zoomU),
      look: lerp3([5.12, 1.55, 2.63], [5.12, 1.49, 2.65], zoomU),
      fov: lerp(49, 38, zoomU),
      roll: 0,
    };
  } else if (id === 'T4-R') {
    // MẸO 04 TUA LẠI (0.30s)
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.08;
    worldState.setpiece = 'village';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = -24;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.76;

    namState.expression = 'focused';
    namState.shrink = lerp(0.85, 0.0, u);
    namState.leftFootDown = 1.0;

    actors.buffaloes = {
      visible: true,
      mode: 'calm',
      baseX: lerp(5.4, 7.8, u),
      baseZ: lerp(1.45, 0.65, u),
      progress: 0.44,
    };

    cam = {
      space: 'bike',
      pos: [-2.6 + Math.sin(u * 24) * 0.05, 2.15, 0.45],
      look: [5.2, 0.95, 0.0],
      fov: 52 + Math.sin(u * Math.PI) * 5,
      roll: Math.sin(u * Math.PI * 6) * 0.04,
    };
  } else if (id === 'T4-C') {
    // MẸO 04C (1.70s, 49.80-51.50s / local 10.70-12.40s — Anh Nam stops calmly far back in RIGHT lane, awake & alert!):
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.08;
    worldState.setpiece = 'village';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.76;

    namState.expression = 'relieved';
    namState.leftFootDown = 1.0;

    actors.buffaloes = {
      visible: true,
      mode: 'calm',
      baseX: 7.8,
      baseZ: 0.65,
      progress: lerp(0.42, 0.46, u),
    };

    cam = {
      space: 'bike',
      pos: lerp3([-3.25, 2.55, 0.42], [-3.05, 2.42, 0.35], u),
      look: [5.8, 0.95, -0.05],
      fov: 54,
      roll: 0,
    };
  } else if (id === 'T4-D') {
    // MẸO 04D (1.70s, 51.50-53.20s / local 12.40-14.10s — "3 PHÚT SAU…"): Chewing buffalo + friendly waving nón lá farmer guiding herd off!
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.08;
    worldState.setpiece = 'village';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.76;

    namState.expression = 'smiling';
    namState.rightHandAction = 'wave';
    namState.leftFootDown = 1.0;

    const guideU = smoothstep(0.35, 1.0, u);
    actors.buffaloes = {
      visible: true,
      mode: 'chewing',
      walking: u > 0.35,
      baseX: 6.2,
      baseZ: lerp(0.55, 1.25, guideU),
      progress: lerp(0.45, 0.72, guideU),
      stareYaw: -0.95,
    };
    actors.farmer = {
      visible: true,
      x: 4.75,
      z: lerp(0.18, 0.72, guideU),
      yaw: Math.PI * 0.88,
      walking: u > 0.32,
      wave: smoothstep(0.15, 0.65, u),
    };

    cam = {
      space: 'road',
      pos: lerp3([0.10, 1.56, 0.95], [0.25, 1.56, 1.15], u),
      look: lerp3([5.2, 1.18, 1.05], [5.2, 1.18, 1.35], u),
      fov: 52,
      roll: 0,
    };
  } else if (id === 'T4-E') {
    // MẸO 04E (3.10s, 53.20..56.30s / local 14.10..17.20s — Two natural-scale dogs chasing in circles in sunlit right yard -> crossing >= 2.2m clear!):
    const d = clamp(lt, 0, 4.7);
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.setpiece = 'village';
    worldState.villageOffset = lerp(1.4, -0.4, easeOutCubic(smoothstep(0.0, 2.32, d)));
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    const brakeU = smoothstep(1.38, 2.32, d);
    const curSpeed = lerp(22, 0, easeOutCubic(brakeU));
    const brakePress = bell(d, 1.35, 1.85, 2.55) * 0.88;

    bikeState.speed = curSpeed;
    bikeState.displaySpeed = curSpeed;
    bikeState.fuelLevel = 0.75;
    bikeState.frontBrake = brakePress;
    bikeState.rearBrake = brakePress;
    bikeState.steer = 0;

    namState.expression = d < 1.35 ? 'focused' : d < 2.25 ? 'surprised' : 'relieved';
    namState.rightHandAction = brakePress > 0.15 ? 'brake' : 'grip';
    namState.leftHandAction = brakePress > 0.15 ? 'brake' : 'grip';
    namState.frontBrake = brakePress;
    namState.rearBrake = brakePress;
    namState.leftFootDown = smoothstep(2.05, 2.40, d);
    namState.headYaw = lerp(0.24, 0.0, smoothstep(1.35, 2.25, d));

    actors.dogs = {
      visible: true,
      elapsed: d,
      yardX: 5.45,
      yardZ: 5.45,
      crossX: 3.55,
      leftExitZ: -4.25,
      dog1Scale: 0.78,
      dog2Scale: 0.56,
    };

    const panU = easeInOutCubic(smoothstep(1.25, 2.85, d));
    cam = {
      space: 'road',
      pos: lerp3([-4.25, 3.35, -0.35], [-3.85, 3.35, -0.85], panU),
      look: lerp3([4.20, 0.30, 3.15], [3.65, 0.44, 1.55], panU),
      fov: lerp(56, 54, panU),
      roll: 0,
    };
  } else if (id === 'T4-F') {
    // MẸO 04F (1.60s, 56.30..57.90s / local 17.20..18.80s — WIDE 9:16 framing keeping BOTH spotted dog AND full Anh Nam + Pearl White Vision 100% unclipped!):
    const d = clamp(3.1 + lt, 0, 4.7);
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.setpiece = 'village';
    worldState.villageOffset = -0.4;
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.75;
    bikeState.frontBrake = lerp(0.30, 0.0, smoothstep(0.0, 0.35, u));
    bikeState.rearBrake = bikeState.frontBrake;

    namState.expression = u < 0.25 ? 'relieved' : 'smiling';
    namState.visorUp = 0.90;
    namState.leftFootDown = 1.0;
    namState.headPitch = -0.14;
    namState.nod = smoothstep(0.28, 0.72, u) * 0.7;

    actors.dogs = {
      visible: true,
      elapsed: d,
      yardX: 5.45,
      yardZ: 5.45,
      crossX: 3.55,
      leftExitZ: -4.25,
      dog1Scale: 0.78,
      dog2Scale: 0.56,
    };

    // Guardrail-free elevated front-3/4 angle widened slightly so BOTH spotted dog on left AND entire Vision + Anh Nam on right fit 100% uncropped!
    const exitTrackU = easeInOutCubic(smoothstep(4.02, 4.68, d));
    cam = {
      space: 'road',
      pos: lerp3([3.10, 2.42, -5.75], [3.60, 2.50, -6.05], exitTrackU),
      look: lerp3([1.42, 0.82, 1.08], [1.80, 0.72, -0.20], exitTrackU),
      fov: 60,
      roll: 0,
    };
  } else if (id === 'T5-A') {
    // MẸO 05A (2.00s, Wrong): Heavy rainstorm, glossy wet curve — enters fast & grabs brake hard!
    worldState.mood = 'rain';
    worldState.wetness = 1.0;
    worldState.slopeDeg = -3.0;
    worldState.curveAmount = -0.65;
    worldState.bikeLaneZ = RIGHT_LANE_Z;
    worldState.headlightBeam = 0.85;

    bikeState.speed = 54;
    bikeState.displaySpeed = 54;
    bikeState.fuelLevel = 0.68;
    bikeState.frontBrake = smoothstep(0.45, 0.9, u) * 0.92;
    bikeState.rearBrake = bikeState.frontBrake;
    bikeState.steer = -0.09;
    bikeTransform.roll = -0.14;

    namState.expression = 'wince';
    namState.rightHandAction = u > 0.45 ? 'brake' : 'grip';
    namState.leftHandAction = u > 0.45 ? 'brake' : 'grip';
    namState.frontBrake = bikeState.frontBrake;
    namState.rearBrake = bikeState.rearBrake;
    namState.leanRoll = bikeTransform.roll;

    actors.fx.rainIntensity = 1.0;

    cam = {
      space: 'bike',
      pos: lerp3([-2.7, 2.25, -0.55], [-2.3, 1.98, -0.35], u),
      look: [3.2, 0.68, -0.3],
      fov: 54,
      roll: 0,
    };
  } else if (id === 'T5-B') {
    // MẸO 05B (3.60s, Impact · Skid FIRST -> WHY VO "Đường ướt, phanh gấp là trượt."):
    worldState.mood = 'rain';
    worldState.wetness = 1.0;
    worldState.slopeDeg = -3.0;
    worldState.curveAmount = -0.65;
    worldState.bikeLaneZ = RIGHT_LANE_Z + Math.sin(u * Math.PI * 2.0) * 0.35;
    worldState.headlightBeam = 0.85;

    const skidEnv = bell(u, 0.0, 0.45, 1.0);
    const sway = Math.sin(u * Math.PI * 2.5) * skidEnv;
    bikeState.speed = lerp(52, 32, u);
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.68;
    bikeState.frontBrake = 0.85;
    bikeState.rearBrake = 0.95;
    bikeState.steer = -sway * 0.24;
    bikeTransform.yaw = sway * 0.32;
    bikeTransform.roll = -sway * 0.22;

    namState.expression = 'panicked';
    namState.rightHandAction = 'brake';
    namState.leftHandAction = 'brake';
    namState.steer = bikeState.steer;
    namState.leanRoll = bikeTransform.roll;

    actors.fx.rainIntensity = 1.0;
    actors.fx.tireSkid = skidEnv;

    cam = {
      space: 'bike',
      pos: lerp3([-2.25, 0.74, 0.42], [-2.05, 0.66, 0.28], u),
      look: [0.25, 0.52, 0.0],
      fov: 54,
      roll: sway * 0.08,
    };
  } else if (id === 'T5-R') {
    // MẸO 05 TUA LẠI (0.30s)
    worldState.mood = 'rain';
    worldState.wetness = 1.0;
    worldState.slopeDeg = -3.0;
    worldState.curveAmount = -0.65;
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = -36;
    bikeState.displaySpeed = lerp(45, 26, u);
    bikeState.fuelLevel = 0.68;
    actors.fx.rainIntensity = 0.85;

    cam = {
      space: 'bike',
      pos: [-2.1 + Math.sin(u * 26) * 0.05, 1.35, 0.40],
      look: [1.0, 0.68, -0.1],
      fov: 54 + Math.sin(u * Math.PI) * 5,
      roll: Math.sin(u * Math.PI * 6) * 0.04,
    };
  } else if (id === 'T5-C') {
    // MẸO 05C (1.50s, Right): Slows early & feathers both brakes gently!
    worldState.mood = 'rain';
    worldState.wetness = 1.0;
    worldState.slopeDeg = -3.0;
    worldState.curveAmount = -0.5;
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    const gentle = bell(u, 0.12, 0.5, 0.88) * 0.34;
    bikeState.speed = lerp(40, 26, smoothstep(0.0, 0.85, u));
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.68;
    bikeState.frontBrake = gentle;
    bikeState.rearBrake = gentle;
    bikeState.highlight = 'frontBrake';

    namState.expression = 'focused';
    namState.rightHandAction = 'brake';
    namState.leftHandAction = 'brake';
    namState.frontBrake = gentle;
    namState.rearBrake = gentle;
    actors.fx.rainIntensity = 0.9;

    cam = {
      space: 'bike',
      pos: lerp3([0.04, 1.28, 0.36], [0.06, 1.25, 0.32], u),
      look: [0.30, 1.00, 0.12],
      fov: 45,
      roll: 0,
    };
  } else if (id === 'T5-D') {
    // MẸO 05D (1.50s, Right): Smooth confident curve on glossy wet bend in RIGHT lane!
    worldState.mood = 'rain';
    worldState.wetness = 1.0;
    worldState.slopeDeg = -3.0;
    worldState.curveAmount = -0.65;
    worldState.bikeLaneZ = RIGHT_LANE_Z;
    worldState.headlightBeam = 0.85;

    bikeState.speed = 26;
    bikeState.displaySpeed = 26;
    bikeState.fuelLevel = 0.68;
    bikeState.steer = -0.09;
    bikeTransform.roll = -0.11;

    namState.expression = 'relieved';
    namState.steer = -0.09;
    namState.leanRoll = -0.11;
    actors.fx.rainIntensity = 0.85;

    cam = {
      space: 'bike',
      pos: lerp3([-3.0, 2.38, 0.55], [-2.75, 2.25, 0.35], u),
      look: [3.8, 0.65, -0.75],
      fov: 56,
      roll: 0,
    };
  } else if (id === 'T6-A') {
    // MẸO 06A (2.00s, Wrong): Vietnamese GPS phone shows "LỐI TẮT ĐẤT" turning onto rough dirt track!
    worldState.mood = 'midday';
    worldState.slopeDeg = 1.0;
    worldState.curveAmount = 0.12;
    worldState.setpiece = 'mudShortcut';
    worldState.shortcutOffset = lerp(7.8, 0.6, u);
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = 30;
    bikeState.displaySpeed = 30;
    bikeState.fuelLevel = 0.58;
    bikeState.phoneVisible = true;
    bikeState.phoneMode = 'shortcut';
    bikeState.phoneProgress = lerp(0.18, 0.72, u);
    bikeState.highlight = 'phone';

    namState.expression = 'focused';

    cam = {
      space: 'bike',
      pos: lerp3([0.04, 1.32, -0.14], [0.06, 1.29, -0.15], u),
      look: [0.42, 1.05, -0.19],
      fov: 52,
      roll: 0,
    };
  } else if (id === 'T6-B') {
    // MẸO 06B (3.50s, Impact · Gravel FIRST -> WHY VO "Đường chính hầu hết là đường nhựa."):
    worldState.mood = 'midday';
    worldState.slopeDeg = 2.0;
    worldState.curveAmount = 0.06;
    worldState.setpiece = 'mudShortcut';
    worldState.shortcutOffset = lerp(-1.5, -8.5, u);
    worldState.bikeLaneZ = RIGHT_LANE_Z + Math.sin(u * Math.PI * 3.0) * 0.22;

    const bounce = Math.abs(Math.sin(safeT * 15.5)) * 0.085;
    const wobble = Math.sin(safeT * 10.5);
    bikeTransform.y = bounce;
    bikeTransform.roll = wobble * 0.13;
    bikeTransform.yaw = wobble * 0.10;

    bikeState.speed = 16;
    bikeState.displaySpeed = 16;
    bikeState.fuelLevel = 0.58;
    bikeState.steer = wobble * 0.26;
    bikeState.phoneVisible = true;
    bikeState.phoneMode = 'shortcut';
    bikeState.phoneProgress = 0.85;

    namState.expression = 'wince';
    namState.steer = bikeState.steer;
    namState.leanRoll = bikeTransform.roll;

    actors.fx.mudSplash = 1.0;

    cam = {
      space: 'bike',
      pos: lerp3([2.35, 0.78 + bounce * 0.4, 0.28], [2.05, 0.72 - bounce * 0.3, 0.16], u),
      look: [0.15, 0.58, 0.0],
      fov: 52,
      roll: wobble * 0.04,
    };
  } else if (id === 'T6-R') {
    // MẸO 06 TUA LẠI (0.30s)
    worldState.mood = 'midday';
    worldState.slopeDeg = 1.0;
    worldState.curveAmount = 0.06;
    worldState.setpiece = 'mudShortcut';
    worldState.shortcutOffset = lerp(-6.0, 4.2, u);
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = -26;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.58;
    bikeState.phoneVisible = true;
    bikeState.phoneMode = 'route';

    cam = {
      space: 'bike',
      pos: [1.85 + Math.sin(u * 24) * 0.05, 1.15, 0.42],
      look: [0.1, 0.72, 0.0],
      fov: 52 + Math.sin(u * Math.PI) * 5,
      roll: Math.sin(u * Math.PI * 6) * 0.04,
    };
  } else if (id === 'T6-C') {
    // MẸO 06C (1.50s, Right): Stopped at pavement edge checking Vietnamese "ĐƯỜNG NHỰA CHÍNH" phone screen!
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.setpiece = 'mudShortcut';
    worldState.shortcutOffset = 4.6;
    worldState.bikeLaneZ = SHOULDER_PARK_Z;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.58;
    bikeState.phoneVisible = true;
    bikeState.phoneMode = 'route';
    bikeState.phoneProgress = lerp(0.25, 0.65, u);
    bikeState.highlight = 'phone';

    namState.expression = 'focused';
    namState.leftFootDown = 1.0;
    namState.headYaw = -0.14;
    namState.headPitch = -0.18;

    cam = {
      space: 'bike',
      pos: lerp3([-0.02, 1.28, -0.26], [0.00, 1.26, -0.24], easeOutCubic(u)),
      look: [0.28, 1.17, -0.155],
      fov: 48,
      roll: 0,
    };
  } else if (id === 'T6-D') {
    // MẸO 06D (1.50s, Right): Cruising wide smooth paved Cao Bang highway!
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.14;
    worldState.setpiece = 'none';
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = 46;
    bikeState.displaySpeed = 46;
    bikeState.fuelLevel = 0.57;
    bikeState.phoneVisible = true;
    bikeState.phoneMode = 'route';

    namState.expression = 'smiling';

    cam = {
      space: 'bike',
      pos: lerp3([-3.2, 2.85, 0.55], [-3.8, 3.45, 0.35], u),
      look: [6.8, 0.90, 0.15],
      fov: 58,
      roll: 0,
    };
  } else if (id === 'T7-A') {
    // MẸO 07A (2.00s, Wrong): Breezes past rural Vietnamese gas station at half tank!
    worldState.mood = 'sunset';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.setpiece = 'gasStation';
    worldState.shutterClosed = 0.0;
    worldState.gasStationOffset = lerp(10.5, -3.5, u);
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = 44;
    bikeState.displaySpeed = 44;
    bikeState.fuelLevel = 0.48;

    namState.expression = 'focused';

    cam = {
      space: 'bike',
      pos: lerp3([-3.1, 2.55, -1.25], [-2.9, 2.45, -1.45], u),
      look: [2.8, 1.45, 2.65],
      fov: 54,
      roll: 0,
    };
  } else if (id === 'T7-B') {
    // MẸO 07B (3.95s, Impact · Sputter FIRST -> WHY VO "Cây xăng xa nhau, đóng cửa sớm."):
    // Needle slams E -> glides back revealing Anh Nam stranded at Vietnamese "ĐÓNG CỬA" shutter!
    worldState.mood = 'sunset';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.setpiece = 'gasStation';
    worldState.shutterClosed = 1.0;
    worldState.gasStationOffset = lerp(2.2, 1.4, smoothstep(0.0, 1.85, lt));
    worldState.bikeLaneZ = 2.45;

    const glideU = easeInOutCubic(smoothstep(1.05, 2.05, lt));
    const sputterJerk = Math.sin(safeT * 24.0) * 0.012 * (1 - glideU);

    bikeState.speed = lerp(12, 0, smoothstep(0.0, 1.85, lt));
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = lerp(0.14, 0.02, smoothstep(0.0, 1.05, lt));
    bikeState.highlight = lt < 1.25 ? 'dashboard' : null;
    bikeTransform.yaw = lerp(0.0, -0.45, glideU);

    namState.visible = lt >= 0.95;
    namState.expression = 'wince';
    namState.leftFootDown = smoothstep(1.60, 2.25, lt);
    namState.headYaw = -0.35;
    namState.headPitch = 0.14;
    actors.fx.exhaustSputter = lerp(1.0, 0.35, glideU);

    cam = {
      space: 'road',
      pos: lerp3([-0.04 + sputterJerk, 1.25, 2.26], [-0.45, 1.50, -2.15], glideU),
      look: lerp3([0.28, 1.03, 2.45], [0.75, 1.48, 4.86], glideU),
      fov: lerp(42, 52, glideU),
      roll: 0,
    };
  } else if (id === 'T7-R') {
    // MẸO 07 TUA LẠI (0.30s)
    worldState.mood = 'sunset';
    worldState.moodTo = 'midday';
    worldState.moodBlend = u;
    worldState.setpiece = 'gasStation';
    worldState.shutterClosed = lerp(1.0, 0.0, u);
    worldState.gasStationOffset = 0.6;
    worldState.bikeLaneZ = 4.6;

    bikeState.speed = -18;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.50;

    cam = {
      space: 'road',
      pos: [-2.2 + Math.sin(u * 24) * 0.06, 1.65, 1.8],
      look: [0.3, 1.40, 5.2],
      fov: 50 + Math.sin(u * Math.PI) * 5,
      roll: Math.sin(u * Math.PI * 6) * 0.04,
    };
  } else if (id === 'T7-C') {
    // MẸO 07C (1.50s, Right): Midday fill-up at open station — smiling Anh Nam standing flush on y = 0!
    worldState.mood = 'midday';
    worldState.setpiece = 'gasStation';
    worldState.shutterClosed = 0.0;
    worldState.gasStationOffset = 0.6;
    worldState.bikeLaneZ = 5.15;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.kickstand = 1.0;
    bikeState.keyState = 'off';
    bikeState.knobProgress = 1.0;
    bikeState.fuelLevel = lerp(0.50, 0.86, u);
    bikeTransform.roll = -0.09;

    namState.standing = true;
    namState.standingPos = [-0.25, 0, -0.68];
    namState.standingYaw = -2.25;
    namState.expression = 'smiling';
    namState.rightHandAction = 'thumbsUp';

    cam = {
      space: 'road',
      pos: lerp3([-2.35, 1.56, 2.35], [-2.05, 1.52, 2.65], easeOutCubic(u)),
      look: [0.05, 1.22, 5.35],
      fov: 50,
      roll: 0,
    };
  } else if (id === 'T7-D') {
    // MẸO 07D (1.50s, Right): Macro fuel gauge needle sweeping cleanly up to F (1.0)!
    worldState.mood = 'midday';
    worldState.setpiece = 'gasStation';
    worldState.shutterClosed = 0.0;
    worldState.gasStationOffset = 0.6;
    worldState.bikeLaneZ = 5.15;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.keyState = 'on';
    bikeState.knobProgress = 0.0;
    bikeState.fuelLevel = lerp(0.48, 1.0, easeInOutCubic(u));
    bikeState.highlight = 'dashboard';

    namState.visible = false;

    cam = {
      space: 'bike',
      pos: lerp3([-0.15, 1.25, 0.02], [-0.11, 1.23, 0.01], u),
      look: [0.28, 1.03, 0.0],
      fov: lerp(40, 36, u),
      roll: 0,
    };
  } else if (id === 'T8-A') {
    // MẸO 08A (2.00s, Wrong): Sun setting, sky darkening fast into night on pass!
    worldState.mood = 'sunset';
    worldState.moodTo = 'night';
    worldState.moodBlend = lerp(0.12, 0.86, easeInOutCubic(u));
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.35;
    worldState.bikeLaneZ = RIGHT_LANE_Z;
    worldState.headlightBeam = lerp(0.45, 0.78, u);
    worldState.headlightRange = lerp(0.85, 0.52, u);

    bikeState.speed = 36;
    bikeState.displaySpeed = 36;
    bikeState.fuelLevel = 0.85;

    namState.expression = 'focused';

    cam = {
      space: 'bike',
      pos: lerp3([-3.2, 2.55, 0.35], [-2.9, 2.38, 0.25], u),
      look: [6.4, 0.88, 0.55],
      fov: 56,
      roll: 0,
    };
  } else if (id === 'T8-B1') {
    // MẸO 08B1 (2.50s, Hazard 1 · Thud FIRST -> VO "Không đèn đường." — ZERO STROBING!):
    worldState.mood = 'night';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.10;
    worldState.setpiece = 'pothole';
    worldState.potholeOffset = lerp(5.4, 2.15, easeOutCubic(smoothstep(0.0, 0.60, lt))) - smoothstep(0.60, 2.50, lt) * 0.30;
    worldState.potholeZ = RIGHT_LANE_Z;
    worldState.bikeLaneZ = RIGHT_LANE_Z;
    worldState.headlightBeam = 0.78;
    worldState.headlightRange = 0.54;

    const jolt = bell(lt, 0.14, 0.30, 0.58);
    bikeState.speed = lerp(34, 18, smoothstep(0.15, 1.25, lt));
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.85;
    bikeState.frontBrake = smoothstep(0.14, 0.45, lt) * 0.85;
    bikeState.rearBrake = bikeState.frontBrake;
    bikeTransform.y = jolt * 0.085;
    bikeTransform.roll = jolt * -0.07;

    namState.expression = 'surprised';
    namState.rightHandAction = 'brake';
    namState.leftHandAction = 'brake';
    namState.frontBrake = bikeState.frontBrake;
    namState.rearBrake = bikeState.rearBrake;
    namState.headlightSpill = 0.42;
    namState.headPitch = -0.18;

    cam = {
      space: 'bike',
      pos: lerp3([-1.25, 1.88, 0.96], [-1.05, 1.76, 0.82], easeOutCubic(u)),
      look: [2.35, 0.14, 0.06],
      fov: 56,
      roll: jolt * 0.03,
    };
  } else if (id === 'T8-B2') {
    // MẸO 08B2 (2.50s, Hazard 2 · Whoosh FIRST -> VO "Đèn pha chói mắt." — STRICTLY ZERO STROBING!):
    worldState.mood = 'night';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.bikeLaneZ = RIGHT_LANE_Z;
    worldState.headlightBeam = 0.85;
    worldState.headlightRange = 0.65;

    bikeState.speed = lerp(30, 20, u);
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.85;
    bikeState.frontBrake = 0.55;

    const isReversePortrait = lt >= 1.25;
    namState.expression = 'squinting';
    namState.visorUp = 0.86;
    namState.leftHandAction = 'shieldEyes';
    namState.rightHandAction = 'brake';
    namState.frontBrake = 0.55;
    namState.headlightSpill = isReversePortrait ? 0.96 : 0.72;

    if (!isReversePortrait) {
      const p1 = clamp01(lt / 1.25);
      actors.fx.nightGlare = lerp(0.14, 0.78, easeInOutCubic(p1)); // Strictly monotonic smooth bloom!
      actors.fx.nightCarX = lerp(16.0, 9.2, easeOutCubic(p1));
      actors.fx.nightCarZ = RIGHT_LANE_Z;

      cam = {
        space: 'bike',
        pos: [0.06, 1.38, 0.04],
        look: [10.0, 1.05, 0.0],
        fov: lerp(56, 50, p1),
        roll: 0,
      };
    } else {
      const p2 = clamp01((lt - 1.25) / 1.25);
      actors.fx.nightGlare = 0;
      cam = {
        space: 'bike',
        pos: lerp3([1.15, 1.54, 0.36], [1.04, 1.52, 0.30], easeOutCubic(p2)),
        look: [-0.04, 1.46, 0.0],
        fov: lerp(44, 40, p2),
        roll: 0,
      };
    }
  } else if (id === 'T8-B3') {
    // MẸO 08B3 (2.50s, Hazard 3 · Moth taps FIRST -> VO "Thiêu thân bay vào mắt." — ZERO STROBING!):
    worldState.mood = 'night';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.08;
    worldState.bikeLaneZ = RIGHT_LANE_Z;
    worldState.headlightBeam = 0.85;
    worldState.headlightRange = 0.65;

    bikeState.speed = 24;
    bikeState.displaySpeed = 24;
    bikeState.fuelLevel = 0.85;

    namState.expression = 'wince';
    namState.visorUp = 0.0;
    namState.headShake = smoothstep(0.12, 0.42, lt) * 0.95;
    namState.headlightSpill = 0.82;
    namState.rightHandAction = 'grip';
    namState.leftHandAction = 'grip';

    actors.fx.visorMoths = smoothstep(0.0, 0.25, lt);
    actors.fx.mothSwarm = 0.35;

    cam = {
      space: 'bike',
      pos: lerp3([0.98, 1.54, 0.42], [0.90, 1.52, 0.36], easeOutCubic(u)),
      look: [-0.02, 1.48, 0.0],
      fov: 42,
      roll: 0,
    };
  } else if (id === 'T8-R') {
    // MẸO 08 TUA LẠI (0.30s) — rewinds back to bright daylight at 3-story Sen's Homestay!
    worldState.mood = 'night';
    worldState.moodTo = 'afternoon';
    worldState.moodBlend = u;
    worldState.setpiece = 'sens-house-day';
    worldState.gateOffset = -3.4;
    worldState.gateZ = 0.0;
    worldState.bikeLaneZ = 0.2;

    bikeState.speed = -18;
    bikeState.displaySpeed = 14;
    bikeState.fuelLevel = 0.85;

    cam = {
      space: 'road',
      pos: [14.0 + Math.sin(u * 24) * 0.12, 3.8, 1.2],
      look: [-3.4, 5.5, 0.1],
      fov: 48 + Math.sin(u * Math.PI) * 5,
      roll: Math.sin(u * Math.PI * 6) * 0.04,
    };
  } else if (id === 'T8-C') {
    // MẸO 08C (1.50s, Right · VO "Về trước khi trời tối."):
    // BRIGHT DAYLIGHT (`afternoon`) — Anh Nam glides Pearl White Vision into the bright cream courtyard of 3-story Sen's Homestay!
    worldState.mood = 'afternoon';
    worldState.setpiece = 'sens-house-day';
    worldState.homestayLights = 0.18;
    worldState.gateOffset = -3.4;
    worldState.gateZ = 0.0;
    worldState.bikeLaneZ = lerp(1.6, 0.12, easeOutCubic(u));
    worldState.headlightBeam = 0.0;

    bikeTransform.x = lerp(4.2, 0.0, easeOutCubic(u));
    bikeTransform.yaw = lerp(Math.PI * 0.88, Math.PI * 0.96, u);
    bikeState.speed = lerp(14, 2, u);
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.85;
    bikeState.headlight = false;

    namState.expression = 'smiling';

    // Elevated wide courtyard arrival showing Anh Nam gliding toward bright daytime 3-story Sen's Homestay!
    cam = {
      space: 'road',
      pos: lerp3([13.2, 3.6, 3.2], [14.6, 4.0, 2.2], u),
      look: [-3.4, 5.8, 0.15],
      fov: 48,
      roll: 0,
    };
  } else if (id === 'T8-D') {
    // MẸO 08D (1.50s, Right — DAYTIME 3-STORY SEN'S HOMESTAY, TEXT STRICTLY ABOVE ROOF!):
    // Roof sits at ~34-36% from top so "Về trước khi trời tối." sits cleanly in bright sky above the roof!
    worldState.mood = 'afternoon';
    worldState.setpiece = 'sens-house-day';
    worldState.homestayLights = 0.22;
    worldState.gateOffset = -3.4;
    worldState.gateZ = 0.0;
    worldState.bikeLaneZ = 0.10;
    worldState.headlightBeam = 0.0;

    bikeTransform.x = 0.0;
    bikeTransform.yaw = 0.22;
    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.85;
    bikeState.headlight = false;
    bikeState.keyState = 'off';
    bikeState.knobProgress = 1.0;

    namState.expression = 'smiling';
    namState.visorUp = 0.90;
    namState.rightHandAction = 'wave';
    namState.leftFootDown = 1.0;

    cam = {
      space: 'road',
      pos: lerp3([20.2, 4.8, 1.32], [21.4, 5.1, 1.38], easeOutCubic(u)),
      look: [-3.4, 8.20, 0.12],
      fov: 48,
      roll: 0,
    };
  } else if (id === 'T9-A') {
    // MẸO 09A (4.00s, Rule 1: R.420 village sign passing cleanly on RIGHT shoulder, 60 -> 50 km/h!):
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.setpiece = ['village', 'r420Sign'];
    worldState.signOffset = lerp(9.4, 1.6, easeOutCubic(u));
    worldState.bikeLaneZ = RIGHT_LANE_Z;

    bikeState.speed = lerp(60, 50, smoothstep(0.15, 0.62, u));
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.80;

    namState.expression = 'focused';

    cam = {
      space: 'road',
      pos: lerp3([-3.95, 2.18, 0.95], [-3.45, 2.06, 1.05], u),
      look: [2.65, 1.32, 2.68],
      fov: 54,
      roll: 0,
    };
  } else if (id === 'T9-B1') {
    // MẸO 09B1 (2.60s, Rule 2 Wrong · Brake FIRST -> VO "Tài xế khó thấy bạn bên phải."):
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.doubleYellow = false;

    const creepU = easeOutCubic(smoothstep(0.0, 0.36, u));
    const brakeU = smoothstep(0.24, 0.85, u);
    worldState.bikeLaneZ = lerp(1.95, 2.78, creepU) - smoothstep(0.45, 0.95, u) * 0.25;

    bikeState.speed = lerp(46, 22, brakeU);
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.79;
    bikeState.frontBrake = bell(u, 0.16, 0.40, 0.88);
    bikeState.rearBrake = bikeState.frontBrake;
    bikeTransform.roll = bell(u, 0.15, 0.35, 0.68) * 0.08;

    namState.expression = u < 0.18 ? 'focused' : 'panicked';
    namState.rightHandAction = bikeState.frontBrake > 0.15 ? 'brake' : 'grip';
    namState.leftHandAction = bikeState.frontBrake > 0.15 ? 'brake' : 'grip';
    namState.frontBrake = bikeState.frontBrake;
    namState.rearBrake = bikeState.rearBrake;
    namState.leanRoll = bikeTransform.roll;

    const truckX = u < 0.38 ? lerp(5.8, 3.85, u / 0.38) : lerp(3.85, 6.8, easeOutCubic((u - 0.38) / 0.62));
    const truckZ = lerp(0.95, 1.60, easeInOutCubic(smoothstep(0.10, 0.58, u)));
    actors.truck = {
      visible: true,
      x: truckX,
      z: truckZ,
      yaw: Math.PI,
      headlights: 0.4,
      hornBlast: 0,
      wheelSpin: safeT * 18.0,
    };

    cam = {
      space: 'road',
      pos: lerp3([-3.65, 2.65, 2.85], [-3.25, 2.45, 2.65], easeOutCubic(u)),
      look: lerp3([2.6, 1.05, 1.85], [3.2, 1.05, 1.95], u),
      fov: 54,
      roll: 0,
    };
  } else if (id === 'T9-B2') {
    // MẸO 09B2 (2.70s, Rule 2 Right · Blinker FIRST -> VO "Vượt bên trái."):
    // Straight road, bold dashed yellow centerline, flashing amber left blinker on Vision, clean wide left pass!
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.doubleYellow = false;

    const pullLeftU = easeInOutCubic(smoothstep(0.04, 0.34, u));
    const mergeRightU = easeInOutCubic(smoothstep(0.74, 0.98, u));
    const laneZ = lerp(RIGHT_LANE_Z, -1.35, pullLeftU) + lerp(0.0, RIGHT_LANE_Z + 1.35, mergeRightU);
    worldState.bikeLaneZ = laneZ;

    bikeState.speed = lerp(42, 56, smoothstep(0.18, 0.72, u));
    bikeState.displaySpeed = bikeState.speed;
    bikeState.fuelLevel = 0.79;
    bikeState.blinker = u < 0.76 ? 'left' : 'off';
    bikeTransform.yaw = bell(u, 0.04, 0.19, 0.34) * 0.14 - bell(u, 0.74, 0.86, 0.98) * 0.14;
    bikeTransform.roll = -bell(u, 0.04, 0.19, 0.34) * 0.11 + bell(u, 0.74, 0.86, 0.98) * 0.11;

    namState.expression = u > 0.65 ? 'smiling' : 'focused';
    namState.leanRoll = bikeTransform.roll;

    actors.truck = {
      visible: true,
      x: lerp(6.8, -6.2, smoothstep(0.06, 0.92, u)),
      z: RIGHT_LANE_Z + 0.14,
      yaw: Math.PI,
      headlights: 0.4,
      hornBlast: 0,
      wheelSpin: safeT * 15.0,
    };

    const camTrackZ = lerp(0.60, -0.58, pullLeftU) + lerp(0.0, 1.08, mergeRightU);
    const lookTrackZ = lerp(0.65, -0.22, pullLeftU) + lerp(0.0, 0.88, mergeRightU);
    cam = {
      space: 'road',
      pos: [-4.45, 3.15, camTrackZ],
      look: [4.25, 0.82, lookTrackZ],
      fov: 58,
      roll: 0,
    };
  } else if (id === 'T9-C') {
    // MẸO 09C (4.00s, Rule 3: CSGT checkpoint + Vietnamese breathalyzer LCD "0.00 mg/L · AN TOÀN"):
    worldState.mood = 'midday';
    worldState.slopeDeg = 0.0;
    worldState.curveAmount = 0.0;
    worldState.setpiece = 'checkpoint';
    worldState.checkpointOffset = 0.8;
    worldState.bikeLaneZ = 1.95;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.fuelLevel = 0.79;

    namState.expression = 'smiling';
    namState.visorUp = 0.90;
    namState.leftFootDown = 1.0;
    namState.headYaw = -0.15;

    actors.police = {
      visible: true,
      x: 0.92,
      z: 2.68,
      yaw: 0.26,
      armRaise: 0.78,
    };
    actors.breathalyzer = {
      visible: true,
      x: 1.54,
      y: 1.32,
      z: 2.28,
      rotX: 0.04,
      rotY: Math.PI - 0.14,
      rotZ: 0.0,
      scale: 1.52,
      reading: '0.00',
      passGlow: 1.0,
    };

    cam = {
      space: 'road',
      pos: lerp3([2.50, 1.38, 2.18], [2.26, 1.36, 2.22], easeOutCubic(u)),
      look: [0.65, 1.30, 2.28],
      fov: lerp(46, 41, u),
      roll: 0,
    };
  } else if (id === 'C1') {
    // TRƯỚC KHI ĐI 1 (2.50s, ZERO VO): Bright courtyard of 3-story Sen's Homestay — helmet buckled, VN offline maps phone!
    worldState.mood = 'afternoon';
    worldState.setpiece = 'sens-house-day';
    worldState.homestayLights = 0.25;
    worldState.gateOffset = -3.4;
    worldState.gateZ = 0.0;
    worldState.bikeLaneZ = 0.0;
    worldState.headlightBeam = 0.0;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.kickstand = 1.0;
    bikeState.keyState = 'on';
    bikeState.knobProgress = 0.0;
    bikeState.fuelLevel = 1.0;
    bikeState.headlight = false;
    bikeState.phoneVisible = true;
    bikeState.phoneMode = 'offline';
    bikeState.highlight = u > 0.35 && u < 0.72 ? 'phone' : null;
    bikeTransform.roll = -0.08;

    namState.expression = 'smiling';
    namState.visorUp = 0.88;
    namState.leftFootDown = 1.0;
    namState.headYaw = Math.sin(u * Math.PI) * 0.18;

    cam = {
      space: 'road',
      pos: lerp3([2.95, 1.52, 0.85], [2.68, 1.50, 0.62], easeOutCubic(u)),
      look: [-0.20, 1.40, -0.05],
      fov: 50,
      roll: 0,
    };
  } else if (id === 'C2') {
    // TRƯỚC KHI ĐI 2 (2.50s, ZERO VO): Standing flush on y = 0.014 cream courtyard tiles beside Pearl White Vision waving ready!
    worldState.mood = 'afternoon';
    worldState.setpiece = 'sens-house-day';
    worldState.homestayLights = 0.25;
    worldState.gateOffset = -3.4;
    worldState.gateZ = 0.0;
    worldState.bikeLaneZ = 0.0;
    worldState.headlightBeam = 0.0;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.kickstand = 1.0;
    bikeState.keyState = 'on';
    bikeState.knobProgress = 0.0;
    bikeState.fuelLevel = 1.0;
    bikeState.headlight = false;
    bikeState.phoneVisible = true;
    bikeState.phoneMode = 'offline';
    bikeTransform.roll = -0.08;

    namState.standing = true;
    namState.standingPos = [-0.24, 0, -0.72];
    namState.standingYaw = 0.28;
    namState.groundY = 0.014;
    namState.expression = 'happy';
    namState.rightHandAction = 'wave';

    const ang = lerp(0.36, -0.34, easeInOutCubic(u));
    cam = {
      space: 'road',
      pos: [Math.cos(ang) * 2.95, lerp(1.50, 1.62, u), Math.sin(ang) * 2.95 - 0.12],
      look: [-0.22, 1.44, -0.22],
      fov: 52,
      roll: 0,
    };
  } else if (id === 'E0') {
    // KẾT E0 (2.20s, 119.25..121.45s — Late afternoon lights turning ON at 3-story Sen's Homestay):
    // 0.00..1.15s: Tight Smart Key macro — Anh Nam rotates knob from "I" -> "O" (6 o'clock, sfx-smartkey-turn at 119.70s = lt 0.45s)!
    // 1.15..2.20s: Smooth courtyard pullout — Anh Nam stands flush on cream tiles (groundY = 0.014) waving warmly beside Pearl White Vision!
    worldState.mood = 'afternoon';
    worldState.moodTo = 'sunset';
    worldState.moodBlend = lerp(0.18, 0.46, easeInOutCubic(u));
    worldState.setpiece = 'sens-house-lit';
    worldState.homestayLights = lerp(0.38, 1.0, smoothstep(0.0, 1.45, lt));
    worldState.gateOffset = -3.4;
    worldState.gateZ = 0.0;
    worldState.bikeLaneZ = 0.0;

    const turnU = smoothstep(0.18, 0.85, lt);
    const isOff = turnU >= 0.72;
    const isStandingPhase = lt >= 1.15;
    worldState.headlightBeam = 0.0;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.kickstand = 1.0;
    bikeState.keyState = isOff ? 'off' : 'on';
    bikeState.knobProgress = turnU;
    bikeState.fuelLevel = 1.0;
    bikeState.headlight = !isOff;
    bikeState.highlight = isStandingPhase ? null : 'smartKey';
    bikeTransform.roll = isStandingPhase ? -0.08 : 0.0;

    if (!isStandingPhase) {
      namState.expression = 'smiling';
      namState.visorUp = 0.90;
      namState.leftFootDown = 1.0;
      namState.rightHandAction = 'knobTurn';
      namState.knobProgress = turnU;

      const p1 = clamp01(lt / 1.15);
      cam = {
        space: 'bike',
        pos: lerp3([-0.14, 0.88, -0.14], [-0.10, 0.86, -0.11], easeOutCubic(p1)),
        look: [0.252, 0.732, 0.088],
        fov: lerp(42, 38, p1),
        roll: 0,
      };
    } else {
      const p2 = clamp01((lt - 1.15) / 1.05);
      namState.standing = true;
      namState.standingPos = [-0.26, 0, -0.76];
      namState.standingYaw = 0.24;
      namState.groundY = 0.014;
      namState.expression = 'smiling';
      namState.visorUp = 0.90;
      namState.rightHandAction = 'wave';

      cam = {
        space: 'road',
        pos: lerp3([3.8, 1.56, 0.65], [6.2, 1.92, 0.88], easeInOutCubic(p2)),
        look: lerp3([-0.55, 1.38, -0.15], [-1.2, 1.72, -0.10], easeInOutCubic(p2)),
        fov: lerp(50, 48, p2),
        roll: 0,
      };
    }
  } else if (id === 'E1') {
    // KẾT E1 (2.20s, 121.45..123.65s): Smooth crane-up pullback revealing ALL 3 STORIES of lit Sen's Homestay!
    // Roofline settles at ~35-37% from top, leaving clean open late-afternoon dusk sky strictly above roof for sky text!
    worldState.mood = 'afternoon';
    worldState.moodTo = 'sunset';
    worldState.moodBlend = lerp(0.46, 0.56, easeInOutCubic(u));
    worldState.setpiece = 'sens-house-lit';
    worldState.homestayLights = 1.0;
    worldState.gateOffset = -3.4;
    worldState.gateZ = 0.0;
    worldState.bikeLaneZ = 0.0;
    worldState.headlightBeam = 0.0;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.kickstand = 1.0;
    bikeState.keyState = 'off';
    bikeState.knobProgress = 1.0;
    bikeState.fuelLevel = 1.0;
    bikeState.headlight = false;
    bikeTransform.roll = -0.08;

    namState.standing = true;
    namState.standingPos = [-0.26, 0, -0.76];
    namState.standingYaw = 0.24;
    namState.groundY = 0.014;
    namState.expression = 'smiling';
    namState.visorUp = 0.90;
    namState.rightHandAction = 'wave';

    const e = easeInOutCubic(u);
    cam = {
      space: 'road',
      pos: lerp3([11.4, 3.1, 0.95], [21.2, 5.1, 1.36], e),
      look: lerp3([-3.0, 5.0, 0.06], [-3.4, 8.28, 0.12], e),
      fov: 48,
      roll: 0,
    };
  } else {
    // KẾT E2 (2.85s, 123.65..126.50s — Total E1+E2 = 5.05s >= 4.0s hold!):
    // Full 3-story lit Sen's Homestay + glowing "Sen's HOMESTAY" sign + courtyard + waving Anh Nam & Pearl White Vision
    // strictly below the sky text ("ĐI VUI, VỀ AN TOÀN" / "Sen's Homestay" / "Zalo / Gọi: 082 294 6888")!
    worldState.mood = 'afternoon';
    worldState.moodTo = 'sunset';
    worldState.moodBlend = lerp(0.56, 0.64, easeInOutCubic(u));
    worldState.setpiece = 'sens-house-lit';
    worldState.homestayLights = 1.0;
    worldState.gateOffset = -3.4;
    worldState.gateZ = 0.0;
    worldState.bikeLaneZ = 0.0;
    worldState.headlightBeam = 0.0;

    bikeState.speed = 0;
    bikeState.displaySpeed = 0;
    bikeState.kickstand = 1.0;
    bikeState.keyState = 'off';
    bikeState.knobProgress = 1.0;
    bikeState.fuelLevel = 1.0;
    bikeState.headlight = false;
    bikeTransform.roll = -0.08;

    namState.standing = true;
    namState.standingPos = [-0.26, 0, -0.76];
    namState.standingYaw = 0.24;
    namState.groundY = 0.014;
    namState.expression = 'smiling';
    namState.visorUp = 0.90;
    namState.rightHandAction = 'wave';

    const e = easeInOutCubic(u);
    cam = {
      space: 'road',
      pos: lerp3([21.2, 5.1, 1.36], [22.4, 5.4, 1.44], e),
      look: lerp3([-3.4, 8.28, 0.12], [-3.4, 8.42, 0.12], e),
      fov: 48,
      roll: 0,
    };
  }

  return {
    t: safeT,
    shot,
    lt,
    u,
    dur,
    isFrozen,
    isRewind: shot.beat === 'rewind',
    worldState,
    bikeTransform,
    bikeState,
    namState,
    actors,
    cam,
  };
}

// ==================== PRE-BAKED 60HZ DETERMINISTIC DISTANCE TABLE ====================

function buildDistanceTable(sampleRate = 60) {
  const count = Math.ceil(V2_TIMELINE.totalDuration * sampleRate) + 2;
  const dt = 1 / sampleRate;
  const dist = new Float64Array(count);
  let prevV = computeFrameState(0).bikeState.speed / 3.6;

  for (let i = 1; i < count; i++) {
    const t = i * dt;
    const v = computeFrameState(t).bikeState.speed / 3.6;
    dist[i] = dist[i - 1] + 0.5 * (prevV + v) * dt;
    prevV = v;
  }

  return function getDistanceAt(t) {
    if (t <= 0) return 0;
    const f = t * sampleRate;
    const idx = Math.floor(f);
    if (idx >= count - 1) return dist[count - 1];
    const frac = f - idx;
    return dist[idx] + (dist[idx + 1] - dist[idx]) * frac;
  };
}

// ==================== MAIN HYPERFRAMES 3D MOUNT ====================

export async function mountCaoBangV2() {
  const canvas =
    document.getElementById('v2-canvas') ||
    document.getElementById('vision-canvas') ||
    document.querySelector('canvas');
  if (!canvas) throw new Error('Missing <canvas id="v2-canvas"> element');

  const width = canvas.width || 1080;
  const height = canvas.height || 1920;
  const aspect = width / height;
  const vars = window.__hyperframes?.getVariables?.() || {};

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const world = createCaoBangWorld(THREE, renderer, {
    signUrl: './assets/signs/r420-residential.png',
  });
  await world.ready;

  const contactShadow = createContactShadow(THREE);
  world.bikeMount.add(contactShadow);

  const bike = createHondaVision(THREE, {
    bodyPreset: vars['body-preset'] || 'pearlWhite',
    plateLine1: vars['plate-top'] || '11-B1',
    plateLine2: vars['plate-bottom'] || '286.88',
  });
  world.bikeMount.add(bike.root);

  const nam = createNamRider(THREE);
  world.bikeMount.add(nam.root);

  const actorsFX = createActorsAndFX(THREE);
  world.slopeGroup.add(actorsFX.root);

  const camera = new THREE.PerspectiveCamera(52, aspect, 0.04, 260);
  const getDistanceAt = buildDistanceTable(60);

  const _camPos = new THREE.Vector3();
  const _camLook = new THREE.Vector3();
  const _camFwd = new THREE.Vector3();
  const _camUp = new THREE.Vector3();

  function evaluateTelemetryAt(t) {
    const st = computeFrameState(t);
    return {
      speed: Math.max(0, Math.round(st.bikeState.displaySpeed)),
      tipNum: st.shot.tipNum,
      beatType: st.shot.beat,
      isRewind: st.isRewind,
      isCard: st.shot.beat === 'card',
      isFrozen: st.isFrozen,
      shotId: st.shot.id,
      sectionId: st.shot.sectionId,
      mood: st.worldState.mood,
      fuelLevel: st.bikeState.fuelLevel,
      blinker: st.bikeState.blinker,
      brakeHoldProgress: st.shot.id === 'T2-A' ? st.u : 0,
    };
  }

  function applyFrameAt(t) {
    const st = computeFrameState(t);
    const distance = getDistanceAt(st.t);
    const wheelSpin = distance / WHEEL_RADIUS;

    // 1. Update Cao Bang world, slope, road curve, mood lighting & 3-story Sen's Homestay setpiece FIRST
    world.setState({
      ...st.worldState,
      distance,
    });

    // 2. Apply dynamic bikeMount offset/roll/yaw BEFORE nam.setState (so standing Anh Nam auto-cancels roll cleanly!)
    world.bikeMount.position.set(st.bikeTransform.x, st.bikeTransform.y, st.worldState.bikeLaneZ);
    world.bikeMount.rotation.set(st.bikeTransform.roll, st.bikeTransform.yaw, 0);

    // 3. Update Pearl White Honda Vision 110cc scooter rig
    bike.setState({
      ...st.bikeState,
      speed: st.bikeState.displaySpeed,
      wheelSpin,
    });

    // 4. Update Expressive Anh Nam rig
    nam.setState({
      ...st.namState,
      slopeDeg: st.worldState.slopeDeg,
      speed: st.bikeState.displaySpeed,
    });

    // 5. Resolve curved-road truck placement if specified & update Co-Actors + VFX
    let truckCfg = st.actors.truck;
    if (st.actors.truckRoad) {
      const tr = st.actors.truckRoad;
      const pt = world.getRoadPoint(tr.x, tr.laneZ);
      truckCfg = {
        visible: true,
        x: pt.x,
        z: pt.z,
        yaw: pt.yaw + (tr.yawOffset || 0),
        headlights: tr.headlights !== undefined ? tr.headlights : 0.85,
        hornBlast: tr.hornBlast || 0,
        wheelSpin: tr.wheelSpin !== undefined ? tr.wheelSpin : -tr.x / 0.46,
      };
    }

    actorsFX.setState({
      t: st.t,
      bikeX: st.bikeTransform.x,
      bikeY: st.bikeTransform.y,
      bikeLaneZ: st.worldState.bikeLaneZ,
      bikeYaw: st.bikeTransform.yaw,
      buffaloes: st.actors.buffaloes,
      farmer: st.actors.farmer,
      dogs: st.actors.dogs,
      truck: truckCfg,
      police: st.actors.police,
      breathalyzer: st.actors.breathalyzer,
      fx: st.actors.fx,
    });

    // 6. Transform 9:16 camera cleanly from slopeGroup local space into world space
    world.slopeGroup.updateMatrixWorld(true);
    const ox = st.cam.space === 'bike' ? st.bikeTransform.x : 0;
    const oy = st.cam.space === 'bike' ? st.bikeTransform.y : 0;
    const oz = st.cam.space === 'bike' ? st.worldState.bikeLaneZ : 0;

    _camPos.set(st.cam.pos[0] + ox, st.cam.pos[1] + oy, st.cam.pos[2] + oz);
    _camLook.set(st.cam.look[0] + ox, st.cam.look[1] + oy, st.cam.look[2] + oz);
    world.slopeGroup.localToWorld(_camPos);
    world.slopeGroup.localToWorld(_camLook);

    camera.fov = st.cam.fov;
    camera.updateProjectionMatrix();
    camera.position.copy(_camPos);

    _camUp.set(0, 1, 0);
    if (Math.abs(st.cam.roll) > 1e-4) {
      _camFwd.subVectors(_camLook, _camPos).normalize();
      _camUp.applyAxisAngle(_camFwd, st.cam.roll);
    }
    camera.up.copy(_camUp);
    camera.lookAt(_camLook);
  }

  function renderAt(t) {
    applyFrameAt(t);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, width, height);
    renderer.render(world.scene, camera);
  }

  window.__v2TelemetryAt = evaluateTelemetryAt;
  window.__v2Timeline = V2_TIMELINE;
  window.__v2RenderAt = renderAt;
  window.__v2World = world;
  window.__v2Bike = bike;
  window.__v2Nam = nam;
  window.__v2ActorsFX = actorsFX;

  // Complete GPU pre-warm inside buildReady (6 mood PMREMs + 3-story Sen's Homestay + Vision + Anh Nam + 1 shadow init)
  applyFrameAt(0);
  const prevVis = [];
  const prevCull = [];
  world.scene.traverse((obj) => {
    if (!obj.visible) {
      prevVis.push(obj);
      obj.visible = true;
    }
    if (obj.frustumCulled) {
      prevCull.push(obj);
      obj.frustumCulled = false;
    }
  });
  const prevShadowAuto = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.setScissorTest(true);
  renderer.setScissor(0, 0, 16, 16);
  renderer.setViewport(0, 0, 16, 16);

  const WARMUP_MOODS = [
    ['morning', 0],
    ['midday', 0],
    ['afternoon', 0],
    ['rain', 1],
    ['night', 0],
    ['sunset', 0],
  ];
  for (let i = 0; i < WARMUP_MOODS.length; i++) {
    world.setMood(WARMUP_MOODS[i][0], WARMUP_MOODS[i][1]);
    if (i === 0) {
      await renderer.compileAsync(world.scene, camera);
    }
    renderer.render(world.scene, camera);
  }

  for (let i = 0; i < prevVis.length; i++) prevVis[i].visible = false;
  for (let i = 0; i < prevCull.length; i++) prevCull[i].frustumCulled = true;
  renderer.shadowMap.autoUpdate = prevShadowAuto;
  renderer.shadowMap.needsUpdate = true;
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, width, height);
  renderAt(0);

  window.addEventListener('hf-seek', (e) => {
    renderAt(e.detail.time);
  });
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady['cb-v2-3d'] = mountCaoBangV2();
