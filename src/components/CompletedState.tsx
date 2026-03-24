import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { getAllSessions, getTodayDateString } from '../services/storage';
import { AuroraBackground } from './ui/AuroraBackground';
import { MorningIcon, AfternoonIcon, EveningIcon, NightIcon } from './ui/CosmicIcons';

function getStreak(sessions: { date: string; completed: boolean }[]): number {
    if (sessions.length === 0) return 0;
    const sorted = [...sessions]
        .filter(s => s.completed)
        .sort((a, b) => b.date.localeCompare(a.date));

    let streak = 0;
    const current = new Date();

    for (const session of sorted) {
        const sessionDate = session.date;
        const expected = current.toISOString().split('T')[0];
        if (sessionDate === expected || (streak === 0 && sessionDate < expected)) {
            streak++;
            current.setDate(current.getDate() - 1);
        } else {
            break;
        }
    }
    return streak;
}

function getTimeHeader(language: 'tr' | 'en'): {
    icon: React.ReactNode; text: string; sub: string;
    colors: [string, string, string];
} {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return {
        icon: <MorningIcon />, text: language === 'tr' ? 'Günün Tamamlandı' : 'Day Complete',
        sub: language === 'tr' ? 'Sabahın aydınlığı seninle.' : 'The morning light is with you.',
        colors: ['rgba(251,191,36,0.35)', 'rgba(249,115,22,0.25)', 'rgba(245,158,11,0.2)'],
    };
    if (h >= 12 && h < 17) return {
        icon: <AfternoonIcon />, text: language === 'tr' ? 'Günün Tamamlandı' : 'Day Complete',
        sub: language === 'tr' ? 'Öğleden sonranı hafif al.' : 'Take your afternoon lightly.',
        colors: ['rgba(56,189,248,0.35)', 'rgba(6,182,212,0.25)', 'rgba(14,165,233,0.2)'],
    };
    if (h >= 17 && h < 21) return {
        icon: <EveningIcon />, text: language === 'tr' ? 'Günün Tamamlandı' : 'Day Complete',
        sub: language === 'tr' ? 'Akşamın dinginliği seninle.' : 'The evening calm is yours.',
        colors: ['rgba(249,115,22,0.35)', 'rgba(244,63,94,0.25)', 'rgba(251,146,60,0.2)'],
    };
    return {
        icon: <NightIcon />, text: language === 'tr' ? 'Günün Tamamlandı' : 'Day Complete',
        sub: language === 'tr' ? 'Gecenin huzurunu hisset.' : 'Feel the peace of the night.',
        colors: ['rgba(124,58,237,0.4)', 'rgba(99,102,241,0.28)', 'rgba(20,184,166,0.2)'],
    };
}

