import { createNeutralPose, POSE_KEYS } from './SkeletonRig.js';
import { Easing } from './AnimationBlender.js';

/**
 * Smooth C-infinity soft positive clamp (replaces hard Math.max corners that cause stiff knee snaps!).
 */
function softPlus(x, smoothness = 0.09) {
    return 0.5 * (x + Math.sqrt(x * x + smoothness));
}

/**
 * Ultra-fluid Samurai / Katana Locomotion Animator:
 *   - Natural low-side katana carry ("segurando um pouco mais para baixo")
 *   - Zero sharp knee/hip velocity corners (softPlus curves + smooth figure-8 hip sway)
 *   - Real acceleration forward-drive lean, curve banking, and cushioned braking settle
 *   - Organic breathing idle with subtle weight shift & occasional relaxed katana twirl
 */
export class LocomotionAnimator {
    constructor() {
        this.gaitPhase = 0;
        this.idleTime = 0;
        this.idleFlourishTimer = 4.0;
        this.idleFlourishProgress = -1;

        this.smoothSpeed = 0;
        this.smoothAccel = 0;
        this.smoothBank = 0;
        this.bladeLag = 0;

        this._idlePose = createNeutralPose();
        this._walkPose = createNeutralPose();
        this._runPose = createNeutralPose();
        this._outPose = createNeutralPose();
    }

    resetFlourish() {
        this.idleFlourishProgress = -1;
        this.idleFlourishTimer = 3.8 + Math.random() * 2.4;
    }

    /**
     * Evaluates continuous fluid locomotion with smooth velocity/acceleration dynamics.
     */
    evaluate(dt, time, speedNorm, turnRate, rawAccel = 0) {
        const prevSmooth = this.smoothSpeed;
        this.smoothSpeed += (speedNorm - this.smoothSpeed) * Math.min(1, dt * 9.5);
        const derivedAccel = (this.smoothSpeed - prevSmooth) / Math.max(0.008, dt);
        const blendedAccel = Math.max(-4.5, Math.min(4.5, derivedAccel * 0.65 + rawAccel * 0.35));
        this.smoothAccel += (blendedAccel - this.smoothAccel) * Math.min(1, dt * 8.5);

        const targetBank = Math.max(-0.42, Math.min(0.42, turnRate * 0.085));
        this.smoothBank += (targetBank - this.smoothBank) * Math.min(1, dt * 8.0);

        // Katana natural inertia lag when accelerating, braking, or turning
        const targetBladeLag = -this.smoothAccel * 0.095 + Math.abs(this.smoothBank) * 0.18;
        this.bladeLag += (targetBladeLag - this.bladeLag) * Math.min(1, dt * 7.5);

        if (this.smoothSpeed > 0.03) {
            const freq = 5.2 + this.smoothSpeed * 6.0;
            this.gaitPhase += dt * freq;
            this.idleTime = 0;
            this.resetFlourish();
        } else {
            this.idleTime += dt;
            if (this.idleFlourishProgress < 0) {
                this.idleFlourishTimer -= dt;
                if (this.idleFlourishTimer <= 0) {
                    this.idleFlourishProgress = 0;
                }
            } else {
                this.idleFlourishProgress += dt / 1.05;
                if (this.idleFlourishProgress >= 1) {
                    this.resetFlourish();
                }
            }
        }

        this._evalIdle(time, this._idlePose);
        this._evalWalk(this.gaitPhase, this.smoothBank, this._walkPose);
        this._evalRun(this.gaitPhase, this.smoothBank, this._runPose);

        // Ultra-smooth 3-way locomotion blend (Idle -> Walk -> Run)
        const sp = this.smoothSpeed;
        if (sp <= 0.42) {
            const w = Easing.smoother(sp / 0.42);
            this._lerpInto(this._idlePose, this._walkPose, w, this._outPose);
        } else {
            const w = Easing.smoother((sp - 0.42) / 0.58);
            this._lerpInto(this._walkPose, this._runPose, w, this._outPose);
        }

        // Layer organic acceleration drive & cushioned braking settle (zero stiffness!)
        const acc = this.smoothAccel;
        this._outPose.bodyLeanPitch += acc * 0.055;
        this._outPose.spinePitch += acc * 0.045;
        this._outPose.pelvisY -= Math.min(0.05, Math.abs(acc) * 0.012);
        this._outPose.headPitch -= acc * 0.04;

        // Katana trails organically with body momentum
        this._outPose.rArmPitch += this.bladeLag * 0.55;
        this._outPose.rWristPitch += this.bladeLag * 0.45;
        this._outPose.swordPitch += this.bladeLag * 0.35;

        return this._outPose;
    }

