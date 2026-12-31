import { createNeutralPose, POSE_KEYS } from './SkeletonRig.js';
import { Easing } from './AnimationBlender.js';

/**
 * Evaluates fluid procedural locomotion poses for the one-handed swordsman:
 *   - Living combat idle with breathing, micro weight shift, and occasional casual sword twirl!
 *   - Tactical walk (low joystick magnitude)
 *   - Nimble athletic sprint with forward pitch, turn banking, and trailed sword!
 *   - Subtle deceleration settle when halting from a sprint
 */
export class LocomotionAnimator {
    constructor() {
        this.gaitPhase = 0;
        this.idleTime = 0;
        this.idleFlourishTimer = 3.8;
        this.idleFlourishProgress = -1; // >=0 while doing casual idle sword twirl
        this.stopLean = 0;
        this._idlePose = createNeutralPose();
        this._walkPose = createNeutralPose();
        this._runPose = createNeutralPose();
        this._outPose = createNeutralPose();
    }

    resetFlourish() {
        this.idleFlourishProgress = -1;
        this.idleFlourishTimer = 3.6 + Math.random() * 2.2;
    }

    /**
     * Computes blended locomotion pose based on normalized speed [0..1],
     * angular turn rate (rad/s) for banking into curves, and delta time.
     */
    evaluate(dt, time, speedNorm, turnRate, decelImpulse) {
        // Advance stride phase smoothly proportional to speed
        if (speedNorm > 0.04) {
            const freq = 5.4 + speedNorm * 6.4;
            this.gaitPhase += dt * freq;
            this.idleTime = 0;
            this.resetFlourish();
        } else {
            this.idleTime += dt;
            // Periodic subtle casual sword twirl during idle (adds huge personality!)
            if (this.idleFlourishProgress < 0) {
                this.idleFlourishTimer -= dt;
                if (this.idleFlourishTimer <= 0) {
                    this.idleFlourishProgress = 0;
                }
            } else {
                this.idleFlourishProgress += dt / 0.92;
                if (this.idleFlourishProgress >= 1) {
                    this.resetFlourish();
                }
            }
        }

        // Smooth deceleration settle
        this.stopLean += (decelImpulse - this.stopLean) * Math.min(1, dt * 11);

        const bank = Math.max(-0.34, Math.min(0.34, turnRate * 0.065));

        this._evalIdle(time, this._idlePose);
        this._evalWalk(this.gaitPhase, bank, this._walkPose);
        this._evalRun(this.gaitPhase, bank, this._runPose);

        // Smooth 3-way blend: Idle (0) -> Walk (0.45) -> Run (1.0)
        if (speedNorm <= 0.45) {
            const w = Easing.smooth(speedNorm / 0.45);
            this._lerpInto(this._idlePose, this._walkPose, w, this._outPose);
        } else {
            const w = Easing.smooth((speedNorm - 0.45) / 0.55);
            this._lerpInto(this._walkPose, this._runPose, w, this._outPose);
        }

        // Layer stop-skid weight shift
        if (Math.abs(this.stopLean) > 0.002) {
            this._outPose.spinePitch -= this.stopLean * 0.24;
            this._outPose.pelvisY -= Math.abs(this.stopLean) * 0.05;
            this._outPose.lKnee += Math.abs(this.stopLean) * 0.22;
            this._outPose.rKnee += Math.abs(this.stopLean) * 0.16;
        }

        return this._outPose;
    }

