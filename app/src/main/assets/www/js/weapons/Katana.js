import * as THREE from '../../vendor/three.module.min.js';
import { weaponRegistry } from './WeaponRegistry.js';

/**
 * Builds a sleek, curved single-edged 3D Katana blade geometry with authentic `sori` curvature!
 * Blade runs along +Y from y = 0 (habaki collar) to y = length (kissaki point),
 * curving gracefully backward along -Z so the razor cutting edge (ha) faces +Z (forward)!
 */
function createCurvedKatanaBladeGeometry(length = 1.24, segments = 14) {
    const positions = [];
    const pushTri = (a, b, c) => positions.push(...a, ...b, ...c);

    // Cross-section at each segment:
    //   edge (+Z): sharp razor line
    //   spine (-Z): slightly thicker flat-beveled mune
    //   ridgeL (-X), ridgeR (+X): shinogi side bevel ridges
    const rings = [];
    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const y = t * length;
        // Authentic subtle katana sori curve (curves smoothly toward -Z, sharp edge leads on +Z)
        const curveZ = -0.092 * (t * t);

        // Taper width smoothly toward the kissaki (tip)
        const tipTaper = t < 0.86 ? 1 - t * 0.24 : Math.max(0.02, (1 - t) / 0.14 * 0.78);
        const halfDepth = 0.030 * tipTaper; // front-to-back blade width
        const halfThick = 0.011 * tipTaper; // side-to-side thickness

        const edge = [0, y, curveZ + halfDepth * 1.15];
        const ridgeR = [halfThick, y, curveZ - halfDepth * 0.15];
        const spine = [0, y, curveZ - halfDepth * 0.95];
        const ridgeL = [-halfThick, y, curveZ - halfDepth * 0.15];

        rings.push([edge, ridgeR, spine, ridgeL]);
    }

    // Stitch quad strips between rings
    for (let i = 0; i < segments; i++) {
        const r0 = rings[i];
        const r1 = rings[i + 1];
        for (let side = 0; side < 4; side++) {
            const next = (side + 1) % 4;
            pushTri(r0[side], r0[next], r1[next]);
            pushTri(r0[side], r1[next], r1[side]);
        }
    }

    // Sharp kissaki apex tip
    const last = rings[segments];
    const apex = [0, length + 0.045, -0.098];
    for (let side = 0; side < 4; side++) {
        const next = (side + 1) % 4;
        pushTri(last[side], last[next], apex);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
}

/**
 * Curved Japanese Katana equipped in the right hand.
 *
 * Grip positioning ("segurando ela um pouco mais para baixo"):
 *   - Origin (0, 0, 0) is inside the right palm!
 *   - We shift the tsuka (handle) UP slightly relative to the palm so the hand grips
 *     the lower-middle portion of the handle naturally — giving the katana extra
 *     graceful reach & authentic low-grip balance!
 */
