import * as THREE from '../../vendor/three.module.min.js';

/**
 * Infinite-HP 3D Training Dummy with multi-axis directional spring-damper hit reactions,
 * impact flash, squash-and-stretch, and combo/damage telemetry.
 */
export class TrainingDummy {
    constructor(scene, position = new THREE.Vector3(0, 0, -4.5)) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.group.position.copy(position);
        scene.add(this.group);

        this.radius = 0.55;
        this.height = 1.95;

        // Spring-damper physical state for directional recoil
        this.tiltX = 0;      // Lean forward/back
        this.tiltZ = 0;      // Lean left/right
        this.velTiltX = 0;
        this.velTiltZ = 0;

        this.twistY = 0;     // Torso twist from horizontal slashes
        this.velTwistY = 0;

        this.squash = 0;     // Vertical compression/stretch (+ = stretch up, - = slam squash)
        this.velSquash = 0;

        this.headJoltX = 0;
        this.headJoltZ = 0;
        this.velHeadX = 0;
        this.velHeadZ = 0;

        this.shudderTime = 0;
        this.flashAlpha = 0;
        this.flashColor = new THREE.Color(0x38bdf8);

        // Telemetry (Infinite HP!)
        this.totalHits = 0;
        this.totalDamage = 0;
        this.comboCount = 0;
        this.comboTimer = 0;

