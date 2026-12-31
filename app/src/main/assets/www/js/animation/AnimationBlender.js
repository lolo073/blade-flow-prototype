import { createNeutralPose, POSE_KEYS } from './SkeletonRig.js';

/**
 * Tailored easing functions for crisp martial-arts sword choreography:
 * snappy accelerations, elastic follow-throughs, and smooth anticipation coils.
 */
export const Easing = {
    linear: (t) => t,
    smooth: (t) => t * t * (3 - 2 * t),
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
        const c1 = 1.45;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    // Explosive sword whip: very fast initial snap that cushions gracefully at follow-through
    whip: (t) => {
        if (t <= 0) return 0;
        if (t >= 1) return 1;
        return 1 - Math.pow(1 - t, 3.6);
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
 * Evaluates a keyframed animation clip at normalized time u in [0, 1]
 * using per-keyframe easing curves and falling back to basePose for omitted channels.
 */
export function evaluateClipPose(clip, timeSec, basePose, outPose) {
    const duration = clip.duration;
    const u = Math.max(0, Math.min(1, timeSec / duration));
    const keys = clip.keyframes;

    // Locate surrounding keyframes
    let idxA = 0;
    let idxB = keys.length - 1;
    for (let i = 0; i < keys.length - 1; i++) {
        if (u >= keys[i].t && u <= keys[i + 1].t) {
            idxA = i;
            idxB = i + 1;
            break;
        }
    }

    const kfA = keys[idxA];
    const kfB = keys[idxB];
    const span = Math.max(0.00001, kfB.t - kfA.t);
    const localT = Math.max(0, Math.min(1, (u - kfA.t) / span));
    const easeFn = Easing[kfB.ease || 'smooth'] || Easing.smooth;
    const alpha = easeFn(localT);

    // Resolve each channel by finding the latest specified value <= idxA and earliest >= idxB
    // (Pre-baked dense keyframes make this O(1) per channel!)
    const poseA = kfA._resolved;
    const poseB = kfB._resolved;

    for (let i = 0; i < POSE_KEYS.length; i++) {
        const k = POSE_KEYS[i];
        const vA = poseA[k] !== undefined ? poseA[k] : basePose[k];
        const vB = poseB[k] !== undefined ? poseB[k] : basePose[k];
        outPose[k] = vA + (vB - vA) * alpha;
    }

    return outPose;
}

/**
 * Pre-resolves sparse keyframes in a move clip so every keyframe smoothly holds/interpolates
 * channels without unexpected jumps.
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
 * Smooth Pose Blender with zero-snap crossfading between locomotion and combat moves.
 * Automatically normalizes unconstrained spin channels (bodySpinYaw, swordSpin) modulo 2π
 * on transition so 360° spins never unwind backward!
 */
export class PoseBlender {
    constructor() {
        this.current = createNeutralPose();
        this._from = createNeutralPose();
        this._blendTime = 0;
        this._blendDuration = 0;
    }

    /**
     * Captures the exact live pose as the starting anchor for a smooth crossfade.
     */
    beginCrossfade(durationSec = 0.085) {
        for (let i = 0; i < POSE_KEYS.length; i++) {
            const k = POSE_KEYS[i];
            this._from[k] = this.current[k];
        }
        // Normalize full-circle spin channels so a completed 360°/720° spin transitions seamlessly to 0
        this._from.bodySpinYaw = wrapAnglePi(this._from.bodySpinYaw);
        this._from.swordSpin = wrapAnglePi(this._from.swordSpin);
        this._from.rWristRoll = wrapAnglePi(this._from.rWristRoll);

        this._blendDuration = Math.max(0.015, durationSec);
        this._blendTime = 0;
    }

    /**
     * Blends the target pose into `this.current`.
     */
    update(targetPose, dt) {
        if (this._blendDuration > 0 && this._blendTime < this._blendDuration) {
            this._blendTime += dt;
            const raw = Math.min(1, this._blendTime / this._blendDuration);
            const w = Easing.smooth(raw);
            for (let i = 0; i < POSE_KEYS.length; i++) {
                const k = POSE_KEYS[i];
                this.current[k] = this._from[k] + (targetPose[k] - this._from[k]) * w;
            }
        } else {
            for (let i = 0; i < POSE_KEYS.length; i++) {
                const k = POSE_KEYS[i];
                this.current[k] = targetPose[k];
            }
        }
        return this.current;
    }
}