export const KATANA_DEF = weaponRegistry.register({
    id: 'katana_steel',
    name: 'Katana Clássica',
    category: 'katana',
    hand: 'right',
    movesetId: 'katana_flow_24',
    stats: {
        reach: 2.55,
        baseDamage: 24,
        speedMultiplier: 1.0,
    },
    trail: {
        coreColor: 0xf0f9ff,
        edgeColor: 0x38bdf8,
        special1Color: 0x22d3ee,
        special2Color: 0xfbbf24,
        special3Color: 0xa855f7,
    },
    createMesh() {
        const group = new THREE.Group();
        group.name = 'Katana';

        const wrapMat = new THREE.MeshStandardMaterial({
            color: 0x111827,
            roughness: 0.85,
            metalness: 0.08,
        });
        const samegawaMat = new THREE.MeshStandardMaterial({
            color: 0xdbeafe,
            roughness: 0.6,
            metalness: 0.15,
        });
        const tsubaMat = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            roughness: 0.34,
            metalness: 0.85,
        });
        const brassMat = new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            roughness: 0.28,
            metalness: 0.88,
        });
        const bladeMat = new THREE.MeshStandardMaterial({
            color: 0xf1f5f9,
            roughness: 0.14,
            metalness: 0.94,
        });
        const edgeGlowMat = new THREE.MeshStandardMaterial({
            color: 0x7dd3fc,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.45,
            roughness: 0.2,
            metalness: 0.5,
        });

        // Lower-grip offset: palm sits near y = 0 (lower half of the 0.34m tsuka!)
        // Tsuka spans y = -0.10 to y = +0.24
        const tsukaLen = 0.34;
        const tsukaCenterY = 0.07;

        const tsukaCore = new THREE.Mesh(
            new THREE.CylinderGeometry(0.017, 0.019, tsukaLen, 12),
            wrapMat
        );
        tsukaCore.scale.set(0.82, 1, 1.18); // oval katana handle cross-section
        tsukaCore.position.y = tsukaCenterY;
        tsukaCore.castShadow = true;
        group.add(tsukaCore);

        // Diamond ito-wrap rings along tsuka
        for (let i = 0; i < 6; i++) {
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(0.0185, 0.0042, 6, 12),
                i % 2 === 0 ? samegawaMat : wrapMat
            );
            ring.rotation.x = Math.PI / 2;
            ring.scale.set(0.85, 1.15, 1);
            ring.position.y = -0.055 + i * 0.048;
            group.add(ring);
        }

        // Kashira (pommel cap) at bottom of tsuka
        const kashira = new THREE.Mesh(
            new THREE.CylinderGeometry(0.019, 0.017, 0.028, 12),
            brassMat
        );
        kashira.scale.set(0.84, 1, 1.18);
        kashira.position.y = -0.108;
        group.add(kashira);

        // Fuchi collar right below tsuba
        const fuchi = new THREE.Mesh(
            new THREE.CylinderGeometry(0.021, 0.020, 0.024, 12),
            brassMat
        );
        fuchi.scale.set(0.86, 1, 1.2);
        fuchi.position.y = 0.242;
        group.add(fuchi);

        // Classic circular katana Tsuba (handguard) with brass rim
        const tsubaY = 0.258;
        const tsubaDisc = new THREE.Mesh(
            new THREE.CylinderGeometry(0.068, 0.068, 0.012, 20),
            tsubaMat
        );
        tsubaDisc.scale.set(0.92, 1, 1.08);
        tsubaDisc.position.y = tsubaY;
        tsubaDisc.castShadow = true;
        group.add(tsubaDisc);

        const tsubaRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.067, 0.0055, 8, 22),
            brassMat
        );
        tsubaRim.rotation.x = Math.PI / 2;
        tsubaRim.scale.set(0.92, 1.08, 1);
        tsubaRim.position.y = tsubaY;
        group.add(tsubaRim);

        // Habaki (brass blade collar)
        const habaki = new THREE.Mesh(
            new THREE.BoxGeometry(0.026, 0.042, 0.068),
            brassMat
        );
        habaki.position.y = tsubaY + 0.026;
        group.add(habaki);

        // Curved single-edged steel Katana blade!
        const bladeLength = 1.24;
        const bladeBaseY = tsubaY + 0.044;
        const bladeGeo = createCurvedKatanaBladeGeometry(bladeLength, 14);
        const blade = new THREE.Mesh(bladeGeo, bladeMat);
        blade.position.y = bladeBaseY;
        blade.castShadow = true;
        group.add(blade);

        // Subtle luminous energy accent bead near habaki
        const accent = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.016, 0),
            edgeGlowMat
        );
        accent.position.set(0, tsubaY + 0.015, 0.042);
        group.add(accent);

        // Anime star glint flare near tsuba/habaki
        const glintMat = new THREE.MeshBasicMaterial({
            color: 0xe0f2fe,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
        });
        const glintGroup = new THREE.Group();
        glintGroup.position.set(0, bladeBaseY + 0.14, 0.02);
        const flare1 = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.065), glintMat);
        const flare2 = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.52), glintMat);
        glintGroup.add(flare1, flare2);
        group.add(glintGroup);

        // Exact trail markers following the curved katana blade!
        const baseMarker = new THREE.Object3D();
        baseMarker.position.set(0, bladeBaseY + 0.08, 0.01);
        group.add(baseMarker);

        const midMarker = new THREE.Object3D();
        midMarker.position.set(0, bladeBaseY + bladeLength * 0.52, -0.022);
        group.add(midMarker);

        const tipMarker = new THREE.Object3D();
        tipMarker.position.set(0, bladeBaseY + bladeLength + 0.04, -0.095);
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
