import * as THREE from '../../vendor/three.module.min.js';
import { SkeletonRig, createNeutralPose } from '../animation/SkeletonRig.js';
import { PoseBlender, evaluateClipPose, wrapAnglePi } from '../animation/AnimationBlender.js';
import { LocomotionAnimator } from '../animation/LocomotionAnim.js';
import { MOVESET_REGISTRY } from '../animation/SwordMoveset.js';
import { ONE_HAND_SWORD_DEF } from '../weapons/OneHandSword.js';
import { SlashTrail } from '../vfx/SlashTrail.js';

/**
 * Player Swordsman Controller:
 *   - Smooth 360° camera-relative analog movement (walk -> sprint with banking & footstep dust)
 *   - Fluid 12-hit Basic Attack Chain with input buffering & seamless cancel windows
 *   - 3 Special Techniques with individual cooldowns
 *   - Soft combat target-assist toward the Training Dummy when attacking within range
 *   - Root-motion lunges, sidesteps, hops, hitstop hooks, blade trails, and glints
 */
export class Player {
    constructor(scene, particles, callbacks = {}) {
        this.scene = scene;
        this.particles = particles;
        this.callbacks = callbacks;

        this.rig = new SkeletonRig();
        this.rig.root.position.set(0, 0, 0.2);
        this.rig.root.rotation.y = Math.PI; // Start facing the dummy at (0, 0, -4.5)!
        scene.add(this.rig.root);

        this.weaponDef = ONE_HAND_SWORD_DEF;
        this.rig.equipWeapon(this.weaponDef);
        this.moveset = MOVESET_REGISTRY[this.weaponDef.movesetId];

        this.trail = new SlashTrail(scene, 96);
        this.blender = new PoseBlender();
        this.locomotion = new LocomotionAnimator();

        // Transform & locomotion physics
        this.position = this.rig.root.position;
        this.yaw = Math.PI; // facing -Z toward dummy
        this.velocity = new THREE.Vector3();
        this.speedNorm = 0;
        this.prevSpeedNorm = 0;
        this.turnRate = 0;
        this.stepDustTimer = 0;

        // Combat state
        this.activeMove = null;
        this.moveTime = 0;
        this.comboIndex = 0;       // Next combo index (0..11)
        this.comboResetTimer = 0;
        this.queuedAttack = false;
        this.queuedSpecial = -1;
        this._firedHits = new Set();
        this._firedDust = new Set();

        // Special cooldowns (seconds remaining)
        this.specialCooldowns = [0, 0, 0];

        // Reusable scratch objects
        this._clipPose = createNeutralPose();
        this._neutralPose = createNeutralPose();
        this._basePt = new THREE.Vector3();
        this._tipPt = new THREE.Vector3();
    }

    /**
     * Requests a basic attack (supports snappy input buffering during cancel window!).
     */
    requestAttack() {
        if (!this.activeMove) {
            this._startComboAttack();
            return;
        }
        // Buffer next hit cleanly if we're past the early windup
        if (this.moveTime >= this.activeMove.duration * 0.14) {
            this.queuedAttack = true;
            this.queuedSpecial = -1;
        }
    }

    /**
     * Requests one of the 3 special attacks (index 0, 1, or 2).
     */
    requestSpecial(index) {
        if (index < 0 || index >= this.moveset.specials.length) return false;
        if (this.specialCooldowns[index] > 0) return false;

        if (!this.activeMove) {
            this._startSpecial(index);
            return true;
        }
        // Specials can cancel basic combos slightly earlier for snappy responsiveness!
        if (!this.activeMove.isSpecial && this.moveTime >= this.activeMove.cancelStart * 0.78) {
            this._startSpecial(index);
            return true;
        }
        this.queuedSpecial = index;
        this.queuedAttack = false;
        return true;
    }

    _startComboAttack(dummy) {
        const combo = this.moveset.combo;
        const move = combo[this.comboIndex];
        this._beginMove(move, dummy);
        this.comboIndex = (this.comboIndex + 1) % combo.length;
        this.comboResetTimer = 1.45;
    }

    _startSpecial(index, dummy) {
        const move = this.moveset.specials[index];
        this.specialCooldowns[index] = move.cooldown;
        this._beginMove(move, dummy);
        this.comboResetTimer = 1.6;
    }

    _beginMove(move, dummy) {
        this.blender.beginCrossfade(move.blendIn || 0.065);
        this.activeMove = move;
        this.moveTime = 0;
        this.queuedAttack = false;
        this.queuedSpecial = -1;
        this._firedHits.clear();
        this._firedDust.clear();
        this.locomotion.resetFlourish();

        // Notify HUD of active move name & combo step
        if (this.callbacks.onMoveStart) {
            this.callbacks.onMoveStart(move, this.comboIndex);
        }

        // Soft combat auto-aim toward dummy if within generous engagement range (5.5m)
        if (dummy) {
            this._softOrientToDummy(dummy, 5.8);
        }
    }

