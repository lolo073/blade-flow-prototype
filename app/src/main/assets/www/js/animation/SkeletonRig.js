import * as THREE from '../../vendor/three.module.min.js';

/**
 * Default neutral pose dictionary for the 3D stickman rig.
 * All angular channels are in radians; positions in meters.
 *
 * Coordinate convention (character local space):
 *   +Z = forward (facing direction)
 *   +Y = up
 *   +X = character's LEFT (right-handed Y-up: cross(Y, Z) = X -> wait:
 *        With camera behind at -Z looking toward +Z, +X is to the viewer's LEFT.
 *        So character's RIGHT side is -X, character's LEFT side is +X!)
 *
 * Let's double check!
 *   Right-handed system: X right, Y up, Z out of screen (toward viewer).
 *   If character faces +Z (away from -Z camera):
 *     Character forward = (0, 0, +1)
 *     Character up      = (0, +1, 0)
 *     Character left    = cross(up, forward) = (+1, 0, 0)
 *     Character right   = (-1, 0, 0)
 *
 *   And for positive rotation around X (pitch):
 *     A limb hanging down (0, -L, 0) rotated by +theta around X moves to:
 *     y' = -L*cos(theta), z' = -L*sin(theta) -> swings BACKWARD (-Z)!
 *     Rotated by -theta around X moves to:
 *     y' = -L*cos(theta), z' = +L*sin(theta) -> swings FORWARD (+Z)!
 *
 *   To make authoring sword choreography super intuitive, SkeletonRig maps
 *   clean semantic pose channels into Three.js joint rotations!
 */
export function createNeutralPose() {
    return {
        // Root / whole body acrobatic offsets
        hopY: 0,
        bodySpinYaw: 0,       // Continuous spin around Y (e.g. 0 -> 2*PI for 360° slashes)
        bodyLeanPitch: 0,     // Whole-body forward lean (+ = lean forward)
        bodyLeanRoll: 0,      // Whole-body side lean (+ = lean right)

        // Pelvis & torso
        pelvisY: 0.96,
        pelvisPitch: 0,       // + tilts forward
        pelvisYaw: 0,         // + turns toward character's left (CCW from top)
        pelvisRoll: 0,        // + tilts right

        spinePitch: 0,        // + leans torso forward
        spineYaw: 0,          // + twists torso left (CCW)
        spineRoll: 0,         // + tilts torso right

        chestPitch: 0,
        chestYaw: 0,
        chestRoll: 0,

        headPitch: 0,         // + nods down, - looks up
        headYaw: 0,           // + looks left
        headRoll: 0,

        // Right arm (SWORD ARM, mounted at -X)
        // Semantic angles:
        //   rArmPitch: + raises arm FORWARD (+Z), - swings BACKWARD (-Z)
        //   rArmOut:   + raises arm OUTWARD to the right (-X), - crosses INWARD across chest (+X)
        //   rArmTwist: + supinates / rotates arm outward
        //   rElbow:    + bends forearm forward/upward (0 = straight, 1.8 = tight bend)
        rArmPitch: -0.14,
        rArmOut: 0.24,
        rArmTwist: 0.08,
        rElbow: 0.26,
        rWristPitch: 0.24,    // + pitches blade tip forward/down, - pulls tip back/up
        rWristYaw: 0.06,      // + sweeps blade inward (left)
        rWristRoll: 0.12,     // rolls wrist/blade plane

        // Katana-in-hand micro-detail channels (held relaxed & lower at the right side!)
        swordPitch: 1.56,     // Relaxed low-angled katana carry
        swordYaw: -0.06,
        swordRoll: 0.10,
        swordSpin: 0,         // Continuous finger-twirl spin around hilt grip axis (radians!)
        swordReverse: 0,      // 0 = standard forward grip, 1 = reverse/icepick grip (smooth 180° flip!)
        swordToss: 0,         // Brief micro-toss height off palm during stylish flourishes

        // Left arm (BALANCE / GUARD ARM, mounted at +X)
        lArmPitch: 0.16,
        lArmOut: 0.20,
        lArmTwist: -0.10,
        lElbow: 0.44,

        // Legs (Left at +X, Right at -X)
        //   hipPitch: + lifts thigh FORWARD (+Z), - extends BACKWARD (-Z)
        //   hipOut:   + spreads leg outward
        //   knee:     + bends shin backward (0 = straight, 1.8 = deep crouch)
        //   ankle:    + toes up, - toes pointed down
        lHipPitch: 0.14,
        lHipOut: 0.10,
        lHipYaw: 0.08,
        lKnee: 0.24,
        lAnkle: -0.08,

        rHipPitch: -0.14,
        rHipOut: 0.12,
        rHipYaw: -0.12,
        rKnee: 0.24,
        rAnkle: -0.06,
    };
}

