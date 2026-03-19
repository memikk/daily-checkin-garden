import { useState } from 'react';
import { motion } from 'framer-motion';
import { getAllSessions } from '../services/storage';
import type { Session } from '../services/storage';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowLeft2 } from 'iconsax-react';

interface PerspectiveArchiveProps {
    onBack: () => void;
    onSelectDay?: (session: Session) => void;
}

/* ── Mood metadata ── */
const MOOD_META: Record<string, { emoji: string; label_tr: string; label_en: string; color: string; glow: string }> = {
    exhausted: { emoji: '😫', label_tr: 'Bitkin', label_en: 'Exhausted', color: '#64748b', glow: 'rgba(100,116,139,0.3)' },
    anxious: { emoji: '😬', label_tr: 'Endişeli', label_en: 'Anxious', color: '#f97316', glow: 'rgba(249,115,22,0.3)' },
    reluctant: { emoji: '😔', label_tr: 'İsteksiz', label_en: 'Reluctant', color: '#60a5fa', glow: 'rgba(96,165,250,0.3)' },
    calm: { emoji: '😌', label_tr: 'Sakin', label_en: 'Calm', color: '#06b6d4', glow: 'rgba(6,182,212,0.3)' },
    okay: { emoji: '🙂', label_tr: 'İdare Eder', label_en: 'Okay', color: '#84cc16', glow: 'rgba(132,204,22,0.3)' },
    good: { emoji: '😊', label_tr: 'İyi', label_en: 'Good', color: '#22c55e', glow: 'rgba(34,197,94,0.3)' },
    energetic: { emoji: '⚡', label_tr: 'Enerjik', label_en: 'Energetic', color: '#eab308', glow: 'rgba(234,179,8,0.3)' },
    easy: { emoji: '😊', label_tr: 'Kolay', label_en: 'Easy', color: '#22c55e', glow: 'rgba(34,197,94,0.3)' },
    normal: { emoji: '😐', label_tr: 'Normal', label_en: 'Normal', color: '#94a3b8', glow: 'rgba(148,163,184,0.3)' },
    hard: { emoji: '😓', label_tr: 'Zor', label_en: 'Hard', color: '#f59e0b', glow: 'rgba(245,158,11,0.3)' },
    'very-hard': { emoji: '😰', label_tr: 'Çok Zor', label_en: 'Very Hard', color: '#ef4444', glow: 'rgba(239,68,68,0.3)' },
};

