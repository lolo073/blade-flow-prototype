/**
 * 100% Procedural Web Audio API Katana & Combat Sound Engine.
 * Zero external MP3/WAV files needed — works offline in Android WebView and browsers
 * with ultra-low latency.
 *
 * Synthesizes:
 *   - Katana air-cutting whooshes (pitch-modulated by swing speed)
 *   - Layered katana-on-dummy hits (sharp steel edge slice + woody/padded thud + combo pitch lift)
 *   - Special attack heavy impact boom + crystalline blade ring
 *   - Crisp blade flourish twirl / grip-flip metallic shimmer
 *   - Soft tiled-floor footstep taps
 */
export class SoundEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.noiseBuffer = null;
        this.muted = false;
    }

    /**
     * Must be called inside a user gesture (pointerdown / click) to unlock Web Audio on mobile.
     */
    unlock() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.muted ? 0 : 0.72;
            this.masterGain.connect(this.ctx.destination);
            this._buildNoiseBuffer();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    }

    setMuted(muted) {
        this.muted = !!muted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
        }
    }

    toggleMute() {
        this.setMuted(!this.muted);
        return this.muted;
    }

    _buildNoiseBuffer() {
        const sr = this.ctx.sampleRate;
        const len = Math.floor(sr * 1.2);
        const buf = this.ctx.createBuffer(1, len, sr);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
    }

    _ready() {
        return !this.muted && this.ctx && this.ctx.state === 'running' && this.noiseBuffer;
    }

    /**
     * Crisp katana air-slice whoosh as the blade whips through the air.
     */
    playSwing(intensity = 1.0, isSpecial = false) {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;
        const dur = isSpecial ? 0.24 : 0.16;

        // Filtered noise sweep (air cutting)
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        const baseFreq = (isSpecial ? 950 : 1250) + (Math.random() - 0.5) * 320;
        filter.frequency.setValueAtTime(baseFreq * 1.65, now);
        filter.frequency.exponentialRampToValueAtTime(baseFreq * 0.42, now + dur);
        filter.Q.value = isSpecial ? 2.8 : 2.1;

        const gain = this.ctx.createGain();
        const peak = Math.min(0.45, 0.22 * intensity);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.028);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start(now, Math.random() * 0.5, dur + 0.02);

        // Subtle high steel edge whistle
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        const startHz = 2400 + Math.random() * 650;
        osc.frequency.setValueAtTime(startHz, now);
        osc.frequency.exponentialRampToValueAtTime(startHz * 0.55, now + dur * 0.85);

        const oGain = this.ctx.createGain();
        oGain.gain.setValueAtTime(0.001, now);
        oGain.gain.linearRampToValueAtTime(0.035 * intensity, now + 0.02);
        oGain.gain.exponentialRampToValueAtTime(0.0008, now + dur * 0.85);

        osc.connect(oGain);
        oGain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + dur);
    }

    /**
     * Layered katana hit sound on the training dummy:
     *   1) Sharp steel slash bite (high bandpass burst + metallic transient)
     *   2) Punchy wooden/padded dummy impact thud (fast low-mid pitch drop)
     *   3) Crisp metallic resonance shimmer (scales up on specials & high combos!)
     */
    playHit({ strength = 1.0, isSpecial = false, comboCount = 1, verticalImpulse = 0 } = {}) {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;
        const comboPitch = 1 + Math.min(18, comboCount) * 0.014;
        const s = Math.max(0.65, Math.min(1.85, strength));

        // 1. Sharp cutting transient (katana slicing into padded dummy)
        const sliceSrc = this.ctx.createBufferSource();
        sliceSrc.buffer = this.noiseBuffer;

        const sliceFilter = this.ctx.createBiquadFilter();
        sliceFilter.type = 'bandpass';
        sliceFilter.frequency.setValueAtTime(3400 * comboPitch, now);
        sliceFilter.frequency.exponentialRampToValueAtTime(920, now + 0.11);
        sliceFilter.Q.value = 1.6;

        const sliceGain = this.ctx.createGain();
        sliceGain.gain.setValueAtTime(0.001, now);
        sliceGain.gain.linearRampToValueAtTime(0.42 * s, now + 0.006);
        sliceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        sliceSrc.connect(sliceFilter);
        sliceFilter.connect(sliceGain);
        sliceGain.connect(this.masterGain);
        sliceSrc.start(now, Math.random() * 0.4, 0.14);

        // 2. Woody / padded body thump (tactile martial impact!)
        const thudOsc = this.ctx.createOscillator();
        thudOsc.type = 'sine';
        const thudStart = (verticalImpulse < -0.8 ? 145 : 195) * (0.94 + Math.random() * 0.12);
        thudOsc.frequency.setValueAtTime(thudStart, now);
        thudOsc.frequency.exponentialRampToValueAtTime(isSpecial ? 42 : 58, now + (isSpecial ? 0.19 : 0.12));

        const thudGain = this.ctx.createGain();
        thudGain.gain.setValueAtTime(0.001, now);
        thudGain.gain.linearRampToValueAtTime(0.55 * s, now + 0.005);
        thudGain.gain.exponentialRampToValueAtTime(0.001, now + (isSpecial ? 0.21 : 0.13));

        thudOsc.connect(thudGain);
        thudGain.connect(this.masterGain);
        thudOsc.start(now);
        thudOsc.stop(now + 0.23);

        // 3. Woody hollow knock resonance (dummy post vibration)
        const woodOsc = this.ctx.createOscillator();
        woodOsc.type = 'triangle';
        woodOsc.frequency.setValueAtTime(420 + Math.random() * 90, now);
        woodOsc.frequency.exponentialRampToValueAtTime(240, now + 0.07);

        const woodGain = this.ctx.createGain();
        woodGain.gain.setValueAtTime(0.18 * s, now);
        woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

        woodOsc.connect(woodGain);
        woodGain.connect(this.masterGain);
        woodOsc.start(now);
        woodOsc.stop(now + 0.085);

        // 4. Katana steel ring harmonic (distinctive Japanese blade sing!)
        const ringOsc = this.ctx.createOscillator();
        ringOsc.type = 'sine';
        const ringHz = (isSpecial ? 1760 : 2120) * comboPitch + (Math.random() - 0.5) * 140;
        ringOsc.frequency.setValueAtTime(ringHz, now);
        ringOsc.frequency.exponentialRampToValueAtTime(ringHz * 0.96, now + (isSpecial ? 0.34 : 0.18));

        const ringGain = this.ctx.createGain();
        ringGain.gain.setValueAtTime(0.001, now);
        ringGain.gain.linearRampToValueAtTime((isSpecial ? 0.18 : 0.095) * s, now + 0.006);
        ringGain.gain.exponentialRampToValueAtTime(0.0008, now + (isSpecial ? 0.36 : 0.19));

        ringOsc.connect(ringGain);
        ringGain.connect(this.masterGain);
        ringOsc.start(now);
        ringOsc.stop(now + 0.38);

        // 5. Extra dramatic chime & shockwave air snap for Specials!
        if (isSpecial) {
            const chime = this.ctx.createOscillator();
            chime.type = 'sine';
            chime.frequency.setValueAtTime(ringHz * 1.498, now); // crisp fifth harmonic
            const cGain = this.ctx.createGain();
            cGain.gain.setValueAtTime(0.11, now);
            cGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
            chime.connect(cGain);
            cGain.connect(this.masterGain);
            chime.start(now);
            chime.stop(now + 0.44);
        }
    }

    /**
     * Delicate metallic glint + spin-whistle when twirling or flipping the katana!
     */
    playFlourish() {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        const f = 3100 + Math.random() * 500;
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 1.24, now + 0.09);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.065, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.15);
    }

    /**
     * Very soft, unobtrusive step tap while running across the checkered floor.
     */
    playFootstep(isSprint = false) {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = isSprint ? 520 : 340;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(isSprint ? 0.08 : 0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start(now, Math.random() * 0.6, 0.055);
    }
}
