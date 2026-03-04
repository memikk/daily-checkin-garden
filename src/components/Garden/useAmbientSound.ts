import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * useAmbientSound — Procedural nature sounds using Web Audio API.
 * 
 * Generates:
 *  - Filtered white noise for wind/rustling
 *  - Occasional bird-like chirps using oscillators
 */
export function useAmbientSound() {
    const [isPlaying, setIsPlaying] = useState(false);
    const ctxRef = useRef<AudioContext | null>(null);
    const nodesRef = useRef<AudioNode[]>([]);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const startSound = useCallback(() => {
        if (ctxRef.current) return;

        const ctx = new AudioContext();
        ctxRef.current = ctx;
        const nodes: AudioNode[] = [];

        // ── Wind/rustling (filtered white noise) ──
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const windSource = ctx.createBufferSource();
        windSource.buffer = buffer;
        windSource.loop = true;

        const windFilter = ctx.createBiquadFilter();
        windFilter.type = 'lowpass';
        windFilter.frequency.value = 400;
        windFilter.Q.value = 1;

        const windGain = ctx.createGain();
        windGain.gain.value = 0.04;

        // Slow LFO for natural wind variation
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.15;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 100;
        lfo.connect(lfoGain);
        lfoGain.connect(windFilter.frequency);
        lfo.start();

        windSource.connect(windFilter);
        windFilter.connect(windGain);
        windGain.connect(ctx.destination);
        windSource.start();

        nodes.push(windSource, windFilter, windGain, lfo, lfoGain);

        // ── Bird chirps (periodic oscillator bursts) ──
        const chirp = () => {
            if (!ctxRef.current || ctxRef.current.state === 'closed') return;
            const c = ctxRef.current;
            const now = c.currentTime;
            const freq = 2000 + Math.random() * 2000;
            const osc = c.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.3, now + 0.05);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + 0.12);

            const chirpGain = c.createGain();
            chirpGain.gain.setValueAtTime(0, now);
            chirpGain.gain.linearRampToValueAtTime(0.015, now + 0.02);
            chirpGain.gain.linearRampToValueAtTime(0.008, now + 0.08);
            chirpGain.gain.linearRampToValueAtTime(0, now + 0.15);

            osc.connect(chirpGain);
            chirpGain.connect(c.destination);
            osc.start(now);
            osc.stop(now + 0.2);
        };

        // Random chirps every 2-6 seconds
        const scheduleChirp = () => {
            chirp();
            // Sometimes do a double chirp
            if (Math.random() > 0.5) {
                setTimeout(chirp, 120 + Math.random() * 80);
            }
        };

        intervalRef.current = setInterval(() => {
            if (Math.random() > 0.4) scheduleChirp();
        }, 2000 + Math.random() * 4000);

        nodesRef.current = nodes;
        setIsPlaying(true);
    }, []);

    const stopSound = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        if (ctxRef.current) {
            ctxRef.current.close();
            ctxRef.current = null;
        }
        nodesRef.current = [];
        setIsPlaying(false);
    }, []);

    const toggle = useCallback(() => {
        if (isPlaying) {
            stopSound();
        } else {
            startSound();
        }
    }, [isPlaying, startSound, stopSound]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
            if (ctxRef.current) ctxRef.current.close();
        };
    }, []);

    return { isPlaying, toggle };
}