    _evalIdle(time, p) {
        const breath = Math.sin(time * 2.3);
        const sway = Math.sin(time * 1.15);

        p.hopY = 0;
        p.bodySpinYaw = 0;
        p.bodyLeanPitch = 0;
        p.bodyLeanRoll = sway * 0.025;

        p.pelvisY = 0.935 + breath * 0.012;
        p.pelvisPitch = 0.04;
        p.pelvisYaw = -0.22; // Slight athletic side-angled combat stance
        p.pelvisRoll = sway * 0.02;

        p.spinePitch = 0.06 + breath * 0.018;
        p.spineYaw = 0.12;
        p.spineRoll = -sway * 0.015;

        p.chestPitch = 0.03 + breath * 0.02;
        p.chestYaw = 0.10;
        p.chestRoll = 0;

        p.headPitch = -0.05 - breath * 0.015;
        p.headYaw = 0.0;
        p.headRoll = -sway * 0.02;

        // Right sword arm: poised one-handed combat ready stance
        p.rArmPitch = 0.42 + breath * 0.035;
        p.rArmOut = 0.34 + sway * 0.02;
        p.rArmTwist = 0.18;
        p.rElbow = 0.62 - breath * 0.03;
        p.rWristPitch = 0.05 + Math.sin(time * 1.9) * 0.03;
        p.rWristYaw = 0.08;
        p.rWristRoll = 0.12;

        p.swordPitch = 1.18 + Math.sin(time * 2.3 - 0.5) * 0.03;
        p.swordYaw = 0.06;
        p.swordRoll = 0.08;
        p.swordSpin = 0;
        p.swordReverse = 0;
        p.swordToss = 0;

        // Casual idle flourish: smooth 360° sword twirl in the right hand!
        if (this.idleFlourishProgress >= 0) {
            const u = this.idleFlourishProgress;
            const lift = Math.sin(u * Math.PI);
            p.rArmPitch += lift * 0.52;
            p.rArmOut += lift * 0.28;
            p.rElbow += lift * 0.25;
            p.rWristPitch -= lift * 0.22;
            p.swordSpin = Easing.easeInOutCubic(u) * Math.PI * 2;
            p.swordToss = Math.sin(u * Math.PI) * 0.04;
            p.headYaw -= lift * 0.18; // Glances briefly toward sword twirl!
        }

        // Left arm: balanced loose martial guard
        p.lArmPitch = 0.36 - breath * 0.025;
        p.lArmOut = 0.28;
        p.lArmTwist = -0.15;
        p.lElbow = 0.68 + breath * 0.03;

        // Grounded athletic stance (left foot slightly forward, right foot braced)
        p.lHipPitch = 0.22;
        p.lHipOut = 0.14;
        p.lHipYaw = 0.16;
        p.lKnee = 0.30 - breath * 0.02;
        p.lAnkle = -0.10;

        p.rHipPitch = -0.20;
        p.rHipOut = 0.18;
        p.rHipYaw = -0.24;
        p.rKnee = 0.28 - breath * 0.02;
        p.rAnkle = -0.06;
    }

    _evalWalk(phase, bank, p) {
        const s = Math.sin(phase);
        const c = Math.cos(phase);
        const doubleBounce = Math.abs(Math.cos(phase));

        p.hopY = 0;
        p.bodySpinYaw = 0;
        p.bodyLeanPitch = 0.07;
        p.bodyLeanRoll = bank * 0.65;

        p.pelvisY = 0.92 + doubleBounce * 0.038;
        p.pelvisPitch = 0.06;
        p.pelvisYaw = s * 0.16;
        p.pelvisRoll = -s * 0.05;

        p.spinePitch = 0.08;
        p.spineYaw = -s * 0.14;
        p.spineRoll = s * 0.04;

        p.chestPitch = 0.04;
        p.chestYaw = -s * 0.12;
        p.chestRoll = 0;

        p.headPitch = -0.08;
        p.headYaw = bank * 0.45;
        p.headRoll = -bank * 0.25;

        // Right arm carries sword cleanly at low-ready angle while walking
        p.rArmPitch = 0.14 - s * 0.22;
        p.rArmOut = 0.32;
        p.rArmTwist = 0.15;
        p.rElbow = 0.42 + Math.max(0, -s) * 0.15;
        p.rWristPitch = 0.14;
        p.rWristYaw = 0.05;
        p.rWristRoll = 0.12;

        p.swordPitch = 1.32 - s * 0.06;
        p.swordYaw = 0.08;
        p.swordRoll = 0.1;
        p.swordSpin = 0;
        p.swordReverse = 0;
        p.swordToss = 0;

        // Left arm swings naturally opposite left leg
        p.lArmPitch = s * 0.42;
        p.lArmOut = 0.20;
        p.lArmTwist = 0;
        p.lElbow = 0.48 + Math.max(0, s) * 0.35;

        // Natural walk stride
        p.lHipPitch = -s * 0.52 + 0.06;
        p.lHipOut = 0.08;
        p.lHipYaw = 0.04;
        p.lKnee = Math.max(0.08, -c * 0.68 + 0.24);
        p.lAnkle = c * 0.18;

        p.rHipPitch = s * 0.52 + 0.06;
        p.rHipOut = 0.08;
        p.rHipYaw = -0.04;
        p.rKnee = Math.max(0.08, c * 0.68 + 0.24);
        p.rAnkle = -c * 0.18;
    }

