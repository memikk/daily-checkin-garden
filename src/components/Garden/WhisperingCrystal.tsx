/**
 * WhisperingCrystal — Premium 3D glass crystal orb community feature.
 * Replaces the WhisperingTree with a more elite, app-coherent design.
 *
 * Inspired by igloo.inc: central 3D glass object, HUD technical overlays,
 * muted cyan/navy palette, atmospheric depth.
 *
 * Layout:
 *   [1] 3D Glass Crystal Orb — CSS perspective transforms, specular layers
 *   [2] HUD ring + orbital data labels (igloo.inc style)
 *   [3] Whisper CTA — separate clean row below
 *   [4] WhisperModal portal
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { api } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

// ─── Props ──────────────────────────────────────────────────────
interface WhisperingCrystalProps {
    currentMood: string | null;
    isNight?: boolean;
}

// ─── Seasonal tint for the crystal inner glow ───────────────────
const SEASON_TINTS = {
    spring: { inner: '#f9a8d4', outer: '#a78bfa', label: '🌸', glow: 'rgba(249,168,212,0.45)' },
    summer: { inner: '#6ee7b7', outer: '#0ea5e9', label: '☀️', glow: 'rgba(110,231,183,0.4)' },
    autumn: { inner: '#fb923c', outer: '#f59e0b', label: '🍂', glow: 'rgba(251,146,60,0.4)' },
    winter: { inner: '#bfdbfe', outer: '#818cf8', label: '❄️', glow: 'rgba(191,219,254,0.4)' },
} as const;

function getSeason(): keyof typeof SEASON_TINTS {
    const m = new Date().getMonth();
    if (m <= 1 || m === 11) return 'winter';
    if (m <= 4) return 'spring';
    if (m <= 7) return 'summer';
    return 'autumn';
}

// ─── Floating particles ──────────────────────────────────────────
function CrystalParticles({ glow }: { glow: string }) {
    const particles = Array.from({ length: 12 }, (_, i) => ({
        size: 2 + (i % 3),
        x: 40 + (i * 23) % 200,
        delay: i * 0.55,
        dur: 5 + (i % 4),
        amplitude: 18 + (i % 20),
    }));

    return (
        <>
            {particles.map((p, i) => (
                <motion.div
                    key={i}
                    className="absolute rounded-full pointer-events-none"
                    style={{
                        width: p.size, height: p.size,
                        left: p.x, bottom: 0,
                        background: glow,
                        filter: `blur(1px)`,
                    }}
                    animate={{
                        y: [-p.amplitude * 2, -p.amplitude * 6, -p.amplitude * 2],
                        x: [0, (i % 2 === 0 ? p.amplitude : -p.amplitude) * 0.5, 0],
                        opacity: [0, 0.65, 0],
                        scale: [0.5, 1, 0.5],
                    }}
                    transition={{
                        duration: p.dur,
                        delay: p.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
            ))}
        </>
    );
}

// ─── The 3D Glass Orb ────────────────────────────────────────────
function GlassOrb({
    tint, isNight, rotationDeg
}: {
    tint: typeof SEASON_TINTS[keyof typeof SEASON_TINTS];
    isNight: boolean;
    rotationDeg: number;
}) {
    return (
        <div
            className="relative"
            style={{
                width: 180, height: 180,
                perspective: '600px',
            }}
        >
            {/* ── Outer ambient glow ── */}
            <div className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                    background: `radial-gradient(circle at 50% 50%, ${tint.glow} 0%, transparent 70%)`,
                    filter: 'blur(24px)',
                    transform: 'scale(1.5)',
                }} />

            {/* ── Orbital ring (HUD style) ── */}
            <motion.div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                    transformStyle: 'preserve-3d',
                    transform: `rotateX(75deg) rotateZ(${rotationDeg}deg)`,
                }}
            >
                <div className="absolute inset-3 rounded-full"
                    style={{
                        border: `1px solid ${tint.inner}55`,
                        boxShadow: `0 0 8px ${tint.inner}44`,
                    }} />
                {/* Ring tick marks */}
                {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                    <div key={i}
                        className="absolute"
                        style={{
                            width: 4, height: 1.5,
                            background: i % 2 === 0 ? tint.inner : `${tint.inner}66`,
                            top: '50%', left: '50%',
                            transformOrigin: '0 0.75px',
                            transform: `rotate(${deg}deg) translateX(${78}px)`,
                        }} />
                ))}
            </motion.div>

            {/* ── Main orb sphere ── */}
            <div className="absolute inset-0 rounded-full overflow-hidden"
                style={{
                    background: `
                        radial-gradient(circle at 35% 30%,
                            rgba(255,255,255,${isNight ? 0.15 : 0.22}) 0%,
                            ${tint.inner}33 25%,
                            ${tint.outer}22 55%,
                            rgba(5,10,30,0.92) 100%
                        )
                    `,
                    boxShadow: `
                        inset 0 0 40px rgba(5,10,30,0.6),
                        inset -8px -8px 24px rgba(0,0,0,0.5),
                        0 0 48px ${tint.glow},
                        0 20px 60px rgba(0,0,0,0.4)
                    `,
                    border: `1px solid rgba(255,255,255,${isNight ? 0.08 : 0.12})`,
                }}
            >
                {/* Interior nebula swirl */}
                <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{ background: `radial-gradient(ellipse at 60% 40%, ${tint.inner}22 0%, transparent 60%)` }}
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                />
                <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{ background: `radial-gradient(ellipse at 30% 70%, ${tint.outer}18 0%, transparent 55%)` }}
                    animate={{ rotate: [360, 0] }}
                    transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                />

                {/* Specular highlight top-left */}
                <div className="absolute"
                    style={{
                        width: '45%', height: '32%',
                        top: '8%', left: '12%',
                        background: 'radial-gradient(ellipse at 40% 40%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.05) 70%, transparent 100%)',
                        borderRadius: '50%',
                        filter: 'blur(2px)',
                    }} />

                {/* Secondary specular (bottom-right rim) */}
                <div className="absolute"
                    style={{
                        width: '30%', height: '20%',
                        bottom: '14%', right: '10%',
                        background: 'radial-gradient(ellipse, rgba(255,255,255,0.12) 0%, transparent 70%)',
                        borderRadius: '50%',
                        filter: 'blur(3px)',
                    }} />

                {/* Inner energy dots */}
                {[
                    { x: '40%', y: '45%', s: 5 },
                    { x: '60%', y: '55%', s: 3 },
                    { x: '35%', y: '60%', s: 4 },
                ].map((dot, i) => (
                    <motion.div key={i}
                        className="absolute rounded-full"
                        style={{
                            width: dot.s, height: dot.s,
                            left: dot.x, top: dot.y,
                            background: tint.inner,
                            filter: `blur(1px) drop-shadow(0 0 4px ${tint.inner})`,
                        }}
                        animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
                        transition={{ duration: 2.5 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.8 }}
                    />
                ))}
            </div>

            {/* ── Ground shadow ── */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2"
                style={{
                    width: 120, height: 14,
                    background: 'radial-gradient(ellipse, rgba(0,0,0,0.45) 0%, transparent 70%)',
                    filter: 'blur(6px)',
                }} />
        </div>
    );
}