export function CompletedState() {
    const { t, language } = useLanguage();
    const allSessions = getAllSessions();
    const today = getTodayDateString();

    const randomSentence = t.completedState.sentences[
        Math.floor(Math.sin(new Date().getDate() * 9301 + 49297) * 233280) % t.completedState.sentences.length
    ];

    const streak = getStreak(allSessions);
    const totalDays = allSessions.filter(s => s.completed).length;
    const thisMonth = allSessions.filter(s => s.completed && s.date.startsWith(today.slice(0, 7))).length;
    const header = getTimeHeader(language as 'tr' | 'en');

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center px-4 pb-2 pt-2"
        >
            <div className="max-w-xs text-center space-y-6 w-full">

                {/* ── Hero Card ── */}
                <div className="relative rounded-3xl overflow-hidden py-8 px-5"
                    style={{
                        background: 'var(--surface-1)',
                        border: '1px solid var(--border-glass)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 20px 60px rgba(0,0,0,0.4)',
                    }}>
                    <AuroraBackground intensity="medium" colors={header.colors} />

                    <div className="relative z-10 space-y-4">
                        {/* Animated Emoji Badge */}
                        <motion.div
                            className="relative mx-auto"
                            style={{ width: 88, height: 88 }}
                            animate={{ y: [0, -8, 3, -5, 0] }}
                            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                        >
                            {/* Glow ring */}
                            <motion.div
                                className="absolute inset-0 rounded-full"
                                animate={{ opacity: [0.5, 1, 0.5], scale: [1.4, 1.7, 1.4] }}
                                transition={{ duration: 4, repeat: Infinity }}
                                style={{
                                    background: `radial-gradient(circle, ${header.colors[0]} 0%, transparent 70%)`,
                                    filter: 'blur(8px)',
                                }}
                            />
                            {/* Main circle */}
                            <div className="w-[88px] h-[88px] rounded-full flex items-center justify-center text-4xl relative z-10"
                                style={{
                                    background: 'rgba(255,255,255,0.08)',
                                    border: '1px solid rgba(255,255,255,0.15)',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.12)',
                                    backdropFilter: 'blur(12px)',
                                    color: 'rgba(255,255,255,0.9)'
                                }}>
                                {header.icon}
                                {/* Checkmark badge */}
                                <motion.div
                                    initial={{ scale: 0, rotate: -45 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ delay: 0.4, type: 'spring', stiffness: 400, damping: 20 }}
                                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center"
                                    style={{
                                        background: 'linear-gradient(135deg, #7c3aed, #14b8a6)',
                                        boxShadow: '0 2px 12px rgba(124,58,237,0.5), 0 0 20px rgba(20,184,166,0.3)',
                                    }}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.8">
                                        <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </motion.div>
                            </div>
                        </motion.div>

                        {/* Header text */}
                        <div className="space-y-1.5">
                            <h2 className="text-[1.6rem] font-semibold tracking-tight text-gradient"
                                style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                                {header.text}
                            </h2>
                            <p className="text-sm font-light leading-relaxed"
                                style={{ color: 'var(--text-secondary)' }}>
                                {header.sub}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Quote card ── */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    className="relative rounded-2xl overflow-hidden"
                    style={{
                        background: 'var(--surface-1)',
                        border: '1px solid var(--border-glass)',
                        backdropFilter: 'blur(16px)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
                    }}>
                    {/* Top gradient accent */}
                    <div className="h-0.5 w-full"
                        style={{
                            background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.5), rgba(20,184,166,0.4), transparent)',
                        }} />
                    <div className="px-5 py-4 relative">
                        <div className="absolute top-2 left-4 text-5xl leading-none pointer-events-none select-none"
                            style={{
                                color: 'rgba(124,58,237,0.15)',
                                fontFamily: 'Georgia, serif', lineHeight: 1,
                            }}>"</div>
                        <p className="text-sm font-light leading-[1.8] relative z-10 pt-1 pl-3"
                            style={{
                                color: 'var(--text-secondary)',
                                fontStyle: 'italic',
                                fontFamily: 'var(--font-display)',
                            }}>
                            {randomSentence}
                        </p>
                    </div>
                </motion.div>

                {/* ── Stats badges ── */}
                {(streak > 0 || totalDays > 0 || thisMonth > 0) && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.5 }}
                        className="flex items-center justify-center gap-2.5 flex-wrap"
                    >
                        {streak > 0 && (
                            <motion.div
                                whileHover={{ scale: 1.06, y: -2 }}
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full cursor-default"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(251,191,36,0.18), rgba(245,158,11,0.12))',
                                    border: '1px solid rgba(251,191,36,0.35)',
                                    boxShadow: streak >= 7 ? '0 0 16px rgba(251,191,36,0.25)' : 'none',
                                }}>
                                <span className="text-sm" style={streak >= 7 ? { animation: 'float-orb 2s ease-in-out infinite' } : {}}>🔥</span>
                                <span className="text-sm font-bold" style={{ color: '#fbbf24' }}>{streak}</span>
                                <span className="text-xs" style={{ color: 'rgba(251,191,36,0.7)' }}>
                                    {language === 'tr' ? 'seri' : 'streak'}
                                </span>
                            </motion.div>
                        )}
                        {totalDays > 0 && (
                            <motion.div
                                whileHover={{ scale: 1.06, y: -2 }}
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full cursor-default"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(20,184,166,0.18), rgba(52,211,153,0.12))',
                                    border: '1px solid rgba(20,184,166,0.35)',
                                }}>
                                <span className="text-sm">💎</span>
                                <span className="text-sm font-bold" style={{ color: '#2dd4bf' }}>{totalDays}</span>
                                <span className="text-xs" style={{ color: 'rgba(45,212,191,0.7)' }}>
                                    {language === 'tr' ? 'toplam' : 'total'}
                                </span>
                            </motion.div>
                        )}
                        {thisMonth > 0 && (
                            <motion.div
                                whileHover={{ scale: 1.06, y: -2 }}
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full cursor-default"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(124,58,237,0.18), rgba(99,102,241,0.12))',
                                    border: '1px solid rgba(124,58,237,0.35)',
                                }}>
                                <span className="text-sm">📅</span>
                                <span className="text-sm font-bold" style={{ color: '#a78bfa' }}>{thisMonth}</span>
                                <span className="text-xs" style={{ color: 'rgba(167,139,250,0.7)' }}>
                                    {language === 'tr' ? 'bu ay' : 'this month'}
                                </span>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
}
