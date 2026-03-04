import { useLanguage } from '../contexts/LanguageContext';
import { getAllSessions, getTodayDateString } from '../services/storage';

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

function getTimeHeader(language: 'tr' | 'en'): { emoji: string; text: string; sub: string; accent: string } {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return {
        emoji: '☀️',
        text: language === 'tr' ? 'Günün tamamlandı' : 'Day complete',
        sub: language === 'tr' ? 'Sabahın aydınlığı seninle.' : 'The morning light is with you.',
        accent: 'rgba(251, 191, 36, 0.2)',
    };
    if (h >= 12 && h < 17) return {
        emoji: '🌤️',
        text: language === 'tr' ? 'Günün tamamlandı' : 'Day complete',
        sub: language === 'tr' ? 'Öğleden sonranı hafif al.' : 'Take your afternoon lightly.',
        accent: 'rgba(56, 189, 248, 0.18)',
    };
    if (h >= 17 && h < 21) return {
        emoji: '🌆',
        text: language === 'tr' ? 'Günün tamamlandı' : 'Day complete',
        sub: language === 'tr' ? 'Akşamın dinginliği seninle.' : 'The evening calm is yours.',
        accent: 'rgba(249, 115, 22, 0.18)',
    };
    return {
        emoji: '🌙',
        text: language === 'tr' ? 'Günün tamamlandı' : 'Day complete',
        sub: language === 'tr' ? 'Gecenin huzurunu hisset.' : 'Feel the peace of the night.',
        accent: 'rgba(99, 102, 241, 0.18)',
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
        <div className="flex flex-col items-center animate-fade-scale px-4 pb-2 pt-2">
            <div className="max-w-xs text-center space-y-7 w-full">

                {/* ── Animated Emoji with ambient glow ── */}
                <div className="relative mx-auto w-[88px] h-[88px] flex items-center justify-center">
                    {/* Ambient glow layer */}
                    <div
                        className="absolute inset-0 rounded-full pointer-events-none"
                        style={{
                            background: `radial-gradient(circle, ${header.accent} 0%, transparent 70%)`,
                            animation: 'breathe 5s ease-in-out infinite',
                            transform: 'scale(1.7)',
                        }}
                    />
                    {/* Main circle */}
                    <div
                        className="w-[80px] h-[80px] rounded-full flex items-center justify-center text-4xl relative"
                        style={{
                            background: 'rgba(255,255,255,0.58)',
                            boxShadow:
                                '0 8px 32px rgba(0,0,0,0.07), 0 2px 8px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.85)',
                            border: '1.5px solid rgba(255,255,255,0.78)',
                            animation: 'float-orb 5s ease-in-out infinite',
                            backdropFilter: 'blur(10px)',
                        }}
                    >
                        {header.emoji}
                        {/* Checkmark badge */}
                        <div
                            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center"
                            style={{
                                background: 'linear-gradient(135deg, #22c55e, #14b8a6)',
                                boxShadow: '0 2px 8px rgba(20,184,166,0.45)',
                            }}
                        >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.8">
                                <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* ── Header text ── */}
                <div className="space-y-1.5">
                    <h2
                        className="text-[1.5rem] font-medium text-theme-primary tracking-tight"
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontStyle: 'italic',
                            letterSpacing: '-0.01em',
                        }}
                    >
                        {header.text}
                    </h2>
                    <p
                        className="text-sm font-light leading-relaxed"
                        style={{ color: 'var(--text-secondary)', opacity: 0.75 }}
                    >
                        {header.sub}
                    </p>
                </div>

                {/* ── Quote card ── */}
                <div
                    className="relative rounded-2xl overflow-hidden"
                    style={{
                        background: 'rgba(255,255,255,0.52)',
                        border: '1px solid rgba(255,255,255,0.62)',
                        backdropFilter: 'blur(16px)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.75)',
                    }}
                >
                    {/* Top accent line */}
                    <div
                        className="h-0.5 w-full"
                        style={{
                            background: 'linear-gradient(90deg, transparent, rgba(20,184,166,0.4), rgba(139,92,246,0.3), transparent)',
                        }}
                    />
                    <div className="px-5 py-4 relative">
                        {/* Large decorative quote mark */}
                        <div
                            className="absolute top-2 left-4 text-5xl leading-none pointer-events-none select-none"
                            style={{
                                color: 'rgba(20,184,166,0.1)',
                                fontFamily: 'Georgia, serif',
                                lineHeight: 1,
                            }}
                        >
                            "
                        </div>
                        <p
                            className="text-sm font-light leading-[1.8] relative z-10 pt-1 pl-3"
                            style={{
                                color: 'var(--text-secondary)',
                                fontStyle: 'italic',
                                fontFamily: 'var(--font-display)',
                            }}
                        >
                            {randomSentence}
                        </p>
                    </div>
                </div>

                {/* ── Stats badges ── */}
                {(streak > 0 || totalDays > 0 || thisMonth > 0) && (
                    <div className="flex items-center justify-center gap-2.5 flex-wrap">
                        {streak > 0 && (
                            <div
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(251,191,36,0.14), rgba(245,158,11,0.09))',
                                    border: '1px solid rgba(251,191,36,0.28)',
                                    boxShadow: streak >= 7
                                        ? '0 2px 12px rgba(251,191,36,0.2)'
                                        : '0 1px 4px rgba(0,0,0,0.04)',
                                }}
                            >
                                <span
                                    className="text-sm"
                                    style={streak >= 7 ? { animation: 'float-orb 2s ease-in-out infinite' } : {}}
                                >
                                    🔥
                                </span>
                                <span className="text-sm font-semibold text-amber-700">{streak}</span>
                                <span className="text-xs text-amber-600/65">
                                    {language === 'tr' ? 'seri' : 'streak'}
                                </span>
                            </div>
                        )}
                        {totalDays > 0 && (
                            <div
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(20,184,166,0.07))',
                                    border: '1px solid rgba(34,197,94,0.22)',
                                    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                                }}
                            >
                                <span className="text-sm">🌱</span>
                                <span className="text-sm font-semibold text-emerald-700">{totalDays}</span>
                                <span className="text-xs text-emerald-600/65">
                                    {language === 'tr' ? 'toplam' : 'total'}
                                </span>
                            </div>
                        )}
                        {thisMonth > 0 && (
                            <div
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(139,92,246,0.11), rgba(99,102,241,0.07))',
                                    border: '1px solid rgba(139,92,246,0.2)',
                                    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                                }}
                            >
                                <span className="text-sm">📅</span>
                                <span className="text-sm font-semibold text-violet-700">{thisMonth}</span>
                                <span className="text-xs text-violet-600/65">
                                    {language === 'tr' ? 'bu ay' : 'this month'}
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
