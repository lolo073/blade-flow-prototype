import * as THREE from '../../vendor/three.module.min.js';
import { SkeletonRig, createNeutralPose } from '../animation/SkeletonRig.js';
import { PoseBlender, evaluateClipPose, wrapAnglePi } from '../animation/AnimationBlender.js';
import { LocomotionAnimator } from '../animation/LocomotionAnim.js';
import { KATANA_MOVESET_REGISTRY } from '../animation/KatanaMoveset.js';
import { KATANA_DEF } from '../weapons/Katana.js';
import { SlashTrail } from '../vfx/SlashTrail.js';

/**
 * Ultra-fluid Katana Swordsman Controller:
 *   - Smooth velocity-preserving spring-damped locomotion & zero-snap rotation
 *   - 24-hit continuous katana combo chain with snappy input buffering & cancel windows
 *   - 3 multi-stage katana specials with individual cooldowns
 *   - Smooth non-snapping combat target-assist toward the Training Dummy
 *   - Procedural katana whoosh, flourish shimmer, layered dummy hit & footstep audio triggers
 */
export class Player {
    constructor(scene, particles, sound, callbacks = {}) {
        this.scene = scene;
        this.particles = particles;
        this.sound = sound;
        this.callbacks = callbacks;

        this.rig = new SkeletonRig();
        this.rig.root.position.set(0, 0, 0.2);
        this.rig.root.rotation.y = Math.PI; // Start facing the dummy at (0, 0, -4.5)
        scene.add(this.rig.root);

        this.weaponDef = KATANA_DEF;
        this.rig.equipWeapon(this.weaponDef);
        this.moveset = KATANA_MOVESET_REGISTRY[this.weaponDef.movesetId];

        this.trail = new SlashTrail(scene, 108);
        this.blender = new PoseBlender();
        this.locomotion = new LocomotionAnimator();

        // Smooth transform & locomotion physics (no harsh acceleration spikes!)
        this.position = this.rig.root.position;
        this.yaw = Math.PI;
        this.velocity = new THREE.Vector3();
        this.speedNorm = 0;
        this.prevSpeedNorm = 0;
        this.turnRate = 0;
        this.stepTimer = 0;

        // Combat state
        this.activeMove = null;
        this.moveTime = 0;
        this.comboIndex = 0;       // 0..23
        this.comboResetTimer = 0;
        this.queuedAttack = false;
        this.queuedSpecial = -1;
        this._combatTargetYaw = null;
        this._firedHits = new Set();
        this._firedDust = new Set();
        this._firedSwings = new Set();
        this._firedFlourishes = new Set();

        // Special cooldowns
        this.specialCooldowns = [0, 0, 0];

        // Reusable scratch objects
        this._clipPose = createNeutralPose();
        this._neutralPose = createNeutralPose();
        this._basePt = new THREE.Vector3();
        this._tipPt = new THREE.Vector3();
    }

    get comboLength() {
        return this.moveset.combo.length;
    }

    requestAttack() {
        if (!this.activeMove) {
            this._startComboAttack();
            return;
        }
        if (this.moveTime >= this.activeMove.duration * 0.14) {
            this.queuedAttack = true;
            this.queuedSpecial = -1;
        }
    }

    requestSpecial(index) {
        if (index < 0 || index >= this.moveset.specials.length) return false;
        if (this.specialCooldowns[index] > 0) return false;

        if (!this.activeMove) {
            this._startSpecial(index);
            return true;
        }
        if (!this.activeMove.isSpecial && this.moveTime >= this.activeMove.cancelStart * 0.75) {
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
        const displayIdx = this.comboIndex + 1;
        this.comboIndex = (this.comboIndex + 1) % combo.length;
        this._beginMove(move, dummy, displayIdx);
        this.comboResetTimer = 1.65;
    }

    _startSpecial(index, dummy) {
        const move = this.moveset.specials[index];
        this.specialCooldowns[index] = move.cooldown;
        this._beginMove(move, dummy, null);
        this.comboResetTimer = 1.75;
    }

    _beginMove(move, dummy, displayComboNum) {
        // Velocity-preserving silky spring transition (NEVER snaps!)
        this.blender.beginCrossfade(move.blendIn || 0.09);
        this.activeMove = move;
        this.moveTime = 0;
        this.queuedAttack = false;
        this.queuedSpecial = -1;
        this._firedHits.clear();
        this._firedDust.clear();
        this._firedSwings.clear();
        this._firedFlourishes.clear();
        this.locomotion.resetFlourish();

        // Compute smooth target yaw instead of snapping instantaneously!
        this._combatTargetYaw = null;
        if (dummy) {
            const dx = dummy.group.position.x - this.position.x;
            const dz = dummy.group.position.z - this.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.2 && dist <= 6.2) {
                this._combatTargetYaw = Math.atan2(dx, dz);
            }
        }

        if (this.callbacks.onMoveStart) {
            this.callbacks.onMoveStart(move, displayComboNum, this.comboLength);
        }
    }