// ─── HUD Overlay Labels ──────────────────────────────────────────
function HudOverlay({ tint, whisperCount }: { tint: typeof SEASON_TINTS[keyof typeof SEASON_TINTS]; whisperCount: number }) {
    const labelStyle = {
        fontFamily: '"SF Mono", "Fira Code", monospace',
        fontSize: '9px',
        letterSpacing: '0.08em',
        color: `${tint.inner}cc`,
    };

    return (
        <div className="absolute inset-0 pointer-events-none" style={{ width: 280, left: '50%', transform: 'translateX(-50%)' }}>
            {/* Top-left HUD */}
            <div className="absolute" style={{ top: 8, left: 0 }}>
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
                    className="flex flex-col gap-0.5"
                >
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-px" style={{ background: `${tint.inner}88` }} />
                        <span style={labelStyle}>CRYSTAL_ORB_01</span>
                    </div>
                    <div className="flex items-center gap-1 ml-4">
                        <div className="w-1.5 h-px" style={{ background: `${tint.inner}55` }} />
                        <span style={{ ...labelStyle, color: `${tint.inner}88` }}>RESONANCE: ACTIVE</span>
                    </div>
                </motion.div>
            </div>

            {/* Top-right HUD */}
            <div className="absolute" style={{ top: 8, right: 0 }}>
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}
                    className="flex flex-col items-end gap-0.5"
                >
                    <div className="flex items-center gap-1">
                        <span style={labelStyle}>{`WHISPERS_${String(whisperCount).padStart(3, '0')}`}</span>
                        <div className="w-4 h-px" style={{ background: `${tint.inner}88` }} />
                    </div>
                    <div className="flex items-center gap-1 mr-4">
                        <span style={{ ...labelStyle, color: `${tint.inner}66` }}>SYS.ONLINE</span>
                        <div className="w-1.5 h-px" style={{ background: `${tint.inner}44` }} />
                    </div>
                </motion.div>
            </div>

            {/* Bottom scanning line */}
            <motion.div
                className="absolute bottom-4 left-0 right-0"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
            >
                <div className="flex items-center justify-center gap-2">
                    <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${tint.inner}55)` }} />
                    <span style={{ ...labelStyle, color: `${tint.inner}88` }}>◈</span>
                    <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${tint.inner}55, transparent)` }} />
                </div>
            </motion.div>
        </div>
    );
}

