import { useState, useEffect } from 'react';
import { getAllSessions } from '../services/storage';
import type { Session } from '../services/storage';
import { useLanguage } from '../contexts/LanguageContext';

interface PerspectiveArchiveProps {
    onBack: () => void;
    onSelectDay?: (session: Session) => void;
}

/* ── Mood metadata ── */
const MOOD_META: Record<string, { emoji: string; label_tr: string; label_en: string; color: string }> = {
    exhausted: { emoji: '😫', label_tr: 'Bitkin', label_en: 'Exhausted', color: '#64748b' },
    anxious: { emoji: '😬', label_tr: 'Endişeli', label_en: 'Anxious', color: '#f97316' },
    reluctant: { emoji: '😔', label_tr: 'İsteksiz', label_en: 'Reluctant', color: '#60a5fa' },
    calm: { emoji: '😌', label_tr: 'Sakin', label_en: 'Calm', color: '#06b6d4' },
    okay: { emoji: '🙂', label_tr: 'İdare Eder', label_en: 'Okay', color: '#84cc16' },
    good: { emoji: '😊', label_tr: 'İyi', label_en: 'Good', color: '#22c55e' },
    energetic: { emoji: '⚡', label_tr: 'Enerjik', label_en: 'Energetic', color: '#eab308' },
    easy: { emoji: '😊', label_tr: 'Kolay', label_en: 'Easy', color: '#22c55e' },
    normal: { emoji: '😐', label_tr: 'Normal', label_en: 'Normal', color: '#94a3b8' },
    hard: { emoji: '😓', label_tr: 'Zor', label_en: 'Hard', color: '#f59e0b' },
    'very-hard': { emoji: '😰', label_tr: 'Çok Zor', label_en: 'Very Hard', color: '#ef4444' },
};