    update(dt, time, input, cameraYaw, dummy, isMenuMode = false) {
        for (let i = 0; i < this.specialCooldowns.length; i++) {
            if (this.specialCooldowns[i] > 0) {
                this.specialCooldowns[i] = Math.max(0, this.specialCooldowns[i] - dt);
            }
        }

        if (isMenuMode) {
            const pose = this.locomotion.evaluate(dt, time, 0, 0, 0);
            const blended = this.blender.update(pose, dt, 0.92);
            this.rig.root.rotation.y = this.yaw;
            this.rig.applyPose(blended, dt, time);
            this.rig.setBladeGlint(0);
            const twirling = this.locomotion.idleFlourishProgress >= 0.08 && this.locomotion.idleFlourishProgress <= 0.9;
            this.rig.getWeaponWorldPoints(this._basePt, this._tipPt);
            this.trail.update(dt, twirling, this._basePt, this._tipPt, 0x7dd3fc, 0.45);
            return;
        }

        if (!this.activeMove && this.comboResetTimer > 0) {
            this.comboResetTimer -= dt;
            if (this.comboResetTimer <= 0) {
                this.comboIndex = 0;
                if (this.callbacks.onComboReset) this.callbacks.onComboReset(this.comboLength);
            }
        }

        // Camera-relative analog joystick direction
        const stickMag = Math.min(1, Math.hypot(input.moveX, input.moveY));
        let desiredWorldX = 0;
        let desiredWorldZ = 0;
        if (stickMag > 0.06) {
            const sinY = Math.sin(cameraYaw);
            const cosY = Math.cos(cameraYaw);
            desiredWorldX = input.moveX * cosY - input.moveY * sinY;
            desiredWorldZ = -input.moveX * sinY - input.moveY * cosY;
            const dLen = Math.hypot(desiredWorldX, desiredWorldZ) || 1;
            desiredWorldX /= dLen;
            desiredWorldZ /= dLen;
        }

        let targetPose = null;
        let trailActive = false;
        let trailColor = this.weaponDef.trail.edgeColor;
        let trailWidth = 1.0;
        let glintIntensity = 0;
        let springAgility = 1.0;

        // === ACTIVE COMBAT MOVE ===
        if (this.activeMove) {
            const move = this.activeMove;
            this.moveTime += dt;
            const u = Math.min(1, this.moveTime / move.duration);
            springAgility = 1.12; // Crisp & fluid katana tracking

            // Smoothly blend velocity down as combat root-motion takes over (zero jerk!)
            this.velocity.multiplyScalar(Math.max(0, 1 - dt * 10));

            // Smooth, non-snapping orientation toward joystick or dummy during windup
            if (u < 0.24) {
                let goalYaw = this._combatTargetYaw;
                if (stickMag > 0.35) {
                    goalYaw = Math.atan2(desiredWorldX, desiredWorldZ);
                } else if (goalYaw === null && dummy) {
                    const dx = dummy.group.position.x - this.position.x;
                    const dz = dummy.group.position.z - this.position.z;
                    if (Math.hypot(dx, dz) <= 6.2) {
                        goalYaw = Math.atan2(dx, dz);
                    }
                }
                if (goalYaw !== null) {
                    const diff = wrapAnglePi(goalYaw - this.yaw);
                    this.yaw = wrapAnglePi(this.yaw + diff * Math.min(1, dt * 15));
                }
            }

            // Authored bell-curved root motion (lunges, sidesteps, flash dashes)
            let fwdSpeed = 0;
            let rightSpeed = 0;
            if (move.rootMotion) {
                for (let i = 0; i < move.rootMotion.length; i++) {
                    const seg = move.rootMotion[i];
                    if (u >= seg.t0 && u <= seg.t1) {
                        const localT = (u - seg.t0) / Math.max(0.001, seg.t1 - seg.t0);
                        const env = Math.sin(localT * Math.PI);
                        fwdSpeed += (seg.forward || 0) * env;
                        rightSpeed += (seg.right || 0) * env;
                    }
                }
            }

            if (fwdSpeed !== 0 || rightSpeed !== 0) {
                const fwdX = Math.sin(this.yaw);
                const fwdZ = Math.cos(this.yaw);
                const rgtX = -Math.cos(this.yaw);
                const rgtZ = Math.sin(this.yaw);
                this.position.x += (fwdX * fwdSpeed + rgtX * rightSpeed) * dt;
                this.position.z += (fwdZ * fwdSpeed + rgtZ * rightSpeed) * dt;
            }

            // C1-smooth Catmull-Rom spline pose evaluation!
            targetPose = evaluateClipPose(move, this.moveTime, this._neutralPose, this._clipPose);

            // Trail windows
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

            // Blade glint windows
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

            // Katana air-whoosh SFX events
            if (move.swingEvents && this.sound) {
                for (let i = 0; i < move.swingEvents.length; i++) {
                    if (!this._firedSwings.has(i) && u >= move.swingEvents[i]) {
                        this._firedSwings.add(i);
                        this.sound.playSwing(move.isSpecial ? 1.25 : 0.95, !!move.isSpecial);
                    }
                }
            }

            // Katana flourish shimmer / grip-flip SFX events
            if (move.flourishEvents && this.sound) {
                for (let i = 0; i < move.flourishEvents.length; i++) {
                    if (!this._firedFlourishes.has(i) && u >= move.flourishEvents[i]) {
                        this._firedFlourishes.add(i);
                        this.sound.playFlourish();
                    }
                }
            }

            // Footwork dust puffs
            if (move.dustEvents) {
                for (let i = 0; i < move.dustEvents.length; i++) {
                    if (!this._firedDust.has(i) && u >= move.dustEvents[i]) {
                        this._firedDust.add(i);
                        this.particles.spawnDust(this.position, 5);
                    }
                }
            }

            // Hit events against Training Dummy
            if (move.hitEvents && dummy) {
                for (let i = 0; i < move.hitEvents.length; i++) {
                    const ev = move.hitEvents[i];
                    if (!this._firedHits.has(i) && u >= ev.t) {
                        this._firedHits.add(i);
                        this._checkHitDummy(ev, move, dummy);
                    }
                }
            }

            // Seamless combo / special / movement cancel windows
            const inCancelWindow = this.moveTime >= move.cancelStart;
            if (inCancelWindow) {
                if (this.queuedSpecial >= 0 && this.specialCooldowns[this.queuedSpecial] <= 0) {
                    const sp = this.queuedSpecial;
                    this._startSpecial(sp, dummy);
                } else if (this.queuedAttack) {
                    this._startComboAttack(dummy);
                } else if (stickMag > 0.32 && this.moveTime >= move.cancelStart + 0.12) {
                    this.blender.beginCrossfade(0.16);
                    this.activeMove = null;
                }
            }

            if (this.activeMove && this.moveTime >= this.activeMove.duration) {
                this.blender.beginCrossfade(0.18);
                this.activeMove = null;
            }
        }

        // === FLUID LOCOMOTION ===
        if (!this.activeMove) {
            springAgility = 0.96; // Soft, silky organic inertia in locomotion!
            const maxSpeed = 7.6;
            const targetSpeed = stickMag > 0.06 ? stickMag * maxSpeed : 0;
            const targetVx = desiredWorldX * targetSpeed;
            const targetVz = desiredWorldZ * targetSpeed;

            // Smooth organic acceleration & cushioned deceleration (zero abrupt stop-jerks!)
            const accelRate = stickMag > 0.06 ? 11.5 : 9.8;
            const prevSpeed = Math.hypot(this.velocity.x, this.velocity.z);
            this.velocity.x += (targetVx - this.velocity.x) * Math.min(1, dt * accelRate);
            this.velocity.z += (targetVz - this.velocity.z) * Math.min(1, dt * accelRate);

            this.position.x += this.velocity.x * dt;
            this.position.z += this.velocity.z * dt;

            const curSpeed = Math.hypot(this.velocity.x, this.velocity.z);
            this.prevSpeedNorm = this.speedNorm;
            this.speedNorm = Math.min(1, curSpeed / maxSpeed);
            const rawAccel = ((curSpeed - prevSpeed) / Math.max(0.008, dt)) / maxSpeed;

            // Silky rotation with natural banking rate
            if (stickMag > 0.08) {
                const targetYaw = Math.atan2(desiredWorldX, desiredWorldZ);
                const diff = wrapAnglePi(targetYaw - this.yaw);
                const step = diff * Math.min(1, dt * 10.8);
                this.yaw = wrapAnglePi(this.yaw + step);
                this.turnRate += (step / Math.max(0.008, dt) - this.turnRate) * Math.min(1, dt * 8.5);
            } else {
                this.turnRate *= Math.max(0, 1 - dt * 8.0);
            }

            // Soft rhythmic footsteps & dust puffs
            if (this.speedNorm > 0.25) {
                this.stepTimer -= dt;
                if (this.stepTimer <= 0) {
                    const isSprint = this.speedNorm > 0.62;
                    this.stepTimer = isSprint ? 0.24 : 0.38;
                    if (isSprint) this.particles.spawnDust(this.position, 2);
                    if (this.sound) this.sound.playFootstep(isSprint);
                }
            } else {
                this.stepTimer = 0.06;
            }

            targetPose = this.locomotion.evaluate(dt, time, this.speedNorm, this.turnRate, rawAccel);

            if (this.locomotion.idleFlourishProgress >= 0.08 && this.locomotion.idleFlourishProgress <= 0.92) {
                trailActive = true;
                trailColor = 0xbae6fd;
                trailWidth = 0.42;
            }
        }

        this._resolveCollisions(dummy);

        // Integrate second-order spring-damper solver across all 19 bones!
        const finalPose = this.blender.update(targetPose, dt, springAgility);
        this.rig.root.rotation.y = this.yaw;
        this.rig.applyPose(finalPose, dt, time);
        this.rig.setBladeGlint(glintIntensity);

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

        const isSpin =
            move.id.includes('spin') ||
            move.id.includes('whirlwind') ||
            move.id.includes('spiral') ||
            move.id.includes('crescent') ||
            move.id.includes('finisher') ||
            move.id.includes('dance') ||
            move.id.includes('celestial');

        if (!isSpin && dist > 0.78) {
            const toDummyAngle = Math.atan2(dx, dz);
            const angleDiff = Math.abs(wrapAnglePi(toDummyAngle - this.yaw));
            if (angleDiff > 1.6) return;
        }

        const fwdX = Math.sin(this.yaw);
        const fwdZ = Math.cos(this.yaw);
        const rgtX = -Math.cos(this.yaw);
        const rgtZ = Math.sin(this.yaw);

        const bx = ev.dirBiasX || 0;
        const bz = ev.dirBiasZ || 1;
        const worldDirX = fwdX * bz + rgtX * bx;
        const worldDirZ = fwdZ * bz + rgtZ * bx;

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

        // Layered katana-on-dummy hit sound!
        if (this.sound) {
            this.sound.playHit({
                strength: ev.strength || 1.0,
                isSpecial: !!move.isSpecial,
                comboCount: dummy.comboCount,
                verticalImpulse: ev.verticalImpulse || 0,
            });
        }

        const hitCenter = dummy.getWorldHitCenter();
        hitCenter.y += (ev.verticalImpulse || 0) * 0.25;
        this.particles.spawnHitSparks(
            hitCenter,
            new THREE.Vector3(worldDirX, 0.35 + (ev.verticalImpulse || 0) * 0.5, worldDirZ).normalize(),
            color,
            move.isSpecial ? 22 : 14
        );

        if (ev.shockwave) {
            this.particles.spawnShockwave(dummy.group.position, color, 5.4);
        }

        if (window.AndroidBridge && typeof window.AndroidBridge.vibrate === 'function') {
            window.AndroidBridge.vibrate(move.isSpecial ? 28 : 14, move.isSpecial ? 190 : 110);
        }

        if (this.callbacks.onHit) {
            this.callbacks.onHit({
                damage: dmg,
                moveName: move.name,
                hitPos: hitCenter,
                color,
                hitstop: ev.hitstop || 0.034,
                shake: ev.shake || 0.09,
                isSpecial: !!move.isSpecial,
                comboCount: dummy.comboCount,
                totalDamage: dummy.totalDamage,
            });
        }
    }

    _resolveCollisions(dummy) {
        const limit = 44;
        this.position.x = THREE.MathUtils.clamp(this.position.x, -limit, limit);
        this.position.z = THREE.MathUtils.clamp(this.position.z, -limit, limit);

        if (dummy) {
            const dx = this.position.x - dummy.group.position.x;
            const dz = this.position.z - dummy.group.position.z;
            const dist = Math.hypot(dx, dz);
            const minDist = 0.90;
            if (dist < minDist && dist > 0.0001) {
                const push = (minDist - dist) / dist;
                this.position.x += dx * push;
                this.position.z += dz * push;
            }
        }
    }
}
