import * as THREE from '../vendor/three.module.min.js';
import { createArena } from './world/Arena.js';
import { TrainingDummy } from './entities/TrainingDummy.js';
import { Player } from './entities/Player.js';
import { ParticleSystem } from './vfx/Particles.js';
import { TouchControls } from './ui/TouchControls.js';
import { SoundEngine } from './audio/SoundEngine.js';

/**
 * Blade Flow — 3D Katana Movement & Combat Animation Prototype
 */
class BladeFlowGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.isPlaying = false;
        this.timeScale = 1.0;
        this.hitstopTimer = 0;
        this.shakeAmp = 0;
        this.elapsed = 0;

        this.sound = new SoundEngine();

        // Elevated behind-the-back third-person camera
        this.camYaw = 0;
        this.camPitch = 0.36;
        this.camDist = 6.9;
        this.camTarget = new THREE.Vector3(0, 1.15, -1.0);
        this.camPos = new THREE.Vector3(0, 3.6, 7.2);

        this._initRenderer();
        this._initScene();
        this._initUI();

        this.lastFrameTime = performance.now();
        this._loop = this._loop.bind(this);
        requestAnimationFrame(this._loop);
    }

    _initRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            powerPreference: 'high-performance',
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;

        this.camera = new THREE.PerspectiveCamera(
            48,
            window.innerWidth / window.innerHeight,
            0.1,
            160
        );

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    _initScene() {
        this.scene = new THREE.Scene();
        this.arena = createArena(this.scene);
        this.particles = new ParticleSystem(this.scene);
        this.dummy = new TrainingDummy(this.scene, new THREE.Vector3(0, 0, -4.5));

        this.player = new Player(this.scene, this.particles, this.sound, {
            onMoveStart: (move, displayNum, totalCombos) => {
                this._showMoveBanner(move.name, move.isSpecial);
                if (!move.isSpecial && displayNum !== null) {
                    this._updateComboStepRing(displayNum, totalCombos);
                }
            },
            onComboReset: (totalCombos) => {
                this._updateComboStepRing(1, totalCombos);
            },
            onHit: (info) => {
                this.hitstopTimer = Math.max(this.hitstopTimer, info.hitstop);
                this.shakeAmp = Math.max(this.shakeAmp, info.shake);
                this._spawnDamageNumber(info.hitPos, info.damage, info.color, info.isSpecial);
                this._updateComboHud(info.comboCount, info.totalDamage);
            },
        });
    }

    _initUI() {
        this.menuOverlay = document.getElementById('menu-overlay');
        this.hudOverlay = document.getElementById('hud-overlay');
        this.damageLayer = document.getElementById('damage-layer');

        this.movePill = document.getElementById('move-pill');
        this.comboBox = document.getElementById('combo-box');
        this.comboCountEl = document.getElementById('combo-count');
        this.totalDmgEl = document.getElementById('total-dmg');
        this.atkStepEl = document.getElementById('atk-step');

        this.specialCdEls = [
            document.getElementById('cd-special-1'),
            document.getElementById('cd-special-2'),
            document.getElementById('cd-special-3'),
        ];

        // Unlock Web Audio seamlessly on any first touch/click!
        const unlockAudio = () => this.sound.unlock();
        window.addEventListener('pointerdown', unlockAudio, { passive: true });
        window.addEventListener('keydown', unlockAudio, { passive: true });

        document.getElementById('btn-start').addEventListener('click', () => {
            this.sound.unlock();
            this.sound.playFlourish();
            this.startGame();
        });

        document.getElementById('btn-menu').addEventListener('click', () => {
            this.returnToMenu();
        });

        const soundBtn = document.getElementById('btn-sound');
        soundBtn.addEventListener('click', () => {
            this.sound.unlock();
            const isMuted = this.sound.toggleMute();
            soundBtn.textContent = isMuted ? 'SOM: OFF' : 'SOM: ON';
            soundBtn.classList.toggle('active', !isMuted);
        });

        const slowBtn = document.getElementById('btn-slowmo');
        slowBtn.addEventListener('click', () => {
            this.timeScale = this.timeScale < 0.9 ? 1.0 : 0.45;
            slowBtn.textContent = this.timeScale < 0.9 ? '0.45x' : '1.0x';
            slowBtn.classList.toggle('active', this.timeScale < 0.9);
        });

        document.getElementById('btn-cam-reset').addEventListener('click', () => {
            this.camYaw = 0;
            this.camPitch = 0.36;
        });

        this.controls = new TouchControls({
            onAttack: () => {
                this.sound.unlock();
                if (this.isPlaying) this.player.requestAttack();
            },
            onSpecial: (idx) => {
                this.sound.unlock();
                if (this.isPlaying) this.player.requestSpecial(idx);
            },
            onCameraDrag: (dx, dy) => {
                if (!this.isPlaying) return;
                this.camYaw -= dx * 0.0065;
                this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0045, 0.16, 0.82);
            },
        });

        this._updateComboStepRing(1, this.player.comboLength);
        window.__bladeFlow = this;
    }

    startGame() {
        this.isPlaying = true;
        this.menuOverlay.classList.add('hidden');
        this.hudOverlay.classList.remove('hidden');
    }

    returnToMenu() {
        this.isPlaying = false;
        this.menuOverlay.classList.remove('hidden');
        this.hudOverlay.classList.add('hidden');
    }

    _showMoveBanner(name, isSpecial) {
        this.movePill.textContent = name;
        this.movePill.classList.remove('special', 'pop');
        void this.movePill.offsetWidth;
        if (isSpecial) this.movePill.classList.add('special');
        this.movePill.classList.add('visible', 'pop');

        clearTimeout(this._moveBannerTimer);
        this._moveBannerTimer = setTimeout(() => {
            this.movePill.classList.remove('visible');
        }, 1600);
    }

    _updateComboStepRing(stepNum, total = 24) {
        this.atkStepEl.textContent = `${stepNum}/${total}`;
    }

    _updateComboHud(comboCount, totalDamage) {
        this.comboCountEl.textContent = `${comboCount}`;
        this.totalDmgEl.textContent = `Dano: ${totalDamage}`;
        this.comboBox.classList.add('visible');
        this.comboBox.classList.remove('bump');
        void this.comboBox.offsetWidth;
        this.comboBox.classList.add('bump');
    }

    _spawnDamageNumber(worldPos, dmg, colorHex, isSpecial) {
        const projected = worldPos.clone().project(this.camera);
        if (projected.z > 1) return;

        const sx = (projected.x * 0.5 + 0.5) * window.innerWidth + (Math.random() - 0.5) * 32;
        const sy = (-projected.y * 0.5 + 0.5) * window.innerHeight - 12;

        const el = document.createElement('div');
        el.className = isSpecial ? 'dmg-num special' : 'dmg-num';
        el.textContent = isSpecial ? `${dmg}!` : `${dmg}`;
        el.style.left = `${sx}px`;
        el.style.top = `${sy}px`;
        el.style.color = `#${colorHex.toString(16).padStart(6, '0')}`;
        this.damageLayer.appendChild(el);

        setTimeout(() => el.remove(), 760);
    }

    _updateCamera(dt) {
        if (!this.isPlaying) {
            const angle = this.elapsed * 0.30 + 0.55;
            const desiredPos = new THREE.Vector3(
                this.player.position.x + Math.sin(angle) * 4.6,
                2.0,
                this.player.position.z + Math.cos(angle) * 4.6
            );
            const desiredTarget = new THREE.Vector3(
                this.player.position.x - 0.72,
                1.14,
                this.player.position.z - 0.4
            );
            this.camPos.lerp(desiredPos, Math.min(1, dt * 4.5));
            this.camTarget.lerp(desiredTarget, Math.min(1, dt * 5.0));
        } else {
            const horizDist = Math.cos(this.camPitch) * this.camDist;
            const vertHeight = Math.sin(this.camPitch) * this.camDist + 1.15;

            const desiredTarget = new THREE.Vector3(
                this.player.position.x,
                1.16 + (this.player.blender.current.hopY || 0) * 0.35,
                this.player.position.z
            );

            const toDummyX = this.dummy.group.position.x - this.player.position.x;
            const toDummyZ = this.dummy.group.position.z - this.player.position.z;
            if (Math.hypot(toDummyX, toDummyZ) < 8.5) {
                desiredTarget.x += toDummyX * 0.16;
                desiredTarget.z += toDummyZ * 0.16;
            }

            const desiredPos = new THREE.Vector3(
                desiredTarget.x + Math.sin(this.camYaw) * horizDist,
                vertHeight,
                desiredTarget.z + Math.cos(this.camYaw) * horizDist
            );

            // Smooth critically-damped camera glide (zero abrupt jumps!)
            this.camTarget.lerp(desiredTarget, Math.min(1, dt * 8.5));
            this.camPos.lerp(desiredPos, Math.min(1, dt * 7.2));
        }

        let shakeX = 0;
        let shakeY = 0;
        if (this.shakeAmp > 0.002) {
            shakeX = (Math.random() - 0.5) * this.shakeAmp;
            shakeY = (Math.random() - 0.5) * this.shakeAmp;
            this.shakeAmp = Math.max(0, this.shakeAmp - dt * 1.45);
        }

        this.camera.position.set(this.camPos.x + shakeX, this.camPos.y + shakeY, this.camPos.z);
        this.camera.lookAt(this.camTarget);
    }

    _updateSpecialCooldownUI() {
        for (let i = 0; i < 3; i++) {
            const rem = this.player.specialCooldowns[i];
            const el = this.specialCdEls[i];
            const btn = el.parentElement;
            if (rem > 0.02) {
                el.textContent = rem.toFixed(1);
                el.classList.add('active');
                btn.classList.add('on-cd');
            } else {
                el.textContent = '';
                el.classList.remove('active');
                btn.classList.remove('on-cd');
            }
        }
        if (this.dummy.comboCount === 0) {
            this.comboBox.classList.remove('visible');
        }
    }

    _loop(now) {
        requestAnimationFrame(this._loop);
        const rawDt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
        this.lastFrameTime = now;

        let simDt = rawDt * this.timeScale;
        if (this.hitstopTimer > 0) {
            this.hitstopTimer -= rawDt;
            simDt *= 0.08;
        }

        this.elapsed += simDt;

        const moveInput = this.controls.getMovementInput();
        this.player.update(simDt, this.elapsed, moveInput, this.camYaw, this.dummy, !this.isPlaying);
        this.dummy.update(simDt);
        this.particles.update(simDt);
        this.arena.updateLightAnchor(this.player.position);

        this._updateCamera(rawDt);
        if (this.isPlaying) {
            this._updateSpecialCooldownUI();
        }

        this.renderer.render(this.scene, this.camera);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new BladeFlowGame();
});
