import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { GardenEntry } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

interface DayDetailModalProps {
    entry: GardenEntry | undefined;
    day: number;
    dateStr: string;
    isToday: boolean;
    isNight: boolean;
    onClose: () => void;
}

/* ── Mood metadata (WriteArea MoodSelector + legacy 4) ── */
const MOOD_META: Record<string, { emoji: string; label_tr: string; label_en: string; color: string; bg: string; glow: string }> = {
    easy: { emoji: '😊', label_tr: 'Kolay', label_en: 'Easy', color: '#22c55e', bg: 'rgba(34,197,94,0.13)', glow: 'rgba(34,197,94,0.2)' },
    normal: { emoji: '😐', label_tr: 'Normal', label_en: 'Normal', color: '#64748b', bg: 'rgba(100,116,139,0.12)', glow: 'rgba(100,116,139,0.15)' },
    hard: { emoji: '😓', label_tr: 'Zor', label_en: 'Hard', color: '#f59e0b', bg: 'rgba(245,158,11,0.13)', glow: 'rgba(245,158,11,0.2)' },
    'very-hard': { emoji: '😰', label_tr: 'Çok Zor', label_en: 'Very Hard', color: '#ef4444', bg: 'rgba(239,68,68,0.13)', glow: 'rgba(239,68,68,0.2)' },
    happy: { emoji: '😄', label_tr: 'Mutlu', label_en: 'Happy', color: '#facc15', bg: 'rgba(250,204,21,0.13)', glow: 'rgba(250,204,21,0.2)' },
    calm: { emoji: '😌', label_tr: 'Sakin', label_en: 'Calm', color: '#06b6d4', bg: 'rgba(6,182,212,0.12)', glow: 'rgba(6,182,212,0.2)' },
    focused: { emoji: '🎯', label_tr: 'Odaklı', label_en: 'Focused', color: '#8b5cf6', bg: 'rgba(139,92,246,0.13)', glow: 'rgba(139,92,246,0.2)' },
    tired: { emoji: '😴', label_tr: 'Yorgun', label_en: 'Tired', color: '#94a3b8', bg: 'rgba(148,163,184,0.12)', glow: 'rgba(148,163,184,0.15)' },
    confused: { emoji: '😵', label_tr: 'Kafası Karışık', label_en: 'Confused', color: '#ec4899', bg: 'rgba(236,72,153,0.12)', glow: 'rgba(236,72,153,0.2)' },
    melancholic: { emoji: '😢', label_tr: 'Hüzünlü', label_en: 'Melancholic', color: '#6366f1', bg: 'rgba(99,102,241,0.13)', glow: 'rgba(99,102,241,0.2)' },
    anxious: { emoji: '😬', label_tr: 'Endişeli', label_en: 'Anxious', color: '#f97316', bg: 'rgba(249,115,22,0.13)', glow: 'rgba(249,115,22,0.2)' },
    productive: { emoji: '💪', label_tr: 'Üretken', label_en: 'Productive', color: '#10b981', bg: 'rgba(16,185,129,0.13)', glow: 'rgba(16,185,129,0.2)' },
    exhausted: { emoji: '😫', label_tr: 'Bitkin', label_en: 'Exhausted', color: '#64748b', bg: 'rgba(100,116,139,0.15)', glow: 'rgba(100,116,139,0.2)' },
    reluctant: { emoji: '😔', label_tr: 'İsteksiz', label_en: 'Reluctant', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)', glow: 'rgba(96,165,250,0.2)' },
    okay: { emoji: '🙂', label_tr: 'Fena Değil', label_en: 'Okay', color: '#84cc16', bg: 'rgba(132,204,22,0.12)', glow: 'rgba(132,204,22,0.2)' },
    good: { emoji: '😊', label_tr: 'İyi', label_en: 'Good', color: '#22c55e', bg: 'rgba(34,197,94,0.13)', glow: 'rgba(34,197,94,0.2)' },
    energetic: { emoji: '⚡', label_tr: 'Enerjik', label_en: 'Energetic', color: '#eab308', bg: 'rgba(234,179,8,0.13)', glow: 'rgba(234,179,8,0.2)' },
};

const DEFAULT_MOOD = { emoji: '🤔', label_tr: 'Bilinmiyor', label_en: 'Unknown', color: '#a0a0a0', bg: 'rgba(160,160,160,0.1)', glow: 'rgba(160,160,160,0.1)' };

const CRYSTAL_STAGES = ['◈', '🔮', '💎', '💫', '🪐'];
const STAGE_LABELS_TR = ['Tohumlanıyor', 'Oluşuyor', 'Büyüyor', 'Parlıyor', 'Tam Güç'];
const STAGE_LABELS_EN = ['Forming', 'Growing', 'Vibrating', 'Glowing', 'Full Power'];

