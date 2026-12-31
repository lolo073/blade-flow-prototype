import * as THREE from '../../vendor/three.module.min.js';
import { weaponRegistry } from './WeaponRegistry.js';

/**
 * Builds a sculpted diamond-section 3D blade geometry pointing along +Y
 * from y = 0 (guard base) to y = length (sharp tip).
 */
function createBeveledBladeGeometry(length = 1.18, baseWidth = 0.088, thickness = 0.026) {
    const hw = baseWidth * 0.5;
    const ht = thickness * 0.5;
    const taperY = length * 0.82;
    const midW = hw * 0.72;
    const midT = ht * 0.76;

    // 4-sided diamond cross-section at base (0), taper point (taperY), and sharp apex (length)
    const positions = [];
    const pushTri = (a, b, c) => {
        positions.push(...a, ...b, ...c);
    };

    const bL = [-hw, 0, 0];
    const bR = [hw, 0, 0];
    const bF = [0, 0, ht];
    const bB = [0, 0, -ht];

    const mL = [-midW, taperY, 0];
    const mR = [midW, taperY, 0];
    const mF = [0, taperY, midT];
    const mB = [0, taperY, -midT];

    const tip = [0, length, 0];

    // Lower body faces (4 quads = 8 triangles)
    pushTri(bL, bF, mF); pushTri(bL, mF, mL);
    pushTri(bF, bR, mR); pushTri(bF, mR, mF);
    pushTri(bR, bB, mB); pushTri(bR, mB, mR);
    pushTri(bB, bL, mL); pushTri(bB, mL, mB);

    // Tip pyramid (4 triangles)
    pushTri(mL, mF, tip);
    pushTri(mF, mR, tip);
    pushTri(mR, mB, tip);
    pushTri(mB, mL, tip);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
}

/**
 * One-handed balanced steel sword equipped in the right hand.
 * Origin (0,0,0) is centered right inside the character's right palm grip.
 * Blade extends along +Y; flat faces along +-Z; sharp edges along +-X.
 */
export const ONE_HAND_SWORD_DEF = weaponRegistry.register({
    id: 'one_hand_steel_sword',
    name: 'Espada de Uma Mão',
    category: 'one_hand_sword',
    hand: 'right',
    movesetId: 'one_hand_sword_flow',
    stats: {
        reach: 2.35,
        baseDamage: 24,
        speedMultiplier: 1.0,
    },
    trail: {
        coreColor: 0xe0f7ff,
        edgeColor: 0x38bdf8,
        special1Color: 0x22d3ee,
        special2Color: 0xfbbf24,
        special3Color: 0xa855f7,
    },
    createMesh() {
        const group = new THREE.Group();
        group.name = 'OneHandSword';

        // Materials
        const gripMat = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            roughness: 0.82,
            metalness: 0.1,
        });
        const metalGuardMat = new THREE.MeshStandardMaterial({
            color: 0x334155,
            roughness: 0.3,
            metalness: 0.82,
        });
        const accentMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.55,
            roughness: 0.25,
            metalness: 0.5,
        });
        const bladeMat = new THREE.MeshStandardMaterial({
            color: 0xf1f5f9,
            roughness: 0.18,
            metalness: 0.92,
        });
        const fullerMat = new THREE.MeshStandardMaterial({
            color: 0x64748b,
            roughness: 0.35,
            metalness: 0.85,
        });

        // Leather-wrapped handle centered at y = 0
        const handleGeo = new THREE.CylinderGeometry(0.022, 0.025, 0.24, 10);
        const handle = new THREE.Mesh(handleGeo, gripMat);
        handle.position.y = -0.02;
        handle.castShadow = true;
        group.add(handle);

        // Pommel
        const pommelGeo = new THREE.OctahedronGeometry(0.042, 0);
        const pommel = new THREE.Mesh(pommelGeo, metalGuardMat);
        pommel.position.y = -0.155;
        pommel.scale.set(0.95, 1.2, 0.72);
        pommel.castShadow = true;
        group.add(pommel);

        // Swept crossguard
        const guardCoreGeo = new THREE.BoxGeometry(0.24, 0.036, 0.052);
        const guardCore = new THREE.Mesh(guardCoreGeo, metalGuardMat);
        guardCore.position.y = 0.11;
        guardCore.castShadow = true;
        group.add(guardCore);

        // Guard wing tips (angled slightly upward)
        const wingGeo = new THREE.BoxGeometry(0.08, 0.026, 0.042);
        const wingL = new THREE.Mesh(wingGeo, metalGuardMat);
        wingL.position.set(-0.135, 0.128, 0);
        wingL.rotation.z = -0.38;
        group.add(wingL);

        const wingR = new THREE.Mesh(wingGeo, metalGuardMat);
        wingR.position.set(0.135, 0.128, 0);
        wingR.rotation.z = 0.38;
        group.add(wingR);

        // Glowing core gem in the guard
        const gemGeo = new THREE.OctahedronGeometry(0.025, 0);
        const gem = new THREE.Mesh(gemGeo, accentMat);
        gem.position.set(0, 0.112, 0);
        gem.scale.set(1.0, 0.85, 1.35);
        group.add(gem);

        // Sculpted beveled steel blade
        const bladeLength = 1.16;
        const bladeGeo = createBeveledBladeGeometry(bladeLength, 0.092, 0.028);
        const blade = new THREE.Mesh(bladeGeo, bladeMat);
        blade.position.y = 0.125;
        blade.castShadow = true;
        group.add(blade);

        // Central fuller groove accent
        const fullerGeo = new THREE.BoxGeometry(0.016, bladeLength * 0.56, 0.03);
        const fuller = new THREE.Mesh(fullerGeo, fullerMat);
        fuller.position.y = 0.125 + bladeLength * 0.31;
        group.add(fuller);

        // Subtle energy glint star near guard (flashes during iaijutsu / flourish)
        const glintMat = new THREE.MeshBasicMaterial({
            color: 0xe0f2fe,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
        });
        const glintGroup = new THREE.Group();
        glintGroup.position.set(0, 0.32, 0);
        const flare1 = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.06), glintMat);
        const flare2 = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.45), glintMat);
        glintGroup.add(flare1, flare2);
        group.add(glintGroup);

        // Exact trail markers in local sword space
        const baseMarker = new THREE.Object3D();
        baseMarker.position.set(0, 0.18, 0);
        group.add(baseMarker);

        const midMarker = new THREE.Object3D();
        midMarker.position.set(0, 0.72, 0);
        group.add(midMarker);

        const tipMarker = new THREE.Object3D();
        tipMarker.position.set(0, 0.125 + bladeLength, 0);
        group.add(tipMarker);

        return {
            group,
            baseMarker,
            midMarker,
            tipMarker,
            glintGroup,
            glintMat,
            bladeMat,
        };
    },
});
