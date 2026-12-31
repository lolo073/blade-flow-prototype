import { compileMoveClip } from './AnimationBlender.js';

const PI = Math.PI;
const TAU = Math.PI * 2;

/**
 * Shared relaxed low-side katana recovery pose so every move settles smoothly
 * back into the stickman's natural low katana carry with zero snapping!
 */
const LOW_RECOVERY = {
    hopY: 0,
    bodyLeanPitch: 0,
    bodyLeanRoll: 0,
    pelvisY: 0.92,
    pelvisPitch: 0.045,
    pelvisYaw: -0.24,
    pelvisRoll: 0,
    spinePitch: 0.065,
    spineYaw: 0.12,
    spineRoll: 0,
    chestPitch: 0.035,
    chestYaw: 0.10,
    chestRoll: 0,
    headPitch: -0.06,
    headYaw: 0,
    headRoll: 0,
    rArmPitch: -0.14,
    rArmOut: 0.24,
    rArmTwist: 0.08,
    rElbow: 0.26,
    rWristPitch: 0.24,
    rWristYaw: 0.06,
    rWristRoll: 0.12,
    swordPitch: 1.56,
    swordYaw: -0.06,
    swordRoll: 0.10,
    swordReverse: 0,
    swordToss: 0,
    lArmPitch: 0.16,
    lArmOut: 0.20,
    lArmTwist: -0.10,
    lElbow: 0.44,
    lHipPitch: 0.24,
    lHipOut: 0.14,
    lHipYaw: 0.18,
    lKnee: 0.32,
    lAnkle: -0.10,
    rHipPitch: -0.22,
    rHipOut: 0.18,
    rHipYaw: -0.24,
    rKnee: 0.30,
    rAnkle: -0.08,
};

function rec(overrides = {}) {
    return { ...LOW_RECOVERY, ...overrides };
}

/**
 * 24 COMPLETELY DISTINCT, ULTRA-FLUID KATANA COMBO ANIMATIONS ("katana_flow_24")
 * + 3 Enhanced Multi-Stage Katana Specials.
 *
 * Every clip uses C1-smooth Catmull-Rom splines, velocity-preserving spring transitions,
 * kinetic hand-to-hand continuity from hit N -> hit N+1, and timed audio/VFX cues!
 */
