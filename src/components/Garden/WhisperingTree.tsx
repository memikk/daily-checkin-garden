/**
 * WhisperingTree — Premium seasonal tree using AI-generated illustrations.
 *
 * Layout:
 *   [1] AI-illustrated seasonal tree image (pure visual, full-width)
 *   [2] Season label pill
 *   [3] "Hear the Whispers" CTA card — fully separate below
 *   [4] WhisperModal portal
 */
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

interface WhisperingTreeProps {
    currentMood: string | null;
    isNight?: boolean;
}

type Season = 'spring' | 'summer' | 'autumn' | 'winter';

function useSeason(): Season {
    const month = new Date().getMonth();
    return useMemo(() => {
        if (month <= 1 || month === 11) return 'winter';
        if (month <= 4) return 'spring';
        if (month <= 7) return 'summer';
        return 'autumn';
    }, [month]);
}

const SEASON_CONFIG: Record<Season, {
    image: string;
    glow: string;
    accent: string;
    labelColor: string;
    emoji: string;
    label: { tr: string; en: string };
    particleColor: string;
}> = {
    spring: {
        image: '/tree_spring.png',
        glow: 'rgba(249,168,212,0.35)',
        accent: '#f9a8d4',
        labelColor: '#be185d',
        emoji: '🌸',
        label: { tr: 'İlkbahar', en: 'Spring' },
        particleColor: '#f9a8d4',
    },
    summer: {
        image: '/tree_summer.png',
        glow: 'rgba(74,222,128,0.3)',
        accent: '#fde68a',
        labelColor: '#166534',
        emoji: '☀️',
        label: { tr: 'Yaz', en: 'Summer' },
        particleColor: '#86efac',
    },
    autumn: {
        image: '/tree_autumn.png',
        glow: 'rgba(251,146,60,0.35)',
        accent: '#fb923c',
        labelColor: '#9a3412',
        emoji: '🍂',
        label: { tr: 'Sonbahar', en: 'Autumn' },
        particleColor: '#fb923c',
    },
    winter: {
        image: '/tree_winter.png',
        glow: 'rgba(148,163,184,0.3)',
        accent: '#bfdbfe',
        labelColor: '#1e3a5f',
        emoji: '❄️',
        label: { tr: 'Kış', en: 'Winter' },
        particleColor: '#e2e8f0',
    },
};

// ─── Falling Particles ────────────────────────────────────────────
function FallingParticles({ season, isNight }: { season: Season; isNight: boolean }) {
    const cfg = SEASON_CONFIG[season];
    if (season === 'winter') return null;

    const count = season === 'autumn' ? 9 : season === 'spring' ? 7 : 4;
    const particles = useMemo(() =>
        Array.from({ length: count }, (_, i) => ({
            x: 40 + (i * 38) % 260,
            dur: 4.5 + (i * 0.6) % 3.5,
            delay: i * 1.3,
            size: 4 + (i % 3),
            drift: i % 2 === 0 ? 22 : -18,
            spin: i % 2 === 0 ? 480 : -480,
        })),
        [count]
    );

    return (
        <>
            {particles.map((l, i) => (
                <motion.div key={i}
                    className="absolute pointer-events-none rounded-sm"
                    style={{
                        left: l.x, top: -8,
                        width: l.size, height: l.size * 0.7,
                        background: cfg.particleColor,
                        opacity: 0,
                        borderRadius: '60% 0 60% 0',
                        filter: `drop-shadow(0 0 4px ${cfg.particleColor}80)`,
                    }}
                    animate={{
                        y: [0, 230],
                        x: [0, l.drift],
                        rotate: [0, l.spin],
                        opacity: [0, isNight ? 0.35 : 0.55, 0.3, 0],
                    }}
                    transition={{
                        duration: l.dur,
                        delay: l.delay,
                        repeat: Infinity,
                        repeatDelay: 2.5 + i * 0.4,
                        ease: 'easeIn',
                    }}
                />
            ))}
        </>
    );
}

