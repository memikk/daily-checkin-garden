import { useState } from 'react';
import { motion } from 'framer-motion';
import { getWeeklyReports } from '../services/storage';
import type { WeeklyReport } from '../services/storage';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowLeft2 } from 'iconsax-react';

interface WeeklyReportArchiveProps {
    onBack: () => void;
    onSelectReport?: (report: WeeklyReport) => void;
}

const getMoodColor = (mood: string) => {
    switch (mood) {
        case 'easy': return { color: '#34d399', glow: 'rgba(52,211,153,0.3)' };
        case 'normal': return { color: '#60a5fa', glow: 'rgba(96,165,250,0.3)' };
        case 'hard': return { color: '#fbbf24', glow: 'rgba(251,191,36,0.3)' };
        case 'very-hard': return { color: '#fb7185', glow: 'rgba(251,113,133,0.3)' };
        default: return { color: '#94a3b8', glow: 'rgba(148,163,184,0.2)' };
    }
};

/* ══════════════════════
   DETAIL SCREEN
══════════════════════ */
function WeeklyReportDetail({ report, onBack }: { report: WeeklyReport; onBack: () => void }) {
    const { t, language } = useLanguage();

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long' });
    };

    const Section = ({ icon, label, items, color }: { icon: string; label: string; items: string[]; color?: string }) => (
        <section className="space-y-3">
            <div className="flex items-center gap-2">
                <span className="text-sm">{icon}</span>
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ color: color ?? 'rgba(148,163,184,0.5)' }}>
                    {label}
                </span>
                <div className="flex-1 h-px" style={{ background: color ? `linear-gradient(90deg, ${color}40, transparent)` : 'rgba(148,163,184,0.1)' }} />
            </div>
            <ul className="space-y-2">
                {items.map((item, i) => (
                    <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + i * 0.05 }}
                        className="text-sm leading-[1.85] font-light pl-4"
                        style={{
                            color: 'rgba(203,213,225,0.85)',
                            fontFamily: 'Georgia, ui-serif, serif',
                            fontStyle: 'italic',
                            borderLeft: `2px solid ${color ?? 'rgba(148,163,184,0.2)'}`,
                        }}
                    >
                        {item}
                    </motion.li>
                ))}
            </ul>
        </section>
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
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
                        background: 'rgba(52,211,153,0.1)',
                        border: '1px solid rgba(52,211,153,0.25)',
                        boxShadow: '0 0 16px rgba(52,211,153,0.1)',
                    }}
                >
                    <ArrowLeft2 size={18} color="rgba(52,211,153,0.9)" variant="Linear" />
                </motion.button>

                <div className="text-center">
                    <span className="text-[9px] font-bold tracking-[0.2em] uppercase block mb-0.5" style={{ color: 'rgba(52,211,153,0.5)' }}>
                        {t.weeklyReport.weekOf}
                    </span>
                    <h2 className="font-semibold" style={{ fontSize: '14px', color: 'rgba(226,232,240,0.95)', letterSpacing: '0.02em' }}>
                        {formatDate(report.weekStart)} — {formatDate(report.weekEnd)}
                    </h2>
                </div>
                <div className="w-10" />
            </div>

            {/* Main content card */}
            <div
                className="relative overflow-hidden rounded-3xl"
                style={{
                    background: 'linear-gradient(135deg, rgba(25,15,50,0.85) 0%, rgba(10,20,40,0.9) 100%)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(52,211,153,0.2)',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.4), 0 0 30px rgba(52,211,153,0.07), inset 0 1px 0 rgba(255,255,255,0.04)',
                }}
            >
                {/* Top accent line */}
                <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, #34d399, #06b6d4, #7c3aed)' }} />
                {/* Background orb */}
                <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.06) 0%, transparent 70%)' }} />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)' }} />

                <div className="px-6 pt-8 pb-10 relative z-10 space-y-8">
                    {/* Ring Chart */}
                    <div className="flex flex-col items-center">
                        <div className="w-40 h-40 relative">
                            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="rgba(255,255,255,0.04)" strokeWidth="10" />
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="#34d399" strokeWidth="12" strokeDasharray="140 263.8" filter="url(#glow-green)" />
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="#60a5fa" strokeWidth="12" strokeDasharray="60 263.8" strokeDashoffset="-140" />
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="#fbbf24" strokeWidth="12" strokeDasharray="40 263.8" strokeDashoffset="-200" />
                                <circle cx="50" cy="50" r="42" fill="transparent" stroke="#fb7185" strokeWidth="12" strokeDasharray="23.8 263.8" strokeDashoffset="-240" />
                                <defs>
                                    <filter id="glow-green"><feGaussianBlur stdDeviation="2" result="coloredBlur" /><feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
                                </defs>
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-3xl font-light" style={{ color: 'rgba(226,232,240,0.95)' }}>{report.totalDays}</span>
                                <span className="text-[9px] uppercase tracking-widest mt-1" style={{ color: 'rgba(148,163,184,0.5)' }}>{t.common.daysRecorded}</span>
                            </div>
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-6">
                            {(['easy', 'normal', 'hard', 'very-hard'] as const).map(mood => {
                                const mc = getMoodColor(mood);
                                return (
                                    <div key={mood} className="flex items-center gap-1.5">
                                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: mc.color, boxShadow: `0 0 6px ${mc.glow}` }} />
                                        <span style={{ fontSize: '11px', color: 'rgba(148,163,184,0.65)' }}>{t.universe.moodLabels[mood]}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="w-full h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(52,211,153,0.15), transparent)' }} />

                    {/* Sections */}
                    <Section icon="🌊" label={t.weeklyReport.overallPattern} items={report.overallPattern} color="rgba(96,165,250,0.6)" />
                    <Section icon="🌟" label={t.weeklyReport.strengths} items={report.strengths} color="rgba(251,191,36,0.6)" />
                    {report.insight.length > 0 && <Section icon="💡" label={t.weeklyReport.insight} items={report.insight} color="rgba(96,165,250,0.6)" />}
                    {report.unattended.length > 0 && <Section icon="🌱" label={t.weeklyReport.unattended} items={report.unattended} />}
                    {report.guidance.length > 0 && <Section icon="🧭" label={t.weeklyReport.guidance} items={report.guidance} />}

                    {/* Correlations */}
                    {report.correlations && report.correlations.length > 0 && (
                        <section className="space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="text-sm">🔮</span>
                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ color: 'rgba(52,211,153,0.6)' }}>
                                    {language === 'tr' ? 'Duygu - Kelime Bağıntıları' : 'Mood – Word Correlations'}
                                </span>
                            </div>
                            <div className="grid gap-3">
                                {report.correlations.map((corr, index) => {
                                    const mc = getMoodColor(corr.mood);
                                    return (
                                        <div key={index} className="flex flex-col p-4 rounded-2xl"
                                            style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${mc.color}20` }}>
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="font-medium px-2.5 py-0.5 rounded-full text-xs"
                                                    style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(226,232,240,0.9)', border: '1px solid rgba(255,255,255,0.08)' }}>
                                                    "{corr.word}"
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: mc.color, boxShadow: `0 0 6px ${mc.glow}` }} />
                                                    <span className="text-[10px] uppercase font-bold tracking-widest" style={{ color: mc.color }}>
                                                        {t.universe.moodLabels[corr.mood as keyof typeof t.universe.moodLabels] || corr.mood}
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-sm leading-relaxed font-light mt-1"
                                                style={{ color: 'rgba(203,213,225,0.75)', fontFamily: 'Georgia, ui-serif, serif', fontStyle: 'italic' }}>
                                                {corr.insight}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

/* ══════════════════════
   ARCHIVE LIST
══════════════════════ */
export function WeeklyReportArchive({ onBack, onSelectReport }: WeeklyReportArchiveProps) {
    const { t, language } = useLanguage();
    const allReports = getWeeklyReports();
    const [selectedDetail, setSelectedDetail] = useState<WeeklyReport | null>(null);

    if (selectedDetail) {
        return <WeeklyReportDetail report={selectedDetail} onBack={() => setSelectedDetail(null)} />;
    }

    const reports = allReports.filter(r => r.language === language);
    const sortedReports = reports.sort((a, b) => b.weekStart.localeCompare(a.weekStart));

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    };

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
                        background: 'rgba(52,211,153,0.1)',
                        border: '1px solid rgba(52,211,153,0.25)',
                        boxShadow: '0 0 16px rgba(52,211,153,0.1)',
                    }}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M10 3L5 8L10 13" stroke="rgba(52,211,153,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </motion.button>

                <div className="text-center">
                    <h2 className="font-semibold" style={{ fontSize: '16px', color: 'rgba(226,232,240,0.95)', letterSpacing: '0.03em' }}>
                        {t.weeklyReport.archiveTitle}
                    </h2>
                    <div className="flex items-center justify-center gap-1.5 mt-0.5">
                        <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(52,211,153,0.5), transparent)' }} />
                        <span style={{ fontSize: '7px', color: 'rgba(52,211,153,0.5)', letterSpacing: '0.1em' }}>♦</span>
                        <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(52,211,153,0.5), transparent)' }} />
                    </div>
                </div>
                <div className="w-10" />
            </div>

            {/* Cards / Empty */}
            {sortedReports.length === 0 ? (
                <div
                    className="flex flex-col items-center justify-center py-16 px-6 rounded-3xl text-center"
                    style={{
                        background: 'rgba(30,20,60,0.5)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(52,211,153,0.15)',
                    }}
                >
                    <div
                        className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-4"
                        style={{
                            background: 'rgba(52,211,153,0.1)',
                            border: '1px solid rgba(52,211,153,0.2)',
                            boxShadow: '0 0 24px rgba(52,211,153,0.15)',
                            animation: 'float-orb 4s ease-in-out infinite',
                        }}
                    >
                        📊
                    </div>
                    <p className="text-sm font-light leading-relaxed" style={{ color: 'rgba(148,163,184,0.65)', maxWidth: '220px' }}>
                        {t.weeklyReport.noReports}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {sortedReports.map((report, index) => (
                        <motion.button
                            key={report.id}
                            onClick={() => {
                                if (onSelectReport) onSelectReport(report);
                                else setSelectedDetail(report);
                            }}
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
                                    background: 'rgba(20,10,40,0.7)',
                                    backdropFilter: 'blur(20px)',
                                    border: '1px solid rgba(52,211,153,0.18)',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                                }}
                            >
                                {/* Hover glow */}
                                <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                                    style={{ boxShadow: 'inset 0 0 30px rgba(52,211,153,0.05)' }} />
                                {/* Top shimmer */}
                                <div className="absolute top-0 left-4 right-4 h-px"
                                    style={{ background: 'linear-gradient(90deg, transparent, rgba(52,211,153,0.3), transparent)' }} />

                                {/* Top row */}
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-xs font-bold tracking-widest uppercase" style={{ color: 'rgba(52,211,153,0.7)' }}>
                                        {formatDate(report.weekStart)}
                                    </p>
                                    <span
                                        className="text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-widest"
                                        style={{
                                            background: 'rgba(52,211,153,0.12)',
                                            color: 'rgba(52,211,153,0.8)',
                                            border: '1px solid rgba(52,211,153,0.2)',
                                        }}
                                    >
                                        {report.totalDays} {t.common.daysRecorded}
                                    </span>
                                </div>

                                {/* Preview */}
                                <p
                                    className="text-sm leading-relaxed font-light"
                                    style={{
                                        color: 'rgba(203,213,225,0.7)',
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
                        </motion.button>
                    ))}
                </div>
            )}
        </motion.div>
    );
}
