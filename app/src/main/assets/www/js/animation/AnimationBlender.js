import { createNeutralPose, POSE_KEYS } from './SkeletonRig.js';

/**
 * Tailored easing curves for katana whip timing.
 */
export const Easing = {
    linear: (t) => t,
    smooth: (t) => t * t * (3 - 2 * t),
    smoother: (t) => t * t * t * (t * (t * 6 - 15) + 10),
    easeInQuad: (t) => t * t,
    easeOutQuad: (t) => 1 - (1 - t) * (1 - t),
    easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    easeInCubic: (t) => t * t * t,
    easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
    easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    easeOutQuart: (t) => 1 - Math.pow(1 - t, 4),
    easeInExpo: (t) => (t === 0 ? 0 : Math.pow(2, 10 * t - 10)),
    easeOutExpo: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    easeOutBack: (t) => {
        const c1 = 1.25;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    // Explosive katana whip: launches fast out of coil and glides smoothly into follow-through
    whip: (t) => {
        if (t <= 0) return 0;
        if (t >= 1) return 1;
        return 1 - Math.pow(1 - t, 3.2);
    },
};

const TWO_PI = Math.PI * 2;

export function wrapAnglePi(a) {
    let r = (a + Math.PI) % TWO_PI;
    if (r < 0) r += TWO_PI;
    return r - Math.PI;
}

export function clonePose(pose) {
    const out = {};
    for (let i = 0; i < POSE_KEYS.length; i++) {
        const k = POSE_KEYS[i];
        out[k] = pose[k];
    }
    return out;
}

/**
 * Evaluates a keyframed katana clip at `timeSec` using C1-continuous Catmull-Rom
 * spline interpolation across keyframes so motion NEVER stops/hiccups at intermediate keys!
 * Segments marked with explicit high-energy `whip` or `easeInExpo` remap the spline
 * time parameter `s` so the blade accelerates explosively while STILL keeping smooth curves!
 */
export function evaluateClipPose(clip, timeSec, basePose, outPose) {
    const duration = clip.duration;
    const u = Math.max(0, Math.min(1, timeSec / duration));
    const keys = clip.keyframes;
    const lastIdx = keys.length - 1;

    let idxA = 0;
    let idxB = lastIdx;
    for (let i = 0; i < lastIdx; i++) {
        if (u >= keys[i].t && u <= keys[i + 1].t) {
            idxA = i;
            idxB = i + 1;
            break;
        }
    }

    const kfPrev = keys[Math.max(0, idxA - 1)];
    const kfA = keys[idxA];
    const kfB = keys[idxB];
    const kfNext = keys[Math.min(lastIdx, idxB + 1)];

    const span = Math.max(0.00001, kfB.t - kfA.t);
    const localT = Math.max(0, Math.min(1, (u - kfA.t) / span));

    // Apply segment timing warp (smooth spline by default; crisp whip/dive when authored)
    const easeName = kfB.ease || 'spline';
    const s = easeName === 'spline' ? localT : (Easing[easeName] ? Easing[easeName](localT) : localT);

    // Cubic Hermite basis functions
    const s2 = s * s;
    const s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1;
    const h10 = s3 - 2 * s2 + s;
    const h01 = -2 * s3 + 3 * s2;
    const h11 = s3 - s2;

    const posePrev = kfPrev._resolved;
    const poseA = kfA._resolved;
    const poseB = kfB._resolved;
    const poseNext = kfNext._resolved;

    // Non-uniform Catmull-Rom tension scaling so tightly spaced keyframes never overshoot wildly
    const dtPrev = Math.max(0.04, kfB.t - kfPrev.t);
    const dtNext = Math.max(0.04, kfNext.t - kfA.t);
    const tension = 0.42; // Silky smooth C1 curve without overshoot artifacts

    for (let i = 0; i < POSE_KEYS.length; i++) {
        const k = POSE_KEYS[i];
        const p0 = posePrev[k] !== undefined ? posePrev[k] : basePose[k];
        const p1 = poseA[k] !== undefined ? poseA[k] : basePose[k];
        const p2 = poseB[k] !== undefined ? poseB[k] : basePose[k];
        const p3 = poseNext[k] !== undefined ? poseNext[k] : basePose[k];

        // Keep unconstrained monotonic spins (bodySpinYaw, swordSpin) and hopY strictly bounded cleanly
        if (k === 'hopY' || k === 'swordToss' || k === 'swordReverse') {
            outPose[k] = p1 + (p2 - p1) * (easeName === 'spline' ? Easing.smooth(localT) : s);
            continue;
        }

        const m1 = idxA === 0 ? (p2 - p1) * 0.5 : ((p2 - p0) / dtPrev) * span * tension;
        const m2 = idxB === lastIdx ? (p2 - p1) * 0.5 : ((p3 - p1) / dtNext) * span * tension;

        outPose[k] = h00 * p1 + h10 * m1 + h01 * p2 + h11 * m2;
    }

    return outPose;
}

/**
 * Pre-resolves sparse keyframes into full pose snapshots for fast O(1) spline lookup.
 */
export function compileMoveClip(moveDef) {
    const neutral = createNeutralPose();
    const keys = moveDef.keyframes;
    const running = { ...neutral };

    for (let i = 0; i < keys.length; i++) {
        const kf = keys[i];
        if (kf.pose) {
            for (const ch of Object.keys(kf.pose)) {
                running[ch] = kf.pose[ch];
            }
        }
        kf._resolved = { ...running };
    }
    return moveDef;
}

/**
 * Per-channel anatomical spring parameters (omega = speed, zeta = damping).
 * Lower omega on upper-body/arms creates authentic martial-arts overlapping action
 * (pelvis leads -> spine twists -> shoulder whips -> wrist & katana snap through!).
 */
function getSpringProfile(channel) {
    if (channel === 'hopY' || channel === 'bodySpinYaw') {
        return { omega: 34, zeta: 0.96 };
    }
    if (channel === 'swordSpin' || channel === 'swordReverse' || channel === 'swordToss') {
        return { omega: 30, zeta: 0.92 };
    }
    if (channel.startsWith('rWrist') || channel.startsWith('sword')) {
        return { omega: 27, zeta: 0.86 }; // Silky blade follow-through!
    }
    if (channel.startsWith('rArm') || channel === 'rElbow') {
        return { omega: 26, zeta: 0.90 };
    }
    if (channel.startsWith('lArm') || channel === 'lElbow') {
        return { omega: 16, zeta: 0.84 }; // Fluid counterweight balance arm!
    }
    if (channel.startsWith('head')) {
        return { omega: 17, zeta: 0.92 };
    }
    if (channel.startsWith('spine') || channel.startsWith('chest')) {
        return { omega: 20, zeta: 0.89 }; // Overlapping S-curve torso whip!
    }
    if (channel.startsWith('pelvis') || channel.startsWith('bodyLean')) {
        return { omega: 22, zeta: 0.92 };
    }
    // Legs (hips, knees, ankles): agile & grounded, zero jerky corners
    return { omega: 23, zeta: 0.93 };
}

const SPRING_PROFILES = {};
for (const k of POSE_KEYS) {
    SPRING_PROFILES[k] = getSpringProfile(k);
}

/**
 * Velocity-Preserving Second-Order Spring-Damper Pose Solver.
 * Guarantees silky C1 continuity (position + velocity) across EVERY state transition:
 * idle <-> walk <-> run <-> turn <-> stop <-> 24 combos <-> 3 specials.
 * Literally eliminates every "puxão duro" (hard tug/snap)!
 */
export class PoseBlender {
    constructor() {
        this.current = createNeutralPose();
        this.velocity = {};
        for (let i = 0; i < POSE_KEYS.length; i++) {
            this.velocity[POSE_KEYS[i]] = 0;
        }
        this._softnessTimer = 0;
        this._softnessDuration = 0;
        this._softnessMinScale = 0.55;
    }

    /**
     * Begins a silky transition between states without zeroing velocity!
     * Temporarily softens spring stiffness for `durationSec` so transitions glide seamlessly
     * and wraps full-rotation spin channels modulo 2π so 360° spins never unwind backward.
     */
    beginCrossfade(durationSec = 0.14) {
        this.current.bodySpinYaw = wrapAnglePi(this.current.bodySpinYaw);
        this.current.swordSpin = wrapAnglePi(this.current.swordSpin);
        this.current.rWristRoll = wrapAnglePi(this.current.rWristRoll);

        this._softnessDuration = Math.max(0.05, durationSec);
        this._softnessTimer = this._softnessDuration;
    }

    /**
     * Integrates exact semi-implicit critically-damped springs per bone channel.
     * Sub-steps when dt is large so stability is guaranteed at any framerate.
     */
    update(targetPose, dt, agilityScale = 1.0) {
        if (dt <= 0.00001) return this.current;

        // Smooth softness ramp during transitions (starts gentle, ramps cleanly to full crispness)
        let transMult = 1.0;
        if (this._softnessTimer > 0) {
            this._softnessTimer = Math.max(0, this._softnessTimer - dt);
            const progress = 1 - this._softnessTimer / Math.max(0.001, this._softnessDuration);
            transMult = this._softnessMinScale + (1 - this._softnessMinScale) * Easing.smooth(progress);
        }

        // Unconditionally stable implicit damped harmonic oscillator:
        // guaranteed NEVER to diverge or blow up at any framerate (even 10fps software WebGL)!
        const subSteps = dt > 0.025 ? 2 : 1;
        const h = dt / subSteps;

        for (let step = 0; step < subSteps; step++) {
            for (let i = 0; i < POSE_KEYS.length; i++) {
                const k = POSE_KEYS[i];
                const prof = SPRING_PROFILES[k];
                const w = prof.omega * agilityScale * transMult;
                const z = prof.zeta;

                const x = this.current[k];
                const v = this.velocity[k];
                const target = targetPose[k];

                const f = 1 + 2 * z * w * h + w * w * h * h;
                const newV = (v + w * w * (target - x) * h) / f;
                let newX = x + newV * h;

                if (k === 'hopY') {
                    newX = Math.max(0, Math.min(3.0, newX));
                }

                this.velocity[k] = newV;
                this.current[k] = newX;
            }
        }

        return this.current;
    }
}