// ─── Whisper Modal ────────────────────────────────────────────────
function WhisperModal({ isOpen, onClose, currentMood, language, tint }: {
    isOpen: boolean; onClose: () => void;
    currentMood: string | null; language: 'tr' | 'en';
    tint: typeof SEASON_TINTS[keyof typeof SEASON_TINTS];
}) {
    const [whisper, setWhisper] = useState<{ content: string; mood: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isWriting, setIsWriting] = useState(false);
    const [myWhisper, setMyWhisper] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasContributed, setHasContributed] = useState(false);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const oldOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            // Scroll to top of body just in case it jumped
            window.scrollTo(0, 0);
            return () => { document.body.style.overflow = oldOverflow; };
        }
    }, [isOpen]);

    const loadWhisper = async () => {
        setIsLoading(true);
        try { setWhisper((await api.fetchRandomWhisper(currentMood || undefined)) ?? null); }
        catch { setWhisper(null); }
        finally { setIsLoading(false); }
    };

    if (isOpen && !loaded) { setLoaded(true); loadWhisper(); }
    if (!isOpen && loaded) setLoaded(false);

    const handleSubmit = async () => {
        if (!myWhisper.trim()) return;
        setIsSubmitting(true);
        const ok = await api.postWhisper(myWhisper.trim(), currentMood || 'calm');
        setIsSubmitting(false);
        if (ok) { setHasContributed(true); setIsWriting(false); setMyWhisper(''); loadWhisper(); }
    };

    const mono = { fontFamily: '"SF Mono", "Fira Code", monospace' };

    const modalContent = (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex items-end justify-center p-4 pb-10" style={{ position: 'fixed' }}>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={onClose} className="absolute inset-0"
                        style={{ background: 'rgba(2,4,16,0.82)', backdropFilter: 'blur(14px)' }} />

                    <motion.div
                        initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="relative w-full max-w-sm rounded-3xl overflow-hidden pointer-events-auto z-[121]"
                        style={{
                            background: 'linear-gradient(160deg, rgba(6,8,24,0.98), rgba(10,14,40,0.96))',
                            border: `1px solid ${tint.inner}33`,
                            boxShadow: `0 32px 80px rgba(0,0,0,0.7), 0 0 60px ${tint.glow.replace('0.4', '0.08')}`,
                        }}
                    >
                        {/* Top accent bar */}
                        <div className="h-px w-full" style={{ background: `linear-gradient(90deg, transparent, ${tint.inner}, ${tint.outer}, transparent)` }} />

                        {/* Corner markers — igloo.inc style */}
                        {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((pos, i) => (
                            <div key={i} className={`absolute ${pos} w-2.5 h-2.5 pointer-events-none`}
                                style={{
                                    borderTop: i < 2 ? `1px solid ${tint.inner}66` : 'none',
                                    borderBottom: i >= 2 ? `1px solid ${tint.inner}66` : 'none',
                                    borderLeft: i % 2 === 0 ? `1px solid ${tint.inner}66` : 'none',
                                    borderRight: i % 2 === 1 ? `1px solid ${tint.inner}66` : 'none',
                                }} />
                        ))}

                        <motion.button onClick={onClose}
                            whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}
                            transition={{ duration: 0.18 }}
                            className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full z-[122]"
                            style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(148,163,184,0.6)', fontSize: '12px' }}>✕
                        </motion.button>

                        <div className="px-6 pt-5 pb-7 flex flex-col items-center">
                            {/* Mini orb */}
                            <div className="w-12 h-12 rounded-full mb-4 flex items-center justify-center"
                                style={{
                                    background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.2) 0%, ${tint.inner}33 40%, rgba(5,10,30,0.9) 100%)`,
                                    border: `1px solid ${tint.inner}44`,
                                    boxShadow: `0 0 24px ${tint.glow}, inset 0 1px 0 rgba(255,255,255,0.15)`,
                                }}>
                                <span style={{ fontSize: '18px' }}>◈</span>
                            </div>

                            <p className="text-[10px] mb-0.5 uppercase tracking-widest" style={{ ...mono, color: `${tint.inner}99` }}>
                                CRYSTAL_WHISPER_PROTOCOL
                            </p>
                            <h3 className="text-base font-semibold mb-1" style={{ color: 'rgba(226,232,240,0.95)', fontFamily: 'var(--font-display)' }}>
                                {language === 'tr' ? 'Kristalin Fısıltısı' : "Crystal's Whisper"}
                            </h3>
                            <p className="text-xs text-center mb-5 leading-relaxed px-2" style={{ color: 'rgba(100,116,139,0.75)' }}>
                                {language === 'tr'
                                    ? 'Dünyadan anonim bir not — kristale kodlanmış…'
                                    : 'An anonymous note from the world — encoded in the crystal…'}
                            </p>

                            <AnimatePresence mode="wait">
                                {!isWriting ? (
                                    <motion.div key="read"
                                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                                        className="w-full flex flex-col items-center gap-4 min-h-[100px]">
                                        {isLoading ? (
                                            <div className="w-4 h-4 rounded-full border-2 border-transparent animate-spin mt-4"
                                                style={{ borderTopColor: tint.inner }} />
                                        ) : whisper ? (
                                            <>
                                                <div className="w-full rounded-2xl p-4" style={{ background: `${tint.inner}0d`, border: `1px solid ${tint.inner}22` }}>
                                                    <p className="text-center italic font-light leading-relaxed" style={{ color: `${tint.inner}ee`, fontSize: '14px' }}>
                                                        "{whisper.content}"
                                                    </p>
                                                </div>
                                                <span className="text-[9px] uppercase tracking-widest px-3 py-1 rounded-full"
                                                    style={{ ...mono, background: `${tint.outer}11`, color: `${tint.outer}cc`, border: `1px solid ${tint.outer}22` }}>
                                                    ENCODED_MOOD: {whisper.mood.toUpperCase()}
                                                </span>
                                            </>
                                        ) : (
                                            <p className="text-center italic py-4 text-sm" style={{ color: 'rgba(100,116,139,0.6)' }}>
                                                {language === 'tr' ? 'Kristal henüz çok sessiz…' : 'The crystal is silent…'}
                                            </p>
                                        )}
                                        {!hasContributed ? (
                                            <motion.button onClick={() => setIsWriting(true)}
                                                whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}
                                                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-medium"
                                                style={{ background: `linear-gradient(135deg, ${tint.inner}33, ${tint.outer}22)`, color: `${tint.inner}ee`, border: `1px solid ${tint.inner}33`, boxShadow: `0 4px 20px ${tint.glow.replace('0.4', '0.12')}`, ...mono }}>
                                                ◈ {language === 'tr' ? 'Kristale kodla' : 'Encode into crystal'}
                                            </motion.button>
                                        ) : (
                                            <p className="text-xs" style={{ color: `${tint.inner}aa`, ...mono }}>
                                                ✓ {language === 'tr' ? 'Kristale kodlandı.' : 'Encoded into the crystal.'}
                                            </p>
                                        )}
                                    </motion.div>
                                ) : (
                                    <motion.div key="write"
                                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                                        className="flex flex-col gap-3 w-full">
                                        <textarea value={myWhisper} onChange={e => setMyWhisper(e.target.value)}
                                            placeholder={language === 'tr' ? 'Bir cesaret, umut ya da anı cümlesi…' : 'A sentence of courage, hope, or memory…'}
                                            className="w-full h-24 p-4 rounded-2xl resize-none text-sm outline-none leading-relaxed overscroll-contain"
                                            style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${tint.inner}22`, color: 'rgba(226,232,240,0.9)', caretColor: tint.inner }}
                                            maxLength={200} />
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px]" style={{ ...mono, color: 'rgba(100,116,139,0.45)' }}>{myWhisper.length}/200</span>
                                            <div className="flex gap-2">
                                                <button onClick={() => setIsWriting(false)} className="px-3 py-1.5 rounded-xl text-xs" style={{ color: 'rgba(148,163,184,0.6)' }}>
                                                    {language === 'tr' ? 'İptal' : 'Cancel'}
                                                </button>
                                                <motion.button onClick={handleSubmit} disabled={!myWhisper.trim() || isSubmitting}
                                                    whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40"
                                                    style={{ background: `linear-gradient(135deg, ${tint.inner}cc, ${tint.outer}99)`, color: 'rgba(5,10,30,0.95)', boxShadow: `0 4px 14px ${tint.glow.replace('0.4', '0.3')}` }}>
                                                    {isSubmitting ? <div className="w-3 h-3 rounded-full border border-current/30 border-t-current animate-spin" /> : '◈'}
                                                    {language === 'tr' ? 'Kodla' : 'Encode'}
                                                </motion.button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );

    if (typeof document === 'undefined') return null;
    return createPortal(modalContent, document.body);
}

