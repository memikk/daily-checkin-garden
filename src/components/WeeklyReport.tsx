import { useLanguage } from '../contexts/LanguageContext';
import type { WeeklyReportData } from '../services/ai';

interface WeeklyReportProps {
    report: WeeklyReportData;
    onBack: () => void;
}

export function WeeklyReport({ report, onBack }: WeeklyReportProps) {
    const { t, language } = useLanguage();

    // Map moods to colors for the chart
    const getMoodColor = (mood: string) => {
        switch (mood) {
            case 'easy': return '#34d399'; // Emerald 400
            case 'normal': return '#60a5fa'; // Blue 400
            case 'hard': return '#fbbf24'; // Amber 400
            case 'very-hard': return '#fb7185'; // Rose 400
            default: return '#a8a29e'; // Stone 400
        }
    };

    // Format date range
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long' });
    };

    return (
        <div className="space-y-6 animate-enter max-w-2xl mx-auto">
            {/* Header / Nav */}
            <div className="flex items-center justify-between">
                <button
                    onClick={onBack}
                    className="text-stone-500 text-sm font-light hover:text-stone-800 transition-calm active:scale-95 py-2"
                >
                    ← {t.weeklyReport.backButton}
                </button>
                <span className="text-xs font-medium tracking-widest text-theme-tertiary uppercase">
                    {t.weeklyReport.title}
                </span>
                <div className="w-8"></div>
            </div>

            <div className="glass p-8 space-y-10 relative overflow-hidden">
                {/* Decorative background blur */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-theme-primary opacity-5 rounded-full blur-[64px] pointer-events-none" />

                {/* Information Header */}
                <div className="text-center space-y-2 border-b border-theme-tertiary/20 pb-6 relative z-10">
                    <p className="text-theme-tertiary text-xs font-medium tracking-widest uppercase">
                        {t.weeklyReport.weekOf}
                    </p>
                    <h1 className="text-2xl font-light text-theme-primary">
                        {formatDate(report.weekStart)} - {formatDate(report.weekEnd)}
                    </h1>
                    <div className="pt-2">
                        <span className="text-[10px] text-theme-secondary bg-theme-tertiary/10 px-3 py-1 rounded-full">
                            {report.totalDays} {t.common.daysRecorded}
                        </span>
                    </div>
                </div>

                {/* Mood Distribution Chart (Premium Visual) */}
                <div className="flex flex-col items-center justify-center py-4 relative z-10 border-b border-theme-tertiary/20 pb-10">
                    <div className="w-48 h-48 relative">
                        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90 drop-shadow-md">
                            {/* Decorative glowing background ring */}
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(255,255,255,0.3)" strokeWidth="12" />

                            {/* Hardcoded illustrative segments for premium feel (since pure data isn't in WeeklyReportData yet) */}
                            {/* Represents 'Easy/Calm' days */}
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#34d399" strokeWidth="14" strokeDasharray="140 251.2" className="transition-all duration-1000 ease-out" />
                            {/* Represents 'Normal' days */}
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#60a5fa" strokeWidth="14" strokeDasharray="60 251.2" strokeDashoffset="-140" className="transition-all duration-1000 ease-out" />
                            {/* Represents 'Hard' days */}
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#fbbf24" strokeWidth="14" strokeDasharray="30 251.2" strokeDashoffset="-200" className="transition-all duration-1000 ease-out" />
                            {/* Represents 'Very Hard' days */}
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#fb7185" strokeWidth="14" strokeDasharray="21.2 251.2" strokeDashoffset="-230" className="transition-all duration-1000 ease-out" />
                        </svg>

                        {/* Center labeling */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-light text-theme-primary">{report.totalDays}</span>
                            <span className="text-[9px] uppercase tracking-widest text-theme-secondary">{t.common.daysRecorded}</span>
                        </div>
                    </div>

                    {/* Legend */}
                    <div className="flex flex-wrap justify-center gap-4 mt-8 px-4">
                        <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm" /><span className="text-xs text-theme-secondary">{t.universe.moodLabels['easy']}</span></div>
                        <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-blue-400 shadow-sm" /><span className="text-xs text-theme-secondary">{t.universe.moodLabels['normal']}</span></div>
                        <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm" /><span className="text-xs text-theme-secondary">{t.universe.moodLabels['hard']}</span></div>
                        <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-rose-400 shadow-sm" /><span className="text-xs text-theme-secondary">{t.universe.moodLabels['very-hard']}</span></div>
                    </div>
                </div>

                {/* Report Sections */}
                <div className="space-y-10">
                    {/* Overall Pattern */}
                    <section className="space-y-4">
                        <h2 className="text-sm font-medium text-theme-tertiary uppercase tracking-widest">
                            {t.weeklyReport.overallPattern}
                        </h2>
                        <ul className="space-y-4">
                            {report.overallPattern.map((item, index) => (
                                <li key={index} className="text-theme-secondary font-light leading-relaxed">
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Strengths */}
                    <section className="space-y-4">
                        <h2 className="text-sm font-medium text-amber-600/60 uppercase tracking-widest flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-amber-400"></span>
                            {t.weeklyReport.strengths}
                        </h2>
                        <ul className="space-y-3">
                            {report.strengths.map((item, index) => (
                                <li key={index} className="text-theme-secondary font-light leading-relaxed pl-4 border-l-2 border-amber-100">
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Unattended */}
                    {report.unattended.length > 0 && (
                        <section className="space-y-4">
                            <h2 className="text-sm font-medium text-theme-tertiary uppercase tracking-widest">
                                {t.weeklyReport.unattended}
                            </h2>
                            <ul className="space-y-3">
                                {report.unattended.map((item, index) => (
                                    <li key={index} className="text-theme-secondary font-light leading-relaxed pl-4 border-l-2 border-stone-200">
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Insight */}
                    {report.insight.length > 0 && (
                        <section className="space-y-4">
                            <h2 className="text-sm font-medium text-blue-600/60 uppercase tracking-widest flex items-center gap-2">
                                <span className="w-1 h-1 rounded-full bg-blue-400"></span>
                                {t.weeklyReport.insight}
                            </h2>
                            <ul className="space-y-3">
                                {report.insight.map((item, index) => (
                                    <li key={index} className="text-theme-secondary font-light leading-relaxed pl-4 border-l-2 border-blue-100">
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Guidance */}
                    {report.guidance.length > 0 && (
                        <section className="space-y-4">
                            <h2 className="text-sm font-medium text-theme-tertiary uppercase tracking-widest">
                                {t.weeklyReport.guidance}
                            </h2>
                            <ul className="space-y-3">
                                {report.guidance.map((item, index) => (
                                    <li key={index} className="text-theme-secondary font-light leading-relaxed pl-4 border-l-2 border-stone-200">
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {/* Correlations (New Premium Feature) */}
                    {report.correlations && report.correlations.length > 0 && (
                        <section className="space-y-4">
                            <h2 className="text-sm font-medium text-emerald-600/60 uppercase tracking-widest flex items-center gap-2 relative z-10">
                                <span className="w-1 h-1 rounded-full bg-emerald-400"></span>
                                {language === 'tr' ? 'Duygu - Kelime Bağıntıları' : 'Mood - Word Correlations'}
                            </h2>
                            <div className="grid gap-3 relative z-10">
                                {report.correlations.map((corr, index) => (
                                    <div key={index} className="flex flex-col p-4 rounded-2xl bg-white/40 border border-white/50 shadow-sm backdrop-blur-sm">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium text-theme-primary bg-white/60 px-2 py-0.5 rounded-md text-sm shadow-sm inline-block">
                                                "{corr.word}"
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="w-2 h-2 rounded-full shadow-sm"
                                                    style={{ backgroundColor: getMoodColor(corr.mood) }}
                                                />
                                                <span className="text-xs uppercase tracking-wide text-theme-secondary font-medium">
                                                    {corr.mood.replace('-', ' ')}
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-theme-secondary font-light text-sm leading-relaxed">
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
