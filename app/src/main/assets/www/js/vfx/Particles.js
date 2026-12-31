import * as THREE from '../../vendor/three.module.min.js';

/**
 * Lightweight pooled 3D VFX manager for:
 *   - Directional blade impact sparks
 *   - Hit slash-flash rings
 *   - Ground shockwaves (overhead slam & Special 3)
 *   - Footstep / dash / landing dust puffs
 */
export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.rings = [];

        this._sparkGeo = new THREE.BoxGeometry(0.032, 0.032, 0.24);
        this._dustGeo = new THREE.SphereGeometry(0.08, 7, 6);
        this._ringGeo = new THREE.RingGeometry(0.28, 0.42, 32);
        this._hitCrossGeo = new THREE.PlaneGeometry(1.05, 0.14);
    }

    spawnHitSparks(pos, dirVec, colorHex = 0x38bdf8, count = 14) {
        for (let i = 0; i < count; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: i % 3 === 0 ? 0xffffff : colorHex,
                transparent: true,
                opacity: 1,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
            });
            const mesh = new THREE.Mesh(this._sparkGeo, mat);
            mesh.position.copy(pos);

            const spread = new THREE.Vector3(
                (Math.random() - 0.5) * 2.2,
                (Math.random() - 0.2) * 2.0,
                (Math.random() - 0.5) * 2.2
            );
            const vel = dirVec.clone().multiplyScalar(3.5 + Math.random() * 4.5).add(spread.multiplyScalar(2.4));
            mesh.lookAt(pos.clone().add(vel));
            this.scene.add(mesh);

            this.particles.push({
                mesh,
                vel,
                gravity: -9.5,
                age: 0,
                maxAge: 0.22 + Math.random() * 0.22,
                type: 'spark',
            });
        }

        // Crisp stylized diagonal slash-flash star at exact contact point
        const flashMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
        });
        const cross = new THREE.Mesh(this._hitCrossGeo, flashMat);
        cross.position.copy(pos);
        cross.rotation.set(
            (Math.random() - 0.5) * 1.4,
            Math.random() * Math.PI,
            (Math.random() - 0.5) * 1.8
        );
        this.scene.add(cross);
        this.rings.push({
            mesh: cross,
            age: 0,
            maxAge: 0.16,
            startScale: 0.45,
            endScale: 1.75,
        });
    }

    spawnShockwave(pos, colorHex = 0xa855f7, maxScale = 4.6) {
        const mat = new THREE.MeshBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(this._ringGeo, mat);
        ring.position.set(pos.x, 0.04, pos.z);
        ring.rotation.x = -Math.PI / 2;
        this.scene.add(ring);

        this.rings.push({
            mesh: ring,
            age: 0,
            maxAge: 0.42,
            startScale: 0.3,
            endScale: maxScale,
        });
    }

    spawnDust(pos, count = 5) {
        for (let i = 0; i < count; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: 0xcbd5e1,
                transparent: true,
                opacity: 0.52,
                depthWrite: false,
            });
            const mesh = new THREE.Mesh(this._dustGeo, mat);
            mesh.position.set(
                pos.x + (Math.random() - 0.5) * 0.35,
                0.06 + Math.random() * 0.08,
                pos.z + (Math.random() - 0.5) * 0.35
            );
            const scale = 0.65 + Math.random() * 0.65;
            mesh.scale.setScalar(scale);
            this.scene.add(mesh);

            const angle = Math.random() * Math.PI * 2;
            const speed = 0.6 + Math.random() * 1.4;
            this.particles.push({
                mesh,
                vel: new THREE.Vector3(Math.cos(angle) * speed, 0.6 + Math.random() * 0.9, Math.sin(angle) * speed),
                gravity: -0.6,
                age: 0,
                maxAge: 0.32 + Math.random() * 0.22,
                type: 'dust',
            });
        }
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.age += dt;
            if (p.age >= p.maxAge) {
                this.scene.remove(p.mesh);
                p.mesh.material.dispose();
                this.particles.splice(i, 1);
                continue;
            }
            const t = p.age / p.maxAge;
            p.vel.y += p.gravity * dt;
            p.mesh.position.addScaledVector(p.vel, dt);

            if (p.type === 'spark') {
                p.mesh.material.opacity = 1 - t * t;
                p.mesh.scale.set(1 - t * 0.5, 1 - t * 0.5, 1 - t * 0.3);
            } else {
                p.mesh.material.opacity = 0.48 * (1 - t);
                p.mesh.scale.addScalar(dt * 1.8);
            }
        }

        for (let i = this.rings.length - 1; i >= 0; i--) {
            const r = this.rings[i];
            r.age += dt;
            if (r.age >= r.maxAge) {
                this.scene.remove(r.mesh);
                r.mesh.material.dispose();
                this.rings.splice(i, 1);
                continue;
            }
            const t = r.age / r.maxAge;
            const ease = 1 - Math.pow(1 - t, 3);
            const s = r.startScale + (r.endScale - r.startScale) * ease;
            r.mesh.scale.setScalar(s);
            r.mesh.material.opacity = (1 - t) * 0.9;
        }
    }
}
