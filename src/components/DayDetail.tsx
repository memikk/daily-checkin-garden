import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Session } from '../services/storage';
import { useLanguage } from '../contexts/LanguageContext';

interface DayDetailProps {
    session: Session;
    onBack: () => void;
}

/* ── Mood metadata ── */
const MOOD_META: Record<string, {
    emoji: string; label_tr: string; label_en: string;
    color: string; glow: string; bg: string;
    energy_tr: string; energy_en: string; energyEmoji: string;
}> = {
    exhausted: {
        emoji: '😫', label_tr: 'Bitkin', label_en: 'Exhausted',
        color: '#94a3b8', glow: 'rgba(100,116,139,0.35)', bg: 'rgba(100,116,139,0.12)',
        energy_tr: 'Yorgun', energy_en: 'Drained', energyEmoji: '🌑',
    },
    anxious: {
        emoji: '😬', label_tr: 'Endişeli', label_en: 'Anxious',
        color: '#fb923c', glow: 'rgba(249,115,22,0.35)', bg: 'rgba(249,115,22,0.12)',
        energy_tr: 'Gergin', energy_en: 'Tense', energyEmoji: '🌊',
    },
    reluctant: {
        emoji: '😔', label_tr: 'İsteksiz', label_en: 'Reluctant',
        color: '#60a5fa', glow: 'rgba(96,165,250,0.35)', bg: 'rgba(96,165,250,0.12)',
        energy_tr: 'Durgun', energy_en: 'Still', energyEmoji: '🌫️',
    },
    calm: {
        emoji: '😌', label_tr: 'Sakin', label_en: 'Calm',
        color: '#22d3ee', glow: 'rgba(6,182,212,0.35)', bg: 'rgba(6,182,212,0.10)',
        energy_tr: 'Dengeli', energy_en: 'Balanced', energyEmoji: '🌊',
    },
    okay: {
        emoji: '🙂', label_tr: 'İdare Eder', label_en: 'Okay',
        color: '#a3e635', glow: 'rgba(132,204,22,0.35)', bg: 'rgba(132,204,22,0.10)',
        energy_tr: 'Yeterli', energy_en: 'Moderate', energyEmoji: '🌿',
    },
    good: {
        emoji: '😊', label_tr: 'İyi', label_en: 'Good',
        color: '#4ade80', glow: 'rgba(34,197,94,0.35)', bg: 'rgba(34,197,94,0.10)',
        energy_tr: 'Pozitif', energy_en: 'Positive', energyEmoji: '✨',
    },
    energetic: {
        emoji: '⚡', label_tr: 'Enerjik', label_en: 'Energetic',
        color: '#facc15', glow: 'rgba(234,179,8,0.4)', bg: 'rgba(234,179,8,0.12)',
        energy_tr: 'Tam Güç', energy_en: 'Full Power', energyEmoji: '🪐',
    },
    easy: {
        emoji: '😊', label_tr: 'Kolay', label_en: 'Easy',
        color: '#4ade80', glow: 'rgba(34,197,94,0.35)', bg: 'rgba(34,197,94,0.10)',
        energy_tr: 'Akıcı', energy_en: 'Flowing', energyEmoji: '🌈',
    },
    normal: {
        emoji: '😐', label_tr: 'Normal', label_en: 'Normal',
        color: '#94a3b8', glow: 'rgba(148,163,184,0.35)', bg: 'rgba(148,163,184,0.10)',
        energy_tr: 'Sabit', energy_en: 'Steady', energyEmoji: '⚖️',
    },
    hard: {
        emoji: '😓', label_tr: 'Zor', label_en: 'Hard',
        color: '#f59e0b', glow: 'rgba(245,158,11,0.35)', bg: 'rgba(245,158,11,0.10)',
        energy_tr: 'Zorlanmış', energy_en: 'Strained', energyEmoji: '🌑',
    },
    'very-hard': {
        emoji: '😰', label_tr: 'Çok Zor', label_en: 'Very Hard',
        color: '#f87171', glow: 'rgba(239,68,68,0.35)', bg: 'rgba(239,68,68,0.10)',
        energy_tr: 'Ağır', energy_en: 'Heavy', energyEmoji: '⛈️',
    },
};

