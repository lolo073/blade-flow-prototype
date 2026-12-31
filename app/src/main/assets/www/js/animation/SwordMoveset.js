import { compileMoveClip } from './AnimationBlender.js';

const PI = Math.PI;
const TAU = Math.PI * 2;

/**
 * Modular One-Handed Sword Moveset ("one_hand_sword_flow").
 *
 * Features:
 *   - 12 DISTINCT fluid basic combo attacks with rich angles, footwork,
 *     body spins, reverse-grip flips, corkscrew thrusts, aerial hops,
 *     figure-8 wrist weaves, and stylish sword-twirl flourishes!
 *   - 3 DISTINCT Special Techniques (Iaijutsu Flash Dash, Blade Dance Flurry,
 *     and Spiral Celestial Leap Slam).
 *
 * Designed as data-driven compiled clips so future sword types (katana,
 * greatsword, rapier, etc.) can plug in their own moveset effortlessly!
 */
export const ONE_HAND_SWORD_COMBO = [
    // =========================================================================
    // HIT 1 — Corte Diagonal Cruzado (High-Right to Low-Left + Wrist Flick)
    // =========================================================================
    compileMoveClip({
        id: 'combo_1_diagonal',
        name: '1. Corte Diagonal',
        duration: 0.56,
        cancelStart: 0.30,
        comboWindowEnd: 0.55,
        blendIn: 0.065,
        trailColor: 0x38bdf8,
        trailWindows: [
            [0.14, 0.34, 0x38bdf8, 1.0],
            [0.37, 0.50, 0xbae6fd, 0.42], // subtle flourish recovery glint
        ],
        glintWindows: [[0.38, 0.46]],
        dustEvents: [0.16],
        rootMotion: [
            { t0: 0.08, t1: 0.28, forward: 4.8, right: -0.4 },
        ],
        hitEvents: [
            {
                t: 0.22,
                damage: 24,
                strength: 0.95,
                spinTorque: 0.85,
                verticalImpulse: -0.25,
                hitstop: 0.036,
                shake: 0.08,
                dirBiasX: 0.45,
                dirBiasZ: 0.8,
            },
        ],
        keyframes: [
            // Anticipation coil: arm raised high-right, torso twisted right
            {
                t: 0.0,
                pose: {
                    pelvisY: 0.91, pelvisYaw: -0.48, spineYaw: -0.42, chestYaw: -0.28,
                    spinePitch: 0.05, headYaw: 0.45,
                    rArmPitch: 2.25, rArmOut: 0.92, rArmTwist: 0.35, rElbow: 0.58,
                    rWristPitch: -0.25, rWristRoll: 0.2, swordPitch: 1.05, swordSpin: 0, swordReverse: 0,
                    lArmPitch: 0.72, lArmOut: 0.35, lElbow: 0.95,
                    lHipPitch: 0.35, lKnee: 0.42, rHipPitch: -0.35, rKnee: 0.32,
                },
            },
            // Peak coil just before whip
            {
                t: 0.14,
                ease: 'easeOutQuad',
                pose: {
                    pelvisY: 0.87, pelvisYaw: -0.58, spineYaw: -0.52, chestYaw: -0.32,
                    rArmPitch: 2.45, rArmOut: 1.05, rElbow: 0.45, rWristPitch: -0.38,
                    swordPitch: 0.95, lArmPitch: 0.9, lArmOut: 0.15, lElbow: 1.05,
                    rHipPitch: -0.44, lHipPitch: 0.45, lKnee: 0.52,
                },
            },
            // Explosive diagonal cut across to low-left
            {
                t: 0.28,
                ease: 'whip',
                pose: {
                    pelvisY: 0.84, pelvisYaw: 0.48, spineYaw: 0.52, chestYaw: 0.36,
                    spinePitch: 0.24, headYaw: -0.45,
                    rArmPitch: 0.58, rArmOut: -0.88, rArmTwist: -0.45, rElbow: 0.22,
                    rWristPitch: 0.32, rWristRoll: -0.45, swordPitch: 0.42,
                    lArmPitch: -0.45, lArmOut: 0.65, lElbow: 0.42,
                    rHipPitch: 0.52, rKnee: 0.48, lHipPitch: -0.38, lKnee: 0.28,
                },
            },
            // Follow-through + outward wrist flourish half-spin
            {
                t: 0.46,
                ease: 'easeOutCubic',
                pose: {
                    pelvisY: 0.90, pelvisYaw: 0.36, spineYaw: 0.28, chestYaw: 0.18,
                    spinePitch: 0.12, headYaw: -0.25,
                    rArmPitch: 0.52, rArmOut: -0.68, rElbow: 0.38,
                    rWristPitch: 0.12, swordPitch: 0.92, swordSpin: TAU * 0.5,
                    lArmPitch: -0.15, lArmOut: 0.42, lElbow: 0.55,
                    rHipPitch: 0.34, rKnee: 0.36, lHipPitch: -0.22, lKnee: 0.26,
                },
            },
            // Settle into smooth recovery
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    pelvisY: 0.93, pelvisYaw: 0.1, spineYaw: 0.05, chestYaw: 0.05,
                    spinePitch: 0.06, headYaw: 0,
                    rArmPitch: 0.42, rArmOut: 0.30, rElbow: 0.56,
                    rWristRoll: 0, swordPitch: 1.15, swordSpin: TAU,
                    lArmPitch: 0.28, lArmOut: 0.26, lElbow: 0.62,
                    rHipPitch: -0.12, rKnee: 0.26, lHipPitch: 0.18, lKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 2 — Corte Ascendente Invertido + Giro de Pulso (Low-Left -> High-Right + 360° Twirl)
    // =========================================================================
    compileMoveClip({
        id: 'combo_2_rising_flick',
        name: '2. Ascendente + Giro de Pulso',
        duration: 0.58,
        cancelStart: 0.30,
        comboWindowEnd: 0.57,
        blendIn: 0.06,
        trailColor: 0x38bdf8,
        trailWindows: [
            [0.10, 0.32, 0x38bdf8, 1.05],
            [0.34, 0.50, 0x7dd3fc, 0.45],
        ],
        glintWindows: [[0.34, 0.44]],
        dustEvents: [0.14],
        rootMotion: [
            { t0: 0.06, t1: 0.28, forward: 4.5, right: 0.6 },
        ],
        hitEvents: [
            {
                t: 0.21,
                damage: 26,
                strength: 1.0,
                spinTorque: -0.9,
                verticalImpulse: 0.55,
                hitstop: 0.038,
                shake: 0.09,
                dirBiasX: -0.45,
                dirBiasZ: 0.75,
            },
        ],
        keyframes: [
            // Continues seamlessly from low-left follow-through
            {
                t: 0.0,
                pose: {
                    pelvisY: 0.84, pelvisYaw: 0.55, spineYaw: 0.54, chestYaw: 0.34,
                    spinePitch: 0.24, headYaw: -0.42,
                    rArmPitch: 0.52, rArmOut: -0.92, rArmTwist: -0.5, rElbow: 0.35,
                    rWristPitch: 0.28, rWristRoll: -0.5, swordPitch: 0.55, swordSpin: 0,
                    lArmPitch: -0.35, lArmOut: 0.55, lElbow: 0.48,
                    rHipPitch: 0.45, rKnee: 0.48, lHipPitch: -0.32, lKnee: 0.3,
                },
            },
            // Explosive rising backhand slash to high-right
            {
                t: 0.28,
                ease: 'whip',
                pose: {
                    pelvisY: 0.97, hopY: 0.06, pelvisYaw: -0.52, spineYaw: -0.48, chestYaw: -0.34,
                    spinePitch: -0.06, headYaw: 0.42, headPitch: -0.14,
                    rArmPitch: 2.38, rArmOut: 1.08, rArmTwist: 0.55, rElbow: 0.18,
                    rWristPitch: -0.22, rWristRoll: 0.65, swordPitch: 0.38,
                    lArmPitch: 0.65, lArmOut: 0.32, lElbow: 0.82,
                    lHipPitch: 0.48, lKnee: 0.34, rHipPitch: -0.36, rKnee: 0.22,
                },
            },
            // Apex crisp 360° sword flourish spin in right hand!
            {
                t: 0.48,
                ease: 'easeOutQuart',
                pose: {
                    pelvisY: 0.94, hopY: 0, pelvisYaw: -0.38, spineYaw: -0.28, chestYaw: -0.18,
                    spinePitch: 0.04, headYaw: 0.22, headPitch: -0.05,
                    rArmPitch: 1.85, rArmOut: 0.82, rElbow: 0.42,
                    rWristPitch: -0.08, swordPitch: 0.85, swordSpin: TAU, swordToss: 0.04,
                    lArmPitch: 0.45, lArmOut: 0.35, lElbow: 0.72,
                    lHipPitch: 0.3, lKnee: 0.32, rHipPitch: -0.24, rKnee: 0.28,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    pelvisY: 0.93, pelvisYaw: -0.18, spineYaw: -0.05, chestYaw: 0,
                    spinePitch: 0.06, headYaw: 0, headPitch: 0,
                    rArmPitch: 0.55, rArmOut: 0.36, rElbow: 0.58,
                    rWristRoll: 0, swordPitch: 1.15, swordSpin: TAU, swordToss: 0,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    lHipPitch: 0.2, lKnee: 0.28, rHipPitch: -0.18, rKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 3 — Giro Horizontal 360° (Full Body Spin Cleave + Hilt Twirl)
    // =========================================================================
    compileMoveClip({
        id: 'combo_3_spin_cleave',
        name: '3. Giro Horizontal 360°',
        duration: 0.68,
        cancelStart: 0.40,
        comboWindowEnd: 0.67,
        blendIn: 0.065,
        trailColor: 0x0ea5e9,
        trailWindows: [
            [0.14, 0.42, 0x0ea5e9, 1.25],
            [0.44, 0.60, 0xbae6fd, 0.45],
        ],
        glintWindows: [[0.46, 0.56]],
        dustEvents: [0.16, 0.36],
        rootMotion: [
            { t0: 0.12, t1: 0.40, forward: 5.4, right: 0 },
        ],
        hitEvents: [
            {
                t: 0.29,
                damage: 32,
                strength: 1.22,
                spinTorque: 1.35,
                verticalImpulse: 0.05,
                hitstop: 0.046,
                shake: 0.13,
                dirBiasX: 0.75,
                dirBiasZ: 0.65,
            },
        ],
        keyframes: [
            // Coiled spin windup
            {
                t: 0.0,
                pose: {
                    bodySpinYaw: 0, pelvisY: 0.86, pelvisYaw: -0.45, spineYaw: -0.42,
                    spinePitch: 0.16, headYaw: 0.5,
                    rArmPitch: 1.45, rArmOut: 1.25, rArmTwist: 0.2, rElbow: 0.38,
                    swordPitch: 0.35, swordRoll: 1.25, swordSpin: 0,
                    lArmPitch: 0.85, lArmOut: -0.25, lElbow: 1.15,
                    lHipPitch: 0.4, lKnee: 0.48, rHipPitch: -0.25, rKnee: 0.42,
                },
            },
            // Mid-spin 180° sweeping blade horizontally wide!
            {
                t: 0.22,
                ease: 'easeInQuad',
                pose: {
                    bodySpinYaw: PI * 1.05, hopY: 0.10, bodyLeanPitch: 0.12,
                    pelvisY: 0.88, pelvisYaw: 0.25, spineYaw: 0.32,
                    rArmPitch: 1.48, rArmOut: 1.38, rElbow: 0.12,
                    rWristPitch: 0.1, swordPitch: 0.18, swordRoll: 1.45,
                    lArmPitch: 0.45, lArmOut: 0.75, lElbow: 0.65,
                    lHipPitch: 0.18, lKnee: 0.35, rHipPitch: -0.12, rKnee: 0.55,
                },
            },
            // Completes full 360° whip cleave!
            {
                t: 0.40,
                ease: 'easeOutQuart',
                pose: {
                    bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.16,
                    pelvisY: 0.83, pelvisYaw: 0.52, spineYaw: 0.48, chestYaw: 0.28,
                    headYaw: -0.5,
                    rArmPitch: 1.12, rArmOut: -0.95, rElbow: 0.24,
                    swordPitch: 0.32, swordRoll: 1.15,
                    lArmPitch: -0.45, lArmOut: 0.78, lElbow: 0.38,
                    rHipPitch: 0.52, rKnee: 0.54, lHipPitch: -0.42, lKnee: 0.32,
                },
            },
            // Stylish wrist twirl recovery
            {
                t: 0.60,
                ease: 'easeOutCubic',
                pose: {
                    bodySpinYaw: TAU, bodyLeanPitch: 0.04,
                    pelvisY: 0.91, pelvisYaw: 0.22, spineYaw: 0.12, chestYaw: 0.08,
                    headYaw: -0.15,
                    rArmPitch: 0.85, rArmOut: 0.45, rElbow: 0.45,
                    swordPitch: 0.95, swordRoll: 0.15, swordSpin: TAU,
                    lArmPitch: 0.18, lArmOut: 0.35, lElbow: 0.58,
                    rHipPitch: 0.24, rKnee: 0.32, lHipPitch: -0.18, lKnee: 0.28,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    bodySpinYaw: TAU, pelvisY: 0.93, pelvisYaw: -0.12, spineYaw: 0, chestYaw: 0,
                    headYaw: 0, rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordRoll: 0.08, swordSpin: TAU,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    rHipPitch: -0.16, rKnee: 0.28, lHipPitch: 0.20, lKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 4 — Corte em Empunhadura Invertida (Reverse-Grip Low Dash Cut!)
    // =========================================================================
    compileMoveClip({
        id: 'combo_4_reverse_cut',
        name: '4. Empunhadura Invertida',
        duration: 0.54,
        cancelStart: 0.28,
        comboWindowEnd: 0.53,
        blendIn: 0.06,
        trailColor: 0x22d3ee,
        trailWindows: [
            [0.14, 0.34, 0x22d3ee, 1.05],
        ],
        glintWindows: [[0.04, 0.14]], // glint right as blade flips into icepick grip!
        dustEvents: [0.16],
        rootMotion: [
            { t0: 0.10, t1: 0.30, forward: 6.4, right: -0.8 },
        ],
        hitEvents: [
            {
                t: 0.22,
                damage: 28,
                strength: 1.02,
                spinTorque: 1.1,
                verticalImpulse: -0.1,
                hitstop: 0.036,
                shake: 0.09,
                dirBiasX: 0.6,
                dirBiasZ: 0.75,
            },
        ],
        keyframes: [
            // Snaps blade into reverse/icepick grip while dropping low!
            {
                t: 0.0,
                pose: {
                    pelvisY: 0.78, pelvisYaw: -0.62, spineYaw: -0.52, chestYaw: -0.32,
                    spinePitch: 0.28, headYaw: 0.52, headPitch: -0.18,
                    rArmPitch: 0.85, rArmOut: 1.02, rElbow: 0.92,
                    swordPitch: 1.48, swordReverse: 0.55, swordSpin: PI * 0.4,
                    lArmPitch: 0.88, lArmOut: 0.18, lElbow: 1.05,
                    lHipPitch: 0.58, lKnee: 0.72, rHipPitch: -0.42, rKnee: 0.52,
                },
            },
            // Full reverse grip locked in, crouched coil
            {
                t: 0.13,
                ease: 'easeOutQuad',
                pose: {
                    pelvisY: 0.72, pelvisYaw: -0.72, spineYaw: -0.6, chestYaw: -0.36,
                    spinePitch: 0.34,
                    rArmPitch: 0.95, rArmOut: 1.15, rElbow: 0.85,
                    swordPitch: 1.55, swordRoll: 0.75, swordReverse: 1.0, swordSpin: 0,
                    lArmPitch: 0.95, lArmOut: -0.1, lElbow: 1.1,
                    lHipPitch: 0.68, lKnee: 0.82, rHipPitch: -0.55, rKnee: 0.58,
                },
            },
            // Razor-fast crouched reverse-grip cross-slash!
            {
                t: 0.29,
                ease: 'whip',
                pose: {
                    pelvisY: 0.74, pelvisYaw: 0.65, spineYaw: 0.58, chestYaw: 0.36,
                    spinePitch: 0.30, headYaw: -0.55, headPitch: -0.16,
                    rArmPitch: 1.05, rArmOut: -1.02, rElbow: 0.35,
                    rWristPitch: -0.25, swordPitch: 1.55, swordRoll: -0.55, swordReverse: 1.0,
                    lArmPitch: -0.58, lArmOut: 0.72, lElbow: 0.35,
                    rHipPitch: 0.68, rKnee: 0.76, lHipPitch: -0.52, lKnee: 0.45,
                },
            },
            // Holds reverse grip ready to flow into Hit 5 (or flips back smoothly if combo stops!)
            {
                t: 0.48,
                ease: 'easeOutCubic',
                pose: {
                    pelvisY: 0.80, pelvisYaw: 0.52, spineYaw: 0.44, chestYaw: 0.24,
                    spinePitch: 0.20, headYaw: -0.4,
                    rArmPitch: 0.88, rArmOut: -0.78, rElbow: 0.55,
                    swordPitch: 1.48, swordRoll: -0.25, swordReverse: 1.0,
                    lArmPitch: -0.28, lArmOut: 0.48, lElbow: 0.52,
                    rHipPitch: 0.46, rKnee: 0.52, lHipPitch: -0.34, lKnee: 0.36,
                },
            },
            // If combo stops here, flips sword back to standard grip cleanly
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    pelvisY: 0.93, pelvisYaw: -0.15, spineYaw: 0, chestYaw: 0,
                    spinePitch: 0.06, headYaw: 0, headPitch: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordRoll: 0.08, swordReverse: 0, swordSpin: TAU,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    rHipPitch: -0.16, rKnee: 0.28, lHipPitch: 0.20, lKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 5 — Giro Reverso + Troca Aérea de Empunhadura (Reverse -360° Spin + Toss Flip!)
    // =========================================================================
    compileMoveClip({
        id: 'combo_5_reverse_spin_flip',
        name: '5. Giro Reverso + Troca Aérea',
        duration: 0.68,
        cancelStart: 0.38,
        comboWindowEnd: 0.67,
        blendIn: 0.055,
        trailColor: 0x22d3ee,
        trailWindows: [
            [0.10, 0.38, 0x22d3ee, 1.15],
            [0.42, 0.58, 0xe0f2fe, 0.5],
        ],
        glintWindows: [[0.44, 0.54]], // glint when catching the tossed flip!
        dustEvents: [0.14, 0.38],
        rootMotion: [
            { t0: 0.08, t1: 0.36, forward: 4.8, right: 0.9 },
        ],
        hitEvents: [
            {
                t: 0.25,
                damage: 30,
                strength: 1.12,
                spinTorque: -1.35,
                verticalImpulse: 0.2,
                hitstop: 0.042,
                shake: 0.11,
                dirBiasX: -0.7,
                dirBiasZ: 0.7,
            },
        ],
        keyframes: [
            // Starts in Hit 4's crouched reverse grip
            {
                t: 0.0,
                pose: {
                    bodySpinYaw: 0, pelvisY: 0.78, pelvisYaw: 0.55, spineYaw: 0.45,
                    spinePitch: 0.22,
                    rArmPitch: 0.92, rArmOut: -0.82, rElbow: 0.52,
                    swordPitch: 1.5, swordReverse: 1.0, swordSpin: 0, swordToss: 0,
                    lArmPitch: -0.25, lArmOut: 0.5, lElbow: 0.55,
                    rHipPitch: 0.48, rKnee: 0.55, lHipPitch: -0.35, lKnee: 0.38,
                },
            },
            // Counter-spin (-180°) whipping reverse-grip blade low-to-mid
            {
                t: 0.22,
                ease: 'easeInQuad',
                pose: {
                    bodySpinYaw: -PI * 1.05, hopY: 0.08, pelvisY: 0.84,
                    pelvisYaw: -0.25, spineYaw: -0.32, spinePitch: 0.18,
                    rArmPitch: 1.25, rArmOut: 1.28, rElbow: 0.22,
                    swordPitch: 1.52, swordRoll: -1.1, swordReverse: 1.0,
                    lArmPitch: 0.65, lArmOut: 0.65, lElbow: 0.6,
                    lHipPitch: 0.25, lKnee: 0.45, rHipPitch: -0.2, rKnee: 0.48,
                },
            },
            // Finishes -360° spin high-right, initiating blade micro-toss!
            {
                t: 0.40,
                ease: 'easeOutQuart',
                pose: {
                    bodySpinYaw: -TAU, hopY: 0, pelvisY: 0.92,
                    pelvisYaw: -0.45, spineYaw: -0.38, spinePitch: 0.06, headYaw: 0.35,
                    rArmPitch: 1.75, rArmOut: 0.88, rElbow: 0.42,
                    swordPitch: 1.2, swordRoll: 0, swordReverse: 0.45, swordSpin: PI, swordToss: 0.14,
                    lArmPitch: 0.42, lArmOut: 0.38, lElbow: 0.72,
                    lHipPitch: 0.38, lKnee: 0.36, rHipPitch: -0.3, rKnee: 0.3,
                },
            },
            // Catches blade cleanly in standard forward grip!
            {
                t: 0.56,
                ease: 'easeOutBack',
                pose: {
                    bodySpinYaw: -TAU, pelvisY: 0.90,
                    pelvisYaw: -0.28, spineYaw: -0.18, spinePitch: 0.08, headYaw: 0.15,
                    rArmPitch: 1.15, rArmOut: 0.52, rElbow: 0.68,
                    swordPitch: 1.05, swordReverse: 0.0, swordSpin: TAU, swordToss: 0.0,
                    lArmPitch: 0.36, lArmOut: 0.32, lElbow: 0.68,
                    lHipPitch: 0.28, lKnee: 0.34, rHipPitch: -0.22, rKnee: 0.30,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    bodySpinYaw: -TAU, pelvisY: 0.93, pelvisYaw: -0.15, spineYaw: 0,
                    spinePitch: 0.06, headYaw: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordReverse: 0, swordSpin: TAU, swordToss: 0,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    lHipPitch: 0.2, lKnee: 0.28, rHipPitch: -0.18, rKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 6 — Estocada Espiral Perfurante (Deep Fencer Corkscrew Thrust!)
    // =========================================================================
    compileMoveClip({
        id: 'combo_6_corkscrew_thrust',
        name: '6. Estocada Espiral',
        duration: 0.58,
        cancelStart: 0.32,
        comboWindowEnd: 0.57,
        blendIn: 0.06,
        trailColor: 0x38bdf8,
        trailWindows: [
            [0.14, 0.36, 0xe0f2fe, 0.9],
        ],
        glintWindows: [[0.08, 0.17]],
        dustEvents: [0.16],
        rootMotion: [
            { t0: 0.12, t1: 0.32, forward: 7.4, right: 0 },
        ],
        hitEvents: [
            {
                t: 0.22,
                damage: 34,
                strength: 1.35,
                spinTorque: 0.25,
                verticalImpulse: 0.0,
                hitstop: 0.048,
                shake: 0.14,
                dirBiasX: 0.0,
                dirBiasZ: 1.0, // pure piercing knockback!
            },
        ],
        keyframes: [
            // Deep loaded fencer coil: right fist pulled tight by hip, blade aimed forward
            {
                t: 0.0,
                pose: {
                    pelvisY: 0.80, pelvisYaw: -0.78, spineYaw: -0.52, chestYaw: -0.25,
                    spinePitch: 0.18, headYaw: 0.72, headPitch: -0.12,
                    rArmPitch: -0.22, rArmOut: 0.28, rElbow: 1.62,
                    rWristPitch: 0.18, rWristRoll: 0, swordPitch: 0.22, swordSpin: 0,
                    lArmPitch: 1.25, lArmOut: 0.18, lElbow: 0.62,
                    lHipPitch: 0.45, lKnee: 0.65, rHipPitch: -0.52, rKnee: 0.68,
                },
            },
            {
                t: 0.13,
                ease: 'easeOutQuad',
                pose: {
                    pelvisY: 0.75, pelvisYaw: -0.88, spineYaw: -0.58,
                    rArmPitch: -0.35, rArmOut: 0.24, rElbow: 1.72,
                    swordPitch: 0.12, lArmPitch: 1.4, lArmOut: 0.05, lElbow: 0.48,
                    rHipPitch: -0.62, rKnee: 0.78, lHipPitch: 0.55, lKnee: 0.72,
                },
            },
            // Explosive full-reach corkscrew lunge thrust!
            {
                t: 0.28,
                ease: 'whip',
                pose: {
                    pelvisY: 0.74, bodyLeanPitch: 0.24, pelvisYaw: 0.48, spineYaw: 0.35, chestYaw: 0.22,
                    spinePitch: 0.24, headYaw: -0.45, headPitch: -0.26,
                    rArmPitch: 1.56, rArmOut: -0.04, rElbow: 0.06,
                    rWristPitch: 0.0, rWristRoll: TAU, swordPitch: 0.06,
                    lArmPitch: -0.95, lArmOut: 0.58, lElbow: 0.18, // counterweight fling back!
                    rHipPitch: 0.88, rKnee: 0.82, lHipPitch: -0.78, lKnee: 0.24,
                },
            },
            // Crisp recovery recoil pulling blade slightly back with flourish flick
            {
                t: 0.50,
                ease: 'easeOutCubic',
                pose: {
                    pelvisY: 0.86, bodyLeanPitch: 0.06, pelvisYaw: 0.22, spineYaw: 0.15,
                    spinePitch: 0.12, headYaw: -0.18, headPitch: -0.06,
                    rArmPitch: 0.95, rArmOut: 0.35, rElbow: 0.62,
                    rWristRoll: TAU, swordPitch: 0.95,
                    lArmPitch: -0.25, lArmOut: 0.42, lElbow: 0.52,
                    rHipPitch: 0.42, rKnee: 0.44, lHipPitch: -0.36, lKnee: 0.3,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    pelvisY: 0.93, bodyLeanPitch: 0, pelvisYaw: -0.15, spineYaw: 0,
                    spinePitch: 0.06, headYaw: 0, headPitch: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    rWristRoll: TAU, swordPitch: 1.15,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    rHipPitch: -0.16, rKnee: 0.28, lHipPitch: 0.20, lKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 7 — Gancho Ascendente Celeste (Low-to-Sky Vertical Uppercut + Overhead Spin)
    // =========================================================================
    compileMoveClip({
        id: 'combo_7_sky_uppercut',
        name: '7. Gancho Ascendente',
        duration: 0.62,
        cancelStart: 0.34,
        comboWindowEnd: 0.61,
        blendIn: 0.065,
        trailColor: 0x38bdf8,
        trailWindows: [
            [0.14, 0.36, 0x38bdf8, 1.15],
            [0.38, 0.54, 0xbae6fd, 0.48],
        ],
        glintWindows: [[0.38, 0.48]],
        dustEvents: [0.18],
        rootMotion: [
            { t0: 0.12, t1: 0.32, forward: 4.2, right: 0 },
        ],
        hitEvents: [
            {
                t: 0.23,
                damage: 30,
                strength: 1.18,
                spinTorque: -0.2,
                verticalImpulse: 1.25, // launches dummy upward!
                hitstop: 0.044,
                shake: 0.12,
                dirBiasX: 0.0,
                dirBiasZ: 0.55,
            },
        ],
        keyframes: [
            // Drops shoulder & sword tip almost to floor level
            {
                t: 0.0,
                pose: {
                    pelvisY: 0.72, pelvisYaw: -0.32, spineYaw: -0.28,
                    spinePitch: 0.38, headPitch: -0.28, headYaw: 0.25,
                    rArmPitch: -0.38, rArmOut: 0.38, rElbow: 0.18,
                    swordPitch: 0.55, swordSpin: 0,
                    lArmPitch: 0.62, lArmOut: 0.38, lElbow: 0.75,
                    rHipPitch: 0.45, rKnee: 0.82, lHipPitch: -0.25, lKnee: 0.68,
                },
            },
            {
                t: 0.13,
                ease: 'easeOutQuad',
                pose: {
                    pelvisY: 0.68, spinePitch: 0.44,
                    rArmPitch: -0.52, rArmOut: 0.34, rElbow: 0.12, swordPitch: 0.42,
                    rHipPitch: 0.52, rKnee: 0.9, lHipPitch: -0.32, lKnee: 0.75,
                },
            },
            // Soars upward into vertical sky-cutting uppercut!
            {
                t: 0.30,
                ease: 'whip',
                pose: {
                    hopY: 0.26, pelvisY: 0.98, pelvisYaw: 0.26, spineYaw: 0.22,
                    spinePitch: -0.18, chestPitch: -0.12, headPitch: -0.28, headYaw: -0.18,
                    rArmPitch: 2.88, rArmOut: 0.22, rElbow: 0.12,
                    rWristPitch: -0.25, swordPitch: 0.22,
                    lArmPitch: -0.45, lArmOut: 0.55, lElbow: 0.42,
                    rHipPitch: -0.15, rKnee: 0.14, lHipPitch: 0.32, lKnee: 0.42,
                },
            },
            // Lands softly while spinning sword 360° high above shoulder!
            {
                t: 0.52,
                ease: 'easeOutCubic',
                pose: {
                    hopY: 0, pelvisY: 0.90, pelvisYaw: 0.14, spineYaw: 0.10,
                    spinePitch: 0.04, chestPitch: 0, headPitch: -0.05, headYaw: 0,
                    rArmPitch: 2.15, rArmOut: 0.52, rElbow: 0.45,
                    swordPitch: 0.88, swordSpin: TAU, swordToss: 0.05,
                    lArmPitch: 0.18, lArmOut: 0.38, lElbow: 0.58,
                    rHipPitch: -0.1, rKnee: 0.38, lHipPitch: 0.24, lKnee: 0.38,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    hopY: 0, pelvisY: 0.93, pelvisYaw: -0.15, spineYaw: 0,
                    spinePitch: 0.06, headPitch: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordSpin: TAU, swordToss: 0,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    rHipPitch: -0.16, rKnee: 0.28, lHipPitch: 0.20, lKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 8 — Salto com Corte Vertical (Athletic Hop Overhead Cleave!)
    // =========================================================================
    compileMoveClip({
        id: 'combo_8_hop_slam',
        name: '8. Salto com Corte Vertical',
        duration: 0.68,
        cancelStart: 0.42,
        comboWindowEnd: 0.67,
        blendIn: 0.06,
        trailColor: 0x0ea5e9,
        trailWindows: [
            [0.20, 0.42, 0x38bdf8, 1.35],
        ],
        glintWindows: [[0.14, 0.24]],
        dustEvents: [0.06, 0.38],
        rootMotion: [
            { t0: 0.06, t1: 0.38, forward: 5.5, right: 0 },
        ],
        hitEvents: [
            {
                t: 0.34,
                damage: 38,
                strength: 1.45,
                spinTorque: 0.0,
                verticalImpulse: -1.45, // heavy vertical slam squash!
                hitstop: 0.052,
                shake: 0.18,
                dirBiasX: 0.0,
                dirBiasZ: 0.7,
            },
        ],
        keyframes: [
            // Quick takeoff crouch
            {
                t: 0.0,
                pose: {
                    hopY: 0, pelvisY: 0.78, spinePitch: 0.22,
                    rArmPitch: 2.2, rArmOut: 0.32, rElbow: 0.75, swordPitch: 0.85,
                    lArmPitch: 0.85, lArmOut: 0.32, lElbow: 0.85,
                    lHipPitch: 0.45, lKnee: 0.72, rHipPitch: 0.32, rKnee: 0.68,
                },
            },
            // Airborne apex! Sword coiled far overhead behind back
            {
                t: 0.21,
                ease: 'easeOutQuad',
                pose: {
                    hopY: 0.76, pelvisY: 0.94, spinePitch: -0.24, chestPitch: -0.18,
                    headPitch: 0.22,
                    rArmPitch: 3.22, rArmOut: 0.24, rElbow: 0.92,
                    rWristPitch: -0.35, swordPitch: 0.62,
                    lArmPitch: 1.85, lArmOut: 0.48, lElbow: 0.65,
                    lHipPitch: 0.75, lKnee: 1.15, rHipPitch: -0.35, rKnee: 0.92,
                },
            },
            // Vertical cleave impact & cushioned landing crouch!
            {
                t: 0.39,
                ease: 'easeInExpo',
                pose: {
                    hopY: 0.0, pelvisY: 0.66, bodyLeanPitch: 0.22, spinePitch: 0.42,
                    headPitch: -0.24,
                    rArmPitch: 0.48, rArmOut: -0.08, rElbow: 0.16,
                    rWristPitch: 0.45, swordPitch: 0.72,
                    lArmPitch: -0.68, lArmOut: 0.62, lElbow: 0.35,
                    rHipPitch: 0.78, rKnee: 0.96, lHipPitch: -0.58, lKnee: 0.72,
                },
            },
            // Absorbs impact low, primed to flow seamlessly into Hit 9 low sweep!
            {
                t: 0.56,
                ease: 'easeOutQuad',
                pose: {
                    hopY: 0, pelvisY: 0.72, bodyLeanPitch: 0.10, spinePitch: 0.28,
                    rArmPitch: 0.42, rArmOut: 0.15, rElbow: 0.28, swordPitch: 0.92,
                    lArmPitch: -0.32, lArmOut: 0.45, lElbow: 0.52,
                    rHipPitch: 0.58, rKnee: 0.75, lHipPitch: -0.42, lKnee: 0.54,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    hopY: 0, pelvisY: 0.93, bodyLeanPitch: 0, spinePitch: 0.06, headPitch: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58, swordPitch: 1.15,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    rHipPitch: -0.16, rKnee: 0.28, lHipPitch: 0.20, lKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 9 — Varredura Baixa em Arco (Crouched Ground-Skimming Crescent Sweep!)
    // =========================================================================
    compileMoveClip({
        id: 'combo_9_low_sweep',
        name: '9. Varredura Baixa',
        duration: 0.58,
        cancelStart: 0.32,
        comboWindowEnd: 0.57,
        blendIn: 0.06,
        trailColor: 0x38bdf8,
        trailWindows: [
            [0.12, 0.36, 0x38bdf8, 1.15],
        ],
        dustEvents: [0.16, 0.28],
        rootMotion: [
            { t0: 0.10, t1: 0.32, forward: 5.0, right: -0.6 },
        ],
        hitEvents: [
            {
                t: 0.24,
                damage: 28,
                strength: 1.1,
                spinTorque: 1.25,
                verticalImpulse: 0.35,
                hitstop: 0.038,
                shake: 0.1,
                dirBiasX: 0.72,
                dirBiasZ: 0.65,
            },
        ],
        keyframes: [
            // Low crouched coil right-side, left hand grazing low for balance
            {
                t: 0.0,
                pose: {
                    pelvisY: 0.64, pelvisYaw: -0.75, spineYaw: -0.62, chestYaw: -0.35,
                    spinePitch: 0.38, headYaw: 0.68, headPitch: -0.22,
                    rArmPitch: 0.32, rArmOut: 1.32, rElbow: 0.24,
                    swordPitch: 0.25, swordRoll: 1.4,
                    lArmPitch: 0.35, lArmOut: 0.45, lElbow: 0.25,
                    lHipPitch: 0.72, lKnee: 0.98, rHipPitch: -0.58, rKnee: 0.88,
                },
            },
            // Wide low ground-skimming sweep across the front!
            {
                t: 0.30,
                ease: 'whip',
                pose: {
                    pelvisY: 0.66, pelvisYaw: 0.78, spineYaw: 0.68, chestYaw: 0.38,
                    spinePitch: 0.34, headYaw: -0.68, headPitch: -0.18,
                    rArmPitch: 0.72, rArmOut: -1.08, rElbow: 0.16,
                    swordPitch: 0.18, swordRoll: 1.35,
                    lArmPitch: -0.52, lArmOut: 0.82, lElbow: 0.28,
                    rHipPitch: 0.78, rKnee: 0.92, lHipPitch: -0.62, lKnee: 0.72,
                },
            },
            // Rises gracefully out of the crouch with blade rolling up
            {
                t: 0.52,
                ease: 'easeOutCubic',
                pose: {
                    pelvisY: 0.86, pelvisYaw: 0.36, spineYaw: 0.26, chestYaw: 0.14,
                    spinePitch: 0.14, headYaw: -0.25,
                    rArmPitch: 0.92, rArmOut: -0.45, rElbow: 0.52,
                    swordPitch: 0.85, swordRoll: 0.25,
                    lArmPitch: 0.08, lArmOut: 0.42, lElbow: 0.58,
                    rHipPitch: 0.35, rKnee: 0.42, lHipPitch: -0.24, lKnee: 0.34,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    pelvisY: 0.93, pelvisYaw: -0.15, spineYaw: 0, chestYaw: 0,
                    spinePitch: 0.06, headYaw: 0, headPitch: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordRoll: 0.08,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    rHipPitch: -0.16, rKnee: 0.28, lHipPitch: 0.20, lKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 10 — Oito Fluido de Pulso (Infinity Figure-8 Double-Hit Weave!)
    // =========================================================================
    compileMoveClip({
        id: 'combo_10_figure_eight',
        name: '10. Oito Fluido (2 Hits!)',
        duration: 0.72,
        cancelStart: 0.48,
        comboWindowEnd: 0.71,
        blendIn: 0.06,
        trailColor: 0x38bdf8,
        trailWindows: [
            [0.08, 0.54, 0x38bdf8, 1.08], // continuous glowing ∞ figure-8 ribbon!
        ],
        glintWindows: [[0.24, 0.34]],
        dustEvents: [0.14, 0.36],
        rootMotion: [
            { t0: 0.08, t1: 0.26, forward: 3.4, right: 0.5 },
            { t0: 0.28, t1: 0.48, forward: 3.8, right: -0.5 },
        ],
        hitEvents: [
            {
                t: 0.18,
                damage: 18,
                strength: 0.75,
                spinTorque: -0.85,
                verticalImpulse: 0.18,
                hitstop: 0.028,
                shake: 0.06,
                dirBiasX: -0.55,
                dirBiasZ: 0.65,
            },
            {
                t: 0.39,
                damage: 22,
                strength: 0.92,
                spinTorque: 0.95,
                verticalImpulse: -0.22,
                hitstop: 0.036,
                shake: 0.09,
                dirBiasX: 0.55,
                dirBiasZ: 0.72,
            },
        ],
        keyframes: [
            // Start low-left
            {
                t: 0.0,
                pose: {
                    pelvisY: 0.88, pelvisYaw: 0.42, spineYaw: 0.42, spinePitch: 0.14,
                    rArmPitch: 0.78, rArmOut: -0.82, rElbow: 0.45,
                    rWristRoll: -0.4, swordPitch: 0.48, swordSpin: 0,
                    lArmPitch: 0.25, lArmOut: 0.45, lElbow: 0.75,
                    rHipPitch: 0.32, rKnee: 0.38, lHipPitch: -0.22, lKnee: 0.32,
                },
            },
            // First loop of ∞: whips up-right with crisp wrist roll!
            {
                t: 0.22,
                ease: 'whip',
                pose: {
                    pelvisY: 0.92, pelvisYaw: -0.48, spineYaw: -0.46, chestYaw: -0.28,
                    spinePitch: 0.05, headYaw: 0.36,
                    rArmPitch: 2.05, rArmOut: 0.98, rElbow: 0.26,
                    rWristPitch: -0.22, rWristRoll: 0.9, swordPitch: 0.38, swordSpin: PI * 0.5,
                    lArmPitch: 0.68, lArmOut: 0.25, lElbow: 0.88,
                    lHipPitch: 0.38, lKnee: 0.36, rHipPitch: -0.28, rKnee: 0.28,
                },
            },
            // Seamless wrist inversion loop at top-right!
            {
                t: 0.31,
                ease: 'smooth',
                pose: {
                    pelvisY: 0.90, pelvisYaw: -0.56, spineYaw: -0.52,
                    rArmPitch: 2.28, rArmOut: 0.75, rElbow: 0.42,
                    rWristRoll: PI, swordPitch: 0.45, swordSpin: PI,
                    lHipPitch: 0.42, lKnee: 0.42,
                },
            },
            // Second loop of ∞: snaps diagonally down-left across the body!
            {
                t: 0.48,
                ease: 'whip',
                pose: {
                    pelvisY: 0.84, pelvisYaw: 0.56, spineYaw: 0.54, chestYaw: 0.32,
                    spinePitch: 0.22, headYaw: -0.42,
                    rArmPitch: 0.68, rArmOut: -0.96, rElbow: 0.24,
                    rWristRoll: TAU, swordPitch: 0.38, swordSpin: TAU,
                    lArmPitch: -0.48, lArmOut: 0.68, lElbow: 0.42,
                    rHipPitch: 0.52, rKnee: 0.52, lHipPitch: -0.38, lKnee: 0.34,
                },
            },
            // Smooth flourish finish
            {
                t: 0.68,
                ease: 'easeOutCubic',
                pose: {
                    pelvisY: 0.91, pelvisYaw: 0.22, spineYaw: 0.14, chestYaw: 0.08,
                    spinePitch: 0.1, headYaw: -0.15,
                    rArmPitch: 0.72, rArmOut: -0.25, rElbow: 0.55,
                    rWristRoll: TAU, swordPitch: 0.98, swordSpin: TAU,
                    lArmPitch: 0.15, lArmOut: 0.35, lElbow: 0.62,
                    rHipPitch: 0.22, rKnee: 0.32, lHipPitch: -0.14, lKnee: 0.28,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    pelvisY: 0.93, pelvisYaw: -0.15, spineYaw: 0, chestYaw: 0,
                    spinePitch: 0.06, headYaw: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    rWristRoll: TAU, swordPitch: 1.15, swordSpin: TAU,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    rHipPitch: -0.16, rKnee: 0.28, lHipPitch: 0.20, lKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 11 — Corte Cruzado com Passo Lateral (Sidestep Draw-Cut!)
    // =========================================================================
    compileMoveClip({
        id: 'combo_11_sidestep_cut',
        name: '11. Passo Lateral Cruzado',
        duration: 0.58,
        cancelStart: 0.32,
        comboWindowEnd: 0.57,
        blendIn: 0.06,
        trailColor: 0x38bdf8,
        trailWindows: [
            [0.14, 0.36, 0x38bdf8, 1.18],
        ],
        glintWindows: [[0.06, 0.15]],
        dustEvents: [0.12, 0.28],
        rootMotion: [
            { t0: 0.04, t1: 0.18, forward: 2.2, right: 4.5 },  // agile sidestep right!
            { t0: 0.18, t1: 0.34, forward: 5.0, right: -3.2 }, // cut back inward!
        ],
        hitEvents: [
            {
                t: 0.25,
                damage: 32,
                strength: 1.18,
                spinTorque: 1.1,
                verticalImpulse: 0.42,
                hitstop: 0.042,
                shake: 0.11,
                dirBiasX: 0.55,
                dirBiasZ: 0.78,
            },
        ],
        keyframes: [
            // Agile sidestep coil right with sword tucked diagonally low-right
            {
                t: 0.0,
                pose: {
                    bodyLeanRoll: 0.22, pelvisY: 0.80, pelvisYaw: -0.78, spineYaw: -0.68,
                    spinePitch: 0.22, headYaw: 0.72,
                    rArmPitch: 0.22, rArmOut: 0.98, rElbow: 0.78,
                    swordPitch: 0.75, swordRoll: 0.65, swordSpin: 0,
                    lArmPitch: 0.95, lArmOut: -0.22, lElbow: 0.95,
                    rHipPitch: -0.28, rHipOut: 0.48, rKnee: 0.62,
                    lHipPitch: 0.32, lHipOut: 0.28, lKnee: 0.58,
                },
            },
            {
                t: 0.15,
                ease: 'easeOutQuad',
                pose: {
                    bodyLeanRoll: 0.26, pelvisY: 0.76, pelvisYaw: -0.92, spineYaw: -0.76,
                    rArmPitch: 0.15, rArmOut: 1.18, rElbow: 0.55, swordPitch: 0.48,
                    rHipPitch: -0.32, rHipOut: 0.56, rKnee: 0.72,
                },
            },
            // Whipping upward-left cross-body draw slash!
            {
                t: 0.32,
                ease: 'whip',
                pose: {
                    bodyLeanRoll: -0.18, pelvisY: 0.90, pelvisYaw: 0.72, spineYaw: 0.62, chestYaw: 0.38,
                    spinePitch: 0.08, headYaw: -0.65,
                    rArmPitch: 2.18, rArmOut: -0.82, rElbow: 0.18,
                    rWristPitch: -0.18, swordPitch: 0.28, swordRoll: -0.65,
                    lArmPitch: -0.62, lArmOut: 0.85, lElbow: 0.32,
                    lHipPitch: 0.52, lHipOut: 0.22, lKnee: 0.42,
                    rHipPitch: -0.38, rHipOut: 0.16, rKnee: 0.28,
                },
            },
            // Smooth stance gather ready for the climactic 12th hit!
            {
                t: 0.54,
                ease: 'easeOutCubic',
                pose: {
                    bodyLeanRoll: 0, pelvisY: 0.90, pelvisYaw: 0.32, spineYaw: 0.22, chestYaw: 0.12,
                    headYaw: -0.22,
                    rArmPitch: 1.45, rArmOut: -0.32, rElbow: 0.48,
                    swordPitch: 0.88, swordRoll: 0,
                    lArmPitch: -0.1, lArmOut: 0.42, lElbow: 0.58,
                    lHipPitch: 0.28, lKnee: 0.34, rHipPitch: -0.22, rKnee: 0.3,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    bodyLeanRoll: 0, pelvisY: 0.93, pelvisYaw: -0.15, spineYaw: 0, chestYaw: 0,
                    spinePitch: 0.06, headYaw: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordRoll: 0.08,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    lHipPitch: 0.2, lKnee: 0.28, rHipPitch: -0.18, rKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // HIT 12 — Tornado Final com Floreio Duplo 720° (Climactic Combo Finisher!)
    // =========================================================================
    compileMoveClip({
        id: 'combo_12_whirlwind_finisher',
        name: '12. Tornado Final + Floreio 720°',
        duration: 0.96,
        cancelStart: 0.62,
        comboWindowEnd: 0.95,
        blendIn: 0.065,
        trailColor: 0xfbbf24,
        trailWindows: [
            [0.12, 0.48, 0xfbbf24, 1.45], // blazing golden finisher arc!
            [0.52, 0.82, 0x7dd3fc, 0.55], // iconic 720° flourish spin trail!
        ],
        glintWindows: [[0.56, 0.78]],
        dustEvents: [0.12, 0.44],
        rootMotion: [
            { t0: 0.10, t1: 0.44, forward: 6.4, right: 0 },
        ],
        hitEvents: [
            {
                t: 0.24,
                damage: 24,
                strength: 1.0,
                spinTorque: 1.2,
                verticalImpulse: 0.35,
                hitstop: 0.032,
                shake: 0.1,
                dirBiasX: 0.6,
                dirBiasZ: 0.6,
            },
            {
                t: 0.38,
                damage: 46,
                strength: 1.6,
                spinTorque: 1.65,
                verticalImpulse: 0.5,
                hitstop: 0.062,
                shake: 0.22,
                dirBiasX: 0.75,
                dirBiasZ: 0.85,
            },
        ],
        keyframes: [
            // Deep launch coil
            {
                t: 0.0,
                pose: {
                    bodySpinYaw: 0, hopY: 0, pelvisY: 0.74, pelvisYaw: -0.65, spineYaw: -0.58,
                    spinePitch: 0.26, headYaw: 0.55,
                    rArmPitch: 1.25, rArmOut: 1.25, rElbow: 0.48,
                    swordPitch: 0.35, swordRoll: 1.35, swordSpin: 0, swordToss: 0,
                    lArmPitch: 0.92, lArmOut: -0.25, lElbow: 1.05,
                    lHipPitch: 0.55, lKnee: 0.78, rHipPitch: -0.42, rKnee: 0.68,
                },
            },
            // Airborne spinning whirlwind cut (first 210°)
            {
                t: 0.24,
                ease: 'easeInQuad',
                pose: {
                    bodySpinYaw: PI * 1.25, hopY: 0.54, bodyLeanPitch: 0.14,
                    pelvisY: 0.90, pelvisYaw: 0.22, spineYaw: 0.32, spinePitch: 0.12,
                    rArmPitch: 1.65, rArmOut: 1.42, rElbow: 0.10,
                    swordPitch: 0.15, swordRoll: 1.48,
                    lArmPitch: 0.45, lArmOut: 0.92, lElbow: 0.45,
                    lHipPitch: 0.48, lKnee: 0.88, rHipPitch: -0.28, rKnee: 0.75,
                },
            },
            // Explosive landing cleave completing full 360°!
            {
                t: 0.44,
                ease: 'easeOutQuart',
                pose: {
                    bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.18,
                    pelvisY: 0.72, pelvisYaw: 0.65, spineYaw: 0.58, chestYaw: 0.38,
                    spinePitch: 0.26, headYaw: -0.58,
                    rArmPitch: 0.95, rArmOut: -1.05, rElbow: 0.18,
                    swordPitch: 0.28, swordRoll: 1.15,
                    lArmPitch: -0.68, lArmOut: 0.85, lElbow: 0.32,
                    rHipPitch: 0.72, rKnee: 0.82, lHipPitch: -0.58, lKnee: 0.52,
                },
            },
            // Iconic Hero Pose + DOUBLE 720° Sword Flourish Twirl with micro-toss!
            {
                t: 0.66,
                ease: 'easeInOutCubic',
                pose: {
                    bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.02,
                    pelvisY: 0.92, pelvisYaw: -0.28, spineYaw: -0.22, chestYaw: -0.14,
                    spinePitch: 0.04, headYaw: 0.22,
                    rArmPitch: 1.38, rArmOut: 0.85, rElbow: 0.38,
                    rWristPitch: -0.15, swordPitch: 0.88, swordRoll: 0.12,
                    swordSpin: TAU, swordToss: 0.12,
                    lArmPitch: 0.35, lArmOut: 0.42, lElbow: 0.68,
                    lHipPitch: 0.32, lKnee: 0.36, rHipPitch: -0.26, rKnee: 0.30,
                },
            },
            // Second 360° flourish catch into crisp ready stance!
            {
                t: 0.84,
                ease: 'easeOutBack',
                pose: {
                    bodySpinYaw: TAU, pelvisY: 0.93, pelvisYaw: -0.22, spineYaw: -0.12,
                    headYaw: 0.08,
                    rArmPitch: 0.68, rArmOut: 0.48, rElbow: 0.56,
                    swordPitch: 1.12, swordRoll: 0.08, swordSpin: TAU * 2, swordToss: 0,
                    lArmPitch: 0.34, lArmOut: 0.32, lElbow: 0.68,
                    lHipPitch: 0.24, lKnee: 0.30, rHipPitch: -0.20, rKnee: 0.28,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    bodySpinYaw: TAU, pelvisY: 0.93, pelvisYaw: -0.18, spineYaw: 0,
                    headYaw: 0, rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordSpin: TAU * 2, swordToss: 0,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    lHipPitch: 0.20, lKnee: 0.28, rHipPitch: -0.18, rKnee: 0.28,
                },
            },
        ],
    }),
];

/**
 * 3 Distinct Special Attacks mapped to Special Buttons 1, 2, 3.
 */
export const ONE_HAND_SWORD_SPECIALS = [
    // =========================================================================
    // SPECIAL 1 — Corte Relâmpago (Iaijutsu Flash Dash + Delayed Air Slice!)
    // =========================================================================
    compileMoveClip({
        id: 'special_1_flash_dash',
        name: 'ESP 1 • Corte Relâmpago',
        shortLabel: 'RELÂMPAGO',
        cooldown: 2.8,
        duration: 0.98,
        cancelStart: 0.78,
        blendIn: 0.06,
        isSpecial: true,
        specialIndex: 0,
        trailColor: 0x22d3ee,
        trailWindows: [
            [0.24, 0.48, 0x22d3ee, 1.75],
            [0.64, 0.84, 0xe0f2fe, 0.6],
        ],
        glintWindows: [[0.08, 0.26], [0.64, 0.78]],
        dustEvents: [0.24, 0.32, 0.42],
        rootMotion: [
            { t0: 0.23, t1: 0.40, forward: 16.5, right: 0 }, // blistering iaijutsu dash!
            { t0: 0.40, t1: 0.50, forward: 2.5, right: 0 },  // skid decelerate
        ],
        hitEvents: [
            {
                t: 0.31,
                damage: 42,
                strength: 1.4,
                spinTorque: 1.5,
                verticalImpulse: 0.15,
                hitstop: 0.055,
                shake: 0.2,
                dirBiasX: 0.8,
                dirBiasZ: 0.6,
                rangeBonus: 1.3,
            },
            {
                // Delayed anime air-pressure slice right as the stickman flicks the sword!
                t: 0.66,
                damage: 34,
                strength: 1.25,
                spinTorque: -1.4,
                verticalImpulse: 0.45,
                hitstop: 0.045,
                shake: 0.16,
                dirBiasX: -0.7,
                dirBiasZ: 0.4,
                rangeBonus: 2.8,
            },
        ],
        keyframes: [
            // Low coiled iai draw stance: blade tucked horizontally at left hip with bright glint!
            {
                t: 0.0,
                pose: {
                    pelvisY: 0.66, bodyLeanPitch: 0.24, pelvisYaw: 0.42, spineYaw: 0.48,
                    spinePitch: 0.34, headPitch: -0.34, headYaw: -0.38,
                    rArmPitch: 0.52, rArmOut: -0.78, rElbow: 1.25,
                    swordPitch: 1.45, swordRoll: 1.48, swordSpin: 0,
                    lArmPitch: 0.68, lArmOut: -0.32, lElbow: 1.35, // left hand near imaginary scabbard!
                    lHipPitch: 0.72, lKnee: 0.98, rHipPitch: -0.62, rKnee: 0.82,
                },
            },
            // Hold tension coil right before explosive flash release!
            {
                t: 0.22,
                ease: 'easeOutQuad',
                pose: {
                    pelvisY: 0.62, bodyLeanPitch: 0.32, pelvisYaw: 0.54, spineYaw: 0.58,
                    spinePitch: 0.40, headPitch: -0.42, headYaw: -0.48,
                    rArmPitch: 0.48, rArmOut: -0.88, rElbow: 1.38,
                    swordPitch: 1.52, swordRoll: 1.52,
                    lArmPitch: 0.62, lArmOut: -0.38, lElbow: 1.42,
                    lHipPitch: 0.78, lKnee: 1.05, rHipPitch: -0.68, rKnee: 0.88,
                },
            },
            // Blistering flash-dash draw slash sweeping wide to the right!
            {
                t: 0.38,
                ease: 'whip',
                pose: {
                    pelvisY: 0.72, bodyLeanPitch: 0.34, pelvisYaw: -0.82, spineYaw: -0.74, chestYaw: -0.42,
                    spinePitch: 0.28, headPitch: -0.32, headYaw: 0.75,
                    rArmPitch: 1.15, rArmOut: 1.48, rElbow: 0.10,
                    rWristPitch: -0.15, swordPitch: 0.14, swordRoll: 1.45,
                    lArmPitch: -0.72, lArmOut: 0.78, lElbow: 0.32,
                    rHipPitch: 0.82, rKnee: 0.88, lHipPitch: -0.75, lKnee: 0.42,
                },
            },
            // Composed anime skid pause holding blade extended behind-right
            {
                t: 0.58,
                ease: 'easeOutQuad',
                pose: {
                    pelvisY: 0.78, bodyLeanPitch: 0.14, pelvisYaw: -0.75, spineYaw: -0.62, chestYaw: -0.34,
                    spinePitch: 0.18, headYaw: 0.68, headPitch: -0.16,
                    rArmPitch: 0.85, rArmOut: 1.32, rElbow: 0.22,
                    swordPitch: 0.32, swordRoll: 1.25,
                    lArmPitch: -0.35, lArmOut: 0.52, lElbow: 0.48,
                    rHipPitch: 0.62, rKnee: 0.65, lHipPitch: -0.52, lKnee: 0.38,
                },
            },
            // Crisp standing sword-twirl flick (triggers delayed air-slice hit!)
            {
                t: 0.78,
                ease: 'easeOutCubic',
                pose: {
                    pelvisY: 0.94, bodyLeanPitch: 0.0, pelvisYaw: -0.25, spineYaw: -0.15, chestYaw: -0.05,
                    spinePitch: 0.04, headYaw: 0.15, headPitch: -0.04,
                    rArmPitch: 0.95, rArmOut: 0.62, rElbow: 0.48,
                    swordPitch: 1.05, swordRoll: 0.12, swordSpin: TAU, swordToss: 0.06,
                    lArmPitch: 0.25, lArmOut: 0.32, lElbow: 0.62,
                    rHipPitch: 0.24, rKnee: 0.30, lHipPitch: -0.20, lKnee: 0.28,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    pelvisY: 0.93, pelvisYaw: -0.18, spineYaw: 0, chestYaw: 0,
                    spinePitch: 0.06, headYaw: 0, headPitch: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordSpin: TAU, swordToss: 0,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    rHipPitch: -0.18, rKnee: 0.28, lHipPitch: 0.20, lKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // SPECIAL 2 — Dança das Lâminas (4-Hit Hyper-Fluid Blade Dance + 720° Twirl!)
    // =========================================================================
    compileMoveClip({
        id: 'special_2_blade_dance',
        name: 'ESP 2 • Dança das Lâminas',
        shortLabel: 'DANÇA',
        cooldown: 3.2,
        duration: 1.28,
        cancelStart: 1.02,
        blendIn: 0.06,
        isSpecial: true,
        specialIndex: 1,
        trailColor: 0xfbbf24,
        trailWindows: [
            [0.08, 0.78, 0xfbbf24, 1.38],
            [0.80, 1.08, 0xfef08a, 0.6],
        ],
        glintWindows: [[0.42, 0.52], [0.82, 1.0]],
        dustEvents: [0.12, 0.34, 0.56, 0.74],
        rootMotion: [
            { t0: 0.06, t1: 0.22, forward: 5.5, right: -1.4 },
            { t0: 0.22, t1: 0.44, forward: 4.5, right: 1.8 },
            { t0: 0.44, t1: 0.66, forward: 4.8, right: -1.2 },
            { t0: 0.66, t1: 0.80, forward: 4.2, right: 0 },
        ],
        hitEvents: [
            { t: 0.16, damage: 22, strength: 0.9, spinTorque: 1.1, verticalImpulse: -0.15, hitstop: 0.025, shake: 0.08, dirBiasX: 0.6, dirBiasZ: 0.7 },
            { t: 0.34, damage: 24, strength: 1.0, spinTorque: -1.35, verticalImpulse: 0.25, hitstop: 0.026, shake: 0.09, dirBiasX: -0.7, dirBiasZ: 0.6 },
            { t: 0.54, damage: 28, strength: 1.1, spinTorque: 1.15, verticalImpulse: 0.65, hitstop: 0.032, shake: 0.12, dirBiasX: 0.4, dirBiasZ: 0.75 },
            { t: 0.72, damage: 42, strength: 1.55, spinTorque: -1.5, verticalImpulse: 0.25, hitstop: 0.058, shake: 0.2, dirBiasX: -0.65, dirBiasZ: 0.9 },
        ],
        keyframes: [
            // Beat 1 windup: reverse grip coil right
            {
                t: 0.0,
                pose: {
                    bodySpinYaw: 0, pelvisY: 0.80, pelvisYaw: -0.65, spineYaw: -0.55,
                    spinePitch: 0.24, rArmPitch: 0.95, rArmOut: 1.12, rElbow: 0.75,
                    swordPitch: 1.48, swordReverse: 1.0, swordSpin: 0, swordToss: 0,
                    lArmPitch: 0.85, lArmOut: 0.15, lElbow: 1.0,
                    lHipPitch: 0.52, lKnee: 0.68, rHipPitch: -0.42, rKnee: 0.55,
                },
            },
            // Hit 1: rapid reverse-grip cross cut
            {
                t: 0.16,
                ease: 'whip',
                pose: {
                    bodySpinYaw: 0, pelvisY: 0.78, pelvisYaw: 0.68, spineYaw: 0.58,
                    rArmPitch: 1.15, rArmOut: -1.02, rElbow: 0.25,
                    swordPitch: 1.5, swordRoll: -0.8, swordReverse: 1.0,
                    lArmPitch: -0.45, lArmOut: 0.72, lElbow: 0.42,
                    rHipPitch: 0.58, rKnee: 0.62, lHipPitch: -0.45, lKnee: 0.42,
                },
            },
            // Hit 2: full -360° reverse spin cleave!
            {
                t: 0.34,
                ease: 'easeInOutCubic',
                pose: {
                    bodySpinYaw: -TAU, hopY: 0.16, pelvisY: 0.86, pelvisYaw: -0.42, spineYaw: -0.42,
                    rArmPitch: 1.52, rArmOut: 1.32, rElbow: 0.16,
                    swordPitch: 1.45, swordRoll: -1.25, swordReverse: 1.0,
                    lArmPitch: 0.55, lArmOut: 0.65, lElbow: 0.58,
                    lHipPitch: 0.42, lKnee: 0.52, rHipPitch: -0.32, rKnee: 0.45,
                },
            },
            // Mid-dance flip back to standard grip + rising corkscrew cut (Hit 3)!
            {
                t: 0.54,
                ease: 'whip',
                pose: {
                    bodySpinYaw: -TAU, hopY: 0.28, pelvisY: 0.94, pelvisYaw: 0.58, spineYaw: 0.52,
                    spinePitch: -0.06, rArmPitch: 2.48, rArmOut: -0.68, rElbow: 0.18,
                    swordPitch: 0.32, swordRoll: 0.45, swordReverse: 0.0, swordSpin: TAU,
                    lArmPitch: -0.52, lArmOut: 0.78, lElbow: 0.35,
                    rHipPitch: 0.48, rKnee: 0.42, lHipPitch: -0.36, lKnee: 0.32,
                },
            },
            // Hit 4: spinning cross-cleave finisher (+360° back to 0)!
            {
                t: 0.74,
                ease: 'whip',
                pose: {
                    bodySpinYaw: 0, hopY: 0, pelvisY: 0.78, pelvisYaw: -0.72, spineYaw: -0.64,
                    spinePitch: 0.24, headYaw: 0.62,
                    rArmPitch: 1.18, rArmOut: 1.38, rElbow: 0.14,
                    swordPitch: 0.24, swordRoll: 1.35, swordReverse: 0, swordSpin: TAU,
                    lArmPitch: 0.72, lArmOut: 0.22, lElbow: 0.88,
                    lHipPitch: 0.64, lKnee: 0.72, rHipPitch: -0.52, rKnee: 0.48,
                },
            },
            // Virtuoso 720° blade dance flourish!
            {
                t: 0.90,
                ease: 'easeInOutCubic',
                pose: {
                    bodySpinYaw: 0, pelvisY: 0.92, pelvisYaw: -0.22, spineYaw: -0.14,
                    spinePitch: 0.04, headYaw: 0.16,
                    rArmPitch: 1.48, rArmOut: 0.82, rElbow: 0.42,
                    swordPitch: 0.85, swordRoll: 0.15, swordSpin: TAU * 3, swordToss: 0.13,
                    lArmPitch: 0.32, lArmOut: 0.38, lElbow: 0.65,
                    lHipPitch: 0.28, lKnee: 0.32, rHipPitch: -0.22, rKnee: 0.28,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    bodySpinYaw: 0, pelvisY: 0.93, pelvisYaw: -0.18, spineYaw: 0,
                    spinePitch: 0.06, headYaw: 0,
                    rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordSpin: TAU * 3, swordToss: 0,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    lHipPitch: 0.20, lKnee: 0.28, rHipPitch: -0.18, rKnee: 0.28,
                },
            },
        ],
    }),

    // =========================================================================
    // SPECIAL 3 — Fúria Celeste (Spiral Aerial Leap + Meteoric Slam!)
    // =========================================================================
    compileMoveClip({
        id: 'special_3_celestial_slam',
        name: 'ESP 3 • Fúria Celeste',
        shortLabel: 'FÚRIA',
        cooldown: 3.6,
        duration: 1.24,
        cancelStart: 0.98,
        blendIn: 0.065,
        isSpecial: true,
        specialIndex: 2,
        trailColor: 0xa855f7,
        trailWindows: [
            [0.10, 0.72, 0xa855f7, 1.65],
            [0.78, 1.02, 0xe9d5ff, 0.55],
        ],
        glintWindows: [[0.42, 0.54], [0.80, 0.94]],
        dustEvents: [0.10, 0.66],
        rootMotion: [
            { t0: 0.10, t1: 0.48, forward: 4.4, right: 0 },
            { t0: 0.48, t1: 0.68, forward: 5.8, right: 0 },
        ],
        hitEvents: [
            { t: 0.20, damage: 24, strength: 1.05, spinTorque: 1.2, verticalImpulse: 1.1, hitstop: 0.032, shake: 0.1, dirBiasX: 0.4, dirBiasZ: 0.5 },
            { t: 0.38, damage: 26, strength: 1.1, spinTorque: 1.3, verticalImpulse: 1.2, hitstop: 0.032, shake: 0.12, dirBiasX: -0.4, dirBiasZ: 0.5 },
            {
                t: 0.64,
                damage: 58,
                strength: 1.85,
                spinTorque: 0.15,
                verticalImpulse: -1.85, // massive meteoric slam!
                hitstop: 0.072,
                shake: 0.28,
                dirBiasX: 0.0,
                dirBiasZ: 0.85,
                rangeBonus: 1.1,
                shockwave: true,
            },
        ],
        keyframes: [
            // Deep spring crouch
            {
                t: 0.0,
                pose: {
                    bodySpinYaw: 0, hopY: 0, pelvisY: 0.64, pelvisYaw: -0.58, spineYaw: -0.52,
                    spinePitch: 0.38, rArmPitch: -0.25, rArmOut: 0.85, rElbow: 0.45,
                    swordPitch: 0.52, swordSpin: 0, swordToss: 0,
                    lArmPitch: 0.85, lArmOut: 0.22, lElbow: 0.95,
                    lHipPitch: 0.68, lKnee: 1.02, rHipPitch: -0.42, rKnee: 0.92,
                },
            },
            // Rising spiral slash #1 launching skyward!
            {
                t: 0.24,
                ease: 'easeOutQuad',
                pose: {
                    bodySpinYaw: PI * 1.15, hopY: 1.08, pelvisY: 0.94,
                    spinePitch: -0.14, rArmPitch: 2.05, rArmOut: 1.25, rElbow: 0.15,
                    swordPitch: 0.22, swordRoll: 0.95,
                    lArmPitch: 0.72, lArmOut: 0.85, lElbow: 0.45,
                    lHipPitch: 0.62, lKnee: 1.05, rHipPitch: -0.25, rKnee: 0.65,
                },
            },
            // High apex! Completes 360° spiral and raises sword high overhead with blade glint!
            {
                t: 0.46,
                ease: 'easeOutCubic',
                pose: {
                    bodySpinYaw: TAU, hopY: 1.62, bodyLeanPitch: -0.15, pelvisY: 0.96,
                    spinePitch: -0.28, chestPitch: -0.22, headPitch: 0.42,
                    rArmPitch: 3.25, rArmOut: 0.22, rElbow: 0.85,
                    swordPitch: 0.55, swordRoll: 0,
                    lArmPitch: 2.15, lArmOut: 0.42, lElbow: 0.52,
                    lHipPitch: 0.85, lKnee: 1.25, rHipPitch: -0.45, rKnee: 1.05,
                },
            },
            // Meteoric dive slam impact into the checkered floor!
            {
                t: 0.66,
                ease: 'easeInExpo',
                pose: {
                    bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.28, pelvisY: 0.58,
                    spinePitch: 0.48, chestPitch: 0.18, headPitch: -0.28,
                    rArmPitch: 0.45, rArmOut: -0.05, rElbow: 0.14,
                    rWristPitch: 0.48, swordPitch: 0.68,
                    lArmPitch: -0.78, lArmOut: 0.75, lElbow: 0.28,
                    rHipPitch: 0.85, rKnee: 1.12, lHipPitch: -0.68, lKnee: 0.92,
                },
            },
            // Heroic low impact hold
            {
                t: 0.76,
                ease: 'easeOutQuad',
                pose: {
                    bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0.22, pelvisY: 0.62,
                    spinePitch: 0.42, rArmPitch: 0.42, rArmOut: -0.05, rElbow: 0.18,
                    swordPitch: 0.78,
                    rHipPitch: 0.82, rKnee: 1.05, lHipPitch: -0.64, lKnee: 0.84,
                },
            },
            // Rises gracefully spinning sword 360° in right hand
            {
                t: 0.92,
                ease: 'easeOutCubic',
                pose: {
                    bodySpinYaw: TAU, hopY: 0, bodyLeanPitch: 0, pelvisY: 0.92,
                    pelvisYaw: -0.25, spineYaw: -0.15, spinePitch: 0.05, headPitch: 0,
                    rArmPitch: 1.25, rArmOut: 0.65, rElbow: 0.48,
                    swordPitch: 0.98, swordSpin: TAU, swordToss: 0.08,
                    lArmPitch: 0.28, lArmOut: 0.36, lElbow: 0.62,
                    rHipPitch: 0.12, rKnee: 0.32, lHipPitch: 0.18, lKnee: 0.30,
                },
            },
            {
                t: 1.0,
                ease: 'smooth',
                pose: {
                    bodySpinYaw: TAU, pelvisY: 0.93, pelvisYaw: -0.18, spineYaw: 0,
                    spinePitch: 0.06, rArmPitch: 0.44, rArmOut: 0.32, rElbow: 0.58,
                    swordPitch: 1.15, swordSpin: TAU, swordToss: 0,
                    lArmPitch: 0.32, lArmOut: 0.28, lElbow: 0.65,
                    rHipPitch: -0.18, rKnee: 0.28, lHipPitch: 0.20, lKnee: 0.28,
                },
            },
        ],
    }),
];

export const MOVESET_REGISTRY = {
    one_hand_sword_flow: {
        combo: ONE_HAND_SWORD_COMBO,
        specials: ONE_HAND_SWORD_SPECIALS,
    },
};