/* ── Detail screen ── */
function PerspectiveDetail({
    session,
    onBack,
}: {
    session: Session;
    onBack: () => void;
}) {
    const { language } = useLanguage();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setVisible(true));
    }, []);

    const mood = session.mood ? (MOOD_META[session.mood] ?? null) : null;

    const date = new Date(session.date + 'T12:00:00');
    const formattedDate = date.toLocaleDateString(
        language === 'tr' ? 'tr-TR' : 'en-US',
        { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }
    );

    // Split AI perspective into paragraphs
    const paragraphs = (session.aiPerspective ?? '')
        .split(/\n+/)
        .filter(p => p.trim().length > 0);

    return (
        <div
            className="space-y-5"
            style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(16px)',
                transition: 'all 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
        >
            {/* ── Header ── */}
            <div className="flex items-center justify-between">
                <button
                    onClick={onBack}
                    className="w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90"
                    style={{
                        background: 'rgba(255,255,255,0.55)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.65)',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                    }}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M10 3L5 8L10 13" stroke="var(--text-tertiary)" strokeWidth="1.8"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>

                {/* Date pill */}
                <span
                    className="text-xs font-semibold tracking-widest uppercase px-3 py-1.5 rounded-full"
                    style={{
                        background: 'rgba(139,92,246,0.09)',
                        color: 'rgba(124,58,237,0.7)',
                        border: '1px solid rgba(139,92,246,0.15)',
                    }}
                >
                    {formattedDate}
                </span>

                <div className="w-10" />
            </div>

            {/* ── Mood row (if present) ── */}
            {mood && (
                <div
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                    style={{
                        background: `${mood.color}12`,
                        border: `1px solid ${mood.color}25`,
                    }}
                >
                    <span className="text-2xl">{mood.emoji}</span>
                    <span className="text-sm font-medium" style={{ color: mood.color }}>
                        {language === 'tr' ? mood.label_tr : mood.label_en}
                    </span>
                </div>
            )}

            {/* ── Writing from that day (if any) ── */}
            {session.hasWriting && session.writingText && (
                <div
                    className="rounded-2xl p-5"
                    style={{
                        background: 'rgba(255,255,255,0.55)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255,255,255,0.65)',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                    }}
                >
                    <div className="flex items-center gap-2 mb-3">
                        <span className="text-sm">✍️</span>
                        <span
                            className="text-xs font-semibold tracking-widest uppercase"
                            style={{ color: 'var(--text-tertiary)' }}
                        >
                            {language === 'tr' ? 'Günlük' : 'Journal'}
                        </span>
                        <div className="flex-1 h-px" style={{ background: 'rgba(0,0,0,0.06)' }} />
                    </div>
                    <p
                        className="text-sm leading-relaxed font-light"
                        style={{ color: 'var(--text-primary)', fontFamily: 'Georgia, ui-serif, serif' }}
                    >
                        {session.writingText}
                    </p>
                </div>
            )}

            {/* ── AI Reflection ── */}
            <div
                className="relative overflow-hidden rounded-3xl"
                style={{
                    background: 'rgba(255,255,255,0.68)',
                    backdropFilter: 'blur(18px)',
                    border: '1px solid rgba(255,255,255,0.72)',
                    boxShadow: '0 8px 40px rgba(124,58,237,0.08), 0 2px 12px rgba(0,0,0,0.05)',
                }}
            >
                {/* Purple top accent bar */}
                <div
                    className="h-1 w-full"
                    style={{ background: 'linear-gradient(90deg, #7c3aed, #a855f7, #c084fc)' }}
                />

                {/* Background orb */}
                <div
                    className="absolute -top-10 -right-10 w-36 h-36 rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.09) 0%, transparent 70%)' }}
                />

                {/* Opening quote */}
                <div
                    className="absolute top-6 left-6 text-7xl leading-none select-none pointer-events-none"
                    style={{ color: 'rgba(139,92,246,0.07)', fontFamily: 'Georgia, serif' }}
                >
                    "
                </div>

                <div className="px-7 py-7 relative z-10">
                    {/* Section label */}
                    <div className="flex items-center gap-2 mb-5">
                        <span className="text-base">✨</span>
                        <span
                            className="text-xs font-bold tracking-[0.18em] uppercase"
                            style={{ color: 'rgba(124,58,237,0.6)' }}
                        >
                            {language === 'tr' ? 'Yapay Zeka Yansıması' : 'AI Reflection'}
                        </span>
                        <div
                            className="flex-1 h-px"
                            style={{ background: 'linear-gradient(90deg, rgba(139,92,246,0.2), transparent)' }}
                        />
                    </div>

                    {/* Paragraphs */}
                    <div className="space-y-4">
                        {paragraphs.map((para, i) => (
                            <p
                                key={i}
                                className="text-sm leading-[1.9] font-light"
                                style={{
                                    color: 'var(--text-primary)',
                                    fontFamily: 'Georgia, ui-serif, serif',
                                    fontStyle: 'italic',
                                    opacity: visible ? 1 : 0,
                                    transform: visible ? 'translateY(0)' : 'translateY(6px)',
                                    transition: `opacity 500ms ${250 + i * 100}ms ease, transform 500ms ${250 + i * 100}ms ease`,
                                }}
                            >
                                {para}
                            </p>
                        ))}
                    </div>
                </div>

                {/* Closing quote */}
                <div
                    className="absolute bottom-4 right-7 text-5xl leading-none select-none pointer-events-none rotate-180"
                    style={{ color: 'rgba(139,92,246,0.07)', fontFamily: 'Georgia, serif' }}
                >
                    "
                </div>
            </div>

            {/* ── Source insight pill ── */}
            <div
                className="flex items-start gap-3 px-5 py-4 rounded-2xl"
                style={{
                    background: 'linear-gradient(135deg, rgba(224,231,255,0.45), rgba(237,233,254,0.35))',
                    border: '1px solid rgba(167,139,250,0.18)',
                    borderLeft: '3px solid rgba(139,92,246,0.4)',
                }}
            >
                <span className="text-base mt-0.5">🌀</span>
                <p className="text-xs font-light leading-relaxed" style={{ color: 'rgba(109,40,217,0.75)' }}>
                    {language === 'tr'
                        ? 'Bu yansıma, geçmiş yazılarının ve duygusal örüntülerinin derin bir analizinden doğdu.'
                        : 'This reflection emerged from a deep analysis of your past writings and emotional patterns.'}
                </p>
            </div>
        </div>
    );
}

