import * as THREE from '../../vendor/three.module.min.js';

/**
 * Builds the super-flat checkered 3D training arena with crisp grid tiles,
 * soft studio lighting, shadows, and subtle horizon blending.
 */
export function createArena(scene) {
    // Clean studio sky background + smooth distance fog
    const skyColor = new THREE.Color(0xdbe7f3);
    scene.background = skyColor;
    scene.fog = new THREE.FogExp2(0xdbe7f3, 0.0145);

    // 3-point lighting for crisp 3D depth and metallic sword highlights
    const hemiLight = new THREE.HemisphereLight(0xf8fbff, 0x7c8fa6, 0.92);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ea, 1.45);
    sunLight.position.set(11, 19, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 48;
    const d = 14;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    // Cool rim backlight so stickman silhouette & blade bevels always shine
    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
    rimLight.position.set(-10, 8, -12);
    scene.add(rimLight);

    // Procedural high-DPI checkered grid texture ("plano em quadradinhos")
    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = 512;
    tileCanvas.height = 512;
    const ctx = tileCanvas.getContext('2d');

    const cells = 4; // 4x4 sub-squares per repeat block
    const step = tileCanvas.width / cells;

    for (let y = 0; y < cells; y++) {
        for (let x = 0; x < cells; x++) {
            const isLight = (x + y) % 2 === 0;
            ctx.fillStyle = isLight ? '#eef3f9' : '#dce5f0';
            ctx.fillRect(x * step, y * step, step, step);

            // Subtle crisp inner tile edge
            ctx.strokeStyle = 'rgba(100, 122, 150, 0.22)';
            ctx.lineWidth = 2;
            ctx.strokeRect(x * step + 1, y * step + 1, step - 2, step - 2);
        }
    }

    // Major 4-meter grid border line
    ctx.strokeStyle = 'rgba(71, 95, 128, 0.42)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, tileCanvas.width - 4, tileCanvas.height - 4);

    // Tiny corner crosshairs on major intersections
    ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.fillRect(0, 0, 10, 10);

    const floorTex = new THREE.CanvasTexture(tileCanvas);
    floorTex.wrapS = THREE.RepeatWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(36, 36);
    floorTex.anisotropy = 8;
    floorTex.colorSpace = THREE.SRGBColorSpace;

    const floorGeo = new THREE.PlaneGeometry(144, 144);
    const floorMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.78,
        metalness: 0.04,
    });

    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle training circle around the dummy at (0, 0, -4.5)
    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 0.008, -4.5);

    const outerRingGeo = new THREE.RingGeometry(2.65, 2.75, 64);
    const outerRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    ringGroup.add(outerRing);

    const innerRingGeo = new THREE.RingGeometry(1.15, 1.22, 48);
    const innerRingMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    ringGroup.add(innerRing);

    scene.add(ringGroup);

    return {
        floor,
        sunLight,
        updateLightAnchor(targetPos) {
            // Keep crisp shadow frustum centered near the player
            sunLight.position.set(targetPos.x + 11, 19, targetPos.z + 10);
            sunLight.target.position.set(targetPos.x, 0, targetPos.z);
        },
    };
}