    _evalRun(phase, bank, p) {
        const s = Math.sin(phase);
        const c = Math.cos(phase);
        const bounce = Math.abs(Math.sin(phase));

        p.hopY = bounce * 0.075;
        p.bodySpinYaw = 0;
        p.bodyLeanPitch = 0.24; // Dynamic athletic sprint lean!
        p.bodyLeanRoll = bank;  // Crisp curve banking!

        p.pelvisY = 0.885 + bounce * 0.045;
        p.pelvisPitch = 0.14;
        p.pelvisYaw = s * 0.26;
        p.pelvisRoll = -s * 0.08;

        p.spinePitch = 0.20;
        p.spineYaw = -s * 0.24 - 0.12; // Slightly angled to let right sword trail smoothly
        p.spineRoll = s * 0.06;

        p.chestPitch = 0.10;
        p.chestYaw = -s * 0.18;
        p.chestRoll = 0;

        // Head compensates to stay level and look forward into turns
        p.headPitch = -0.34;
        p.headYaw = bank * 0.7;
        p.headRoll = -bank * 0.35;

        // Right arm: nimble anime/action-RPG swordsman sprint trail (blade swept back diagonally!)
        p.rArmPitch = -0.58 - s * 0.16;
        p.rArmOut = 0.44 + Math.max(0, bank) * 0.25;
        p.rArmTwist = -0.18;
        p.rElbow = 0.36 + bounce * 0.1;
        p.rWristPitch = 0.42;
        p.rWristYaw = -0.15;
        p.rWristRoll = 0.28;

        p.swordPitch = 1.62 + s * 0.07; // Blade trails back cleanly behind hip
        p.swordYaw = -0.14;
        p.swordRoll = 0.15;
        p.swordSpin = 0;
        p.swordReverse = 0;
        p.swordToss = 0;

        // Left arm pumps dynamically with stride
        p.lArmPitch = 0.18 + s * 0.72;
        p.lArmOut = 0.24;
        p.lArmTwist = -0.12;
        p.lElbow = 0.92 + Math.max(0, s) * 0.45;

        // Energetic sprint stride with high knee drive
        p.lHipPitch = -s * 0.92 + 0.14;
        p.lHipOut = 0.09;
        p.lHipYaw = 0.05;
        p.lKnee = Math.max(0.12, -c * 1.15 + 0.48);
        p.lAnkle = c * 0.26 - 0.08;

        p.rHipPitch = s * 0.92 + 0.14;
        p.rHipOut = 0.09;
        p.rHipYaw = -0.05;
        p.rKnee = Math.max(0.12, c * 1.15 + 0.48);
        p.rAnkle = -c * 0.26 - 0.08;
    }

    _lerpInto(a, b, w, out) {
        for (let i = 0; i < POSE_KEYS.length; i++) {
            const k = POSE_KEYS[i];
            out[k] = a[k] + (b[k] - a[k]) * w;
        }
    }
}