        this._buildMesh();
    }

    _buildMesh() {
        const baseMetalMat = new THREE.MeshStandardMaterial({
            color: 0x334155,
            roughness: 0.45,
            metalness: 0.72,
        });
        const woodMat = new THREE.MeshStandardMaterial({
            color: 0x8b5a2b,
            roughness: 0.75,
            metalness: 0.05,
        });
        this.padMat = new THREE.MeshStandardMaterial({
            color: 0xd9cbb8,
            roughness: 0.82,
            metalness: 0.04,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0,
        });
        this.bandMat = new THREE.MeshStandardMaterial({
            color: 0xb91c1c,
            roughness: 0.55,
            metalness: 0.1,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0,
        });
        this.headMat = new THREE.MeshStandardMaterial({
            color: 0xe6dac7,
            roughness: 0.78,
            metalness: 0.04,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0,
        });

        // Weighted circular base anchored on ground
        const basePlate = new THREE.Mesh(
            new THREE.CylinderGeometry(0.46, 0.54, 0.12, 24),
            baseMetalMat
        );
        basePlate.position.y = 0.06;
        basePlate.castShadow = true;
        basePlate.receiveShadow = true;
        this.group.add(basePlate);

        const springCollar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.18, 0.12, 16),
            baseMetalMat
        );
        springCollar.position.y = 0.16;
        this.group.add(springCollar);

        // Pivot point where the dummy bends & rebounds on impact
        this.pivot = new THREE.Group();
        this.pivot.position.y = 0.18;
        this.group.add(this.pivot);

        // Wooden support post
        const post = new THREE.Mesh(
            new THREE.CylinderGeometry(0.062, 0.068, 1.48, 12),
            woodMat
        );
        post.position.y = 0.74;
        post.castShadow = true;
        this.pivot.add(post);

        // Twisting torso container
        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.y = 0.96;
        this.pivot.add(this.torsoGroup);

        // Main padded torso cylinder
        const torsoMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.245, 0.215, 0.76, 18),
            this.padMat
        );
        torsoMesh.castShadow = true;
        this.torsoGroup.add(torsoMesh);

        // Red target bands around chest
        const bandTop = new THREE.Mesh(
            new THREE.CylinderGeometry(0.253, 0.246, 0.095, 18),
            this.bandMat
        );
        bandTop.position.y = 0.16;
        this.torsoGroup.add(bandTop);

        const bandBot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.232, 0.226, 0.075, 18),
            this.bandMat
        );
        bandBot.position.y = -0.15;
        this.torsoGroup.add(bandBot);

        // Center bullseye medallion facing +Z (toward starting player)
        const targetDisc = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.11, 0.025, 18),
            this.bandMat
        );
        targetDisc.rotation.x = Math.PI / 2;
        targetDisc.position.set(0, 0.02, 0.235);
        this.torsoGroup.add(targetDisc);

        const targetCore = new THREE.Mesh(
            new THREE.CylinderGeometry(0.052, 0.052, 0.032, 16),
            this.headMat
        );
        targetCore.rotation.x = Math.PI / 2;
        targetCore.position.set(0, 0.02, 0.238);
        this.torsoGroup.add(targetCore);

        // Cross-bar wooden training arms with wrapped end-pads
        const armBar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.042, 0.042, 1.06, 10),
            woodMat
        );
        armBar.rotation.z = Math.PI / 2;
        armBar.position.y = 0.17;
        armBar.castShadow = true;
        this.torsoGroup.add(armBar);

        const armPadGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.22, 12);
        const armPadL = new THREE.Mesh(armPadGeo, this.padMat);
        armPadL.rotation.z = Math.PI / 2;
        armPadL.position.set(0.46, 0.17, 0);
        armPadL.castShadow = true;
        const armPadR = new THREE.Mesh(armPadGeo, this.padMat);
        armPadR.rotation.z = Math.PI / 2;
        armPadR.position.set(-0.46, 0.17, 0);
        armPadR.castShadow = true;
        this.torsoGroup.add(armPadL, armPadR);

        // Head on flexible spring neck
        this.headGroup = new THREE.Group();
        this.headGroup.position.y = 0.44;
        this.torsoGroup.add(this.headGroup);

        const headMesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.175, 18, 14),
            this.headMat
        );
        headMesh.position.y = 0.15;
        headMesh.scale.set(0.95, 1.1, 0.95);
        headMesh.castShadow = true;
        this.headGroup.add(headMesh);

        // Painted straw-dummy face stripes
        const visorBand = new THREE.Mesh(
            new THREE.CylinderGeometry(0.172, 0.172, 0.055, 18),
            this.bandMat
        );
        visorBand.position.y = 0.17;
        this.headGroup.add(visorBand);
    }

    /**
     * Applies a directional impact impulse to the dummy.
     * Supports horizontal whips, uppercut lifts, overhead slams, and thrusts!
     */
    applyHit({
        dirX = 0,
        dirZ = -1,
        strength = 1.0,
        spinTorque = 0,
        verticalImpulse = 0,
        damage = 25,
        color = 0x38bdf8,
    }) {
        // Normalize horizontal knock direction
        const len = Math.hypot(dirX, dirZ) || 1;
        const nx = dirX / len;
        const nz = dirZ / len;

        // Tilt axis: pushing toward +Z rotates +X; pushing toward +X rotates -Z
        const impulse = 8.2 * strength;
        this.velTiltX += nz * impulse;
        this.velTiltZ -= nx * impulse;

        // Torso whip twist from angled/horizontal slashes
        this.velTwistY += spinTorque * 14.0 * strength;

        // Vertical squash (negative = slammed down) or stretch (positive = uppercutted)
        this.velSquash += verticalImpulse * 5.2 * strength;

        // Extra whip on the spring-mounted head
        this.velHeadX += nz * impulse * 1.45;
        this.velHeadZ -= nx * impulse * 1.45;

        this.shudderTime = 0.11;
        this.flashAlpha = 1.0;
        this.flashColor.setHex(color);

        this.totalHits += 1;
        this.totalDamage += Math.round(damage);
        this.comboCount += 1;
        this.comboTimer = 3.2;
    }

    getWorldHitCenter(target = new THREE.Vector3()) {
        return target.set(
            this.group.position.x,
            this.group.position.y + 1.18,
            this.group.position.z
        );
    }

    update(dt) {
        // Combo timeout
        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) {
                this.comboCount = 0;
            }
        }

        // Critically-underdamped spring physics so the dummy snaps back with snappy martial wobble
        const kTilt = 145;
        const cTilt = 10.5;
        const accTiltX = -kTilt * this.tiltX - cTilt * this.velTiltX;
        const accTiltZ = -kTilt * this.tiltZ - cTilt * this.velTiltZ;
        this.velTiltX += accTiltX * dt;
        this.velTiltZ += accTiltZ * dt;
        this.tiltX = THREE.MathUtils.clamp(this.tiltX + this.velTiltX * dt, -0.78, 0.78);
        this.tiltZ = THREE.MathUtils.clamp(this.tiltZ + this.velTiltZ * dt, -0.78, 0.78);

        // Torso spin spring
        const kTwist = 120;
        const cTwist = 9.0;
        this.velTwistY += (-kTwist * this.twistY - cTwist * this.velTwistY) * dt;
        this.twistY = THREE.MathUtils.clamp(this.twistY + this.velTwistY * dt, -1.25, 1.25);

        // Squash & stretch spring
        const kSquash = 210;
        const cSquash = 13.5;
        this.velSquash += (-kSquash * this.squash - cSquash * this.velSquash) * dt;
        this.squash = THREE.MathUtils.clamp(this.squash + this.velSquash * dt, -0.32, 0.28);

        // Head secondary whip spring
        const kHead = 190;
        const cHead = 10.0;
        this.velHeadX += (-kHead * this.headJoltX - cHead * this.velHeadX) * dt;
        this.velHeadZ += (-kHead * this.headJoltZ - cHead * this.velHeadZ) * dt;
        this.headJoltX = THREE.MathUtils.clamp(this.headJoltX + this.velHeadX * dt, -0.7, 0.7);
        this.headJoltZ = THREE.MathUtils.clamp(this.headJoltZ + this.velHeadZ * dt, -0.7, 0.7);

        // High-frequency hit shudder
        let jitterX = 0;
        let jitterZ = 0;
        if (this.shudderTime > 0) {
            this.shudderTime = Math.max(0, this.shudderTime - dt);
            const amp = (this.shudderTime / 0.11) * 0.045;
            jitterX = (Math.random() - 0.5) * amp;
            jitterZ = (Math.random() - 0.5) * amp;
        }

        // Apply transforms
        this.pivot.position.set(jitterX, 0.18, jitterZ);
        this.pivot.rotation.set(this.tiltX, 0, this.tiltZ);

        const scaleY = 1 + this.squash;
        const scaleXZ = 1 / Math.sqrt(Math.max(0.6, scaleY));
        this.torsoGroup.scale.set(scaleXZ, scaleY, scaleXZ);
        this.torsoGroup.rotation.y = this.twistY;

        this.headGroup.rotation.set(this.headJoltX, -this.twistY * 0.25, this.headJoltZ);

        // Impact emissive flash fade
        if (this.flashAlpha > 0) {
            this.flashAlpha = Math.max(0, this.flashAlpha - dt * 5.2);
            const ei = this.flashAlpha * 0.95;
            this.padMat.emissive.copy(this.flashColor);
            this.padMat.emissiveIntensity = ei;
            this.bandMat.emissive.copy(this.flashColor);
            this.bandMat.emissiveIntensity = ei * 0.85;
            this.headMat.emissive.copy(this.flashColor);
            this.headMat.emissiveIntensity = ei * 0.75;
        } else if (this.padMat.emissiveIntensity > 0) {
            this.padMat.emissiveIntensity = 0;
            this.bandMat.emissiveIntensity = 0;
            this.headMat.emissiveIntensity = 0;
        }
    }
}