// ─── Whisper Modal ────────────────────────────────────────────────
function WhisperModal({ isOpen, onClose, currentMood, language }: {
    isOpen: boolean; onClose: () => void;
    currentMood: string | null; language: 'tr' | 'en';
}) {
    const [whisper, setWhisper] = useState<{ content: string; mood: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isWriting, setIsWriting] = useState(false);
    const [myWhisper, setMyWhisper] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasContributed, setHasContributed] = useState(false);
    const [loaded, setLoaded] = useState(false);

    const loadWhisper = async () => {
        setIsLoading(true);
        try {
            const data = await api.fetchRandomWhisper(currentMood || undefined);
            setWhisper(data ?? null);
        } catch { setWhisper(null); }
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

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[120] flex items-end justify-center p-4 pb-10">
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0"
                        style={{ background: 'rgba(2,6,18,0.78)', backdropFilter: 'blur(12px)' }}
                    />
                    <motion.div
                        initial={{ y: 70, opacity: 0, scale: 0.95 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 50, opacity: 0, scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                        className="relative w-full max-w-sm rounded-3xl overflow-hidden pointer-events-auto z-[121]"
                        style={{
                            background: 'linear-gradient(160deg, rgba(8,12,32,0.98) 0%, rgba(12,18,48,0.96) 100%)',
                            border: '1px solid rgba(124,58,237,0.2)',
                            boxShadow: '0 32px 80px rgba(0,0,0,0.65), 0 0 60px rgba(124,58,237,0.07)',
                            backdropFilter: 'blur(28px)',
                        }}
                    >
                        <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, #7c3aed, #059669, #0ea5e9)' }} />

                        <motion.button onClick={onClose}
                            whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}
                            transition={{ duration: 0.18 }}
                            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full z-[122] text-sm"
                            style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(148,163,184,0.75)' }}
                        >✕</motion.button>

                        <div className="px-6 pt-6 pb-8 flex flex-col items-center">
                            <div className="text-4xl mb-3 select-none" style={{ filter: 'drop-shadow(0 4px 12px rgba(124,58,237,0.4))' }}>🌳</div>
                            <h3 className="text-base font-semibold mb-1" style={{ color: 'rgba(226,232,240,0.95)', fontFamily: 'var(--font-display)', letterSpacing: '0.02em' }}>
                                {language === 'tr' ? 'Ağacın Fısıltısı' : "The Tree's Whisper"}
                            </h3>
                            <p className="text-xs text-center mb-6 leading-relaxed px-2" style={{ color: 'rgba(100,116,139,0.8)' }}>
                                {language === 'tr'
                                    ? 'Dünyanın bir yerinden, seninle benzer hisleri paylaşan birinden…'
                                    : 'From someone, somewhere, sharing a feeling like yours…'}
                            </p>

                            <AnimatePresence mode="wait">
                                {!isWriting ? (
                                    <motion.div key="read"
                                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                                        className="w-full flex flex-col items-center gap-4 min-h-[100px]">
                                        {isLoading ? (
                                            <div className="w-5 h-5 rounded-full border-2 border-violet-900 border-t-violet-400 animate-spin mt-6" />
                                        ) : whisper ? (
                                            <>
                                                <div className="w-full rounded-2xl p-4" style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.14)' }}>
                                                    <p className="text-center italic font-light leading-relaxed" style={{ color: 'rgba(196,181,253,0.92)', fontSize: '15px' }}>
                                                        "{whisper.content}"
                                                    </p>
                                                </div>
                                                <span className="text-[10px] uppercase tracking-widest px-3 py-1 rounded-full" style={{ background: 'rgba(16,185,129,0.08)', color: 'rgba(52,211,153,0.75)', border: '1px solid rgba(16,185,129,0.18)' }}>
                                                    {language === 'tr' ? 'his: ' : 'mood: '}{whisper.mood}
                                                </span>
                                            </>
                                        ) : (
                                            <p className="text-center italic py-4" style={{ color: 'rgba(100,116,139,0.65)', fontSize: '14px' }}>
                                                {language === 'tr' ? 'Ağaç henüz çok sessiz… İlk fısıltıyı sen bırak.' : 'The tree is quiet… Leave the first whisper.'}
                                            </p>
                                        )}
                                        {!hasContributed ? (
                                            <motion.button onClick={() => setIsWriting(true)}
                                                whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}
                                                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-medium"
                                                style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.45), rgba(16,185,129,0.3))', color: 'rgba(210,220,255,0.9)', border: '1px solid rgba(124,58,237,0.22)', boxShadow: '0 4px 20px rgba(124,58,237,0.12)' }}>
                                                🍃 {language === 'tr' ? 'Sen de bir fısıltı bırak' : 'Leave your whisper'}
                                            </motion.button>
                                        ) : (
                                            <p className="text-xs" style={{ color: 'rgba(52,211,153,0.7)' }}>
                                                ✓ {language === 'tr' ? 'Fısıltın ağaca ulaştı.' : 'Your whisper reached the tree.'}
                                            </p>
                                        )}
                                    </motion.div>
                                ) : (
                                    <motion.div key="write"
                                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                                        className="flex flex-col gap-3 w-full">
                                        <textarea
                                            value={myWhisper}
                                            onChange={e => setMyWhisper(e.target.value)}
                                            placeholder={language === 'tr' ? 'Bir cesaret, umut ya da anı cümlesi…' : 'A sentence of courage, hope, or memory…'}
                                            className="w-full h-24 p-4 rounded-2xl resize-none text-sm outline-none leading-relaxed"
                                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(124,58,237,0.18)', color: 'rgba(226,232,240,0.9)', caretColor: '#a78bfa' }}
                                            autoFocus maxLength={200}
                                        />
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-mono" style={{ color: 'rgba(100,116,139,0.5)' }}>{myWhisper.length}/200</span>
                                            <div className="flex gap-2">
                                                <button onClick={() => setIsWriting(false)} className="px-3 py-1.5 rounded-xl text-xs" style={{ color: 'rgba(148,163,184,0.65)' }}>
                                                    {language === 'tr' ? 'İptal' : 'Cancel'}
                                                </button>
                                                <motion.button onClick={handleSubmit}
                                                    disabled={!myWhisper.trim() || isSubmitting}
                                                    whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40"
                                                    style={{ background: 'linear-gradient(135deg, #7c3aed, #059669)', color: 'white', boxShadow: '0 4px 16px rgba(124,58,237,0.28)' }}>
                                                    {isSubmitting ? <div className="w-3 h-3 rounded-full border border-white/30 border-t-white animate-spin" /> : '🌿'}
                                                    {language === 'tr' ? 'Fısılda' : 'Whisper'}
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
}