// ─── Main Export ────────────────────────────────────────────────
export function WhisperingCrystal({ currentMood, isNight = false }: WhisperingCrystalProps) {
    const { language } = useLanguage();
    const season = getSeason();
    const tint = SEASON_TINTS[season];
    const [modalOpen, setModalOpen] = useState(false);
    const [whisperCount] = useState(Math.floor(Math.random() * 900 + 100)); // decorative
    const [rotationDeg, setRotationDeg] = useState(0);
    const rafRef = useRef<number>(0);
    const startRef = useRef<number>(0);

    // Smooth ring rotation
    useEffect(() => {
        const animate = (ts: number) => {
            if (!startRef.current) startRef.current = ts;
            setRotationDeg(((ts - startRef.current) / 30) % 360);
            rafRef.current = requestAnimationFrame(animate);
        };
        rafRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(rafRef.current);
    }, []);

    return (
        <>
            {/* ━━ Main Crystal Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <div className="relative w-full flex flex-col items-center py-6" style={{ minHeight: 300 }}>
                {/* Floating background particles */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <CrystalParticles glow={tint.glow} />
                </div>

                {/* HUD overlay — behind but visible */}
                <div className="absolute inset-x-0 top-6 bottom-0 pointer-events-none" style={{ zIndex: 1 }}>
                    <HudOverlay tint={tint} whisperCount={whisperCount} />
                </div>

                {/* The crystal orb — floating bob animation */}
                <motion.div
                    className="relative z-10"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setModalOpen(true)}
                    whileTap={{ scale: 0.96 }}
                >
                    <GlassOrb tint={tint} isNight={isNight} rotationDeg={rotationDeg} />
                </motion.div>

                {/* Season label */}
                <motion.div
                    className="relative z-10 flex items-center gap-1.5 mt-6 px-4 py-1.5 rounded-full"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    style={{
                        background: isNight ? 'rgba(6,8,24,0.72)' : 'rgba(10,14,40,0.6)',
                        border: `1px solid ${tint.inner}33`,
                        backdropFilter: 'blur(12px)',
                        boxShadow: `0 2px 16px ${tint.glow.replace('0.4', '0.15')}`,
                    }}
                >
                    <span style={{ fontSize: '12px' }}>{tint.label}</span>
                    <span style={{ fontFamily: '"SF Mono", monospace', fontSize: '9px', letterSpacing: '0.1em', color: `${tint.inner}cc` }}>
                        {language === 'tr'
                            ? (season === 'spring' ? 'İLKBAHAR' : season === 'summer' ? 'YAZ' : season === 'autumn' ? 'SONBAHAR' : 'KIŞ')
                            : season.toUpperCase()}
                    </span>
                </motion.div>
            </div>

            {/* ━━ Whisper CTA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <div className="px-4 pb-3">
                <motion.button
                    onClick={() => setModalOpen(true)}
                    whileHover={{ scale: 1.015, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                    className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl"
                    style={{
                        background: 'linear-gradient(135deg, rgba(6,8,24,0.85), rgba(10,14,40,0.8))',
                        border: `1px solid ${tint.inner}28`,
                        backdropFilter: 'blur(16px)',
                        boxShadow: `0 4px 24px rgba(0,0,0,0.35), 0 0 24px ${tint.glow.replace('0.4', '0.07')}, inset 0 1px 0 rgba(255,255,255,0.04)`,
                    }}
                >
                    <div className="flex items-center gap-3">
                        {/* Animated mini crystal */}
                        <motion.div
                            animate={{ rotate: [0, 360] }}
                            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                            style={{ fontSize: '18px', filter: `drop-shadow(0 0 8px ${tint.inner})` }}
                        >◈</motion.div>
                        <div>
                            <p className="text-[12px] font-semibold text-left" style={{ color: `${tint.inner}ee`, fontFamily: '"SF Mono", monospace', letterSpacing: '0.04em' }}>
                                {language === 'tr' ? 'FİSILTILARI DUY' : 'HEAR THE WHISPERS'}
                            </p>
                            <p className="text-[10px] text-left mt-0.5" style={{ color: 'rgba(100,116,139,0.65)', fontFamily: '"SF Mono", monospace', letterSpacing: '0.03em' }}>
                                {language === 'tr' ? 'KRİSTALE KODLANMIŞ ANONİM NOTLAR' : 'ANONYMOUS NOTES ENCODED IN CRYSTAL'}
                            </p>
                        </div>
                    </div>
                    {/* Right indicator */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                        <motion.div
                            className="w-1.5 h-1.5 rounded-full"
                            animate={{ opacity: [1, 0.2, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            style={{ background: tint.inner }}
                        />
                        <span style={{ fontSize: '11px', color: `${tint.inner}88` }}>›</span>
                    </div>
                </motion.button>
            </div>

            {/* ━━ Modal ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <WhisperModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                currentMood={currentMood}
                language={language}
                tint={tint}
            />
        </>
    );
}