export const KATANA_COMBO_24 = [
    // 1/24 — Saque Rápido (Fluid Low-Side Horizontal Draw Slash)
    compileMoveClip({
        id: 'k01_quick_draw',
        name: '1/24 • Saque Rápido',
        duration: 0.56,
        cancelStart: 0.26,
        blendIn: 0.10,
        trailColor: 0x38bdf8,
        trailWindows: [[0.12, 0.34, 0x38bdf8, 1.05]],
        swingEvents: [0.13],
        glintWindows: [[0.04, 0.13]],
        dustEvents: [0.15],
        rootMotion: [{ t0: 0.08, t1: 0.28, forward: 4.8, right: -0.4 }],
        hitEvents: [{ t: 0.21, damage: 22, strength: 0.92, spinTorque: 0.9, verticalImpulse: -0.1, hitstop: 0.032, shake: 0.08, dirBiasX: 0.6, dirBiasZ: 0.75 }],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.84, pelvisYaw: -0.58, spineYaw: -0.48, spinePitch: 0.16, headYaw: 0.5, rArmPitch: 0.25, rArmOut: 0.95, rElbow: 0.68, swordPitch: 0.72, swordRoll: 1.25, swordSpin: 0, lArmPitch: 0.75, lArmOut: 0.25, lElbow: 0.95, lHipPitch: 0.42, lKnee: 0.54, rHipPitch: -0.36, rKnee: 0.42 } },
            { t: 0.26, ease: 'whip', pose: { pelvisY: 0.82, pelvisYaw: 0.56, spineYaw: 0.54, chestYaw: 0.34, spinePitch: 0.22, headYaw: -0.48, rArmPitch: 1.12, rArmOut: -0.96, rElbow: 0.18, rWristPitch: 0.18, rWristRoll: -0.4, swordPitch: 0.32, swordRoll: 1.15, lArmPitch: -0.48, lArmOut: 0.68, lElbow: 0.38, rHipPitch: 0.54, rKnee: 0.52, lHipPitch: -0.40, lKnee: 0.30 } },
            { t: 0.46, pose: { pelvisY: 0.88, pelvisYaw: 0.40, spineYaw: 0.32, rArmPitch: 0.72, rArmOut: -0.78, rElbow: 0.36, swordPitch: 0.75, swordRoll: 0.4 } },
            { t: 1.0, pose: rec({ swordSpin: 0 }) },
        ],
    }),

    // 2/24 — Kesa Ascendente + Giro de Pulso (Low-Left -> High-Right + 360° Wrist Twirl!)
    compileMoveClip({
        id: 'k02_rising_kesa',
        name: '2/24 • Kesa Ascendente + Giro',
        duration: 0.60,
        cancelStart: 0.28,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.09, 0.32, 0x38bdf8, 1.08], [0.34, 0.52, 0xbae6fd, 0.45]],
        swingEvents: [0.10],
        flourishEvents: [0.34],
        glintWindows: [[0.34, 0.45]],
        dustEvents: [0.14],
        rootMotion: [{ t0: 0.06, t1: 0.28, forward: 4.5, right: 0.6 }],
        hitEvents: [{ t: 0.20, damage: 25, strength: 1.0, spinTorque: -0.92, verticalImpulse: 0.58, hitstop: 0.036, shake: 0.09, dirBiasX: -0.5, dirBiasZ: 0.75 }],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.82, pelvisYaw: 0.56, spineYaw: 0.52, spinePitch: 0.22, headYaw: -0.44, rArmPitch: 0.54, rArmOut: -0.92, rElbow: 0.34, swordPitch: 0.48, swordSpin: 0, lArmPitch: -0.35, lArmOut: 0.56, lElbow: 0.48, rHipPitch: 0.48, rKnee: 0.50, lHipPitch: -0.34, lKnee: 0.32 } },
            { t: 0.26, ease: 'whip', pose: { hopY: 0.07, pelvisY: 0.96, pelvisYaw: -0.52, spineYaw: -0.48, chestYaw: -0.34, spinePitch: -0.06, headYaw: 0.42, headPitch: -0.14, rArmPitch: 2.38, rArmOut: 1.02, rArmTwist: 0.52, rElbow: 0.16, rWristRoll: 0.55, swordPitch: 0.34, lArmPitch: 0.68, lArmOut: 0.30, lElbow: 0.84, lHipPitch: 0.48, lKnee: 0.34, rHipPitch: -0.36, rKnee: 0.24 } },
            { t: 0.48, pose: { hopY: 0, pelvisY: 0.92, pelvisYaw: -0.42, spineYaw: -0.32, rArmPitch: 1.98, rArmOut: 0.86, rElbow: 0.42, swordPitch: 0.82, swordSpin: TAU, swordToss: 0.04 } },
            { t: 1.0, pose: rec({ swordSpin: TAU }) },
        ],
    }),

    // 3/24 — Kesa Descendente (Classic Flowing High-Right -> Low-Left Diagonal Cut)
    compileMoveClip({
        id: 'k03_falling_kesa',
        name: '3/24 • Kesa Descendente',
        duration: 0.56,
        cancelStart: 0.27,
        blendIn: 0.09,
        trailColor: 0x0ea5e9,
        trailWindows: [[0.11, 0.33, 0x0ea5e9, 1.15]],
        swingEvents: [0.12],
        dustEvents: [0.15],
        rootMotion: [{ t0: 0.08, t1: 0.28, forward: 5.2, right: -0.5 }],
        hitEvents: [{ t: 0.21, damage: 27, strength: 1.08, spinTorque: 0.95, verticalImpulse: -0.42, hitstop: 0.038, shake: 0.10, dirBiasX: 0.5, dirBiasZ: 0.8 }],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.92, pelvisYaw: -0.52, spineYaw: -0.46, spinePitch: -0.04, headYaw: 0.44, rArmPitch: 2.48, rArmOut: 0.96, rElbow: 0.48, swordPitch: 0.88, swordSpin: 0, lArmPitch: 0.82, lArmOut: 0.20, lElbow: 0.98, lHipPitch: 0.42, lKnee: 0.40, rHipPitch: -0.36, rKnee: 0.30 } },
            { t: 0.26, ease: 'whip', pose: { pelvisY: 0.78, bodyLeanPitch: 0.16, pelvisYaw: 0.54, spineYaw: 0.54, chestYaw: 0.38, spinePitch: 0.28, headYaw: -0.48, rArmPitch: 0.46, rArmOut: -0.94, rElbow: 0.18, rWristPitch: 0.36, rWristRoll: -0.48, swordPitch: 0.38, lArmPitch: -0.52, lArmOut: 0.72, lElbow: 0.36, rHipPitch: 0.62, rKnee: 0.58, lHipPitch: -0.46, lKnee: 0.34 } },
            { t: 0.48, pose: { pelvisY: 0.85, bodyLeanPitch: 0.05, pelvisYaw: 0.38, spineYaw: 0.28, rArmPitch: 0.44, rArmOut: -0.74, rElbow: 0.34, swordPitch: 0.72 } },
            { t: 1.0, pose: rec() },
        ],
    }),

    // 4/24 — Giro Horizontal 360° (Full Body Whirlwind Waist Cleave + Hilt Twirl)
    compileMoveClip({
        id: 'k04_spin_360',
        name: '4/24 • Giro Horizontal 360°',
        duration: 0.68,
        cancelStart: 0.38,
        blendIn: 0.09,
        trailColor: 0x0ea5e9,
        trailWindows: [[0.12, 0.42, 0x0ea5e9, 1.28], [0.44, 0.60, 0xbae6fd, 0.45]],
        swingEvents: [0.16],
        flourishEvents: [0.44],
        glintWindows: [[0.44, 0.54]],
        dustEvents: [0.15, 0.36],
        rootMotion: [{ t0: 0.10, t1: 0.38, forward: 5.5, right: 0 }],
        hitEvents: [{ t: 0.28, damage: 31, strength: 1.2, spinTorque: 1.4, verticalImpulse: 0.05, hitstop: 0.044, shake: 0.13, dirBiasX: 0.75, dirBiasZ: 0.65 }],
        keyframes: [
            { t: 0.0, pose: { bodySpinYaw: 0, pelvisY: 0.84, pelvisYaw: -0.46, spineYaw: -0.42, spinePitch: 0.18, headYaw: 0.48, rArmPitch: 1.42, rArmOut: 1.26, rElbow: 0.34, swordPitch: 0.32, swordRoll: 1.32, swordSpin: 0, lArmPitch: 0.82, lArmOut: -0.22, lElbow: 1.08, lHipPitch: 0.42, lKnee: 0.50, rHipPitch: -0.28, rKnee: 0.44 } },
            { t: 0.22, pose: { bodySpinYaw: PI * 1.08, hopY: 0.11, bodyLeanPitch: 0.12, pelvisY: 0.88, pelvisYaw: 0.24, spineYaw: 0.32, rArmPitch: 1.48, rArmOut: 1.38, rElbow: 0.12, swordPitch: 0.18, swordRoll: 1.46, lArmPitch: 0.44, lArmOut: 0.78, lElbow: 0.58, lHipPitch: 0.20, lKnee: 0.38, rHipPitch: -0.14, rKnee: 0.56 } },
            { t: 0.40, ease: 'whip', pose: { bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.14, pelvisY: 0.82, pelvisYaw: 0.52, spineYaw: 0.46, chestYaw: 0.26, headYaw: -0.48, rArmPitch: 1.08, rArmOut: -0.94, rElbow: 0.24, swordPitch: 0.32, swordRoll: 1.12, lArmPitch: -0.46, lArmOut: 0.78, lElbow: 0.38, rHipPitch: 0.52, rKnee: 0.54, lHipPitch: -0.40, lKnee: 0.32 } },
            { t: 0.60, pose: { bodySpinYaw: TAU, bodyLeanPitch: 0.04, pelvisY: 0.90, pelvisYaw: 0.18, spineYaw: 0.12, rArmPitch: 0.72, rArmOut: 0.48, rElbow: 0.44, swordPitch: 0.98, swordRoll: 0.15, swordSpin: TAU } },
            { t: 1.0, pose: rec({ bodySpinYaw: TAU, swordSpin: TAU }) },
        ],
    }),

    // 5/24 — Gyakute Baixo (Reverse-Grip Flip & Low Dash Cut!)
    compileMoveClip({
        id: 'k05_reverse_low',
        name: '5/24 • Gyakute (Pegada Invertida)',
        duration: 0.54,
        cancelStart: 0.27,
        blendIn: 0.09,
        trailColor: 0x22d3ee,
        trailWindows: [[0.13, 0.34, 0x22d3ee, 1.08]],
        swingEvents: [0.14],
        flourishEvents: [0.04],
        glintWindows: [[0.03, 0.14]],
        dustEvents: [0.15],
        rootMotion: [{ t0: 0.10, t1: 0.30, forward: 6.2, right: -0.7 }],
        hitEvents: [{ t: 0.22, damage: 27, strength: 1.02, spinTorque: 1.15, verticalImpulse: -0.1, hitstop: 0.034, shake: 0.09, dirBiasX: 0.65, dirBiasZ: 0.72 }],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.76, pelvisYaw: -0.62, spineYaw: -0.52, spinePitch: 0.28, headYaw: 0.52, headPitch: -0.18, rArmPitch: 0.85, rArmOut: 1.05, rElbow: 0.88, swordPitch: 1.48, swordReverse: 0.6, swordSpin: PI * 0.4, lArmPitch: 0.88, lArmOut: 0.15, lElbow: 1.05, lHipPitch: 0.58, lKnee: 0.72, rHipPitch: -0.44, rKnee: 0.54 } },
            { t: 0.13, pose: { pelvisY: 0.71, pelvisYaw: -0.72, spineYaw: -0.60, spinePitch: 0.34, rArmPitch: 0.94, rArmOut: 1.16, rElbow: 0.82, swordPitch: 1.54, swordRoll: 0.75, swordReverse: 1.0, swordSpin: 0, lHipPitch: 0.66, lKnee: 0.82, rHipPitch: -0.54, rKnee: 0.58 } },
            { t: 0.29, ease: 'whip', pose: { pelvisY: 0.73, pelvisYaw: 0.65, spineYaw: 0.58, chestYaw: 0.34, spinePitch: 0.30, headYaw: -0.54, rArmPitch: 1.04, rArmOut: -1.02, rElbow: 0.32, rWristPitch: -0.22, swordPitch: 1.54, swordRoll: -0.55, swordReverse: 1.0, lArmPitch: -0.56, lArmOut: 0.72, lElbow: 0.35, rHipPitch: 0.68, rKnee: 0.76, lHipPitch: -0.50, lKnee: 0.44 } },
            { t: 0.48, pose: { pelvisY: 0.78, pelvisYaw: 0.52, spineYaw: 0.44, rArmPitch: 0.86, rArmOut: -0.78, rElbow: 0.52, swordPitch: 1.48, swordReverse: 1.0 } },
            { t: 1.0, pose: rec({ swordReverse: 0, swordSpin: TAU }) },
        ],
    }),

    // 6/24 — Giro Reverso + Troca Aérea (-360° Reverse Spin + Toss Catch Back!)
    compileMoveClip({
        id: 'k06_reverse_spin_catch',
        name: '6/24 • Giro Reverso + Troca Aérea',
        duration: 0.68,
        cancelStart: 0.38,
        blendIn: 0.08,
        trailColor: 0x22d3ee,
        trailWindows: [[0.10, 0.38, 0x22d3ee, 1.18], [0.42, 0.58, 0xe0f2fe, 0.5]],
        swingEvents: [0.13],
        flourishEvents: [0.42],
        glintWindows: [[0.42, 0.54]],
        dustEvents: [0.14, 0.38],
        rootMotion: [{ t0: 0.08, t1: 0.36, forward: 4.8, right: 0.9 }],
        hitEvents: [{ t: 0.25, damage: 30, strength: 1.12, spinTorque: -1.35, verticalImpulse: 0.22, hitstop: 0.04, shake: 0.11, dirBiasX: -0.7, dirBiasZ: 0.7 }],
        keyframes: [
            { t: 0.0, pose: { bodySpinYaw: 0, pelvisY: 0.76, pelvisYaw: 0.54, spineYaw: 0.45, spinePitch: 0.22, rArmPitch: 0.90, rArmOut: -0.82, rElbow: 0.50, swordPitch: 1.50, swordReverse: 1.0, swordSpin: 0, swordToss: 0, lArmPitch: -0.26, lArmOut: 0.50, lElbow: 0.54, rHipPitch: 0.48, rKnee: 0.55, lHipPitch: -0.34, lKnee: 0.38 } },
            { t: 0.22, pose: { bodySpinYaw: -PI * 1.06, hopY: 0.09, pelvisY: 0.84, pelvisYaw: -0.24, spineYaw: -0.32, spinePitch: 0.18, rArmPitch: 1.24, rArmOut: 1.28, rElbow: 0.20, swordPitch: 1.52, swordRoll: -1.12, swordReverse: 1.0, lArmPitch: 0.64, lArmOut: 0.65, lElbow: 0.58 } },
            { t: 0.40, ease: 'whip', pose: { bodySpinYaw: -TAU, hopY: 0, pelvisY: 0.92, pelvisYaw: -0.44, spineYaw: -0.36, spinePitch: 0.06, headYaw: 0.34, rArmPitch: 1.72, rArmOut: 0.86, rElbow: 0.42, swordPitch: 1.20, swordRoll: 0, swordReverse: 0.45, swordSpin: PI, swordToss: 0.14, lArmPitch: 0.42, lArmOut: 0.38, lElbow: 0.70 } },
            { t: 0.56, pose: { bodySpinYaw: -TAU, pelvisY: 0.89, pelvisYaw: -0.28, spineYaw: -0.18, rArmPitch: 1.12, rArmOut: 0.52, rElbow: 0.66, swordPitch: 1.08, swordReverse: 0, swordSpin: TAU, swordToss: 0 } },
            { t: 1.0, pose: rec({ bodySpinYaw: -TAU, swordSpin: TAU }) },
        ],
    }),

    // 7/24 — Estocada Espiral (Tsuki Deep Lunge Corkscrew Thrust)
    compileMoveClip({
        id: 'k07_tsuki_spiral',
        name: '7/24 • Estocada Espiral (Tsuki)',
        duration: 0.58,
        cancelStart: 0.30,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.13, 0.36, 0xe0f2fe, 0.92]],
        swingEvents: [0.14],
        glintWindows: [[0.07, 0.16]],
        dustEvents: [0.15],
        rootMotion: [{ t0: 0.11, t1: 0.31, forward: 7.4, right: 0 }],
        hitEvents: [{ t: 0.22, damage: 33, strength: 1.32, spinTorque: 0.25, verticalImpulse: 0, hitstop: 0.044, shake: 0.13, dirBiasX: 0, dirBiasZ: 1.0 }],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.78, pelvisYaw: -0.78, spineYaw: -0.52, chestYaw: -0.24, spinePitch: 0.18, headYaw: 0.70, headPitch: -0.12, rArmPitch: -0.24, rArmOut: 0.26, rElbow: 1.62, rWristRoll: 0, swordPitch: 0.20, swordSpin: 0, lArmPitch: 1.24, lArmOut: 0.18, lElbow: 0.62, lHipPitch: 0.48, lKnee: 0.66, rHipPitch: -0.54, rKnee: 0.70 } },
            { t: 0.13, pose: { pelvisY: 0.74, pelvisYaw: -0.88, spineYaw: -0.58, rArmPitch: -0.34, rArmOut: 0.22, rElbow: 1.72, swordPitch: 0.12, rHipPitch: -0.62, rKnee: 0.78, lHipPitch: 0.56, lKnee: 0.72 } },
            { t: 0.27, ease: 'whip', pose: { pelvisY: 0.73, bodyLeanPitch: 0.24, pelvisYaw: 0.48, spineYaw: 0.36, chestYaw: 0.22, spinePitch: 0.24, headYaw: -0.44, headPitch: -0.26, rArmPitch: 1.56, rArmOut: -0.04, rElbow: 0.06, rWristRoll: TAU, swordPitch: 0.06, lArmPitch: -0.94, lArmOut: 0.58, lElbow: 0.18, rHipPitch: 0.88, rKnee: 0.82, lHipPitch: -0.76, lKnee: 0.24 } },
            { t: 0.48, pose: { pelvisY: 0.85, bodyLeanPitch: 0.06, pelvisYaw: 0.22, spineYaw: 0.14, rArmPitch: 0.92, rArmOut: 0.34, rElbow: 0.58, rWristRoll: TAU, swordPitch: 0.96 } },
            { t: 1.0, pose: rec({ rWristRoll: TAU }) },
        ],
    }),

    // 8/24 — Corte de Recuo Lateral (Graceful Evade & Backhand Counter-Slice!)
    compileMoveClip({
        id: 'k08_fadeaway_slice',
        name: '8/24 • Recuo Cortante',
        duration: 0.56,
        cancelStart: 0.28,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.11, 0.34, 0x38bdf8, 1.06]],
        swingEvents: [0.12],
        dustEvents: [0.12, 0.30],
        rootMotion: [{ t0: 0.06, t1: 0.30, forward: -2.6, right: 4.4 }],
        hitEvents: [{ t: 0.21, damage: 24, strength: 0.95, spinTorque: -1.15, verticalImpulse: 0.15, hitstop: 0.032, shake: 0.08, dirBiasX: -0.75, dirBiasZ: 0.55 }],
        keyframes: [
            { t: 0.0, pose: { bodyLeanRoll: 0.16, pelvisY: 0.82, pelvisYaw: 0.46, spineYaw: 0.44, spinePitch: 0.16, headYaw: -0.38, rArmPitch: 1.15, rArmOut: -0.82, rElbow: 0.52, swordPitch: 0.44, swordRoll: -1.2, lArmPitch: 0.55, lArmOut: 0.38, lElbow: 0.72, lHipPitch: 0.38, lKnee: 0.52, rHipPitch: -0.28, rKnee: 0.46 } },
            { t: 0.26, ease: 'whip', pose: { bodyLeanRoll: -0.18, pelvisY: 0.86, pelvisYaw: -0.68, spineYaw: -0.62, chestYaw: -0.34, spinePitch: 0.08, headYaw: 0.58, rArmPitch: 1.28, rArmOut: 1.32, rElbow: 0.14, rWristPitch: -0.12, swordPitch: 0.22, swordRoll: -1.35, lArmPitch: 0.86, lArmOut: -0.18, lElbow: 0.88, rHipPitch: -0.32, rHipOut: 0.44, rKnee: 0.42, lHipPitch: 0.44, lKnee: 0.38 } },
            { t: 0.48, pose: { bodyLeanRoll: 0, pelvisY: 0.88, pelvisYaw: -0.38, spineYaw: -0.26, rArmPitch: 0.65, rArmOut: 0.78, rElbow: 0.36, swordPitch: 0.86 } },
            { t: 1.0, pose: rec() },
        ],
    }),

    // 9/24 — Gancho Celeste (Low-to-Sky Vertical Uppercut + Overhead Twirl)
    compileMoveClip({
        id: 'k09_sky_uppercut',
        name: '9/24 • Gancho Celeste',
        duration: 0.60,
        cancelStart: 0.31,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.13, 0.36, 0x38bdf8, 1.18], [0.38, 0.52, 0xbae6fd, 0.48]],
        swingEvents: [0.14],
        flourishEvents: [0.38],
        glintWindows: [[0.38, 0.48]],
        dustEvents: [0.16],
        rootMotion: [{ t0: 0.11, t1: 0.31, forward: 4.5, right: 0 }],
        hitEvents: [{ t: 0.22, damage: 29, strength: 1.16, spinTorque: -0.2, verticalImpulse: 1.25, hitstop: 0.042, shake: 0.11, dirBiasX: 0, dirBiasZ: 0.55 }],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.70, pelvisYaw: -0.32, spineYaw: -0.28, spinePitch: 0.40, headPitch: -0.28, headYaw: 0.25, rArmPitch: -0.44, rArmOut: 0.38, rElbow: 0.16, swordPitch: 0.48, swordSpin: 0, lArmPitch: 0.64, lArmOut: 0.36, lElbow: 0.76, rHipPitch: 0.48, rKnee: 0.84, lHipPitch: -0.26, lKnee: 0.68 } },
            { t: 0.28, ease: 'whip', pose: { hopY: 0.28, pelvisY: 0.98, pelvisYaw: 0.24, spineYaw: 0.22, spinePitch: -0.18, chestPitch: -0.12, headPitch: -0.28, headYaw: -0.18, rArmPitch: 2.88, rArmOut: 0.22, rElbow: 0.12, rWristPitch: -0.24, swordPitch: 0.22, lArmPitch: -0.46, lArmOut: 0.56, lElbow: 0.42, rHipPitch: -0.16, rKnee: 0.14, lHipPitch: 0.32, lKnee: 0.42 } },
            { t: 0.50, pose: { hopY: 0, pelvisY: 0.89, pelvisYaw: 0.14, spineYaw: 0.10, spinePitch: 0.04, rArmPitch: 2.12, rArmOut: 0.52, rElbow: 0.44, swordPitch: 0.88, swordSpin: TAU, swordToss: 0.05 } },
            { t: 1.0, pose: rec({ swordSpin: TAU }) },
        ],
    }),

    // 10/24 — Kabutowari (Athletic Hop Overhead Downward Cleave)
    compileMoveClip({
        id: 'k10_hop_cleave',
        name: '10/24 • Salto Kabutowari',
        duration: 0.68,
        cancelStart: 0.40,
        blendIn: 0.09,
        trailColor: 0x0ea5e9,
        trailWindows: [[0.19, 0.42, 0x38bdf8, 1.35]],
        swingEvents: [0.22],
        glintWindows: [[0.14, 0.24]],
        dustEvents: [0.05, 0.38],
        rootMotion: [{ t0: 0.06, t1: 0.38, forward: 5.5, right: 0 }],
        hitEvents: [{ t: 0.34, damage: 36, strength: 1.42, spinTorque: 0, verticalImpulse: -1.45, hitstop: 0.05, shake: 0.16, dirBiasX: 0, dirBiasZ: 0.7 }],
        keyframes: [
            { t: 0.0, pose: { hopY: 0, pelvisY: 0.78, spinePitch: 0.20, rArmPitch: 2.25, rArmOut: 0.30, rElbow: 0.72, swordPitch: 0.82, lArmPitch: 0.86, lArmOut: 0.30, lElbow: 0.82, lHipPitch: 0.45, lKnee: 0.72, rHipPitch: 0.32, rKnee: 0.68 } },
            { t: 0.21, pose: { hopY: 0.78, pelvisY: 0.94, spinePitch: -0.24, chestPitch: -0.18, headPitch: 0.22, rArmPitch: 3.22, rArmOut: 0.22, rElbow: 0.90, rWristPitch: -0.35, swordPitch: 0.60, lArmPitch: 1.88, lArmOut: 0.48, lElbow: 0.62, lHipPitch: 0.75, lKnee: 1.15, rHipPitch: -0.35, rKnee: 0.92 } },
            { t: 0.39, ease: 'easeInExpo', pose: { hopY: 0, pelvisY: 0.65, bodyLeanPitch: 0.22, spinePitch: 0.42, headPitch: -0.24, rArmPitch: 0.46, rArmOut: -0.08, rElbow: 0.16, rWristPitch: 0.44, swordPitch: 0.72, lArmPitch: -0.68, lArmOut: 0.62, lElbow: 0.34, rHipPitch: 0.78, rKnee: 0.96, lHipPitch: -0.58, lKnee: 0.72 } },
            { t: 0.56, pose: { hopY: 0, pelvisY: 0.72, bodyLeanPitch: 0.08, spinePitch: 0.26, rArmPitch: 0.40, rArmOut: 0.16, rElbow: 0.28, swordPitch: 0.92 } },
            { t: 1.0, pose: rec() },
        ],
    }),

    // 11/24 — Varredura Rente ao Chão (Low Flowing Ground-Skimming Crescent)
    compileMoveClip({
        id: 'k11_low_sweep',
        name: '11/24 • Varredura Rente',
        duration: 0.58,
        cancelStart: 0.30,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.11, 0.36, 0x38bdf8, 1.18]],
        swingEvents: [0.13],
        dustEvents: [0.15, 0.28],
        rootMotion: [{ t0: 0.10, t1: 0.32, forward: 5.0, right: -0.6 }],
        hitEvents: [{ t: 0.23, damage: 27, strength: 1.08, spinTorque: 1.25, verticalImpulse: 0.35, hitstop: 0.036, shake: 0.10, dirBiasX: 0.72, dirBiasZ: 0.65 }],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.63, pelvisYaw: -0.76, spineYaw: -0.62, chestYaw: -0.35, spinePitch: 0.38, headYaw: 0.68, headPitch: -0.22, rArmPitch: 0.30, rArmOut: 1.32, rElbow: 0.22, swordPitch: 0.24, swordRoll: 1.42, lArmPitch: 0.34, lArmOut: 0.45, lElbow: 0.24, lHipPitch: 0.72, lKnee: 0.98, rHipPitch: -0.58, rKnee: 0.88 } },
            { t: 0.29, ease: 'whip', pose: { pelvisY: 0.65, pelvisYaw: 0.78, spineYaw: 0.68, chestYaw: 0.38, spinePitch: 0.34, headYaw: -0.68, headPitch: -0.18, rArmPitch: 0.72, rArmOut: -1.08, rElbow: 0.16, swordPitch: 0.18, swordRoll: 1.35, lArmPitch: -0.52, lArmOut: 0.82, lElbow: 0.28, rHipPitch: 0.78, rKnee: 0.92, lHipPitch: -0.62, lKnee: 0.72 } },
            { t: 0.52, pose: { pelvisY: 0.85, pelvisYaw: 0.36, spineYaw: 0.24, rArmPitch: 0.88, rArmOut: -0.46, rElbow: 0.52, swordPitch: 0.85 } },
            { t: 1.0, pose: rec() },
        ],
    }),

    // 12/24 — Oito Fluido (Infinity Figure-8 Continuous Double-Hit Weave!)
    compileMoveClip({
        id: 'k12_figure_eight',
        name: '12/24 • Oito Fluido (2 Hits)',
        duration: 0.72,
        cancelStart: 0.46,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.08, 0.54, 0x38bdf8, 1.1]],
        swingEvents: [0.09, 0.32],
        glintWindows: [[0.24, 0.34]],
        dustEvents: [0.14, 0.36],
        rootMotion: [
            { t0: 0.08, t1: 0.26, forward: 3.4, right: 0.5 },
            { t0: 0.28, t1: 0.48, forward: 3.8, right: -0.5 },
        ],
        hitEvents: [
            { t: 0.18, damage: 18, strength: 0.76, spinTorque: -0.85, verticalImpulse: 0.18, hitstop: 0.026, shake: 0.06, dirBiasX: -0.55, dirBiasZ: 0.65 },
            { t: 0.39, damage: 22, strength: 0.92, spinTorque: 0.95, verticalImpulse: -0.22, hitstop: 0.034, shake: 0.09, dirBiasX: 0.55, dirBiasZ: 0.72 },
        ],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.86, pelvisYaw: 0.44, spineYaw: 0.42, spinePitch: 0.14, rArmPitch: 0.78, rArmOut: -0.82, rElbow: 0.44, rWristRoll: -0.4, swordPitch: 0.46, swordSpin: 0, lArmPitch: 0.24, lArmOut: 0.44, lElbow: 0.72 } },
            { t: 0.22, ease: 'whip', pose: { pelvisY: 0.92, pelvisYaw: -0.48, spineYaw: -0.46, chestYaw: -0.28, spinePitch: 0.05, headYaw: 0.36, rArmPitch: 2.05, rArmOut: 0.98, rElbow: 0.24, rWristRoll: 0.9, swordPitch: 0.36, swordSpin: PI * 0.5 } },
            { t: 0.31, pose: { pelvisY: 0.90, pelvisYaw: -0.56, spineYaw: -0.52, rArmPitch: 2.28, rArmOut: 0.74, rElbow: 0.42, rWristRoll: PI, swordPitch: 0.44, swordSpin: PI } },
            { t: 0.48, ease: 'whip', pose: { pelvisY: 0.83, pelvisYaw: 0.56, spineYaw: 0.54, chestYaw: 0.32, spinePitch: 0.22, headYaw: -0.42, rArmPitch: 0.66, rArmOut: -0.96, rElbow: 0.22, rWristRoll: TAU, swordPitch: 0.38, swordSpin: TAU, lArmPitch: -0.48, lArmOut: 0.68, lElbow: 0.40 } },
            { t: 0.68, pose: { pelvisY: 0.90, pelvisYaw: 0.22, spineYaw: 0.14, rArmPitch: 0.68, rArmOut: -0.25, rElbow: 0.52, rWristRoll: TAU, swordPitch: 0.98, swordSpin: TAU } },
            { t: 1.0, pose: rec({ rWristRoll: TAU, swordSpin: TAU }) },
        ],
    }),

    // 13/24 — Passo Lateral + Corte Cruzado (Sidestep Right -> Upward Left-Cross Draw + Chiburi!)
    compileMoveClip({
        id: 'k13_sidestep_cross',
        name: '13/24 • Passo Lateral Cruzado',
        duration: 0.60,
        cancelStart: 0.31,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.14, 0.36, 0x38bdf8, 1.18]],
        swingEvents: [0.15],
        flourishEvents: [0.42],
        glintWindows: [[0.06, 0.15]],
        dustEvents: [0.11, 0.28],
        rootMotion: [
            { t0: 0.04, t1: 0.18, forward: 2.2, right: 4.5 },
            { t0: 0.18, t1: 0.34, forward: 5.0, right: -3.2 },
        ],
        hitEvents: [{ t: 0.25, damage: 30, strength: 1.15, spinTorque: 1.1, verticalImpulse: 0.42, hitstop: 0.04, shake: 0.11, dirBiasX: 0.55, dirBiasZ: 0.78 }],
        keyframes: [
            { t: 0.0, pose: { bodyLeanRoll: 0.22, pelvisY: 0.79, pelvisYaw: -0.80, spineYaw: -0.68, spinePitch: 0.22, headYaw: 0.72, rArmPitch: 0.20, rArmOut: 1.02, rElbow: 0.72, swordPitch: 0.68, swordRoll: 0.65, swordSpin: 0, lArmPitch: 0.94, lArmOut: -0.22, lElbow: 0.95, rHipPitch: -0.28, rHipOut: 0.50, rKnee: 0.64, lHipPitch: 0.32, lHipOut: 0.28, lKnee: 0.58 } },
            { t: 0.30, ease: 'whip', pose: { bodyLeanRoll: -0.18, pelvisY: 0.90, pelvisYaw: 0.72, spineYaw: 0.62, chestYaw: 0.38, spinePitch: 0.08, headYaw: -0.65, rArmPitch: 2.18, rArmOut: -0.82, rElbow: 0.18, rWristPitch: -0.18, swordPitch: 0.28, swordRoll: -0.65, lArmPitch: -0.62, lArmOut: 0.85, lElbow: 0.32, lHipPitch: 0.52, lKnee: 0.42, rHipPitch: -0.38, rKnee: 0.28 } },
            { t: 0.52, pose: { bodyLeanRoll: 0, pelvisY: 0.90, pelvisYaw: 0.28, spineYaw: 0.18, rArmPitch: 1.38, rArmOut: 0.42, rElbow: 0.44, swordPitch: 0.95, swordRoll: 0.2, swordSpin: TAU } },
            { t: 1.0, pose: rec({ swordSpin: TAU }) },
        ],
    }),

    // 14/24 — Meia-Lua Aérea (Agile Airborne +360° Angled Crescent!)
    compileMoveClip({
        id: 'k14_aerial_crescent',
        name: '14/24 • Meia-Lua Aérea 360°',
        duration: 0.68,
        cancelStart: 0.40,
        blendIn: 0.09,
        trailColor: 0x22d3ee,
        trailWindows: [[0.14, 0.44, 0x22d3ee, 1.32]],
        swingEvents: [0.16],
        dustEvents: [0.08, 0.42],
        rootMotion: [{ t0: 0.08, t1: 0.40, forward: 5.8, right: -0.5 }],
        hitEvents: [{ t: 0.28, damage: 32, strength: 1.24, spinTorque: 1.45, verticalImpulse: 0.48, hitstop: 0.044, shake: 0.13, dirBiasX: 0.65, dirBiasZ: 0.7 }],
        keyframes: [
            { t: 0.0, pose: { bodySpinYaw: 0, hopY: 0, pelvisY: 0.74, pelvisYaw: -0.52, spineYaw: -0.46, spinePitch: 0.24, rArmPitch: 0.95, rArmOut: 1.12, rElbow: 0.45, swordPitch: 0.42, swordRoll: 1.1, lHipPitch: 0.55, lKnee: 0.80, rHipPitch: -0.35, rKnee: 0.72 } },
            { t: 0.24, pose: { bodySpinYaw: PI * 1.12, hopY: 0.58, bodyLeanPitch: 0.10, bodyLeanRoll: -0.18, pelvisY: 0.92, rArmPitch: 1.92, rArmOut: 1.36, rElbow: 0.12, swordPitch: 0.18, swordRoll: 1.35, lArmPitch: 0.52, lArmOut: 0.88, lElbow: 0.42, lHipPitch: 0.56, lKnee: 0.94, rHipPitch: -0.30, rKnee: 0.78 } },
            { t: 0.43, ease: 'whip', pose: { bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.16, bodyLeanRoll: 0, pelvisY: 0.76, pelvisYaw: 0.58, spineYaw: 0.52, headYaw: -0.52, rArmPitch: 0.74, rArmOut: -0.96, rElbow: 0.22, swordPitch: 0.34, swordRoll: 0.95, lArmPitch: -0.58, lArmOut: 0.76, lElbow: 0.36, rHipPitch: 0.64, rKnee: 0.72, lHipPitch: -0.48, lKnee: 0.46 } },
            { t: 0.64, pose: { bodySpinYaw: TAU, hopY: 0, pelvisY: 0.88, pelvisYaw: 0.24, rArmPitch: 0.65, rArmOut: -0.48, rElbow: 0.40, swordPitch: 0.85 } },
            { t: 1.0, pose: rec({ bodySpinYaw: TAU }) },
        ],
    }),

    // 15/24 — Duplo Corte em X (Crisp Twin X-Cross Slash — 2 Hits!)
    compileMoveClip({
        id: 'k15_twin_x_slash',
        name: '15/24 • Duplo Corte em X (2 Hits)',
        duration: 0.70,
        cancelStart: 0.46,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.10, 0.52, 0x38bdf8, 1.18]],
        swingEvents: [0.11, 0.33],
        glintWindows: [[0.24, 0.33]],
        dustEvents: [0.14, 0.35],
        rootMotion: [
            { t0: 0.08, t1: 0.26, forward: 3.8, right: -0.4 },
            { t0: 0.28, t1: 0.48, forward: 4.2, right: 0.4 },
        ],
        hitEvents: [
            { t: 0.19, damage: 20, strength: 0.86, spinTorque: 0.95, verticalImpulse: -0.35, hitstop: 0.028, shake: 0.07, dirBiasX: 0.55, dirBiasZ: 0.75 },
            { t: 0.40, damage: 24, strength: 1.02, spinTorque: -0.95, verticalImpulse: -0.35, hitstop: 0.036, shake: 0.10, dirBiasX: -0.55, dirBiasZ: 0.75 },
        ],
        keyframes: [
            // First leg of X: High-Right -> Low-Left
            { t: 0.0, pose: { pelvisY: 0.88, pelvisYaw: -0.54, spineYaw: -0.48, rArmPitch: 2.35, rArmOut: 0.92, rElbow: 0.46, swordPitch: 0.65, swordRoll: 0.3, lArmPitch: 0.75, lArmOut: 0.28, lElbow: 0.88 } },
            { t: 0.22, ease: 'whip', pose: { pelvisY: 0.80, pelvisYaw: 0.52, spineYaw: 0.50, spinePitch: 0.24, rArmPitch: 0.52, rArmOut: -0.92, rElbow: 0.20, swordPitch: 0.35, swordRoll: -0.4, lArmPitch: -0.42, lArmOut: 0.64, lElbow: 0.42 } },
            // Loops seamlessly up-left for second leg of X!
            { t: 0.32, pose: { pelvisY: 0.88, pelvisYaw: 0.58, spineYaw: 0.54, spinePitch: 0.04, rArmPitch: 2.32, rArmOut: -0.78, rElbow: 0.54, swordPitch: 0.58, swordRoll: -0.8 } },
            // Second leg of X: High-Left -> Low-Right!
            { t: 0.48, ease: 'whip', pose: { pelvisY: 0.79, pelvisYaw: -0.56, spineYaw: -0.52, spinePitch: 0.24, headYaw: 0.48, rArmPitch: 0.50, rArmOut: 1.06, rElbow: 0.18, swordPitch: 0.34, swordRoll: 0.65, lArmPitch: 0.72, lArmOut: 0.20, lElbow: 0.92 } },
            { t: 0.68, pose: { pelvisY: 0.88, pelvisYaw: -0.34, spineYaw: -0.22, rArmPitch: 0.42, rArmOut: 0.68, rElbow: 0.36, swordPitch: 0.96 } },
            { t: 1.0, pose: rec() },
        ],
    }),

    // 16/24 — Estocada Deslizante Baixa (Ultra-Low Sliding Floor-Skim Thrust!)
    compileMoveClip({
        id: 'k16_low_slide_thrust',
        name: '16/24 • Estocada Deslizante',
        duration: 0.58,
        cancelStart: 0.31,
        blendIn: 0.09,
        trailColor: 0x22d3ee,
        trailWindows: [[0.12, 0.36, 0xe0f2fe, 0.96]],
        swingEvents: [0.13],
        dustEvents: [0.14, 0.24, 0.34],
        rootMotion: [{ t0: 0.10, t1: 0.34, forward: 8.2, right: 0 }],
        hitEvents: [{ t: 0.23, damage: 32, strength: 1.3, spinTorque: 0.3, verticalImpulse: 0.15, hitstop: 0.044, shake: 0.13, dirBiasX: 0, dirBiasZ: 1.0 }],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.66, bodyLeanPitch: 0.28, pelvisYaw: -0.68, spineYaw: -0.48, spinePitch: 0.32, headPitch: -0.34, headYaw: 0.58, rArmPitch: -0.42, rArmOut: 0.32, rElbow: 1.56, swordPitch: 0.18, lArmPitch: 1.15, lArmOut: 0.24, lElbow: 0.64, lHipPitch: 0.66, lKnee: 0.94, rHipPitch: -0.58, rKnee: 0.88 } },
            { t: 0.28, ease: 'whip', pose: { pelvisY: 0.58, bodyLeanPitch: 0.38, pelvisYaw: 0.42, spineYaw: 0.32, spinePitch: 0.34, headPitch: -0.44, headYaw: -0.38, rArmPitch: 1.32, rArmOut: -0.04, rElbow: 0.06, swordPitch: 0.08, lArmPitch: -0.98, lArmOut: 0.68, lElbow: 0.16, rHipPitch: 0.96, rKnee: 1.04, lHipPitch: -0.84, lKnee: 0.42 } },
            { t: 0.50, pose: { pelvisY: 0.80, bodyLeanPitch: 0.10, pelvisYaw: 0.16, spinePitch: 0.16, rArmPitch: 0.82, rArmOut: 0.32, rElbow: 0.52, swordPitch: 0.92 } },
            { t: 1.0, pose: rec() },
        ],
    }),

    // 17/24 — Floreio Giratório 360° (In-Hand Katana Spin -> Whipping Backhand Cut!)
    compileMoveClip({
        id: 'k17_twirl_whip',
        name: '17/24 • Floreio Giratório 360°',
        duration: 0.64,
        cancelStart: 0.36,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.06, 0.22, 0xbae6fd, 0.52], [0.22, 0.44, 0x38bdf8, 1.24]],
        swingEvents: [0.23],
        flourishEvents: [0.06],
        glintWindows: [[0.08, 0.20]],
        dustEvents: [0.24],
        rootMotion: [{ t0: 0.16, t1: 0.38, forward: 5.4, right: 0.5 }],
        hitEvents: [{ t: 0.31, damage: 31, strength: 1.18, spinTorque: -1.25, verticalImpulse: 0.35, hitstop: 0.04, shake: 0.11, dirBiasX: -0.65, dirBiasZ: 0.72 }],
        keyframes: [
            // Twirls katana 360° fluidly while stepping in!
            { t: 0.0, pose: { pelvisY: 0.88, pelvisYaw: 0.42, spineYaw: 0.38, rArmPitch: 0.92, rArmOut: -0.64, rElbow: 0.56, swordPitch: 0.82, swordSpin: 0, swordToss: 0.03 } },
            { t: 0.20, pose: { pelvisY: 0.82, pelvisYaw: 0.64, spineYaw: 0.58, spinePitch: 0.18, headYaw: -0.52, rArmPitch: 0.78, rArmOut: -0.94, rElbow: 0.44, swordPitch: 0.44, swordSpin: TAU, swordToss: 0 } },
            // Releases accumulated twirl into blistering backhand slash!
            { t: 0.38, ease: 'whip', pose: { pelvisY: 0.92, pelvisYaw: -0.66, spineYaw: -0.60, chestYaw: -0.36, spinePitch: 0.04, headYaw: 0.58, rArmPitch: 1.88, rArmOut: 1.28, rElbow: 0.14, rWristRoll: 0.65, swordPitch: 0.22, swordSpin: TAU, lArmPitch: 0.84, lArmOut: -0.18, lElbow: 0.94, lHipPitch: 0.54, lKnee: 0.42, rHipPitch: -0.42, rKnee: 0.30 } },
            { t: 0.60, pose: { pelvisY: 0.90, pelvisYaw: -0.34, spineYaw: -0.22, rArmPitch: 1.15, rArmOut: 0.78, rElbow: 0.42, swordPitch: 0.92, swordSpin: TAU } },
            { t: 1.0, pose: rec({ swordSpin: TAU }) },
        ],
    }),

    // 18/24 — Corte Sombrio Invertido (Flank-Step Reverse-Grip Rising Arc)
    compileMoveClip({
        id: 'k18_shadow_reverse',
        name: '18/24 • Corte Sombrio Invertido',
        duration: 0.58,
        cancelStart: 0.30,
        blendIn: 0.09,
        trailColor: 0x22d3ee,
        trailWindows: [[0.13, 0.36, 0x22d3ee, 1.15]],
        swingEvents: [0.14],
        flourishEvents: [0.04],
        glintWindows: [[0.03, 0.14]],
        dustEvents: [0.14],
        rootMotion: [{ t0: 0.08, t1: 0.32, forward: 4.8, right: -3.2 }],
        hitEvents: [{ t: 0.24, damage: 29, strength: 1.1, spinTorque: -0.95, verticalImpulse: 0.68, hitstop: 0.038, shake: 0.10, dirBiasX: -0.45, dirBiasZ: 0.75 }],
        keyframes: [
            { t: 0.0, pose: { bodyLeanRoll: -0.20, pelvisY: 0.74, pelvisYaw: 0.58, spineYaw: 0.52, spinePitch: 0.28, rArmPitch: 0.34, rArmOut: -0.82, rElbow: 0.72, swordPitch: 1.52, swordReverse: 1.0, swordSpin: 0, lHipPitch: 0.56, lKnee: 0.76, rHipPitch: -0.42, rKnee: 0.66 } },
            { t: 0.28, ease: 'whip', pose: { bodyLeanRoll: 0.12, hopY: 0.12, pelvisY: 0.94, pelvisYaw: -0.56, spineYaw: -0.50, chestYaw: -0.32, spinePitch: -0.06, headYaw: 0.48, rArmPitch: 2.42, rArmOut: 0.98, rElbow: 0.22, swordPitch: 1.52, swordRoll: 0.55, swordReverse: 1.0, lArmPitch: 0.58, lArmOut: 0.34, lElbow: 0.82 } },
            { t: 0.50, pose: { bodyLeanRoll: 0, hopY: 0, pelvisY: 0.90, pelvisYaw: -0.32, rArmPitch: 1.65, rArmOut: 0.68, rElbow: 0.45, swordPitch: 1.44, swordReverse: 1.0 } },
            { t: 1.0, pose: rec({ swordReverse: 0, swordSpin: TAU }) },
        ],
    }),

    // 19/24 — Espiral Ascendente Dupla (Rising +360° Corkscrew + Mid-Air Grip Flip — 2 Hits!)
    compileMoveClip({
        id: 'k19_double_spiral',
        name: '19/24 • Espiral Dupla (2 Hits)',
        duration: 0.76,
        cancelStart: 0.48,
        blendIn: 0.08,
        trailColor: 0x22d3ee,
        trailWindows: [[0.10, 0.52, 0x22d3ee, 1.32]],
        swingEvents: [0.12, 0.32],
        flourishEvents: [0.46],
        glintWindows: [[0.44, 0.56]],
        dustEvents: [0.12, 0.48],
        rootMotion: [{ t0: 0.10, t1: 0.46, forward: 5.2, right: 0.4 }],
        hitEvents: [
            { t: 0.22, damage: 22, strength: 0.95, spinTorque: 1.25, verticalImpulse: 0.65, hitstop: 0.028, shake: 0.09, dirBiasX: 0.5, dirBiasZ: 0.65 },
            { t: 0.39, damage: 26, strength: 1.15, spinTorque: 1.35, verticalImpulse: 0.85, hitstop: 0.038, shake: 0.12, dirBiasX: -0.4, dirBiasZ: 0.7 },
        ],
        keyframes: [
            { t: 0.0, pose: { bodySpinYaw: 0, hopY: 0, pelvisY: 0.74, pelvisYaw: -0.48, spinePitch: 0.24, rArmPitch: 0.78, rArmOut: 1.12, rElbow: 0.42, swordPitch: 1.48, swordReverse: 1.0, swordSpin: 0 } },
            { t: 0.24, pose: { bodySpinYaw: PI * 1.1, hopY: 0.42, pelvisY: 0.92, rArmPitch: 1.72, rArmOut: 1.36, rElbow: 0.16, swordPitch: 1.46, swordRoll: 1.15, swordReverse: 1.0 } },
            { t: 0.46, ease: 'whip', pose: { bodySpinYaw: TAU, hopY: 0.52, pelvisY: 0.96, spinePitch: -0.14, rArmPitch: 2.68, rArmOut: 0.52, rElbow: 0.18, swordPitch: 0.34, swordRoll: 0.2, swordReverse: 0.0, swordSpin: TAU, swordToss: 0.08 } },
            { t: 0.66, pose: { bodySpinYaw: TAU, hopY: 0, pelvisY: 0.84, pelvisYaw: -0.22, spinePitch: 0.12, rArmPitch: 1.85, rArmOut: 0.54, rElbow: 0.44, swordPitch: 0.88, swordReverse: 0, swordSpin: TAU, swordToss: 0 } },
            { t: 1.0, pose: rec({ bodySpinYaw: TAU, swordSpin: TAU }) },
        ],
    }),

    // 20/24 — Queda da Andorinha (Airborne Diving Diagonal Kesa Cleave!)
    compileMoveClip({
        id: 'k20_diving_kesa',
        name: '20/24 • Queda da Andorinha',
        duration: 0.60,
        cancelStart: 0.33,
        blendIn: 0.08,
        trailColor: 0x0ea5e9,
        trailWindows: [[0.14, 0.38, 0x0ea5e9, 1.34]],
        swingEvents: [0.16],
        dustEvents: [0.34],
        rootMotion: [{ t0: 0.06, t1: 0.34, forward: 6.0, right: -0.5 }],
        hitEvents: [{ t: 0.27, damage: 34, strength: 1.35, spinTorque: 1.05, verticalImpulse: -1.1, hitstop: 0.046, shake: 0.15, dirBiasX: 0.45, dirBiasZ: 0.78 }],
        keyframes: [
            { t: 0.0, pose: { hopY: 0.44, pelvisY: 0.94, pelvisYaw: -0.58, spineYaw: -0.48, spinePitch: -0.18, rArmPitch: 2.95, rArmOut: 0.82, rElbow: 0.64, swordPitch: 0.65, lArmPitch: 1.55, lArmOut: 0.42, lElbow: 0.65, lHipPitch: 0.64, lKnee: 0.98, rHipPitch: -0.32, rKnee: 0.78 } },
            { t: 0.31, ease: 'easeInExpo', pose: { hopY: 0, pelvisY: 0.68, bodyLeanPitch: 0.22, pelvisYaw: 0.62, spineYaw: 0.56, chestYaw: 0.36, spinePitch: 0.36, headYaw: -0.52, rArmPitch: 0.42, rArmOut: -0.96, rElbow: 0.16, swordPitch: 0.42, lArmPitch: -0.64, lArmOut: 0.74, lElbow: 0.32, rHipPitch: 0.76, rKnee: 0.90, lHipPitch: -0.56, lKnee: 0.62 } },
            { t: 0.54, pose: { hopY: 0, pelvisY: 0.76, bodyLeanPitch: 0.08, pelvisYaw: 0.48, spineYaw: 0.38, rArmPitch: 0.42, rArmOut: -0.86, rElbow: 0.28, swordPitch: 0.62 } },
            { t: 1.0, pose: rec() },
        ],
    }),

    // 21/24 — Tsubame-Gaeshi (Legendary Swallow Reversal — Instant Down + Up Twin Flash!)
    compileMoveClip({
        id: 'k21_tsubame_gaeshi',
        name: '21/24 • Tsubame-Gaeshi (2 Hits)',
        duration: 0.68,
        cancelStart: 0.44,
        blendIn: 0.08,
        trailColor: 0x38bdf8,
        trailWindows: [[0.08, 0.48, 0x38bdf8, 1.26]],
        swingEvents: [0.09, 0.27],
        glintWindows: [[0.20, 0.28]],
        dustEvents: [0.12, 0.30],
        rootMotion: [
            { t0: 0.06, t1: 0.24, forward: 4.2, right: 0 },
            { t0: 0.24, t1: 0.44, forward: 3.4, right: 0.4 },
        ],
        hitEvents: [
            { t: 0.17, damage: 22, strength: 0.92, spinTorque: 0.8, verticalImpulse: -0.65, hitstop: 0.026, shake: 0.08, dirBiasX: 0.35, dirBiasZ: 0.75 },
            { t: 0.35, damage: 28, strength: 1.18, spinTorque: -0.85, verticalImpulse: 0.95, hitstop: 0.04, shake: 0.12, dirBiasX: -0.35, dirBiasZ: 0.75 },
        ],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.88, pelvisYaw: -0.44, spineYaw: -0.40, rArmPitch: 2.52, rArmOut: 0.72, rElbow: 0.46, swordPitch: 0.58, swordSpin: 0 } },
            // Beat 1: Blistering downward diagonal cut
            { t: 0.21, ease: 'whip', pose: { pelvisY: 0.74, pelvisYaw: 0.52, spineYaw: 0.48, spinePitch: 0.30, rArmPitch: 0.36, rArmOut: -0.86, rElbow: 0.16, swordPitch: 0.36 } },
            // Beat 2: Instant swallow reversal back along the exact inverse arc!
            { t: 0.41, ease: 'whip', pose: { hopY: 0.14, pelvisY: 0.96, pelvisYaw: -0.54, spineYaw: -0.50, chestYaw: -0.32, spinePitch: -0.10, headYaw: 0.46, rArmPitch: 2.56, rArmOut: 0.94, rElbow: 0.14, rWristRoll: 0.52, swordPitch: 0.28, lArmPitch: 0.68, lArmOut: 0.32, lElbow: 0.78 } },
            { t: 0.62, pose: { hopY: 0, pelvisY: 0.90, pelvisYaw: -0.32, spineYaw: -0.22, rArmPitch: 1.72, rArmOut: 0.72, rElbow: 0.40, swordPitch: 0.94, swordSpin: TAU } },
            { t: 1.0, pose: rec({ swordSpin: TAU }) },
        ],
    }),

    // 22/24 — Dança Lateral em Arco (Graceful S-Curve Side-Weave Horizontal Slash)
    compileMoveClip({
        id: 'k22_side_weave_arc',
        name: '22/24 • Dança Lateral em Arco',
        duration: 0.58,
        cancelStart: 0.30,
        blendIn: 0.09,
        trailColor: 0x38bdf8,
        trailWindows: [[0.11, 0.36, 0x38bdf8, 1.2]],
        swingEvents: [0.13],
        dustEvents: [0.10, 0.28],
        rootMotion: [
            { t0: 0.04, t1: 0.18, forward: 2.5, right: -4.2 },
            { t0: 0.18, t1: 0.34, forward: 4.8, right: 3.4 },
        ],
        hitEvents: [{ t: 0.24, damage: 29, strength: 1.12, spinTorque: -1.35, verticalImpulse: 0.12, hitstop: 0.038, shake: 0.10, dirBiasX: -0.78, dirBiasZ: 0.62 }],
        keyframes: [
            { t: 0.0, pose: { bodyLeanRoll: -0.24, pelvisY: 0.80, pelvisYaw: 0.72, spineYaw: 0.64, spinePitch: 0.20, headYaw: -0.64, rArmPitch: 1.24, rArmOut: -1.04, rElbow: 0.48, swordPitch: 0.38, swordRoll: -1.32, lHipPitch: 0.48, lHipOut: 0.38, lKnee: 0.62, rHipPitch: -0.32, rKnee: 0.52 } },
            { t: 0.30, ease: 'whip', pose: { bodyLeanRoll: 0.22, pelvisY: 0.86, pelvisYaw: -0.76, spineYaw: -0.68, chestYaw: -0.40, spinePitch: 0.12, headYaw: 0.68, rArmPitch: 1.38, rArmOut: 1.42, rElbow: 0.12, swordPitch: 0.18, swordRoll: -1.42, lArmPitch: 0.82, lArmOut: -0.22, lElbow: 0.94, rHipPitch: 0.48, rHipOut: 0.34, rKnee: 0.48, lHipPitch: -0.36, lKnee: 0.34 } },
            { t: 0.52, pose: { bodyLeanRoll: 0, pelvisY: 0.90, pelvisYaw: -0.38, spineYaw: -0.24, rArmPitch: 0.92, rArmOut: 0.88, rElbow: 0.38, swordPitch: 0.84 } },
            { t: 1.0, pose: rec() },
        ],
    }),

    // 23/24 — Giro Relâmpago 540° (Blistering Double-Hit High-Speed Whirlwind!)
    compileMoveClip({
        id: 'k23_whirlwind_540',
        name: '23/24 • Giro Relâmpago (2 Hits)',
        duration: 0.76,
        cancelStart: 0.48,
        blendIn: 0.08,
        trailColor: 0xfbbf24,
        trailWindows: [[0.10, 0.52, 0xfbbf24, 1.38]],
        swingEvents: [0.12, 0.34],
        dustEvents: [0.12, 0.32, 0.48],
        rootMotion: [{ t0: 0.08, t1: 0.48, forward: 6.4, right: 0 }],
        hitEvents: [
            { t: 0.22, damage: 24, strength: 1.02, spinTorque: 1.45, verticalImpulse: 0.2, hitstop: 0.028, shake: 0.10, dirBiasX: 0.7, dirBiasZ: 0.65 },
            { t: 0.42, damage: 30, strength: 1.24, spinTorque: 1.55, verticalImpulse: 0.35, hitstop: 0.04, shake: 0.13, dirBiasX: 0.75, dirBiasZ: 0.7 },
        ],
        keyframes: [
            { t: 0.0, pose: { bodySpinYaw: 0, hopY: 0, pelvisY: 0.78, pelvisYaw: -0.58, spineYaw: -0.52, spinePitch: 0.22, rArmPitch: 1.32, rArmOut: 1.28, rElbow: 0.34, swordPitch: 0.28, swordRoll: 1.38 } },
            { t: 0.24, pose: { bodySpinYaw: PI * 1.45, hopY: 0.24, bodyLeanPitch: 0.14, pelvisY: 0.88, rArmPitch: 1.52, rArmOut: 1.42, rElbow: 0.12, swordPitch: 0.16, swordRoll: 1.48, lArmPitch: 0.42, lArmOut: 0.88, lElbow: 0.44 } },
            { t: 0.48, ease: 'whip', pose: { bodySpinYaw: TAU * 1.5, hopY: 0, bodyLeanPitch: 0.18, pelvisY: 0.76, pelvisYaw: 0.56, spineYaw: 0.50, rArmPitch: 1.08, rArmOut: -0.96, rElbow: 0.20, swordPitch: 0.28, swordRoll: 1.15 } },
            { t: 0.68, pose: { bodySpinYaw: TAU * 2, hopY: 0, bodyLeanPitch: 0.04, pelvisY: 0.88, pelvisYaw: -0.22, rArmPitch: 0.92, rArmOut: 0.68, rElbow: 0.42, swordPitch: 0.92 } },
            { t: 1.0, pose: rec({ bodySpinYaw: TAU * 2 }) },
        ],
    }),

    // 24/24 — Tornado Celeste + Floreio 720° (Grand Master Katana Finisher!)
    compileMoveClip({
        id: 'k24_grand_finisher',
        name: '24/24 • Tornado Final + Floreio 720°',
        duration: 1.02,
        cancelStart: 0.66,
        blendIn: 0.09,
        trailColor: 0xfbbf24,
        trailWindows: [
            [0.12, 0.48, 0xfbbf24, 1.52],
            [0.54, 0.86, 0x7dd3fc, 0.6],
        ],
        swingEvents: [0.14, 0.32],
        flourishEvents: [0.54, 0.72],
        glintWindows: [[0.56, 0.82]],
        dustEvents: [0.12, 0.44],
        rootMotion: [{ t0: 0.10, t1: 0.44, forward: 6.6, right: 0 }],
        hitEvents: [
            { t: 0.24, damage: 28, strength: 1.1, spinTorque: 1.3, verticalImpulse: 0.45, hitstop: 0.032, shake: 0.12, dirBiasX: 0.6, dirBiasZ: 0.65 },
            { t: 0.39, damage: 52, strength: 1.72, spinTorque: 1.75, verticalImpulse: 0.55, hitstop: 0.064, shake: 0.24, dirBiasX: 0.78, dirBiasZ: 0.88, shockwave: true },
        ],
        keyframes: [
            { t: 0.0, pose: { bodySpinYaw: 0, hopY: 0, pelvisY: 0.72, pelvisYaw: -0.66, spineYaw: -0.58, spinePitch: 0.26, headYaw: 0.55, rArmPitch: 1.25, rArmOut: 1.25, rElbow: 0.46, swordPitch: 0.34, swordRoll: 1.36, swordSpin: 0, swordToss: 0, lHipPitch: 0.55, lKnee: 0.78, rHipPitch: -0.42, rKnee: 0.68 } },
            { t: 0.24, pose: { bodySpinYaw: PI * 1.25, hopY: 0.62, bodyLeanPitch: 0.14, pelvisY: 0.90, pelvisYaw: 0.22, spineYaw: 0.32, spinePitch: 0.12, rArmPitch: 1.68, rArmOut: 1.44, rElbow: 0.10, swordPitch: 0.15, swordRoll: 1.48, lArmPitch: 0.45, lArmOut: 0.92, lElbow: 0.44, lHipPitch: 0.50, lKnee: 0.90, rHipPitch: -0.28, rKnee: 0.76 } },
            { t: 0.44, ease: 'whip', pose: { bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.18, pelvisY: 0.70, pelvisYaw: 0.66, spineYaw: 0.58, chestYaw: 0.38, spinePitch: 0.26, headYaw: -0.58, rArmPitch: 0.94, rArmOut: -1.06, rElbow: 0.18, swordPitch: 0.28, swordRoll: 1.15, lArmPitch: -0.68, lArmOut: 0.86, lElbow: 0.32, rHipPitch: 0.74, rKnee: 0.84, lHipPitch: -0.58, lKnee: 0.52 } },
            // Virtuoso 720° double katana spin + micro-toss catch!
            { t: 0.66, pose: { bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.02, pelvisY: 0.92, pelvisYaw: -0.28, spineYaw: -0.22, chestYaw: -0.14, spinePitch: 0.04, headYaw: 0.22, rArmPitch: 1.38, rArmOut: 0.84, rElbow: 0.38, rWristPitch: -0.15, swordPitch: 0.88, swordRoll: 0.12, swordSpin: TAU, swordToss: 0.13, lArmPitch: 0.34, lArmOut: 0.40, lElbow: 0.66 } },
            { t: 0.84, pose: { bodySpinYaw: TAU, pelvisY: 0.92, pelvisYaw: -0.24, spineYaw: -0.12, headYaw: 0.08, rArmPitch: 0.42, rArmOut: 0.46, rElbow: 0.42, swordPitch: 1.28, swordRoll: 0.10, swordSpin: TAU * 2, swordToss: 0 } },
            { t: 1.0, pose: rec({ bodySpinYaw: TAU, swordSpin: TAU * 2 }) },
        ],
    }),
];