function wordCount(text: string): number {
    return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

export function DayDetail({ session, onBack }: DayDetailProps) {
    const { language } = useLanguage();
    const [showAI, setShowAI] = useState(false);

    const mood = session.mood ? (MOOD_META[session.mood] ?? null) : null;

    /* Date formatting — add T12:00:00 to avoid timezone day-shift */
    const dateObj = new Date(session.date + 'T12:00:00');
    const dayName = dateObj.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'long' });
    const fullDate = dateObj.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', {
        day: 'numeric', month: 'long', year: 'numeric',
    });

    const wc = session.writingText ? wordCount(session.writingText) : 0;
    const paragraphs = (session.aiPerspective ?? '').split(/\n+/).filter(p => p.trim().length > 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
        >
            {/* ── Back Button ── */}
            <motion.button
                onClick={onBack}
                whileHover={{ x: -3 }}
                whileTap={{ scale: 0.94 }}
                className="flex items-center gap-2 group"
                style={{ color: 'rgba(167,139,250,0.7)' }}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 5l-7 7 7 7" />
                </svg>
                <span className="text-sm font-light group-hover:opacity-100 opacity-80 transition-opacity">
                    {language === 'tr' ? 'Geri' : 'Back'}
                </span>
            </motion.button>

            {/* ── Date Header Card ── */}
            <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05, duration: 0.45 }}
                className="relative overflow-hidden rounded-3xl px-6 py-6"
                style={{
                    background: 'linear-gradient(135deg, rgba(30,20,60,0.9) 0%, rgba(20,10,45,0.95) 100%)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(139,92,246,0.25)',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.05)',
                }}
            >
                {/* Aurora orbs */}
                <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.14) 0%, transparent 70%)' }} />
                <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(20,184,166,0.10) 0%, transparent 70%)' }} />
                {/* Top shimmer */}
                <div className="absolute top-0 left-6 right-6 h-px"
                    style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.5), transparent)' }} />

                <div className="relative z-10 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] uppercase mb-1"
                            style={{ color: 'rgba(167,139,250,0.55)' }}>
                            {dayName}
                        </p>
                        <h2 className="text-xl font-semibold tracking-tight"
                            style={{ color: 'rgba(226,232,240,0.95)', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                            {fullDate}
                        </h2>
                    </div>

                    {/* Mood emoji bubble */}
                    {mood && (
                        <motion.div
                            initial={{ scale: 0, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: 0.2, type: 'spring', stiffness: 380, damping: 22 }}
                            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                            style={{
                                background: mood.bg,
                                border: `1.5px solid ${mood.color}40`,
                                boxShadow: `0 0 20px ${mood.glow}`,
                            }}
                        >
                            {mood.emoji}
                        </motion.div>
                    )}
                </div>
            </motion.div>

            {/* ── Stats Row ── */}
            {(mood || wc > 0) && (
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                    className="grid gap-3"
                    style={{ gridTemplateColumns: mood && wc > 0 ? '1fr 1fr 1fr' : mood ? '1fr 1fr' : '1fr' }}
                >
                    {/* Energy level */}
                    {mood && (
                        <div
                            className="flex flex-col items-center gap-1.5 py-4 rounded-2xl"
                            style={{
                                background: mood.bg,
                                border: `1px solid ${mood.color}30`,
                                boxShadow: `0 0 18px ${mood.glow}20`,
                            }}
                        >
                            <span className="text-xl">{mood.energyEmoji}</span>
                            <span className="text-[11px] font-bold leading-tight text-center"
                                style={{ color: mood.color }}>
                                {language === 'tr' ? mood.energy_tr : mood.energy_en}
                            </span>
                        </div>
                    )}

                    {/* Mood badge */}
                    {mood && (
                        <div
                            className="flex flex-col items-center gap-1.5 py-4 rounded-2xl"
                            style={{
                                background: mood.bg,
                                border: `1px solid ${mood.color}30`,
                            }}
                        >
                            <span className="text-xl">{mood.emoji}</span>
                            <span className="text-[11px] font-bold leading-tight text-center"
                                style={{ color: mood.color }}>
                                {language === 'tr' ? mood.label_tr : mood.label_en}
                            </span>
                        </div>
                    )}

                    {/* Word count */}
                    {wc > 0 && (
                        <div
                            className="flex flex-col items-center gap-1.5 py-4 rounded-2xl"
                            style={{
                                background: 'rgba(139,92,246,0.10)',
                                border: '1px solid rgba(139,92,246,0.22)',
                            }}
                        >
                            <span className="text-xl">✍️</span>
                            <span className="text-[11px] font-bold leading-tight text-center"
                                style={{ color: 'rgba(196,181,253,0.9)' }}>
                                {wc} {language === 'tr' ? 'kelime' : 'words'}
                            </span>
                        </div>
                    )}
                </motion.div>
            )}

            {/* ── Mood label caption ── */}
            {mood && (
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-center text-[10px] font-semibold tracking-[0.18em] uppercase"
                    style={{ color: 'rgba(148,163,184,0.45)' }}
                >
                    {language === 'tr' ? 'Bugünkü ruh hali' : "Today's mood"}
                </motion.p>
            )}

            {/* ── Journal Entry Card ── */}
            {session.hasWriting && session.writingText && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.45 }}
                    className="relative overflow-hidden rounded-2xl"
                    style={{
                        background: 'rgba(17,12,40,0.75)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(139,92,246,0.2)',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                    }}
                >
                    {/* Top gradient bar */}
                    <div className="h-0.5 w-full"
                        style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.45), rgba(20,184,166,0.35), transparent)' }} />

                    <div className="px-5 py-5">
                        {/* Section header */}
                        <div className="flex items-center gap-2 mb-4">
                            <span className="text-sm">✍️</span>
                            <span className="text-[9px] font-bold tracking-[0.22em] uppercase"
                                style={{ color: 'rgba(196,181,253,0.45)' }}>
                                {language === 'tr' ? 'Günlük' : 'Journal'}
                            </span>
                            <div className="flex-1 h-px"
                                style={{ background: 'linear-gradient(90deg, rgba(139,92,246,0.25), transparent)' }} />
                        </div>

                        {/* Decorative quote mark */}
                        <div className="absolute top-10 right-5 text-6xl leading-none select-none pointer-events-none"
                            style={{ color: 'rgba(139,92,246,0.05)', fontFamily: 'Georgia, serif' }}>"</div>

                        <p className="text-sm leading-[1.85] font-light relative z-10"
                            style={{
                                color: 'rgba(226,232,240,0.88)',
                                fontFamily: 'Georgia, ui-serif, serif',
                                fontStyle: 'italic',
                            }}>
                            {session.writingText}
                        </p>

                        {/* Word count footer */}
                        <div className="flex items-center justify-end mt-4 pt-3"
                            style={{ borderTop: '1px solid rgba(139,92,246,0.1)' }}>
                            <span className="text-[10px] font-light"
                                style={{ color: 'rgba(148,163,184,0.4)' }}>
                                {wc} {language === 'tr' ? 'kelime' : 'words'}
                            </span>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* ── Mood-only (no writing) ── */}
            {session.hasMood && session.mood && !session.hasWriting && mood && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="flex items-center gap-4 px-5 py-5 rounded-2xl"
                    style={{
                        background: mood.bg,
                        border: `1px solid ${mood.color}30`,
                        boxShadow: `0 0 24px ${mood.glow}`,
                    }}
                >
                    <span className="text-3xl">{mood.emoji}</span>
                    <div>
                        <p className="text-sm font-semibold" style={{ color: mood.color }}>
                            {language === 'tr' ? mood.label_tr : mood.label_en}
                        </p>
                        <p className="text-xs font-light mt-0.5" style={{ color: 'rgba(203,213,225,0.5)' }}>
                            {language === 'tr' ? 'Bugün bir his kaydedildi' : 'A feeling was recorded today'}
                        </p>
                    </div>
                </motion.div>
            )}

            {/* ── AI Reflection ── */}
            {session.aiPerspective && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.5 }}
                >
                    {/* Toggle button (if not already expanded) */}
                    <AnimatePresence mode="wait">
                        {!showAI ? (
                            <motion.button
                                key="toggle"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setShowAI(true)}
                                whileHover={{ scale: 1.02, y: -1 }}
                                whileTap={{ scale: 0.97 }}
                                className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-left"
                                style={{
                                    background: 'rgba(30,20,60,0.7)',
                                    backdropFilter: 'blur(16px)',
                                    border: '1px solid rgba(139,92,246,0.28)',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
                                }}
                            >
                                <motion.span
                                    animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                                    className="text-xl flex-shrink-0"
                                >✨</motion.span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold tracking-[0.15em] uppercase mb-1"
                                        style={{ color: 'rgba(196,181,253,0.6)' }}>
                                        {language === 'tr' ? 'Yapay Zeka Yansıması' : 'AI Reflection'}
                                    </p>
                                    <p className="text-sm font-light truncate"
                                        style={{ color: 'rgba(203,213,225,0.65)', fontStyle: 'italic', fontFamily: 'Georgia, serif' }}>
                                        "{paragraphs[0]?.slice(0, 60)}{(paragraphs[0]?.length ?? 0) > 60 ? '…' : ''}"
                                    </p>
                                </div>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(167,139,250,0.5)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M6 9l6 6 6-6" />
                                </svg>
                            </motion.button>
                        ) : (
                            <motion.div
                                key="expanded"
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="relative overflow-hidden rounded-3xl"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(25,15,55,0.92) 0%, rgba(15,8,38,0.96) 100%)',
                                    backdropFilter: 'blur(24px)',
                                    border: '1px solid rgba(139,92,246,0.3)',
                                    boxShadow: '0 8px 40px rgba(139,92,246,0.15), 0 2px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)',
                                }}
                            >
                                {/* Gradient top bar */}
                                <div className="h-0.5 w-full"
                                    style={{ background: 'linear-gradient(90deg, #7c3aed, #a855f7, #c084fc, #06b6d4)' }} />

                                {/* Background orbs */}
                                <div className="absolute -top-14 -right-14 w-44 h-44 rounded-full pointer-events-none"
                                    style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.13) 0%, transparent 70%)' }} />
                                <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full pointer-events-none"
                                    style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)' }} />

                                {/* Big decorative quote */}
                                <div className="absolute top-4 left-5 text-8xl leading-none select-none pointer-events-none"
                                    style={{ color: 'rgba(139,92,246,0.06)', fontFamily: 'Georgia, serif' }}>"</div>

                                <div className="px-6 pt-6 pb-6 relative z-10 space-y-4">
                                    {/* Header */}
                                    <div className="flex items-center gap-2">
                                        <span className="text-base">✨</span>
                                        <span className="text-[9px] font-bold tracking-[0.22em] uppercase"
                                            style={{ color: 'rgba(196,181,253,0.55)' }}>
                                            {language === 'tr' ? 'Yapay Zeka Yansıması' : 'AI Reflection'}
                                        </span>
                                        <div className="flex-1 h-px"
                                            style={{ background: 'linear-gradient(90deg, rgba(139,92,246,0.35), transparent)' }} />
                                    </div>

                                    {/* Paragraphs */}
                                    <div className="space-y-3.5 pt-1">
                                        {paragraphs.map((para, i) => (
                                            <motion.p
                                                key={i}
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.1 + i * 0.08 }}
                                                className="text-sm leading-[1.95] font-light"
                                                style={{
                                                    color: 'rgba(226,232,240,0.9)',
                                                    fontFamily: 'Georgia, ui-serif, serif',
                                                    fontStyle: 'italic',
                                                }}
                                            >
                                                {para}
                                            </motion.p>
                                        ))}
                                    </div>

                                    {/* Source note */}
                                    <div
                                        className="flex items-start gap-2.5 px-4 py-3 rounded-xl mt-2"
                                        style={{
                                            background: 'rgba(139,92,246,0.08)',
                                            border: '1px solid rgba(139,92,246,0.18)',
                                            borderLeft: '2px solid rgba(139,92,246,0.45)',
                                        }}
                                    >
                                        <span className="text-sm mt-0.5">🌀</span>
                                        <p className="text-[11px] font-light leading-relaxed"
                                            style={{ color: 'rgba(196,181,253,0.65)' }}>
                                            {language === 'tr'
                                                ? 'Bu yansıma, duygusal örüntülerinin derin bir analizinden doğdu.'
                                                : 'This reflection emerged from a deep analysis of your emotional patterns.'}
                                        </p>
                                    </div>

                                    {/* Collapse button */}
                                    <motion.button
                                        onClick={() => setShowAI(false)}
                                        whileHover={{ opacity: 0.9 }}
                                        className="mx-auto flex items-center gap-1.5 text-[11px] font-light"
                                        style={{ color: 'rgba(167,139,250,0.45)', display: 'flex' }}
                                    >
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M18 15l-6-6-6 6" />
                                        </svg>
                                        {language === 'tr' ? 'Gizle' : 'Hide'}
                                    </motion.button>
                                </div>

                                {/* Closing quote */}
                                <div className="absolute bottom-4 right-7 text-5xl leading-none select-none pointer-events-none rotate-180"
                                    style={{ color: 'rgba(139,92,246,0.05)', fontFamily: 'Georgia, serif' }}>"</div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            )}

            {/* ── Weather pill (if available) ── */}
            {session.weather && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.45 }}
                    className="flex justify-center"
                >
                    <span
                        className="px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase flex items-center gap-1.5"
                        style={{
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.09)',
                            color: 'rgba(148,163,184,0.45)',
                        }}
                    >
                        {session.weather === 'sunny' && '☀️'}
                        {session.weather === 'cloudy' && '☁️'}
                        {session.weather === 'rainy' && '🌧️'}
                        {session.weather === 'snowy' && '❄️'}
                        {session.weather === 'stormy' && '⛈️'}
                        {session.weather === 'clear' && '🌙'}
                        {session.weather}
                    </span>
                </motion.div>
            )}
        </motion.div>
    );
}