/* ══════════════════════
   DETAIL SCREEN
══════════════════════ */
function PerspectiveDetail({ session, onBack }: { session: Session; onBack: () => void }) {
    const { language } = useLanguage();
    const mood = session.mood ? (MOOD_META[session.mood] ?? null) : null;
    const date = new Date(session.date + 'T12:00:00');
    const formattedDate = date.toLocaleDateString(
        language === 'tr' ? 'tr-TR' : 'en-US',
        { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }
    );
    const paragraphs = (session.aiPerspective ?? '').split(/\n+/).filter(p => p.trim().length > 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
        >
            {/* Header */}
            <div className="flex items-center justify-between">
                <motion.button
                    onClick={onBack}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    className="w-10 h-10 flex items-center justify-center rounded-full"
                    style={{
                        background: 'rgba(139,92,246,0.12)',
                        border: '1px solid rgba(139,92,246,0.25)',
                        boxShadow: '0 0 16px rgba(139,92,246,0.15)',
                    }}
                >
                    <ArrowLeft2 size={18} color="rgba(167,139,250,0.9)" variant="Linear" />
                </motion.button>

                {/* Date pill */}
                <span
                    className="text-xs font-semibold tracking-wider uppercase px-4 py-1.5 rounded-full"
                    style={{
                        background: 'rgba(139,92,246,0.12)',
                        color: 'rgba(196,181,253,0.9)',
                        border: '1px solid rgba(139,92,246,0.25)',
                        boxShadow: '0 0 12px rgba(139,92,246,0.1)',
                    }}
                >
                    {formattedDate}
                </span>
                <div className="w-10" />
            </div>

            {/* Mood row */}
            {mood && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                    style={{
                        background: `${mood.color}15`,
                        border: `1px solid ${mood.color}30`,
                        boxShadow: `0 0 20px ${mood.glow}`,
                    }}
                >
                    <span className="text-2xl">{mood.emoji}</span>
                    <span className="text-sm font-semibold" style={{ color: mood.color }}>{language === 'tr' ? mood.label_tr : mood.label_en}</span>
                </motion.div>
            )}

            {/* Journal entry */}
            {session.hasWriting && session.writingText && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="rounded-2xl p-5"
                    style={{
                        background: 'rgba(30,20,60,0.6)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(139,92,246,0.2)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                    }}
                >
                    <div className="flex items-center gap-2 mb-3">
                        <span className="text-sm">✍️</span>
                        <span className="text-[10px] font-bold tracking-[0.15em] uppercase" style={{ color: 'rgba(196,181,253,0.5)' }}>
                            {language === 'tr' ? 'Günlük' : 'Journal'}
                        </span>
                        <div className="flex-1 h-px" style={{ background: 'rgba(139,92,246,0.15)' }} />
                    </div>
                    <p className="text-sm leading-relaxed font-light" style={{ color: 'rgba(226,232,240,0.85)', fontFamily: 'Georgia, ui-serif, serif', fontStyle: 'italic' }}>
                        {session.writingText}
                    </p>
                </motion.div>
            )}

            {/* AI Reflection card */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="relative overflow-hidden rounded-3xl"
                style={{
                    background: 'linear-gradient(135deg, rgba(30,20,60,0.85) 0%, rgba(20,10,40,0.90) 100%)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(139,92,246,0.3)',
                    boxShadow: '0 8px 40px rgba(139,92,246,0.15), 0 2px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
                }}
            >
                {/* Gradient top bar */}
                <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, #7c3aed, #a855f7, #c084fc, #06b6d4)' }} />

                {/* Background aurora orbs */}
                <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)' }} />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)' }} />

                {/* Big decorative quote */}
                <div className="absolute top-4 left-5 text-8xl leading-none select-none pointer-events-none"
                    style={{ color: 'rgba(139,92,246,0.06)', fontFamily: 'Georgia, serif' }}>
                    "
                </div>

                <div className="px-7 py-7 relative z-10">
                    <div className="flex items-center gap-2 mb-5">
                        <span className="text-base">✨</span>
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ color: 'rgba(196,181,253,0.6)' }}>
                            {language === 'tr' ? 'Yapay Zeka Yansıması' : 'AI Reflection'}
                        </span>
                        <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(139,92,246,0.3), transparent)' }} />
                    </div>

                    <div className="space-y-4">
                        {paragraphs.map((para, i) => (
                            <motion.p
                                key={i}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.1 }}
                                className="text-sm leading-[1.9] font-light"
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
                </div>

                <div className="absolute bottom-4 right-7 text-5xl leading-none select-none pointer-events-none rotate-180"
                    style={{ color: 'rgba(139,92,246,0.06)', fontFamily: 'Georgia, serif' }}>
                    "
                </div>
            </motion.div>

            {/* Source insight pill */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-start gap-3 px-5 py-4 rounded-2xl"
                style={{
                    background: 'rgba(139,92,246,0.08)',
                    border: '1px solid rgba(139,92,246,0.2)',
                    borderLeft: '3px solid rgba(139,92,246,0.5)',
                }}
            >
                <span className="text-base mt-0.5">🌀</span>
                <p className="text-xs font-light leading-relaxed" style={{ color: 'rgba(196,181,253,0.7)' }}>
                    {language === 'tr'
                        ? 'Bu yansıma, geçmiş yazılarının ve duygusal örüntülerinin derin bir analizinden doğdu.'
                        : 'This reflection emerged from a deep analysis of your past writings and emotional patterns.'}
                </p>
            </motion.div>
        </motion.div>
    );
}