/* ══════════════════════════════════════
   MAIN — PerspectiveArchive
══════════════════════════════════════ */
export function PerspectiveArchive({ onBack }: PerspectiveArchiveProps) {
    const { t, language } = useLanguage();
    const allSessions = getAllSessions();
    const [selectedSession, setSelectedSession] = useState<Session | null>(null);

    const perspectiveSessions = allSessions
        .filter(s => s.aiPerspective)
        .sort((a, b) => b.date.localeCompare(a.date));

    // — Detail view —
    if (selectedSession) {
        return (
            <PerspectiveDetail
                session={selectedSession}
                onBack={() => setSelectedSession(null)}
            />
        );
    }

    // — List view —
    return (
        <div className="space-y-6 animate-enter">

            {/* ── Header ── */}
            <div className="flex items-center justify-between">
                <button
                    onClick={onBack}
                    className="w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90"
                    style={{
                        background: 'rgba(255,255,255,0.55)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.65)',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                    }}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M10 3L5 8L10 13" stroke="var(--text-tertiary)" strokeWidth="1.8"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>

                <div className="text-center">
                    <h2
                        className="font-semibold"
                        style={{ fontSize: '16px', color: 'var(--text-primary)', letterSpacing: '0.03em' }}
                    >
                        {t.perspectiveArchive.title}
                    </h2>
                    <div className="flex items-center justify-center gap-1.5 mt-0.5">
                        <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.3), transparent)' }} />
                        <span style={{ fontSize: '7px', color: 'rgba(139,92,246,0.4)', letterSpacing: '0.1em' }}>✦</span>
                        <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.3), transparent)' }} />
                    </div>
                </div>

                <div className="w-10" />
            </div>

            {/* ── Cards / Empty ── */}
            {perspectiveSessions.length === 0 ? (
                <div
                    className="flex flex-col items-center justify-center py-16 px-6 rounded-3xl text-center"
                    style={{
                        background: 'rgba(255,255,255,0.5)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255,255,255,0.6)',
                    }}
                >
                    <div
                        className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-4"
                        style={{
                            background: 'rgba(139,92,246,0.08)',
                            border: '1.5px solid rgba(139,92,246,0.14)',
                            animation: 'float-orb 4s ease-in-out infinite',
                        }}
                    >
                        ✨
                    </div>
                    <p className="text-sm font-light leading-relaxed" style={{ color: 'var(--text-tertiary)', maxWidth: '220px' }}>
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
                            <button
                                key={session.date}
                                onClick={() => setSelectedSession(session)}
                                className="w-full text-left group transition-all duration-250 hover:scale-[1.01] active:scale-[0.99] rounded-3xl"
                                style={{
                                    animationDelay: `${index * 70}ms`,
                                }}
                            >
                                <div
                                    className="relative overflow-hidden rounded-3xl px-5 py-5 transition-all duration-250 group-hover:shadow-md"
                                    style={{
                                        background: 'rgba(255,255,255,0.62)',
                                        backdropFilter: 'blur(14px)',
                                        border: '1px solid rgba(255,255,255,0.72)',
                                        boxShadow: '0 2px 16px rgba(0,0,0,0.04)',
                                    }}
                                >
                                    {/* Subtle orb */}
                                    <div
                                        className="absolute -top-6 -right-6 w-20 h-20 rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)' }}
                                    />

                                    {/* Top row */}
                                    <div className="flex items-center justify-between mb-3">
                                        <p
                                            className="text-xs font-bold tracking-widest uppercase"
                                            style={{ color: 'rgba(124,58,237,0.55)' }}
                                        >
                                            {formattedDate}
                                        </p>

                                        <div className="flex items-center gap-2">
                                            {mood && (
                                                <span
                                                    className="text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1"
                                                    style={{
                                                        background: `${mood.color}12`,
                                                        color: mood.color,
                                                        border: `1px solid ${mood.color}22`,
                                                    }}
                                                >
                                                    {mood.emoji}
                                                    <span style={{ fontSize: '10px' }}>
                                                        {language === 'tr' ? mood.label_tr : mood.label_en}
                                                    </span>
                                                </span>
                                            )}
                                            <span
                                                className="text-xs px-2.5 py-1 rounded-full font-semibold"
                                                style={{
                                                    background: 'rgba(139,92,246,0.09)',
                                                    color: 'rgba(124,58,237,0.65)',
                                                    border: '1px solid rgba(139,92,246,0.14)',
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
                                            color: 'var(--text-secondary)',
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
                                        <span
                                            className="text-xs font-semibold transition-all duration-200 group-hover:translate-x-0.5"
                                            style={{ color: 'rgba(124,58,237,0.5)' }}
                                        >
                                            {t.perspectiveArchive.readMore}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
