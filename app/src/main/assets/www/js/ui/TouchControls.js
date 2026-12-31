/**
 * Multi-touch Mobile Controls + Desktop Keyboard Fallback:
 *   - Left-side Analog Virtual Joystick (independent pointerId)
 *   - Main Attack button (chains 12-hit combo)
 *   - 3 Special Attack buttons (ESP 1, ESP 2, ESP 3) with live cooldown overlays
 *   - Upper/middle screen drag to smoothly orbit the 3D camera around the swordsman!
 */
export class TouchControls {
    constructor({ onAttack, onSpecial, onCameraDrag }) {
        this.onAttack = onAttack;
        this.onSpecial = onSpecial;
        this.onCameraDrag = onCameraDrag;

        this.input = { moveX: 0, moveY: 0 };

        // Joystick state
        this.joyZone = document.getElementById('joystick-zone');
        this.joyBase = document.getElementById('joystick-base');
        this.joyKnob = document.getElementById('joystick-knob');
        this.joyPointerId = null;
        this.joyOriginX = 0;
        this.joyOriginY = 0;
        this.joyMaxRadius = 54;

        // Camera orbit drag pointer
        this.camPointerId = null;
        this.camLastX = 0;
        this.camLastY = 0;

        // Keyboard fallback state (for desktop/browser testing)
        this.keys = new Set();

        this._bindJoystick();
        this._bindButtons();
        this._bindCameraDrag();
        this._bindKeyboard();
    }

    _bindJoystick() {
        const startJoy = (e) => {
            if (this.joyPointerId !== null) return;
            e.preventDefault();
            this.joyPointerId = e.pointerId;
            this.joyZone.setPointerCapture(e.pointerId);

            const rect = this.joyBase.getBoundingClientRect();
            this.joyOriginX = rect.left + rect.width * 0.5;
            this.joyOriginY = rect.top + rect.height * 0.5;
            this.joyBase.classList.add('active');
            this._updateJoy(e.clientX, e.clientY);
        };

        const moveJoy = (e) => {
            if (e.pointerId !== this.joyPointerId) return;
            e.preventDefault();
            this._updateJoy(e.clientX, e.clientY);
        };

        const endJoy = (e) => {
            if (e.pointerId !== this.joyPointerId) return;
            this.joyPointerId = null;
            this.joyBase.classList.remove('active');
            this.joyKnob.style.transform = 'translate(-50%, -50%)';
            this.input.moveX = 0;
            this.input.moveY = 0;
        };

        this.joyZone.addEventListener('pointerdown', startJoy, { passive: false });
        this.joyZone.addEventListener('pointermove', moveJoy, { passive: false });
        this.joyZone.addEventListener('pointerup', endJoy);
        this.joyZone.addEventListener('pointercancel', endJoy);
    }

    _updateJoy(clientX, clientY) {
        const dx = clientX - this.joyOriginX;
        const dy = clientY - this.joyOriginY;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(dist, this.joyMaxRadius);
        const angle = Math.atan2(dy, dx);

        const kx = Math.cos(angle) * clamped;
        const ky = Math.sin(angle) * clamped;

        this.joyKnob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;

        const norm = clamped / this.joyMaxRadius;
        if (norm < 0.08) {
            this.input.moveX = 0;
            this.input.moveY = 0;
        } else {
            this.input.moveX = (kx / this.joyMaxRadius);
            // Push UP on screen (negative dy) = +1 forward!
            this.input.moveY = -(ky / this.joyMaxRadius);
        }
    }

    _bindButtons() {
        const atkBtn = document.getElementById('btn-attack');
        atkBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            atkBtn.classList.add('pressed');
            this.onAttack();
        }, { passive: false });
        const clearAtk = () => atkBtn.classList.remove('pressed');
        atkBtn.addEventListener('pointerup', clearAtk);
        atkBtn.addEventListener('pointercancel', clearAtk);
        atkBtn.addEventListener('pointerleave', clearAtk);

        for (let i = 0; i < 3; i++) {
            const btn = document.getElementById(`btn-special-${i + 1}`);
            btn.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                btn.classList.add('pressed');
                this.onSpecial(i);
            }, { passive: false });
            const clearSp = () => btn.classList.remove('pressed');
            btn.addEventListener('pointerup', clearSp);
            btn.addEventListener('pointercancel', clearSp);
            btn.addEventListener('pointerleave', clearSp);
        }
    }

    _bindCameraDrag() {
        const canvas = document.getElementById('game-canvas');
        canvas.addEventListener('pointerdown', (e) => {
            if (this.camPointerId !== null) return;
            this.camPointerId = e.pointerId;
            this.camLastX = e.clientX;
            this.camLastY = e.clientY;
        });

        window.addEventListener('pointermove', (e) => {
            if (e.pointerId !== this.camPointerId) return;
            const dx = e.clientX - this.camLastX;
            const dy = e.clientY - this.camLastY;
            this.camLastX = e.clientX;
            this.camLastY = e.clientY;
            if (this.onCameraDrag) {
                this.onCameraDrag(dx, dy);
            }
        });

        const endCam = (e) => {
            if (e.pointerId !== this.camPointerId) return;
            this.camPointerId = null;
        };
        window.addEventListener('pointerup', endCam);
        window.addEventListener('pointercancel', endCam);
    }

    _bindKeyboard() {
        window.addEventListener('keydown', (e) => {
            const code = e.code;
            this.keys.add(code);
            if (!e.repeat) {
                if (code === 'KeyJ' || code === 'Space') {
                    e.preventDefault();
                    this.onAttack();
                } else if (code === 'Digit1' || code === 'KeyU') {
                    this.onSpecial(0);
                } else if (code === 'Digit2' || code === 'KeyI') {
                    this.onSpecial(1);
                } else if (code === 'Digit3' || code === 'KeyO') {
                    this.onSpecial(2);
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.code);
        });
    }

    getMovementInput() {
        if (this.joyPointerId !== null) {
            return this.input;
        }
        let kx = 0;
        let ky = 0;
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kx -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) ky += 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) ky -= 1;
        const mag = Math.hypot(kx, ky);
        if (mag > 0) {
            return { moveX: kx / mag, moveY: ky / mag };
        }
        return { moveX: 0, moveY: 0 };
    }
}