/* ══════════════════════
   MAIN — PerspectiveArchive
══════════════════════ */
export function PerspectiveArchive({ onBack }: PerspectiveArchiveProps) {
    const { t, language } = useLanguage();
    const allSessions = getAllSessions();
    const [selectedSession, setSelectedSession] = useState<Session | null>(null);

    const perspectiveSessions = allSessions
        .filter(s => s.aiPerspective)
        .sort((a, b) => b.date.localeCompare(a.date));

    if (selectedSession) {
        return <PerspectiveDetail session={selectedSession} onBack={() => setSelectedSession(null)} />;
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            {/* Header */}
            <div className="flex items-center justify-between">
                <motion.button
                    onClick={onBack}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    className="w-10 h-10 flex items-center justify-center rounded-full"
                    style={{
                        background: 'rgba(139,92,246,0.12)',
                        border: '1px solid rgba(139,92,246,0.25)',
                        boxShadow: '0 0 16px rgba(139,92,246,0.15)',
                    }}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M10 3L5 8L10 13" stroke="rgba(167,139,250,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </motion.button>

                <div className="text-center">
                    <h2 className="font-semibold" style={{ fontSize: '16px', color: 'rgba(226,232,240,0.95)', letterSpacing: '0.03em' }}>
                        {t.perspectiveArchive.title}
                    </h2>
                    <div className="flex items-center justify-center gap-1.5 mt-0.5">
                        <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.5), transparent)' }} />
                        <span style={{ fontSize: '7px', color: 'rgba(167,139,250,0.5)', letterSpacing: '0.1em' }}>✦</span>
                        <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.5), transparent)' }} />
                    </div>
                </div>
                <div className="w-10" />
            </div>

            {/* Cards / Empty */}
            {perspectiveSessions.length === 0 ? (
                <div
                    className="flex flex-col items-center justify-center py-16 px-6 rounded-3xl text-center"
                    style={{
                        background: 'rgba(30,20,60,0.5)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(139,92,246,0.2)',
                    }}
                >
                    <div
                        className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-4"
                        style={{
                            background: 'rgba(139,92,246,0.12)',
                            border: '1px solid rgba(139,92,246,0.25)',
                            boxShadow: '0 0 24px rgba(139,92,246,0.2)',
                            animation: 'float-orb 4s ease-in-out infinite',
                        }}
                    >
                        ✨
                    </div>
                    <p className="text-sm font-light leading-relaxed" style={{ color: 'rgba(148,163,184,0.7)', maxWidth: '220px' }}>
                        {t.perspectiveArchive.emptyState}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {perspectiveSessions.map((session, index) => {
                        const date = new Date(session.date + 'T12:00:00');
                        const formattedDate = date.toLocaleDateString(
                            language === 'tr' ? 'tr-TR' : 'en-US',
                            { month: 'long', day: 'numeric', year: 'numeric' }
                        );
                        const mood = session.mood ? (MOOD_META[session.mood] ?? null) : null;
                        const preview = (session.aiPerspective ?? '').slice(0, 120).trim();

                        return (
                            <motion.button
                                key={session.date}
                                onClick={() => setSelectedSession(session)}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full text-left group rounded-3xl"
                            >
                                <div
                                    className="relative overflow-hidden rounded-3xl px-5 py-5 transition-all duration-300"
                                    style={{
                                        background: 'rgba(25,15,50,0.7)',
                                        backdropFilter: 'blur(20px)',
                                        border: '1px solid rgba(139,92,246,0.2)',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                                    }}
                                >
                                    {/* Hover glow */}
                                    <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                                        style={{ boxShadow: 'inset 0 0 30px rgba(139,92,246,0.08)' }} />
                                    {/* Top shimmer line */}
                                    <div className="absolute top-0 left-4 right-4 h-px"
                                        style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.4), transparent)' }} />

                                    {/* Top row */}
                                    <div className="flex items-center justify-between mb-3">
                                        <p className="text-xs font-bold tracking-widest uppercase" style={{ color: 'rgba(167,139,250,0.7)' }}>
                                            {formattedDate}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            {mood && (
                                                <span
                                                    className="text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1"
                                                    style={{
                                                        background: `${mood.color}15`,
                                                        color: mood.color,
                                                        border: `1px solid ${mood.color}30`,
                                                    }}
                                                >
                                                    {mood.emoji}
                                                    <span style={{ fontSize: '10px' }}>{language === 'tr' ? mood.label_tr : mood.label_en}</span>
                                                </span>
                                            )}
                                            <span
                                                className="text-xs px-2.5 py-1 rounded-full font-semibold"
                                                style={{
                                                    background: 'rgba(139,92,246,0.15)',
                                                    color: 'rgba(196,181,253,0.8)',
                                                    border: '1px solid rgba(139,92,246,0.25)',
                                                }}
                                            >
                                                ✨ AI
                                            </span>
                                        </div>
                                    </div>

                                    {/* Preview text */}
                                    <p
                                        className="text-sm leading-relaxed font-light mb-3"
                                        style={{
                                            color: 'rgba(203,213,225,0.75)',
                                            fontFamily: 'Georgia, ui-serif, serif',
                                            fontStyle: 'italic',
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        "{preview}{(session.aiPerspective ?? '').length > 120 ? '…"' : '"'}"
                                    </p>

                                    {/* Read more */}
                                    <div className="flex items-center gap-1">
                                        <span className="text-xs font-semibold transition-all duration-200 group-hover:translate-x-0.5"
                                            style={{ color: 'rgba(167,139,250,0.5)' }}>
                                            {t.perspectiveArchive.readMore} →
                                        </span>
                                    </div>
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
            )}
        </motion.div>
    );
}
