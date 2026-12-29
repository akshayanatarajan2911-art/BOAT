export function createAudio() {
    let ctx = null;
    let soundEnabled = true;
    let musicEnabled = true;

    let engineOsc = null;
    let engineGain = null;
    let musicTimer = null;
    let musicStep = 0;

    function ensureContext() {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            ctx = new AudioCtx();
        }
        if (ctx.state === 'suspended') {
            ctx.resume();
        }
        return ctx;
    }

    function initEngine() {
        if (!ctx || engineOsc) return;
        engineOsc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        engineGain = ctx.createGain();

        engineOsc.type = 'sawtooth';
        engineOsc.frequency.value = 55;
        filter.type = 'lowpass';
        filter.frequency.value = 180;
        engineGain.gain.value = 0;

        engineOsc.connect(filter);
        filter.connect(engineGain);
        engineGain.connect(ctx.destination);
        engineOsc.start();
    }

    function playTone(freq, duration, type = 'sine', volume = 0.15, delay = 0) {
        if (!soundEnabled) return;
        const audioCtx = ensureContext();
        if (!audioCtx) return;

        const now = audioCtx.currentTime + delay;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + duration);
    }

    function startMusicLoop() {
        if (musicTimer || !musicEnabled) return;
        const notes = [130.81, 164.81, 196.0, 164.81, 146.83, 174.61, 220.0, 196.0];

        musicTimer = setInterval(() => {
            if (!musicEnabled || !ctx || ctx.state !== 'running') return;
            const freq = notes[musicStep % notes.length];
            musicStep += 1;

            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.22);
        }, 260);
    }

    function stopMusicLoop() {
        if (musicTimer) {
            clearInterval(musicTimer);
            musicTimer = null;
        }
    }

    return {
        unlock() {
            const audioCtx = ensureContext();
            if (audioCtx) {
                initEngine();
                if (musicEnabled) startMusicLoop();
            }
        },
        setSoundEnabled(enabled) {
            soundEnabled = Boolean(enabled);
            if (!soundEnabled && engineGain && ctx) {
                engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
            }
        },
        setMusicEnabled(enabled) {
            musicEnabled = Boolean(enabled);
            if (musicEnabled) {
                ensureContext();
                startMusicLoop();
            } else {
                stopMusicLoop();
            }
        },
        updateEngine(speed, isSprinting, isPlaying) {
            if (!ctx || !engineOsc || !engineGain) return;
            if (!soundEnabled || !isPlaying) {
                engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
                return;
            }
            const normalized = Math.min(1, speed / 380);
            const targetFreq = 50 + normalized * 85 + (isSprinting ? 25 : 0);
            const targetVol = 0.02 + normalized * 0.05;
            engineOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.06);
            engineGain.gain.setTargetAtTime(targetVol, ctx.currentTime, 0.06);
        },
        playCollision() {
            playTone(95, 0.16, 'square', 0.14);
            playTone(60, 0.2, 'sawtooth', 0.12, 0.02);
        },
        playCheckpoint() {
            playTone(523.25, 0.12, 'sine', 0.12);
            playTone(659.25, 0.16, 'sine', 0.12, 0.08);
        },
        playVictory() {
            playTone(523.25, 0.15, 'triangle', 0.16, 0);
            playTone(659.25, 0.15, 'triangle', 0.16, 0.12);
            playTone(783.99, 0.28, 'triangle', 0.18, 0.24);
        }
    };
}