function wordCount(text: string) {
    return text.trim().split(/\s+/).filter(Boolean).length;
}

/* ── Decorative star ── */
function MiniStar({ x, y, r, delay }: { x: number; y: number; r: number; delay: number }) {
    return (
        <div
            className="absolute rounded-full"
            style={{
                left: `${x}%`, top: `${y}%`,
                width: r, height: r,
                background: 'rgba(255,255,255,0.85)',
                animation: `star-twinkle ${2 + delay}s ${delay}s ease-in-out infinite`,
            }}
        />
    );
}

/* ══════════════════════════════════════════════
   MAIN MODAL
══════════════════════════════════════════════ */
export const DayDetailModal: React.FC<DayDetailModalProps> = ({
    entry, day, dateStr, isToday, isNight, onClose,
}) => {
    const { language } = useLanguage();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setVisible(true));
        
        // Lock body scroll and prevent jump
        const oldOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.scrollTo(0, 0);
        return () => { document.body.style.overflow = oldOverflow; };
    }, []);

    const handleClose = () => {
        setVisible(false);
        setTimeout(onClose, 280);
    };

    const formattedDate = new Date(dateStr + 'T00:00:00').toLocaleDateString(
        language === 'tr' ? 'tr-TR' : 'en-US',
        { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }
    );

    const hasContent = !!(entry?.content?.trim());
    const hasMood = !!(entry?.mood?.trim());
    const hasReflection = !!(entry?.ai_reflection?.trim());

    const mood = hasMood ? (MOOD_META[entry!.mood] ?? DEFAULT_MOOD) : DEFAULT_MOOD;
    const stage = entry ? Math.min(entry.growth_stage, 4) : -1;
    const wCount = hasContent ? wordCount(entry!.content) : 0;

    /* Header gradient keyed to mood or time */
    const headerGrad = entry && hasMood
        ? `linear-gradient(135deg, ${mood.color}33 0%, ${mood.color}0a 100%)`
        : isNight
            ? 'linear-gradient(135deg, #1e3a5f44, #0f1f3011)'
            : 'linear-gradient(135deg, #d4f0d044, #a8e0a811)';

    const modalContent = (
        <div
            className="fixed inset-0 z-[9999] flex items-end justify-center"
            style={{
                background: visible
                    ? (isNight ? 'rgba(5,10,5,0.75)' : 'rgba(0,0,0,0.4)')
                    : 'rgba(0,0,0,0)',
                backdropFilter: visible ? 'blur(8px)' : 'blur(0px)',
                transition: 'all 0.3s ease',
            }}
            onClick={handleClose}
        >
            {/* ── Sheet card ── */}
            <div
                className="relative w-full max-w-sm overflow-hidden"
                style={{
                    transform: visible ? 'translateY(0)' : 'translateY(80px)',
                    opacity: visible ? 1 : 0,
                    transition: 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    borderRadius: '24px 24px 0 0',
                    background: 'linear-gradient(170deg, #0a0618 0%, #0d0f28 100%)',
                    border: '1px solid rgba(124,58,237,0.12)',
                    boxShadow: '0 -20px 60px rgba(0,0,0,0.85), 0 0 0 1px rgba(167,139,250,0.06)',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* ── Top handle ── */}
                <div className="flex justify-center pt-3 pb-1">
                    <div style={{
                        width: 36, height: 4, borderRadius: 2,
                        background: 'rgba(167,139,250,0.2)',
                    }} />
                </div>

                {/* ── Mood / header banner ── */}
                <div
                    className="relative overflow-hidden px-5 pt-3 pb-5"
                    style={{ background: headerGrad }}
                >
                    {/* Night starfield decoration */}
                    {isNight && stage >= 0 && (
                        <div className="absolute inset-0 pointer-events-none">
                            {[
                                { x: 10, y: 20, r: 2, d: 0.3 }, { x: 30, y: 50, r: 1.5, d: 1.1 },
                                { x: 55, y: 15, r: 2, d: 0.7 }, { x: 75, y: 40, r: 1.5, d: 1.6 },
                                { x: 88, y: 22, r: 2, d: 0.9 }, { x: 42, y: 65, r: 1, d: 1.4 },
                            ].map((s, i) => <MiniStar key={i} x={s.x} y={s.y} r={s.r} delay={s.d} />)}
                        </div>
                    )}

                    <div className="flex items-start justify-between">
                        {/* Left: date + stage */}
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span style={{
                                    fontSize: '32px', fontWeight: 800,
                                    color: 'rgba(196,181,253,0.9)',
                                    lineHeight: 1,
                                }}>{day}</span>
                                {isToday && (
                                    <span style={{
                                        fontSize: '9px', fontWeight: 700,
                                        letterSpacing: '1.5px', textTransform: 'uppercase',
                                        color: '#fff',
                                        background: 'linear-gradient(90deg, #7c3aed, #a78bfa)',
                                        padding: '3px 9px', borderRadius: '10px',
                                        boxShadow: '0 2px 8px rgba(124,58,237,0.4)',
                                    }}>
                                        {language === 'tr' ? 'Bugün' : 'Today'}
                                    </span>
                                )}
                            </div>
                            <p style={{
                                fontSize: '12px',
                                color: 'rgba(167,139,250,0.7)',
                                fontWeight: 500,
                                fontFamily: '"SF Mono",monospace',
                                letterSpacing: '0.03em',
                            }}>{formattedDate}</p>
                        </div>

                        {/* Right: plant stage icon */}
                        <div className="flex flex-col items-center gap-1">
                            <div style={{ fontSize: '36px', lineHeight: 1, fontFamily: stage >= 0 && stage < 2 ? 'serif' : 'inherit' }}>
                                {stage >= 0 ? CRYSTAL_STAGES[stage] : '⬛'}
                            </div>
                            {stage >= 0 && (
                                <span style={{
                                    fontSize: '9px', fontWeight: 600,
                                    color: 'rgba(167,139,250,0.6)',
                                    letterSpacing: '0.5px',
                                    fontFamily: '"SF Mono",monospace',
                                }}>
                                    {language === 'tr' ? STAGE_LABELS_TR[stage] : STAGE_LABELS_EN[stage]}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Growth stage bar */}
                    {stage >= 0 && (
                        <div className="mt-3 flex gap-1">
                            {[0, 1, 2, 3, 4].map(s => (
                                <div key={s} style={{
                                    flex: 1, height: 4, borderRadius: 2,
                                    background: s <= stage
                                        ? (hasMood ? mood.color : '#7c3aed')
                                        : 'rgba(124,58,237,0.1)',
                                    transition: 'background 0.4s',
                                    boxShadow: s <= stage && s === stage ? `0 0 6px ${hasMood ? mood.color : '#7c3aed'}` : 'none',
                                }} />
                            ))}
                        </div>
                    )}
                </div>

                {/* ── Scrollable content ── */}
                <div className="overscroll-contain" style={{ maxHeight: 'min(55vh, 420px)', overflowY: 'auto', padding: '12px 20px 24px' }}>

                    {/* Mood badge */}
                    {hasMood && (
                        <div
                            className="flex items-center gap-3 px-4 py-3 rounded-2xl mb-3"
                            style={{
                                background: mood.bg,
                                border: `1px solid ${mood.color}30`,
                                boxShadow: `0 4px 16px ${mood.glow}`,
                            }}
                        >
                            <span style={{ fontSize: '26px' }}>{mood.emoji}</span>
                            <div>
                                <div style={{
                                    fontSize: '15px', fontWeight: 700,
                                    color: mood.color,
                                }}>
                                    {language === 'tr' ? mood.label_tr : mood.label_en}
                                </div>
                                <div style={{
                                    fontSize: '11px',
                                    color: isNight ? '#7a9a7a' : '#5a7a5a',
                                }}>
                                    {language === 'tr' ? 'Bugünkü ruh hali' : "Today's mood"}
                                </div>
                            </div>
                            {hasContent && (
                                <div className="ml-auto flex flex-col items-end">
                                    <span style={{
                                        fontSize: '18px', fontWeight: 800,
                                        color: isNight ? '#86efac' : '#15803d',
                                    }}>{wCount}</span>
                                    <span style={{
                                        fontSize: '9px',
                                        color: isNight ? '#5a8a6a' : '#4a7a4a',
                                    }}>{language === 'tr' ? 'kelime' : 'words'}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Journal entry */}
                    {hasContent && (
                        <div
                            className="rounded-2xl p-4 mb-3"
                            style={{
                                background: isNight
                                    ? 'rgba(30,60,35,0.3)'
                                    : 'rgba(255,255,255,0.8)',
                                border: `1px solid ${isNight ? 'rgba(80,140,80,0.15)' : 'rgba(180,220,180,0.5)'}`,
                                boxShadow: isNight
                                    ? '0 4px 20px rgba(0,0,0,0.3)'
                                    : '0 4px 20px rgba(0,60,0,0.06)',
                            }}
                        >
                            <div className="flex items-center gap-2 mb-2.5">
                                <span style={{ fontSize: '14px' }}>✍️</span>
                                <span style={{
                                    fontSize: '10px', fontWeight: 700,
                                    letterSpacing: '1.2px', textTransform: 'uppercase',
                                    color: isNight ? '#6aaa8a' : '#4a8a5a',
                                }}>
                                    {language === 'tr' ? 'Günlük' : 'Journal'}
                                </span>
                                <div style={{
                                    flex: 1, height: '1px',
                                    background: isNight ? 'rgba(100,160,100,0.15)' : 'rgba(0,0,0,0.06)',
                                }} />
                            </div>
                            <p style={{
                                fontSize: '14.5px', lineHeight: 1.75,
                                color: isNight ? '#d4f0dc' : '#1a3a22',
                                fontFamily: 'Georgia, ui-serif, serif',
                                whiteSpace: 'pre-wrap',
                            }}>
                                {entry!.content}
                            </p>
                        </div>
                    )}

                    {/* AI Reflection */}
                    {hasReflection && (
                        <div
                            className="rounded-2xl p-4 mb-3 relative overflow-hidden"
                            style={{
                                background: isNight
                                    ? 'linear-gradient(135deg, rgba(30,40,80,0.5), rgba(20,30,60,0.35))'
                                    : 'linear-gradient(135deg, rgba(238,242,255,0.9), rgba(224,231,255,0.7))',
                                border: `1px solid ${isNight ? 'rgba(130,100,220,0.2)' : 'rgba(130,100,220,0.15)'}`,
                                boxShadow: isNight
                                    ? '0 4px 20px rgba(60,30,120,0.3)'
                                    : '0 4px 20px rgba(100,80,200,0.08)',
                            }}
                        >
                            {/* Ambient orb behind AI text */}
                            <div style={{
                                position: 'absolute', right: -16, top: -16,
                                width: 80, height: 80, borderRadius: '50%',
                                background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)',
                                pointerEvents: 'none',
                            }} />
                            <div className="flex items-center gap-2 mb-2.5">
                                <span style={{ fontSize: '14px' }}>✨</span>
                                <span style={{
                                    fontSize: '10px', fontWeight: 700,
                                    letterSpacing: '1.2px', textTransform: 'uppercase',
                                    color: isNight ? '#a78bfa' : '#7c3aed',
                                }}>
                                    {language === 'tr' ? 'Yapay Zeka Yansıması' : 'AI Reflection'}
                                </span>
                                <div style={{
                                    flex: 1, height: '1px',
                                    background: isNight ? 'rgba(139,92,246,0.2)' : 'rgba(139,92,246,0.12)',
                                }} />
                            </div>
                            <p style={{
                                fontSize: '14px', lineHeight: 1.75,
                                color: isNight ? '#e0d4ff' : '#3b1f8c',
                                fontStyle: 'italic',
                                fontFamily: 'Georgia, ui-serif, serif',
                                position: 'relative', zIndex: 1,
                            }}>
                                "{entry!.ai_reflection}"
                            </p>
                        </div>
                    )}

                    {/* Empty state — no entry */}
                    {!entry && (
                        <div className="text-center py-10">
                            <div style={{ fontSize: '52px', marginBottom: '10px', fontFamily: 'serif' }}>⬛</div>
                            <p style={{
                                fontSize: '16px', fontWeight: 600,
                                color: 'rgba(167,139,250,0.8)',
                                marginBottom: '6px',
                            }}>
                                {language === 'tr' ? 'Bu gün için kristal yok' : 'No crystal for this day'}
                            </p>
                            <p style={{
                                fontSize: '13px',
                                color: 'rgba(148,163,184,0.6)',
                                fontStyle: 'italic',
                            }}>
                                {language === 'tr'
                                    ? 'Bu günde evrene dair bir iz bırakmadın.'
                                    : "You left no trace in the universe this day."}
                            </p>
                            {isToday && (
                                <p style={{
                                    fontSize: '12px', marginTop: '10px',
                                    color: '#a78bfa',
                                    fontWeight: 600,
                                }}>
                                    {language === 'tr' ? '◈ Bugün bir kristal oluştur!' : '◈ Form a crystal today!'}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Entry but no content/mood */}
                    {entry && !hasContent && !hasMood && (
                        <div className="text-center py-8">
                            <div style={{ fontSize: '36px', marginBottom: '8px' }}>🌙</div>
                            <p style={{
                                fontSize: '13px', fontStyle: 'italic',
                                color: 'rgba(148,163,184,0.6)',
                            }}>
                                {language === 'tr' ? 'Sessiz bir gündü…' : 'A quiet day in the cosmos…'}
                            </p>
                        </div>
                    )}
                </div>

                {/* ── Bottom close strip (safe area for home indicator) ── */}
                <div
                    className="flex items-center justify-center py-3 cursor-pointer select-none"
                    style={{
                        background: isNight ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
                        borderTop: `1px solid ${isNight ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'}`,
                        paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
                    }}
                    onClick={handleClose}
                >
                    <span style={{
                        fontSize: '12px', fontWeight: 500, letterSpacing: '0.5px',
                        color: 'rgba(148,163,184,0.5)',
                    }}>
                        {language === 'tr' ? 'Kapat' : 'Close'}
                    </span>
                </div>
            </div>
        </div>
    );

    if (typeof document === 'undefined') return null;
    return createPortal(modalContent, document.body);
};