export const POSE_KEYS = Object.keys(createNeutralPose());

/**
 * Helper to create a tapered rounded limb segment pointing from (0,0,0) to (0,-length,0).
 */
function createLimbSegment(length, radiusTop, radiusBottom, bodyMat, jointMat) {
    const group = new THREE.Group();

    // Joint sphere at origin
    const joint = new THREE.Mesh(new THREE.SphereGeometry(radiusTop * 1.12, 14, 12), jointMat);
    joint.castShadow = true;
    group.add(joint);

    // Capsule-like shaft
    const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 14),
        bodyMat
    );
    shaft.position.y = -length * 0.5;
    shaft.castShadow = true;
    group.add(shaft);

    return group;
}

/**
 * 19-bone articulated 3D Stickman Rig with flowing cloth headband ribbon
 * and modular right-hand weapon mount supporting grip spins & reverse grip.
 */
export class SkeletonRig {
    constructor() {
        this.root = new THREE.Group();
        this.root.name = 'StickmanRoot';

        // Secondary spin container so 360° attacks never fight root facing yaw
        this.spinGroup = new THREE.Group();
        this.root.add(this.spinGroup);

        // Stylized dark-obsidian stickman with bright cyan accent joints
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x161c28,
            roughness: 0.42,
            metalness: 0.22,
        });
        const jointMat = new THREE.MeshStandardMaterial({
            color: 0x3b4d6b,
            roughness: 0.30,
            metalness: 0.45,
        });
        const accentMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.65,
            roughness: 0.25,
            metalness: 0.2,
        });
        const visorMat = new THREE.MeshStandardMaterial({
            color: 0x7dd3fc,
            emissive: 0x38bdf8,
            emissiveIntensity: 1.15,
            roughness: 0.15,
        });

        // === PELVIS ===
        this.pelvis = new THREE.Group();
        this.pelvis.position.y = 0.96;
        this.spinGroup.add(this.pelvis);

        const pelvisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), jointMat);
        pelvisMesh.scale.set(1.25, 0.85, 0.9);
        pelvisMesh.castShadow = true;
        this.pelvis.add(pelvisMesh);

        // Subtle cyan belt band on waist for crisp hip-twist readability
        const belt = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.015, 8, 20), accentMat);
        belt.rotation.x = Math.PI / 2;
        belt.position.y = 0.04;
        this.pelvis.add(belt);

        // === SPINE ===
        this.spine = new THREE.Group();
        this.spine.position.y = 0.06;
        this.pelvis.add(this.spine);

        const lowerTorso = new THREE.Mesh(
            new THREE.CylinderGeometry(0.088, 0.072, 0.26, 14),
            bodyMat
        );
        lowerTorso.position.y = 0.13;
        lowerTorso.castShadow = true;
        this.spine.add(lowerTorso);

        // === CHEST ===
        this.chest = new THREE.Group();
        this.chest.position.y = 0.26;
        this.spine.add(this.chest);

        const upperTorso = new THREE.Mesh(
            new THREE.CylinderGeometry(0.125, 0.088, 0.27, 14),
            bodyMat
        );
        upperTorso.position.y = 0.135;
        upperTorso.castShadow = true;
        this.chest.add(upperTorso);

        // Clavicle bar connecting shoulders cleanly
        const shoulderBar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.048, 0.048, 0.36, 12),
            bodyMat
        );
        shoulderBar.rotation.z = Math.PI / 2;
        shoulderBar.position.y = 0.24;
        shoulderBar.castShadow = true;
        this.chest.add(shoulderBar);

        // === NECK & HEAD ===
        this.neck = new THREE.Group();
        this.neck.position.y = 0.28;
        this.chest.add(this.neck);

        const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.09, 10), bodyMat);
        neckMesh.position.y = 0.04;
        this.neck.add(neckMesh);

        this.head = new THREE.Group();
        this.head.position.y = 0.11;
        this.neck.add(this.head);

        const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16), bodyMat);
        headSphere.position.y = 0.115;
        headSphere.scale.set(0.95, 1.04, 0.98);
        headSphere.castShadow = true;
        this.head.add(headSphere);

        // Glowing headband & visor eyes facing +Z so head orientation is crystal clear
        const headband = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.017, 8, 24), accentMat);
        headband.rotation.x = Math.PI / 2;
        headband.position.y = 0.145;
        this.head.add(headband);

        const eyeGeo = new THREE.BoxGeometry(0.046, 0.018, 0.02);
        const eyeL = new THREE.Mesh(eyeGeo, visorMat);
        eyeL.position.set(0.042, 0.11, 0.134);
        eyeL.rotation.y = 0.2;
        const eyeR = new THREE.Mesh(eyeGeo, visorMat);
        eyeR.position.set(-0.042, 0.11, 0.134);
        eyeR.rotation.y = -0.2;
        this.head.add(eyeL, eyeR);

        // Dynamic 3-segment trailing headband scarf (gives insane sense of flow!)
        this.scarfLinks = [];
        this.scarfAnchor = new THREE.Group();
        this.scarfAnchor.position.set(0, 0.14, -0.14);
        this.head.add(this.scarfAnchor);
        let scarfParent = this.scarfAnchor;
        for (let i = 0; i < 3; i++) {
            const link = new THREE.Group();
            const len = 0.18 - i * 0.025;
            const width = 0.052 - i * 0.01;
            const ribbon = new THREE.Mesh(
                new THREE.BoxGeometry(width, 0.012, len),
                accentMat
            );
            ribbon.position.z = -len * 0.5;
            link.add(ribbon);
            if (i > 0) link.position.z = -(0.18 - (i - 1) * 0.025);
            scarfParent.add(link);
            this.scarfLinks.push(link);
            scarfParent = link;
        }
        this._scarfVel = new THREE.Vector3();
        this._prevHeadWorld = new THREE.Vector3();

        // === RIGHT ARM (SWORD ARM at -X) ===
        this.shoulderR = new THREE.Group();
        this.shoulderR.position.set(-0.20, 0.24, 0);
        this.chest.add(this.shoulderR);

        const upperArmRMesh = createLimbSegment(0.28, 0.048, 0.040, bodyMat, jointMat);
        this.shoulderR.add(upperArmRMesh);

        this.elbowR = new THREE.Group();
        this.elbowR.position.y = -0.28;
        this.shoulderR.add(this.elbowR);

        const forearmRMesh = createLimbSegment(0.27, 0.040, 0.032, bodyMat, jointMat);
        this.elbowR.add(forearmRMesh);

        // Glowing wrist cuff on sword hand so wrist twists read super cleanly
        const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.009, 8, 16), accentMat);
        rCuff.rotation.x = Math.PI / 2;
        rCuff.position.y = -0.23;
        this.elbowR.add(rCuff);

        this.handR = new THREE.Group();
        this.handR.position.y = -0.27;
        this.elbowR.add(this.handR);

        const handRMesh = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), jointMat);
        handRMesh.castShadow = true;
        this.handR.add(handRMesh);

        // Dedicated Weapon Mount hierarchy inside handR:
        //   handR -> weaponOrientation -> weaponTossNode -> weaponReverseNode -> weaponSpinNode -> swordMesh
        this.weaponOrientation = new THREE.Group();
        this.handR.add(this.weaponOrientation);

        this.weaponTossNode = new THREE.Group();
        this.weaponOrientation.add(this.weaponTossNode);

        this.weaponReverseNode = new THREE.Group();
        this.weaponTossNode.add(this.weaponReverseNode);

        this.weaponSpinNode = new THREE.Group();
        this.weaponReverseNode.add(this.weaponSpinNode);

        // === LEFT ARM (BALANCE ARM at +X) ===
        this.shoulderL = new THREE.Group();
        this.shoulderL.position.set(0.20, 0.24, 0);
        this.chest.add(this.shoulderL);

        const upperArmLMesh = createLimbSegment(0.28, 0.048, 0.040, bodyMat, jointMat);
        this.shoulderL.add(upperArmLMesh);

        this.elbowL = new THREE.Group();
        this.elbowL.position.y = -0.28;
        this.shoulderL.add(this.elbowL);

        const forearmLMesh = createLimbSegment(0.27, 0.040, 0.032, bodyMat, jointMat);
        this.elbowL.add(forearmLMesh);

        this.handL = new THREE.Group();
        this.handL.position.y = -0.27;
        this.elbowL.add(this.handL);

        const handLMesh = new THREE.Mesh(new THREE.SphereGeometry(0.043, 12, 10), jointMat);
        handLMesh.castShadow = true;
        this.handL.add(handLMesh);

        // === LEFT LEG (+X) ===
        this.hipL = new THREE.Group();
        this.hipL.position.set(0.115, -0.04, 0);
        this.pelvis.add(this.hipL);

        this.hipL.add(createLimbSegment(0.44, 0.058, 0.046, bodyMat, jointMat));

        this.kneeL = new THREE.Group();
        this.kneeL.position.y = -0.44;
        this.hipL.add(this.kneeL);

        this.kneeL.add(createLimbSegment(0.43, 0.046, 0.034, bodyMat, jointMat));

        this.footL = new THREE.Group();
        this.footL.position.y = -0.43;
        this.kneeL.add(this.footL);

        const footGeo = new THREE.BoxGeometry(0.095, 0.055, 0.21);
        const footLMesh = new THREE.Mesh(footGeo, jointMat);
        footLMesh.position.set(0, -0.025, 0.055);
        footLMesh.castShadow = true;
        this.footL.add(footLMesh);

        // === RIGHT LEG (-X) ===
        this.hipR = new THREE.Group();
        this.hipR.position.set(-0.115, -0.04, 0);
        this.pelvis.add(this.hipR);

        this.hipR.add(createLimbSegment(0.44, 0.058, 0.046, bodyMat, jointMat));

        this.kneeR = new THREE.Group();
        this.kneeR.position.y = -0.44;
        this.hipR.add(this.kneeR);

        this.kneeR.add(createLimbSegment(0.43, 0.046, 0.034, bodyMat, jointMat));

        this.footR = new THREE.Group();
        this.footR.position.y = -0.43;
        this.kneeR.add(this.footR);

        const footRMesh = new THREE.Mesh(footGeo, jointMat);
        footRMesh.position.set(0, -0.025, 0.055);
        footRMesh.castShadow = true;
        this.footR.add(footRMesh);

        this.equippedWeapon = null;
        this.weaponDef = null;
    }

    /**
     * Equips a modular weapon definition from WeaponRegistry into the right hand.
     */
    equipWeapon(weaponDef) {
        if (this.equippedWeapon) {
            this.weaponSpinNode.remove(this.equippedWeapon.group);
        }
        this.weaponDef = weaponDef;
        this.equippedWeapon = weaponDef.createMesh();
        this.weaponSpinNode.add(this.equippedWeapon.group);
        return this.equippedWeapon;
    }

    /**
     * Applies a semantic pose dictionary to all 19 bones cleanly.
     */
    applyPose(p, dt = 0.016, time = 0) {
        // Whole body hop & spin
        this.spinGroup.position.y = p.hopY;
        this.spinGroup.rotation.set(p.bodyLeanPitch, p.bodySpinYaw, p.bodyLeanRoll, 'YXZ');

        // Pelvis
        this.pelvis.position.y = p.pelvisY;
        this.pelvis.rotation.set(p.pelvisPitch, p.pelvisYaw, p.pelvisRoll, 'YXZ');

        // Spine & Chest
        this.spine.rotation.set(p.spinePitch, p.spineYaw, p.spineRoll, 'YXZ');
        this.chest.rotation.set(p.chestPitch, p.chestYaw, p.chestRoll, 'YXZ');

        // Head
        this.head.rotation.set(p.headPitch, p.headYaw, p.headRoll, 'YXZ');

        // Right arm (mounted at -X: lifting outward to right is -Z rotation)
        this.shoulderR.rotation.set(-p.rArmPitch, p.rArmTwist, -p.rArmOut, 'YXZ');
        this.elbowR.rotation.set(-Math.max(0, p.rElbow), 0, 0);
        this.handR.rotation.set(p.rWristPitch, p.rWristYaw, p.rWristRoll, 'YXZ');

        // Weapon orientation + micro-toss + reverse-grip + finger-twirl spin!
        this.weaponOrientation.rotation.set(p.swordPitch, p.swordYaw, p.swordRoll, 'YXZ');
        this.weaponTossNode.position.set(0, p.swordToss, 0);
        // Reverse grip flips blade 180° around Z (from pointing forward to pointing backward along forearm)
        this.weaponReverseNode.rotation.set(p.swordReverse * Math.PI, 0, 0);
        // Continuous twirl spin around local X axis (blade spins in-plane like a baton/sword flourish!)
        this.weaponSpinNode.rotation.set(p.swordSpin, 0, 0);

        // Left arm (mounted at +X: lifting outward to left is +Z rotation)
        this.shoulderL.rotation.set(-p.lArmPitch, -p.lArmTwist, p.lArmOut, 'YXZ');
        this.elbowL.rotation.set(-Math.max(0, p.lElbow), 0, 0);

        // Left leg (+X)
        this.hipL.rotation.set(-p.lHipPitch, p.lHipYaw, p.lHipOut, 'YXZ');
        this.kneeL.rotation.set(Math.max(0, p.lKnee), 0, 0);
        this.footL.rotation.set(-p.lAnkle, 0, 0);

        // Right leg (-X)
        this.hipR.rotation.set(-p.rHipPitch, p.rHipYaw, -p.rHipOut, 'YXZ');
        this.kneeR.rotation.set(Math.max(0, p.rKnee), 0, 0);
        this.footR.rotation.set(-p.rAnkle, 0, 0);

        // Dynamic flowing scarf secondary motion
        this._updateScarf(dt, time);
    }

    _updateScarf(dt, time) {
        const headWorld = new THREE.Vector3();
        this.scarfAnchor.getWorldPosition(headWorld);
        if (this._prevHeadWorld.lengthSq() > 0 && dt > 0.0001) {
            const instVel = headWorld.clone().sub(this._prevHeadWorld).divideScalar(dt);
            this._scarfVel.lerp(instVel, Math.min(1, dt * 10));
        }
        this._prevHeadWorld.copy(headWorld);

        const speed = Math.min(this._scarfVel.length(), 14);
        const lift = Math.min(0.65, speed * 0.065);
        const flutter = 0.08 + speed * 0.025;

        for (let i = 0; i < this.scarfLinks.length; i++) {
            const link = this.scarfLinks[i];
            const phase = time * (6 + speed * 1.1) - i * 0.9;
            // Droop softly when still, stream horizontally when moving/spinning
            link.rotation.x = -0.35 + lift * (1 - i * 0.12) + Math.sin(phase) * flutter;
            link.rotation.y = Math.cos(phase * 0.85) * (flutter * 1.4);
        }
    }

    /**
     * Returns world-space positions of the equipped sword base & tip for trails and hit detection.
     */
    getWeaponWorldPoints(outBase, outTip) {
        if (!this.equippedWeapon) return false;
        this.root.updateMatrixWorld(true);
        this.equippedWeapon.baseMarker.getWorldPosition(outBase);
        this.equippedWeapon.tipMarker.getWorldPosition(outTip);
        return true;
    }

    setBladeGlint(intensity) {
        if (!this.equippedWeapon) return;
        this.equippedWeapon.glintMat.opacity = Math.max(0, Math.min(1, intensity));
        const s = 0.5 + intensity * 1.25;
        this.equippedWeapon.glintGroup.scale.set(s, s, 1);
        this.equippedWeapon.glintGroup.rotation.z += 0.15;
    }
}