    _evalIdle(time, p) {
        const breath = Math.sin(time * 2.15);
        const sway = Math.sin(time * 1.05);
        const micro = Math.sin(time * 3.1 + 0.7);

        p.hopY = 0;
        p.bodySpinYaw = 0;
        p.bodyLeanPitch = 0;
        p.bodyLeanRoll = sway * 0.032;

        // Supple, grounded samurai stance with living breathing wave
        p.pelvisY = 0.92 + breath * 0.014;
        p.pelvisPitch = 0.045;
        p.pelvisYaw = -0.26 + sway * 0.035;
        p.pelvisRoll = sway * 0.028;

        p.spinePitch = 0.065 + breath * 0.022;
        p.spineYaw = 0.14 - sway * 0.02;
        p.spineRoll = -sway * 0.022;

        p.chestPitch = 0.035 + breath * 0.024;
        p.chestYaw = 0.12;
        p.chestRoll = -sway * 0.01;

        p.headPitch = -0.06 - breath * 0.018;
        p.headYaw = -0.02 + sway * 0.025;
        p.headRoll = -sway * 0.024;

        // Right arm: RELAXED LOW-SIDE KATANA HOLD ("segurando ela um pouco mais para baixo")
        // Arm hangs naturally lower at the right side, curved katana angled sleekly down-back!
        p.rArmPitch = -0.14 + breath * 0.03;
        p.rArmOut = 0.24 + sway * 0.025;
        p.rArmTwist = 0.08;
        p.rElbow = 0.26 - breath * 0.025;
        p.rWristPitch = 0.24 + micro * 0.025;
        p.rWristYaw = 0.06;
        p.rWristRoll = 0.12;

        p.swordPitch = 1.56 + Math.sin(time * 2.15 - 0.6) * 0.035;
        p.swordYaw = -0.06;
        p.swordRoll = 0.10;
        p.swordSpin = 0;
        p.swordReverse = 0;
        p.swordToss = 0;

        // Effortless idle katana wrist twirl every few seconds!
        if (this.idleFlourishProgress >= 0) {
            const u = this.idleFlourishProgress;
            const lift = Math.sin(u * Math.PI);
            p.rArmPitch += lift * 0.58;
            p.rArmOut += lift * 0.34;
            p.rElbow += lift * 0.28;
            p.rWristPitch -= lift * 0.26;
            p.swordPitch -= lift * 0.42;
            p.swordSpin = Easing.easeInOutCubic(u) * Math.PI * 2;
            p.swordToss = Math.sin(u * Math.PI) * 0.035;
            p.headYaw -= lift * 0.22;
            p.spineYaw -= lift * 0.08;
        }

        // Left arm: relaxed natural poise
        p.lArmPitch = 0.16 - breath * 0.028;
        p.lArmOut = 0.20 - sway * 0.015;
        p.lArmTwist = -0.10;
        p.lElbow = 0.44 + breath * 0.03;

        // Balanced loose knees (never locked stiff!)
        p.lHipPitch = 0.24;
        p.lHipOut = 0.14;
        p.lHipYaw = 0.18;
        p.lKnee = 0.32 - breath * 0.025;
        p.lAnkle = -0.10;

        p.rHipPitch = -0.22;
        p.rHipOut = 0.18;
        p.rHipYaw = -0.24;
        p.rKnee = 0.30 - breath * 0.025;
        p.rAnkle = -0.08;
    }