    _softOrientToDummy(dummy, maxDist) {
        const dx = dummy.group.position.x - this.position.x;
        const dz = dummy.group.position.z - this.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.2 && dist <= maxDist) {
            this.yaw = Math.atan2(dx, dz);
        }
    }

    /**
     * Main per-frame player update (locomotion + combat choreography + trails + hits).
     */
    update(dt, time, input, cameraYaw, dummy, isMenuMode = false) {
        // Update special cooldowns
        for (let i = 0; i < this.specialCooldowns.length; i++) {
            if (this.specialCooldowns[i] > 0) {
                this.specialCooldowns[i] = Math.max(0, this.specialCooldowns[i] - dt);
            }
        }

        if (isMenuMode) {
            // Peaceful showcase idle with occasional sword twirl in Start Menu!
            const pose = this.locomotion.evaluate(dt, time, 0, 0, 0);
            const blended = this.blender.update(pose, dt);
            this.rig.root.rotation.y = this.yaw;
            this.rig.applyPose(blended, dt, time);
            this.rig.setBladeGlint(0);
            const twirling = this.locomotion.idleFlourishProgress >= 0.08 && this.locomotion.idleFlourishProgress <= 0.9;
            this.rig.getWeaponWorldPoints(this._basePt, this._tipPt);
            this.trail.update(dt, twirling, this._basePt, this._tipPt, 0x7dd3fc, 0.45);
            return;
        }

        // Reset combo index after idle pause
        if (!this.activeMove && this.comboResetTimer > 0) {
            this.comboResetTimer -= dt;
            if (this.comboResetTimer <= 0) {
                this.comboIndex = 0;
                if (this.callbacks.onComboReset) this.callbacks.onComboReset();
            }
        }

        // Compute world-space desired move direction relative to camera yaw
        const stickMag = Math.min(1, Math.hypot(input.moveX, input.moveY));
        let desiredWorldX = 0;
        let desiredWorldZ = 0;
        if (stickMag > 0.06) {
            // Camera forward on XZ is (-sin(camYaw), -cos(camYaw)); right is (cos(camYaw), -sin(camYaw))
            const sinY = Math.sin(cameraYaw);
            const cosY = Math.cos(cameraYaw);
            // input.moveY: +1 = stick pushed UP (forward away from camera)
            // input.moveX: +1 = stick pushed RIGHT
            desiredWorldX = input.moveX * cosY - input.moveY * sinY;
            desiredWorldZ = -input.moveX * sinY - input.moveY * cosY;
            const dLen = Math.hypot(desiredWorldX, desiredWorldZ) || 1;
            desiredWorldX /= dLen;
            desiredWorldZ /= dLen;
        }

        // === ACTIVE COMBAT MOVE ===
        let targetPose = null;
        let trailActive = false;
        let trailColor = this.weaponDef.trail.edgeColor;
        let trailWidth = 1.0;
        let glintIntensity = 0;

        if (this.activeMove) {
            const move = this.activeMove;
            this.moveTime += dt;
            const u = Math.min(1, this.moveTime / move.duration);

            // Allow subtle steering toward joystick during windup, or soft-lock dummy
            if (u < 0.14) {
                if (stickMag > 0.35) {
                    const targetYaw = Math.atan2(desiredWorldX, desiredWorldZ);
                    const diff = wrapAnglePi(targetYaw - this.yaw);
                    this.yaw += diff * Math.min(1, dt * 14);
                } else if (dummy) {
                    const dx = dummy.group.position.x - this.position.x;
                    const dz = dummy.group.position.z - this.position.z;
                    if (Math.hypot(dx, dz) < 5.5) {
                        const targetYaw = Math.atan2(dx, dz);
                        const diff = wrapAnglePi(targetYaw - this.yaw);
                        this.yaw += diff * Math.min(1, dt * 16);
                    }
                }
            }

            // Apply authored root motion (lunges, sidesteps, flash dashes!)
            let fwdSpeed = 0;
            let rightSpeed = 0;
            if (move.rootMotion) {
                for (let i = 0; i < move.rootMotion.length; i++) {
                    const seg = move.rootMotion[i];
                    if (u >= seg.t0 && u <= seg.t1) {
                        const localT = (u - seg.t0) / Math.max(0.001, seg.t1 - seg.t0);
                        // Smooth bell impulse so lunges accelerate & cushion naturally
                        const env = Math.sin(localT * Math.PI);
                        fwdSpeed += (seg.forward || 0) * env;
                        rightSpeed += (seg.right || 0) * env;
                    }
                }
            }

            if (fwdSpeed !== 0 || rightSpeed !== 0) {
                const fwdX = Math.sin(this.yaw);
                const fwdZ = Math.cos(this.yaw);
                // Character's right vector is (-cos(yaw), sin(yaw)) in +Z forward space
                const rgtX = -Math.cos(this.yaw);
                const rgtZ = Math.sin(this.yaw);
                this.position.x += (fwdX * fwdSpeed + rgtX * rightSpeed) * dt;
                this.position.z += (fwdZ * fwdSpeed + rgtZ * rightSpeed) * dt;
            }

            // Evaluate pose clip
            targetPose = evaluateClipPose(move, this.moveTime, this._neutralPose, this._clipPose);

            // Check trail windows
            if (move.trailWindows) {
                for (let i = 0; i < move.trailWindows.length; i++) {
                    const [t0, t1, col, w] = move.trailWindows[i];
                    if (u >= t0 && u <= t1) {
                        trailActive = true;
                        trailColor = col;
                        trailWidth = w;
                        break;
                    }
                }
            }

            // Check blade glint windows
            if (move.glintWindows) {
                for (let i = 0; i < move.glintWindows.length; i++) {
                    const [g0, g1] = move.glintWindows[i];
                    if (u >= g0 && u <= g1) {
                        const gu = (u - g0) / Math.max(0.001, g1 - g0);
                        glintIntensity = Math.sin(gu * Math.PI);
                        break;
                    }
                }
            }

            // Trigger footwork dust puffs
            if (move.dustEvents) {
                for (let i = 0; i < move.dustEvents.length; i++) {
                    if (!this._firedDust.has(i) && u >= move.dustEvents[i]) {
                        this._firedDust.add(i);
                        this.particles.spawnDust(this.position, 5);
                    }
                }
            }

            // Trigger hit detection events against Dummy!
            if (move.hitEvents && dummy) {
                for (let i = 0; i < move.hitEvents.length; i++) {
                    const ev = move.hitEvents[i];
                    if (!this._firedHits.has(i) && u >= ev.t) {
                        this._firedHits.add(i);
                        this._checkHitDummy(ev, move, dummy);
                    }
                }
            }

            // Check cancel / combo link windows!
            const inCancelWindow = this.moveTime >= move.cancelStart;
            if (inCancelWindow) {
                if (this.queuedSpecial >= 0 && this.specialCooldowns[this.queuedSpecial] <= 0) {
                    const sp = this.queuedSpecial;
                    this._startSpecial(sp, dummy);
                } else if (this.queuedAttack) {
                    this._startComboAttack(dummy);
                } else if (stickMag > 0.35 && this.moveTime >= move.cancelStart + 0.14) {
                    // Fluid dodge/sprint cancel out of recovery flourish if player pushes stick!
                    this.blender.beginCrossfade(0.11);
                    this.activeMove = null;
                }
            }

            if (this.activeMove && this.moveTime >= this.activeMove.duration) {
                this.blender.beginCrossfade(0.12);
                this.activeMove = null;
            }
        }

        // === LOCOMOTION STATE ===
        if (!this.activeMove) {
            const maxSpeed = 7.4;
            const targetSpeed = stickMag > 0.06 ? stickMag * maxSpeed : 0;
            const targetVx = desiredWorldX * targetSpeed;
            const targetVz = desiredWorldZ * targetSpeed;

            const accel = stickMag > 0.06 ? 16.0 : 14.0;
            this.velocity.x += (targetVx - this.velocity.x) * Math.min(1, dt * accel);
            this.velocity.z += (targetVz - this.velocity.z) * Math.min(1, dt * accel);

            this.position.x += this.velocity.x * dt;
            this.position.z += this.velocity.z * dt;

            const curSpeed = Math.hypot(this.velocity.x, this.velocity.z);
            this.prevSpeedNorm = this.speedNorm;
            this.speedNorm = Math.min(1, curSpeed / maxSpeed);

            // Smooth shortest-angle character rotation with tracked angular velocity for turn banking!
            if (stickMag > 0.08) {
                const targetYaw = Math.atan2(desiredWorldX, desiredWorldZ);
                const diff = wrapAnglePi(targetYaw - this.yaw);
                const step = diff * Math.min(1, dt * 13.5);
                this.yaw = wrapAnglePi(this.yaw + step);
                this.turnRate += (step / Math.max(0.008, dt) - this.turnRate) * Math.min(1, dt * 10);
            } else {
                this.turnRate *= Math.max(0, 1 - dt * 10);
            }

            // Footstep dust when sprinting
            if (this.speedNorm > 0.65) {
                this.stepDustTimer -= dt;
                if (this.stepDustTimer <= 0) {
                    this.stepDustTimer = 0.22;
                    this.particles.spawnDust(this.position, 2);
                }
            }

            const decel = Math.max(0, (this.prevSpeedNorm - this.speedNorm) * 18);
            targetPose = this.locomotion.evaluate(dt, time, this.speedNorm, this.turnRate, decel);

            // Show subtle faint blade glint trail during idle sword flourish!
            if (this.locomotion.idleFlourishProgress >= 0.08 && this.locomotion.idleFlourishProgress <= 0.92) {
                trailActive = true;
                trailColor = 0xbae6fd;
                trailWidth = 0.42;
            }
        }

        // Keep player within spacious 44m arena and gently avoid intersecting dummy center post
        this._resolveCollisions(dummy);

        // Apply blended pose to 19-bone rig
        const finalPose = this.blender.update(targetPose, dt);
        this.rig.root.rotation.y = this.yaw;
        this.rig.applyPose(finalPose, dt, time);
        this.rig.setBladeGlint(glintIntensity);

        // Update 3D sword ribbon trail
        if (this.rig.getWeaponWorldPoints(this._basePt, this._tipPt)) {
            this.trail.update(dt, trailActive, this._basePt, this._tipPt, trailColor, trailWidth);
        }
    }

    _checkHitDummy(ev, move, dummy) {
        const dx = dummy.group.position.x - this.position.x;
        const dz = dummy.group.position.z - this.position.z;
        const dist = Math.hypot(dx, dz);

        const reach = this.weaponDef.stats.reach + dummy.radius + (ev.rangeBonus || 0.45);
        if (dist > reach) return;

        // Wide generous 150° front arc (or 360° on spinning moves!)
        const isSpin = move.id.includes('spin') || move.id.includes('whirlwind') || move.id.includes('dance') || move.id.includes('celestial');
        if (!isSpin && dist > 0.75) {
            const toDummyAngle = Math.atan2(dx, dz);
            const angleDiff = Math.abs(wrapAnglePi(toDummyAngle - this.yaw));
            if (angleDiff > 1.55) return;
        }

        // Compute directional impact vector in world space
        const fwdX = Math.sin(this.yaw);
        const fwdZ = Math.cos(this.yaw);
        const rgtX = -Math.cos(this.yaw);
        const rgtZ = Math.sin(this.yaw);

        const bx = ev.dirBiasX || 0;
        const bz = ev.dirBiasZ || 1;
        const worldDirX = fwdX * bz + rgtX * bx;
        const worldDirZ = fwdZ * bz + rgtZ * bx;

        // Subtle variance (+-2) for satisfying RPG damage numbers
        const dmg = Math.round(ev.damage + (Math.random() - 0.5) * 4);
        const color = move.trailColor || 0x38bdf8;

        dummy.applyHit({
            dirX: worldDirX,
            dirZ: worldDirZ,
            strength: ev.strength || 1.0,
            spinTorque: ev.spinTorque || 0,
            verticalImpulse: ev.verticalImpulse || 0,
            damage: dmg,
            color,
        });

        // Impact VFX at dummy chest/blade contact point
        const hitCenter = dummy.getWorldHitCenter();
        hitCenter.y += (ev.verticalImpulse || 0) * 0.25;
        this.particles.spawnHitSparks(
            hitCenter,
            new THREE.Vector3(worldDirX, 0.35 + (ev.verticalImpulse || 0) * 0.5, worldDirZ).normalize(),
            color,
            move.isSpecial ? 20 : 13
        );

        if (ev.shockwave) {
            this.particles.spawnShockwave(dummy.group.position, color, 5.2);
        }

        // Haptic pulse on real Android phone!
        if (window.AndroidBridge && typeof window.AndroidBridge.vibrate === 'function') {
            window.AndroidBridge.vibrate(move.isSpecial ? 28 : 14, move.isSpecial ? 190 : 110);
        }

        if (this.callbacks.onHit) {
            this.callbacks.onHit({
                damage: dmg,
                moveName: move.name,
                hitPos: hitCenter,
                color,
                hitstop: ev.hitstop || 0.036,
                shake: ev.shake || 0.09,
                isSpecial: !!move.isSpecial,
                comboCount: dummy.comboCount,
                totalDamage: dummy.totalDamage,
            });
        }
    }

    _resolveCollisions(dummy) {
        // Arena bounds
        const limit = 44;
        this.position.x = THREE.MathUtils.clamp(this.position.x, -limit, limit);
        this.position.z = THREE.MathUtils.clamp(this.position.z, -limit, limit);

        // Soft push-out from dummy's weighted post so player never clips through its core
        if (dummy) {
            const dx = this.position.x - dummy.group.position.x;
            const dz = this.position.z - dummy.group.position.z;
            const dist = Math.hypot(dx, dz);
            const minDist = 0.88;
            if (dist < minDist && dist > 0.0001) {
                const push = (minDist - dist) / dist;
                this.position.x += dx * push;
                this.position.z += dz * push;
            }
        }
    }
}
