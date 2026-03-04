import { useState } from 'react';
import { getWeeklyReports } from '../services/storage';
import type { WeeklyReport } from '../services/storage';
import { useLanguage } from '../contexts/LanguageContext';

interface WeeklyReportArchiveProps {
    onBack: () => void;
    // We keep this for backward compatibility if App.tsx uses it,
    // though we handle detail view internally now.
    onSelectReport?: (report: WeeklyReport) => void;
}

/* ── Colors matching the Garden moods ── */
const getMoodColor = (mood: string) => {
    switch (mood) {
        case 'easy': return '#34d399'; // Emerald 400
        case 'normal': return '#60a5fa'; // Blue 400
        case 'hard': return '#fbbf24'; // Amber 400
        case 'very-hard': return '#fb7185'; // Rose 400
        default: return '#a8a29e'; // Stone 400
    }
};

/* ══════════════════════════════════════
   DETAIL SCREEN
══════════════════════════════════════ */
function WeeklyReportDetail({ report, onBack }: { report: WeeklyReport; onBack: () => void }) {
    const { t, language } = useLanguage();

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long' });
    };

    return (
        <div className="space-y-6 animate-enter fade-in">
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
                    <span
                        className="text-[10px] font-bold tracking-widest uppercase mb-1 block"
                        style={{ color: 'rgba(124,58,237,0.6)' }}
                    >
                        {t.weeklyReport.weekOf}
                    </span>
                    <h2
                        className="font-semibold"
                        style={{ fontSize: '15px', color: 'var(--text-primary)', letterSpacing: '0.02em' }}
                    >
                        {formatDate(report.weekStart)} - {formatDate(report.weekEnd)}
                    </h2>
                </div>

                <div className="w-10" />
            </div>

            {/* ── Main content card ── */}
            <div
                className="relative overflow-hidden rounded-3xl"
                style={{
                    background: 'rgba(255,255,255,0.68)',
                    backdropFilter: 'blur(18px)',
                    border: '1px solid rgba(255,255,255,0.72)',
                    boxShadow: '0 8px 40px rgba(124,58,237,0.06), 0 2px 12px rgba(0,0,0,0.04)',
                }}
            >
                {/* Background ambient light */}
                <div
                    className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)' }}
                />

                <div className="px-6 pt-8 pb-10 relative z-10 space-y-10">

                    {/* Ring Chart / Summary */}
                    <div className="flex flex-col items-center">
                        <div className="w-40 h-40 relative">
                            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90 drop-shadow-sm">
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="rgba(255,255,255,0.4)" strokeWidth="10" />
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="#34d399" strokeWidth="12" strokeDasharray="140 263.8" />
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="#60a5fa" strokeWidth="12" strokeDasharray="60 263.8" strokeDashoffset="-140" />
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="#fbbf24" strokeWidth="12" strokeDasharray="40 263.8" strokeDashoffset="-200" />
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="#fb7185" strokeWidth="12" strokeDasharray="23.8 263.8" strokeDashoffset="-240" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-3xl font-light" style={{ color: 'var(--text-primary)' }}>{report.totalDays}</span>
                                <span className="text-[9px] uppercase tracking-widest mt-1" style={{ color: 'var(--text-tertiary)' }}>{t.common.daysRecorded}</span>
                            </div>
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-6">
                            {(['easy', 'normal', 'hard', 'very-hard'] as const).map(mood => (
                                <div key={mood} className="flex items-center gap-1.5">
                                    <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ background: getMoodColor(mood) }} />
                                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{t.garden.moodLabels[mood]}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="w-full h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.06), transparent)' }} />

                    {/* Overall Pattern */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <span className="text-sm">🌊</span>
                            <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color: 'var(--text-tertiary)' }}>
                                {t.weeklyReport.overallPattern}
                            </span>
                        </div>
                        <ul className="space-y-3">
                            {report.overallPattern.map((item, index) => (
                                <li key={index} className="text-sm leading-[1.8] font-light italic" style={{ color: 'var(--text-secondary)', fontFamily: 'Georgia, ui-serif, serif' }}>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Strengths */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <span className="text-sm">🌟</span>
                            <span className="text-[11px] font-bold tracking-widest uppercase text-amber-500/80">
                                {t.weeklyReport.strengths}
                            </span>
                        </div>
                        <ul className="space-y-3">
                            {report.strengths.map((item, index) => (
                                <li key={index} className="text-sm leading-[1.8] font-light pl-4 border-l-2 border-amber-200" style={{ color: 'var(--text-secondary)', fontFamily: 'Georgia, ui-serif, serif' }}>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Insight */}
                    {report.insight.length > 0 && (
                        <section className="space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="text-sm">💡</span>
                                <span className="text-[11px] font-bold tracking-widest uppercase text-blue-500/80">
                                    {t.weeklyReport.insight}
                                </span>
                            </div>
                            <ul className="space-y-3">
                                {report.insight.map((item, index) => (
                                    <li key={index} className="text-sm leading-[1.8] font-light pl-4 border-l-2 border-blue-200" style={{ color: 'var(--text-secondary)', fontFamily: 'Georgia, ui-serif, serif' }}>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Unattended */}
                    {report.unattended.length > 0 && (
                        <section className="space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="text-sm">🌱</span>
                                <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color: 'var(--text-tertiary)' }}>
                                    {t.weeklyReport.unattended}
                                </span>
                            </div>
                            <ul className="space-y-3">
                                {report.unattended.map((item, index) => (
                                    <li key={index} className="text-sm leading-[1.8] font-light pl-4 border-l-2" style={{ color: 'var(--text-secondary)', borderLeftColor: 'rgba(0,0,0,0.1)', fontFamily: 'Georgia, ui-serif, serif' }}>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Guidance */}
                    {report.guidance.length > 0 && (
                        <section className="space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="text-sm">🧭</span>
                                <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color: 'var(--text-tertiary)' }}>
                                    {t.weeklyReport.guidance}
                                </span>
                            </div>
                            <ul className="space-y-3">
                                {report.guidance.map((item, index) => (
                                    <li key={index} className="text-sm leading-[1.8] font-light pl-4 border-l-2" style={{ color: 'var(--text-secondary)', borderLeftColor: 'rgba(0,0,0,0.1)', fontFamily: 'Georgia, ui-serif, serif' }}>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Correlations (Premium) */}
                    {report.correlations && report.correlations.length > 0 && (
                        <section className="space-y-4 pt-4">
                            <div className="flex items-center gap-2">
                                <span className="text-sm">🔮</span>
                                <span className="text-[11px] font-bold tracking-widest uppercase text-emerald-600/80">
                                    {language === 'tr' ? 'Duygu - Kelime Bağıntıları' : 'Mood - Word Correlations'}
                                </span>
                            </div>
                            <div className="grid gap-3">
                                {report.correlations.map((corr, index) => (
                                    <div key={index} className="flex flex-col p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.6)' }}>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium px-2 py-0.5 rounded-md text-xs shadow-sm inline-block" style={{ background: 'rgba(255,255,255,0.8)', color: 'var(--text-primary)' }}>
                                                "{corr.word}"
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: getMoodColor(corr.mood) }} />
                                                <span className="text-[10px] uppercase font-bold tracking-widest" style={{ color: 'var(--text-tertiary)' }}>
                                                    {t.garden.moodLabels[corr.mood as keyof typeof t.garden.moodLabels] || corr.mood}
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-sm leading-relaxed font-light mt-1" style={{ color: 'var(--text-secondary)', fontFamily: 'Georgia, ui-serif, serif' }}>
                                            {corr.insight}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                </div>
            </div>
        </div>
    );
}

/* ══════════════════════════════════════
   ARCHIVE LIST
══════════════════════════════════════ */
export function WeeklyReportArchive({ onBack, onSelectReport }: WeeklyReportArchiveProps) {
    const { t, language } = useLanguage();
    const allReports = getWeeklyReports();
    // Use an internal state for selected report to render detail inline
    const [selectedDetail, setSelectedDetail] = useState<WeeklyReport | null>(null);

    // If detail is open, show it
    if (selectedDetail) {
        return <WeeklyReportDetail report={selectedDetail} onBack={() => setSelectedDetail(null)} />;
    }

    // Filter reports by current language & sort
    const reports = allReports.filter(r => r.language === language);
    const sortedReports = reports.sort((a, b) => b.weekStart.localeCompare(a.weekStart));

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    };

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
                        {t.weeklyReport.archiveTitle}
                    </h2>
                    <div className="flex items-center justify-center gap-1.5 mt-0.5">
                        <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(52,211,153,0.4), transparent)' }} />
                        <span style={{ fontSize: '7px', color: 'rgba(52,211,153,0.5)', letterSpacing: '0.1em' }}>♦</span>
                        <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(52,211,153,0.4), transparent)' }} />
                    </div>
                </div>

                <div className="w-10" />
            </div>

            {/* ── Cards / Empty ── */}
            {sortedReports.length === 0 ? (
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
                            background: 'rgba(52,211,153,0.08)',
                            border: '1.5px solid rgba(52,211,153,0.14)',
                        }}
                    >
                        📊
                    </div>
                    <p className="text-sm font-light leading-relaxed" style={{ color: 'var(--text-tertiary)', maxWidth: '220px' }}>
                        {t.weeklyReport.noReports}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {sortedReports.map((report, index) => (
                        <button
                            key={report.id}
                            onClick={() => {
                                // Prefer internal detail state, fallback to external routing
                                if (onSelectReport) {
                                    onSelectReport(report);
                                } else {
                                    setSelectedDetail(report);
                                }
                            }}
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
                                {/* Top row */}
                                <div className="flex items-center justify-between mb-3">
                                    <p
                                        className="text-xs font-bold tracking-widest uppercase"
                                        style={{ color: 'rgba(52,211,153,0.7)' }}
                                    >
                                        {formatDate(report.weekStart)}
                                    </p>
                                    <span
                                        className="text-[10px] font-semibold px-2.5 py-1 rounded-full text-emerald-700/70 uppercase tracking-widest"
                                        style={{ background: 'rgba(52,211,153,0.12)' }}
                                    >
                                        {report.totalDays} {t.common.daysRecorded}
                                    </span>
                                </div>

                                {/* Preview text */}
                                <p
                                    className="text-sm leading-relaxed font-light"
                                    style={{
                                        color: 'var(--text-secondary)',
                                        fontFamily: 'Georgia, ui-serif, serif',
                                        fontStyle: 'italic',
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden',
                                    }}
                                >
                                    "{report.overallPattern[0]}"
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
