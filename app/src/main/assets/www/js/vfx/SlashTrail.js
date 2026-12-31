import * as THREE from '../../vendor/three.module.min.js';

/**
 * Silky-smooth 3D Sword Ribbon Trail with Catmull-Rom spline sub-stepping.
 * Prevents polygonal kinks even during high-speed 360° spins and wrist twirls!
 */
export class SlashTrail {
    constructor(scene, maxSegments = 84) {
        this.scene = scene;
        this.maxPoints = maxSegments + 1;
        this.points = []; // { base: Vec3, tip: Vec3, age: number, maxAge: number, color: Color, active: boolean }
        this.lastBase = null;
        this.lastTip = null;
        this.prevBase = null;
        this.prevTip = null;
        this.wasEmitting = false;

        const vertCount = this.maxPoints * 2;
        this.positions = new Float32Array(vertCount * 3);
        this.colors = new Float32Array(vertCount * 4);

        const indices = [];
        for (let i = 0; i < this.maxPoints - 1; i++) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;
            indices.push(a, b, c, b, d, c);
        }

        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 4));
        this.geometry.setIndex(indices);
        this.geometry.setDrawRange(0, 0);

        // Custom shader material with NormalBlending so vivid cyan/gold/violet arcs pop against bright floors!
        this.material = new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.NormalBlending,
            vertexShader: `
                attribute vec4 color;
                varying vec4 vColor;
                void main() {
                    vColor = color;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                varying vec4 vColor;
                void main() {
                    if (vColor.a <= 0.005) discard;
                    gl_FragColor = vColor;
                }
            `,
        });

        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = 10;
        scene.add(this.mesh);
    }

    /**
     * Pushes current frame's blade base/tip world positions when trail is emitting.
     */
    update(dt, emitting, basePos, tipPos, colorHex = 0x38bdf8, widthScale = 1.0) {
        // Age existing ribbon points
        for (let i = this.points.length - 1; i >= 0; i--) {
            this.points[i].age += dt;
            if (this.points[i].age >= this.points[i].maxAge) {
                this.points.splice(i, 1);
            }
        }

        if (emitting) {
            const col = new THREE.Color(colorHex);
            // Expand tip slightly outward for wide dramatic slashes
            const dir = tipPos.clone().sub(basePos);
            const scaledBase = tipPos.clone().sub(dir.clone().multiplyScalar(Math.min(1.25, 0.72 * widthScale + 0.25)));
            const scaledTip = basePos.clone().add(dir.clone().multiplyScalar(1.0 + (widthScale - 1.0) * 0.22));

            if (this.wasEmitting && this.lastTip) {
                const dist = scaledTip.distanceTo(this.lastTip);
                // Adaptive sub-stepping along curved arc for buttery trails on fast swings!
                const subSteps = dist > 0.28 ? 3 : dist > 0.12 ? 2 : 1;
                for (let s = 1; s <= subSteps; s++) {
                    const f = s / subSteps;
                    const interpBase = this._catmullInterp(this.prevBase, this.lastBase, scaledBase, f);
                    const interpTip = this._catmullInterp(this.prevTip, this.lastTip, scaledTip, f);
                    this._pushPoint(interpBase, interpTip, col, 0.22, false);
                }
            } else {
                // Start a fresh ribbon segment with a degenerate break marker
                this._pushPoint(scaledBase.clone(), scaledTip.clone(), col, 0.22, true);
            }

            this.prevBase = this.lastBase ? this.lastBase.clone() : scaledBase.clone();
            this.prevTip = this.lastTip ? this.lastTip.clone() : scaledTip.clone();
            this.lastBase = scaledBase.clone();
            this.lastTip = scaledTip.clone();
            this.wasEmitting = true;
        } else {
            this.wasEmitting = false;
            this.lastBase = null;
            this.lastTip = null;
            this.prevBase = null;
            this.prevTip = null;
        }

        this._rebuildGeometry();
    }

    _catmullInterp(p0, p1, p2, t) {
        if (!p0) {
            return p1.clone().lerp(p2, t);
        }
        // Quadratic Bezier / tangent-guided curve through midpoint for smooth curvature
        const tangent = p2.clone().sub(p0).multiplyScalar(0.25);
        const ctrl = p1.clone().add(tangent);
        const omt = 1 - t;
        return new THREE.Vector3(
            omt * omt * p1.x + 2 * omt * t * ctrl.x + t * t * p2.x,
            omt * omt * p1.y + 2 * omt * t * ctrl.y + t * t * p2.y,
            omt * omt * p1.z + 2 * omt * t * ctrl.z + t * t * p2.z
        );
    }

    _pushPoint(base, tip, color, maxAge, isBreak) {
        this.points.push({ base, tip, age: 0, maxAge, color, isBreak });
        if (this.points.length > this.maxPoints) {
            this.points.shift();
        }
    }

    _rebuildGeometry() {
        const count = this.points.length;
        if (count < 2) {
            this.geometry.setDrawRange(0, 0);
            return;
        }

        for (let i = 0; i < count; i++) {
            const pt = this.points[i];
            const life = Math.max(0, 1 - pt.age / pt.maxAge);
            const alphaTip = Math.pow(life, 1.35) * 0.96;
            const alphaBase = Math.pow(life, 1.6) * 0.24;

            const vBase = i * 2;
            const vTip = vBase + 1;

            this.positions[vBase * 3] = pt.base.x;
            this.positions[vBase * 3 + 1] = pt.base.y;
            this.positions[vBase * 3 + 2] = pt.base.z;

            this.positions[vTip * 3] = pt.tip.x;
            this.positions[vTip * 3 + 1] = pt.tip.y;
            this.positions[vTip * 3 + 2] = pt.tip.z;

            // Break ribbon cleanly between separate slashes by zeroing alpha on start seam
            const seamMult = pt.isBreak ? 0 : 1;

            // Base vertex (rich trailing blade aura)
            this.colors[vBase * 4] = pt.color.r * 0.85;
            this.colors[vBase * 4 + 1] = pt.color.g * 0.85;
            this.colors[vBase * 4 + 2] = pt.color.b * 0.85;
            this.colors[vBase * 4 + 3] = alphaBase * seamMult;

            // Tip vertex (vivid luminous cutting edge!)
            this.colors[vTip * 4] = Math.min(1, pt.color.r * 0.92 + 0.14);
            this.colors[vTip * 4 + 1] = Math.min(1, pt.color.g * 0.92 + 0.14);
            this.colors[vTip * 4 + 2] = Math.min(1, pt.color.b * 0.92 + 0.14);
            this.colors[vTip * 4 + 3] = alphaTip * seamMult;
        }

        this.geometry.attributes.position.needsUpdate = true;
        this.geometry.attributes.color.needsUpdate = true;
        this.geometry.setDrawRange(0, (count - 1) * 6);
    }

    clear() {
        this.points.length = 0;
        this.wasEmitting = false;
        this.geometry.setDrawRange(0, 0);
    }
}