/**
 * 3 Enhanced Multi-Stage Katana Specials (ESP 1, ESP 2, ESP 3).
 */
export const KATANA_SPECIALS = [
    // ESP 1 — Corte Relâmpago (Iaijutsu Flash Dash + Delayed Air-Slice!)
    compileMoveClip({
        id: 'special_1_flash_dash',
        name: 'ESP 1 • Corte Relâmpago',
        cooldown: 2.8,
        duration: 1.0,
        cancelStart: 0.78,
        blendIn: 0.09,
        isSpecial: true,
        specialIndex: 0,
        trailColor: 0x22d3ee,
        trailWindows: [
            [0.23, 0.48, 0x22d3ee, 1.8],
            [0.64, 0.84, 0xe0f2fe, 0.62],
        ],
        swingEvents: [0.24],
        flourishEvents: [0.09, 0.65],
        glintWindows: [[0.08, 0.25], [0.64, 0.78]],
        dustEvents: [0.24, 0.32, 0.42],
        rootMotion: [
            { t0: 0.22, t1: 0.40, forward: 16.5, right: 0 },
            { t0: 0.40, t1: 0.50, forward: 2.5, right: 0 },
        ],
        hitEvents: [
            { t: 0.31, damage: 44, strength: 1.45, spinTorque: 1.55, verticalImpulse: 0.15, hitstop: 0.055, shake: 0.2, dirBiasX: 0.8, dirBiasZ: 0.6, rangeBonus: 1.4 },
            { t: 0.66, damage: 36, strength: 1.3, spinTorque: -1.45, verticalImpulse: 0.48, hitstop: 0.045, shake: 0.16, dirBiasX: -0.7, dirBiasZ: 0.4, rangeBonus: 3.0 },
        ],
        keyframes: [
            { t: 0.0, pose: { pelvisY: 0.65, bodyLeanPitch: 0.24, pelvisYaw: 0.44, spineYaw: 0.48, spinePitch: 0.34, headPitch: -0.34, headYaw: -0.40, rArmPitch: 0.50, rArmOut: -0.78, rElbow: 1.25, swordPitch: 1.45, swordRoll: 1.48, swordSpin: 0, lArmPitch: 0.68, lArmOut: -0.32, lElbow: 1.35, lHipPitch: 0.72, lKnee: 0.98, rHipPitch: -0.62, rKnee: 0.82 } },
            { t: 0.22, pose: { pelvisY: 0.61, bodyLeanPitch: 0.32, pelvisYaw: 0.56, spineYaw: 0.58, spinePitch: 0.40, headPitch: -0.42, headYaw: -0.48, rArmPitch: 0.46, rArmOut: -0.88, rElbow: 1.38, swordPitch: 1.52, swordRoll: 1.52, lHipPitch: 0.78, lKnee: 1.05, rHipPitch: -0.68, rKnee: 0.88 } },
            { t: 0.38, ease: 'whip', pose: { pelvisY: 0.72, bodyLeanPitch: 0.34, pelvisYaw: -0.82, spineYaw: -0.74, chestYaw: -0.42, spinePitch: 0.28, headPitch: -0.32, headYaw: 0.75, rArmPitch: 1.15, rArmOut: 1.48, rElbow: 0.10, rWristPitch: -0.15, swordPitch: 0.14, swordRoll: 1.45, lArmPitch: -0.72, lArmOut: 0.78, lElbow: 0.32, rHipPitch: 0.82, rKnee: 0.88, lHipPitch: -0.75, lKnee: 0.42 } },
            { t: 0.58, pose: { pelvisY: 0.78, bodyLeanPitch: 0.14, pelvisYaw: -0.75, spineYaw: -0.62, chestYaw: -0.34, spinePitch: 0.18, headYaw: 0.68, rArmPitch: 0.85, rArmOut: 1.32, rElbow: 0.22, swordPitch: 0.32, swordRoll: 1.25 } },
            { t: 0.78, pose: { pelvisY: 0.93, bodyLeanPitch: 0, pelvisYaw: -0.25, spineYaw: -0.15, spinePitch: 0.04, headYaw: 0.15, rArmPitch: 0.92, rArmOut: 0.62, rElbow: 0.46, swordPitch: 1.05, swordRoll: 0.12, swordSpin: TAU, swordToss: 0.06 } },
            { t: 1.0, pose: rec({ swordSpin: TAU }) },
        ],
    }),

    // ESP 2 — Dança das Lâminas (5-Hit Hyper-Fluid Katana Dance + 720° Twirl!)
    compileMoveClip({
        id: 'special_2_blade_dance',
        name: 'ESP 2 • Dança das Lâminas (5 Hits)',
        cooldown: 3.2,
        duration: 1.36,
        cancelStart: 1.08,
        blendIn: 0.09,
        isSpecial: true,
        specialIndex: 1,
        trailColor: 0xfbbf24,
        trailWindows: [
            [0.07, 0.80, 0xfbbf24, 1.42],
            [0.82, 1.12, 0xfef08a, 0.62],
        ],
        swingEvents: [0.09, 0.25, 0.44, 0.60, 0.72],
        flourishEvents: [0.46, 0.84],
        glintWindows: [[0.42, 0.52], [0.84, 1.02]],
        dustEvents: [0.12, 0.34, 0.56, 0.74],
        rootMotion: [
            { t0: 0.06, t1: 0.22, forward: 5.5, right: -1.4 },
            { t0: 0.22, t1: 0.44, forward: 4.5, right: 1.8 },
            { t0: 0.44, t1: 0.66, forward: 4.8, right: -1.2 },
            { t0: 0.66, t1: 0.80, forward: 4.4, right: 0 },
        ],
        hitEvents: [
            { t: 0.14, damage: 20, strength: 0.88, spinTorque: 1.1, verticalImpulse: -0.15, hitstop: 0.022, shake: 0.08, dirBiasX: 0.6, dirBiasZ: 0.7 },
            { t: 0.30, damage: 22, strength: 0.96, spinTorque: -1.35, verticalImpulse: 0.25, hitstop: 0.024, shake: 0.09, dirBiasX: -0.7, dirBiasZ: 0.6 },
            { t: 0.48, damage: 26, strength: 1.08, spinTorque: 1.15, verticalImpulse: 0.65, hitstop: 0.028, shake: 0.11, dirBiasX: 0.4, dirBiasZ: 0.75 },
            { t: 0.62, damage: 26, strength: 1.15, spinTorque: -1.25, verticalImpulse: -0.3, hitstop: 0.028, shake: 0.12, dirBiasX: -0.5, dirBiasZ: 0.8 },
            { t: 0.76, damage: 44, strength: 1.6, spinTorque: 1.6, verticalImpulse: 0.35, hitstop: 0.058, shake: 0.22, dirBiasX: 0.7, dirBiasZ: 0.9, shockwave: true },
        ],
        keyframes: [
            { t: 0.0, pose: { bodySpinYaw: 0, pelvisY: 0.78, pelvisYaw: -0.65, spineYaw: -0.55, spinePitch: 0.24, rArmPitch: 0.94, rArmOut: 1.12, rElbow: 0.74, swordPitch: 1.48, swordReverse: 1.0, swordSpin: 0, swordToss: 0 } },
            { t: 0.15, ease: 'whip', pose: { bodySpinYaw: 0, pelvisY: 0.76, pelvisYaw: 0.68, spineYaw: 0.58, rArmPitch: 1.15, rArmOut: -1.02, rElbow: 0.24, swordPitch: 1.50, swordRoll: -0.8, swordReverse: 1.0 } },
            { t: 0.32, pose: { bodySpinYaw: -TAU, hopY: 0.18, pelvisY: 0.86, pelvisYaw: -0.42, spineYaw: -0.42, rArmPitch: 1.52, rArmOut: 1.32, rElbow: 0.16, swordPitch: 1.45, swordRoll: -1.25, swordReverse: 1.0 } },
            { t: 0.49, ease: 'whip', pose: { bodySpinYaw: -TAU, hopY: 0.30, pelvisY: 0.94, pelvisYaw: 0.58, spineYaw: 0.52, spinePitch: -0.06, rArmPitch: 2.48, rArmOut: -0.68, rElbow: 0.18, swordPitch: 0.32, swordRoll: 0.45, swordReverse: 0, swordSpin: TAU } },
            { t: 0.63, ease: 'whip', pose: { bodySpinYaw: -PI * 0.8, hopY: 0.10, pelvisY: 0.80, pelvisYaw: -0.62, spineYaw: -0.56, rArmPitch: 0.68, rArmOut: 1.12, rElbow: 0.20, swordPitch: 0.28, swordRoll: 0.85, swordReverse: 0, swordSpin: TAU } },
            { t: 0.77, ease: 'whip', pose: { bodySpinYaw: 0, hopY: 0, pelvisY: 0.76, pelvisYaw: 0.72, spineYaw: 0.64, spinePitch: 0.24, headYaw: -0.62, rArmPitch: 1.16, rArmOut: -1.04, rElbow: 0.14, swordPitch: 0.24, swordRoll: 1.35, swordReverse: 0, swordSpin: TAU } },
            { t: 0.91, pose: { bodySpinYaw: 0, pelvisY: 0.92, pelvisYaw: -0.22, spineYaw: -0.14, spinePitch: 0.04, headYaw: 0.16, rArmPitch: 1.44, rArmOut: 0.80, rElbow: 0.40, swordPitch: 0.85, swordRoll: 0.15, swordSpin: TAU * 3, swordToss: 0.13 } },
            { t: 1.0, pose: rec({ bodySpinYaw: 0, swordSpin: TAU * 3 }) },
        ],
    }),

    // ESP 3 — Fúria Celeste (Twin-Spiral Aerial Leap + Meteoric Shockwave Slam!)
    compileMoveClip({
        id: 'special_3_celestial_slam',
        name: 'ESP 3 • Fúria Celeste',
        cooldown: 3.6,
        duration: 1.24,
        cancelStart: 0.98,
        blendIn: 0.09,
        isSpecial: true,
        specialIndex: 2,
        trailColor: 0xa855f7,
        trailWindows: [
            [0.10, 0.72, 0xa855f7, 1.68],
            [0.78, 1.02, 0xe9d5ff, 0.58],
        ],
        swingEvents: [0.12, 0.30, 0.54],
        flourishEvents: [0.44, 0.80],
        glintWindows: [[0.42, 0.54], [0.80, 0.94]],
        dustEvents: [0.10, 0.66],
        rootMotion: [
            { t0: 0.10, t1: 0.48, forward: 4.5, right: 0 },
            { t0: 0.48, t1: 0.68, forward: 5.8, right: 0 },
        ],
        hitEvents: [
            { t: 0.20, damage: 24, strength: 1.05, spinTorque: 1.2, verticalImpulse: 1.1, hitstop: 0.03, shake: 0.10, dirBiasX: 0.4, dirBiasZ: 0.5 },
            { t: 0.38, damage: 26, strength: 1.12, spinTorque: 1.3, verticalImpulse: 1.25, hitstop: 0.03, shake: 0.12, dirBiasX: -0.4, dirBiasZ: 0.5 },
            { t: 0.64, damage: 60, strength: 1.85, spinTorque: 0.15, verticalImpulse: -1.85, hitstop: 0.072, shake: 0.28, dirBiasX: 0, dirBiasZ: 0.85, rangeBonus: 1.2, shockwave: true },
        ],
        keyframes: [
            { t: 0.0, pose: { bodySpinYaw: 0, hopY: 0, pelvisY: 0.64, pelvisYaw: -0.58, spineYaw: -0.52, spinePitch: 0.38, rArmPitch: -0.26, rArmOut: 0.84, rElbow: 0.44, swordPitch: 0.52, swordSpin: 0, swordToss: 0, lHipPitch: 0.68, lKnee: 1.02, rHipPitch: -0.42, rKnee: 0.92 } },
            { t: 0.24, pose: { bodySpinYaw: PI * 1.15, hopY: 1.10, pelvisY: 0.94, spinePitch: -0.14, rArmPitch: 2.05, rArmOut: 1.25, rElbow: 0.15, swordPitch: 0.22, swordRoll: 0.95, lArmPitch: 0.72, lArmOut: 0.85, lElbow: 0.45 } },
            { t: 0.46, pose: { bodySpinYaw: TAU, hopY: 1.65, bodyLeanPitch: -0.15, pelvisY: 0.96, spinePitch: -0.28, chestPitch: -0.22, headPitch: 0.42, rArmPitch: 3.25, rArmOut: 0.22, rElbow: 0.85, swordPitch: 0.55, swordRoll: 0, lArmPitch: 2.15, lArmOut: 0.42, lElbow: 0.52, lHipPitch: 0.85, lKnee: 1.25, rHipPitch: -0.45, rKnee: 1.05 } },
            { t: 0.66, ease: 'easeInExpo', pose: { bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.28, pelvisY: 0.58, spinePitch: 0.48, chestPitch: 0.18, headPitch: -0.28, rArmPitch: 0.45, rArmOut: -0.05, rElbow: 0.14, rWristPitch: 0.48, swordPitch: 0.68, lArmPitch: -0.78, lArmOut: 0.75, lElbow: 0.28, rHipPitch: 0.85, rKnee: 1.12, lHipPitch: -0.68, lKnee: 0.92 } },
            { t: 0.76, pose: { bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.22, pelvisY: 0.62, spinePitch: 0.42, rArmPitch: 0.42, rArmOut: -0.05, rElbow: 0.18, swordPitch: 0.78 } },
            { t: 0.92, pose: { bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0, pelvisY: 0.92, pelvisYaw: -0.25, spineYaw: -0.15, spinePitch: 0.05, headPitch: 0, rArmPitch: 1.22, rArmOut: 0.64, rElbow: 0.46, swordPitch: 0.98, swordSpin: TAU, swordToss: 0.08 } },
            { t: 1.0, pose: rec({ bodySpinYaw: TAU, swordSpin: TAU }) },
        ],
    }),
];

export const KATANA_MOVESET_REGISTRY = {
    katana_flow_24: {
        combo: KATANA_COMBO_24,
        specials: KATANA_SPECIALS,
    },
};