// ─── Main Export ──────────────────────────────────────────────────
export function WhisperingTree({ currentMood, isNight = false }: WhisperingTreeProps) {
    const { language } = useLanguage();
    const season = useSeason();
    const cfg = SEASON_CONFIG[season];
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <>
            {/* ━━ 1. Seasonal Tree Illustration ━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <div className="relative w-full flex justify-center" style={{ height: 280 }}>
                {/* Ambient glow halo */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none"
                    style={{
                        width: '75%', height: '200px',
                        background: `radial-gradient(ellipse at 50% 55%, ${cfg.glow} 0%, transparent 70%)`,
                        filter: 'blur(28px)',
                    }} />

                {/* Falling particles — contained, don't touch the image */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <FallingParticles season={season} isNight={isNight} />
                </div>

                {/* Tree image — gently swaying */}
                <motion.div
                    className="relative z-10"
                    style={{ width: '100%', height: '100%', originY: 1, originX: 0.5 }}
                    animate={{ rotate: [0, 0.4, -0.35, 0.25, -0.4, 0] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <img
                        src={cfg.image}
                        alt={`${language === 'tr' ? cfg.label.tr : cfg.label.en} ağacı`}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            // mix-blend-mode:screen makes black/dark pixels invisible,
                            // only the glowing colorful tree remains visible
                            mixBlendMode: 'screen',
                            filter: `drop-shadow(0 8px 30px ${cfg.glow}) brightness(${isNight ? 0.75 : 1.08}) saturate(${isNight ? 0.85 : 1.1})`,
                        }}
                        draggable={false}
                    />
                </motion.div>
            </div>

            {/* ━━ 2. Season Label ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <div className="flex justify-center mt-2 mb-5">
                <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-full"
                    style={{
                        background: isNight ? 'rgba(10,16,36,0.72)' : 'rgba(255,255,255,0.55)',
                        border: `1px solid ${isNight ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.7)'}`,
                        backdropFilter: 'blur(12px)',
                        boxShadow: `0 2px 14px ${cfg.glow}`,
                    }}
                >
                    <span style={{ fontSize: '13px' }}>{cfg.emoji}</span>
                    <span className="text-[11px] font-semibold uppercase tracking-widest"
                        style={{ color: isNight ? 'rgba(220,230,255,0.75)' : cfg.labelColor }}>
                        {language === 'tr' ? cfg.label.tr : cfg.label.en}
                    </span>
                </motion.div>
            </div>

            {/* ━━ 3. Whisper CTA Card ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <div className="px-4 pb-2">
                <motion.button
                    onClick={() => setModalOpen(true)}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.975 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className="w-full flex items-center justify-between px-5 py-4 rounded-2xl"
                    style={{
                        background: isNight
                            ? 'linear-gradient(135deg, rgba(12,18,45,0.82), rgba(16,24,58,0.78))'
                            : 'linear-gradient(135deg, rgba(255,255,255,0.65), rgba(248,250,255,0.55))',
                        border: `1px solid ${isNight ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.72)'}`,
                        backdropFilter: 'blur(18px)',
                        boxShadow: isNight
                            ? `0 8px 32px rgba(0,0,0,0.38), 0 0 28px rgba(124,58,237,0.08), inset 0 1px 0 rgba(255,255,255,0.04)`
                            : `0 6px 24px rgba(0,0,0,0.07), 0 0 20px ${cfg.glow}, inset 0 1px 0 rgba(255,255,255,0.85)`,
                    }}
                >
                    {/* Left */}
                    <div className="flex items-center gap-3">
                        <motion.div
                            animate={{ scale: [1, 1.18, 1], rotate: [0, 8, -6, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                            style={{ fontSize: '22px', filter: `drop-shadow(0 0 8px ${cfg.accent}90)` }}
                        >{cfg.emoji}</motion.div>
                        <div>
                            <p className="text-[13px] font-semibold leading-tight"
                                style={{ color: isNight ? 'rgba(220,228,255,0.92)' : cfg.labelColor }}>
                                {language === 'tr' ? 'Fısıltıları Duy' : 'Hear the Whispers'}
                            </p>
                            <p className="text-[10px] mt-0.5"
                                style={{ color: isNight ? 'rgba(100,116,139,0.75)' : 'rgba(100,120,100,0.7)' }}>
                                {language === 'tr' ? 'Ağacın anonim notları' : 'Anonymous notes from the tree'}
                            </p>
                        </div>
                    </div>
                    {/* Right arrow */}
                    <div className="w-8 h-8 flex items-center justify-center rounded-full flex-shrink-0"
                        style={{ background: isNight ? 'rgba(124,58,237,0.16)' : `${cfg.glow}`, border: `1px solid ${isNight ? 'rgba(124,58,237,0.22)' : 'rgba(255,255,255,0.55)'}` }}>
                        <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                            <path d="M3.5 1.5L7.5 5.5L3.5 9.5" stroke={isNight ? 'rgba(167,139,250,0.85)' : cfg.labelColor}
                                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                </motion.button>
            </div>

            {/* ━━ 4. Modal ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <WhisperModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                currentMood={currentMood}
                language={language}
            />
        </>
    );
}