    _evalWalk(phase, bank, p) {
        const s = Math.sin(phase);
        const c = Math.cos(phase);
        const doubleWave = Math.cos(phase * 2) * 0.5 + 0.5;

        p.hopY = 0;
        p.bodySpinYaw = 0;
        p.bodyLeanPitch = 0.07;
        p.bodyLeanRoll = bank * 0.72;

        // Smooth figure-8 hip drop & roll (eliminates robotic straight-rod walk!)
        p.pelvisY = 0.905 + doubleWave * 0.036;
        p.pelvisPitch = 0.065 + doubleWave * 0.02;
        p.pelvisYaw = s * 0.20;
        p.pelvisRoll = -s * 0.075;

        p.spinePitch = 0.085;
        p.spineYaw = -s * 0.18;
        p.spineRoll = s * 0.06;

        p.chestPitch = 0.04;
        p.chestYaw = -s * 0.14;
        p.chestRoll = s * 0.025;

        p.headPitch = -0.08;
        p.headYaw = bank * 0.55 - s * 0.04;
        p.headRoll = -bank * 0.3;

        // Low relaxed katana carry while walking, swaying smoothly with hip rhythm
        p.rArmPitch = -0.26 - s * 0.18;
        p.rArmOut = 0.26 + Math.max(0, bank) * 0.18;
        p.rArmTwist = 0.05;
        p.rElbow = 0.24 + softPlus(-s, 0.15) * 0.16;
        p.rWristPitch = 0.32 + c * 0.05;
        p.rWristYaw = -0.04;
        p.rWristRoll = 0.14;

        p.swordPitch = 1.66 - s * 0.06;
        p.swordYaw = -0.08;
        p.swordRoll = 0.12;
        p.swordSpin = 0;
        p.swordReverse = 0;
        p.swordToss = 0;

        // Fluid opposite left arm swing
        p.lArmPitch = s * 0.48 + 0.05;
        p.lArmOut = 0.18;
        p.lArmTwist = -0.05;
        p.lElbow = 0.36 + softPlus(s, 0.18) * 0.42;

        // Silky soft-clamped walk stride (smooth knee fold + ankle roll!)
        p.lHipPitch = -s * 0.54 + 0.08;
        p.lHipOut = 0.07;
        p.lHipYaw = 0.04;
        p.lKnee = 0.12 + softPlus(-c * 0.72 + 0.16, 0.08);
        p.lAnkle = c * 0.22 - 0.06;

        p.rHipPitch = s * 0.54 + 0.08;
        p.rHipOut = 0.07;
        p.rHipYaw = -0.04;
        p.rKnee = 0.12 + softPlus(c * 0.72 + 0.16, 0.08);
        p.rAnkle = -c * 0.22 - 0.06;
    }

    _evalRun(phase, bank, p) {
        const s = Math.sin(phase);
        const c = Math.cos(phase);
        const bounce = 0.5 - 0.5 * Math.cos(phase * 2); // Smooth C-infinity double bounce!

        p.hopY = bounce * 0.085;
        p.bodySpinYaw = 0;
        p.bodyLeanPitch = 0.26;
        p.bodyLeanRoll = bank * 1.15; // Expressive curve lean!

        p.pelvisY = 0.87 + bounce * 0.042;
        p.pelvisPitch = 0.16;
        p.pelvisYaw = s * 0.32;
        p.pelvisRoll = -s * 0.10;

        p.spinePitch = 0.22 + bounce * 0.03;
        p.spineYaw = -s * 0.28 - 0.14;
        p.spineRoll = s * 0.08;

        p.chestPitch = 0.10;
        p.chestYaw = -s * 0.20;
        p.chestRoll = s * 0.03;

        // Head levels smoothly & looks ahead into curves
        p.headPitch = -0.36;
        p.headYaw = bank * 0.82;
        p.headRoll = -bank * 0.42;

        // Sleek low-trailed samurai sprint katana carry!
        p.rArmPitch = -0.76 - s * 0.14;
        p.rArmOut = 0.36 + Math.max(0, bank) * 0.28;
        p.rArmTwist = -0.18;
        p.rElbow = 0.24 + bounce * 0.09;
        p.rWristPitch = 0.48 + c * 0.06;
        p.rWristYaw = -0.14;
        p.rWristRoll = 0.24;

        p.swordPitch = 1.72 + s * 0.06; // Katana streams sleekly behind right hip!
        p.swordYaw = -0.12;
        p.swordRoll = 0.14;
        p.swordSpin = 0;
        p.swordReverse = 0;
        p.swordToss = 0;

        // Energetic fluid left-arm sprint pump
        p.lArmPitch = 0.22 + s * 0.78;
        p.lArmOut = 0.22;
        p.lArmTwist = -0.14;
        p.lElbow = 0.84 + softPlus(s, 0.16) * 0.52;

        // Fluid athletic stride with softPlus knees (zero robotic snap!)
        p.lHipPitch = -s * 0.96 + 0.16;
        p.lHipOut = 0.08;
        p.lHipYaw = 0.06;
        p.lKnee = 0.14 + softPlus(-c * 1.18 + 0.38, 0.10);
        p.lAnkle = c * 0.30 - 0.10;

        p.rHipPitch = s * 0.96 + 0.16;
        p.rHipOut = 0.08;
        p.rHipYaw = -0.06;
        p.rKnee = 0.14 + softPlus(c * 1.18 + 0.38, 0.10);
        p.rAnkle = -c * 0.30 - 0.10;
    }

    _lerpInto(a, b, w, out) {
        for (let i = 0; i < POSE_KEYS.length; i++) {
            const k = POSE_KEYS[i];
            out[k] = a[k] + (b[k] - a[k]) * w;
        }
    }
}
