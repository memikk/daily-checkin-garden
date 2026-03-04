import type { Session } from '../services/storage';
import { getAllSessions } from '../services/storage';
import { useLanguage } from '../contexts/LanguageContext';

interface CalendarProps {
    onSelectDay: (session: Session) => void;
    onBack: () => void;
}

export function Calendar({ onSelectDay, onBack }: CalendarProps) {
    const { t, language } = useLanguage();
    const sessions = getAllSessions();

    const getCurrentMonthDays = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startDayOfWeek = firstDay.getDay();

        const days: { date: string; dayNum: number; session?: Session; isToday: boolean }[] = [];

        for (let i = 0; i < startDayOfWeek; i++) {
            days.push({ date: '', dayNum: 0, isToday: false });
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const session = sessions.find(s => s.date === dateString);
            const todayNow = new Date();
            const todayString = `${todayNow.getFullYear()}-${String(todayNow.getMonth() + 1).padStart(2, '0')}-${String(todayNow.getDate()).padStart(2, '0')}`;
            const isToday = dateString === todayString;
            days.push({ date: dateString, dayNum: day, session, isToday });
        }

        return days;
    };

    const days = getCurrentMonthDays();
    const today = new Date();
    const monthName = today.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { month: 'long', year: 'numeric' });
    const dayLabels = language === 'tr'
        ? ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']
        : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const completedThisMonth = days.filter(d => d.session?.completed).length;

    return (
        <div className="space-y-6 fade-in">

            {/* ── Header with back button ── */}
            <div className="flex items-center gap-4 pt-1">
                <button
                    onClick={onBack}
                    className="w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90 hover:scale-105 flex-shrink-0"
                    style={{
                        background: 'rgba(255,255,255,0.55)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.65)',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                    }}
                    aria-label={t.calendar.backButton}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M10 3L5 8L10 13" stroke="var(--text-secondary)" strokeWidth="1.8"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
                <div className="flex-1">
                    <h1
                        className="text-2xl font-medium text-theme-primary leading-tight"
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontStyle: 'italic',
                            letterSpacing: '-0.01em',
                        }}
                    >
                        {monthName}
                    </h1>
                    {completedThisMonth > 0 && (
                        <p
                            className="text-xs font-light mt-0.5"
                            style={{ color: 'var(--text-tertiary)', opacity: 0.65 }}
                        >
                            {completedThisMonth} {language === 'tr' ? 'gün kaydedildi' : 'days recorded'}
                        </p>
                    )}
                </div>
            </div>

            {/* ── Day labels ── */}
            <div className="grid grid-cols-7 gap-2">
                {dayLabels.map((day, i) => (
                    <div
                        key={i}
                        className="text-center text-[10px] font-semibold tracking-wider uppercase"
                        style={{ color: 'var(--text-tertiary)', opacity: 0.5 }}
                    >
                        {day.slice(0, 2)}
                    </div>
                ))}
            </div>

            {/* ── Calendar grid ── */}
            <div className="grid grid-cols-7 gap-2">
                {days.map((day, index) => {
                    if (!day.date) {
                        return <div key={index} />;
                    }

                    const hasSession = !!day.session;
                    const hasWriting = day.session?.hasWriting;
                    const hasPerspective = !!day.session?.aiPerspective;

                    return (
                        <button
                            key={day.date}
                            onClick={() => day.session && onSelectDay(day.session)}
                            disabled={!hasSession}
                            className="aspect-square rounded-2xl flex items-center justify-center relative transition-all duration-200 active:scale-90"
                            style={{
                                background: hasSession
                                    ? 'rgba(255,255,255,0.55)'
                                    : 'transparent',
                                border: day.isToday
                                    ? '1.5px solid rgba(20,184,166,0.55)'
                                    : hasSession
                                        ? '1px solid rgba(255,255,255,0.55)'
                                        : '1px solid transparent',
                                boxShadow: day.isToday
                                    ? '0 0 0 3px rgba(20,184,166,0.1), 0 2px 8px rgba(0,0,0,0.05)'
                                    : hasSession
                                        ? '0 2px 8px rgba(0,0,0,0.05)'
                                        : 'none',
                                backdropFilter: hasSession ? 'blur(8px)' : 'none',
                                color: day.isToday
                                    ? '#0d9488'
                                    : hasSession
                                        ? 'var(--text-primary)'
                                        : 'var(--text-tertiary)',
                                fontWeight: hasSession ? 500 : 300,
                                fontSize: '14px',
                                opacity: !hasSession ? 0.4 : 1,
                                cursor: hasSession ? 'pointer' : 'default',
                            }}
                        >
                            {day.dayNum}
                            {hasWriting && (
                                <span
                                    className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                                    style={{ background: 'rgba(20,184,166,0.5)' }}
                                />
                            )}
                            {hasPerspective && (
                                <span className="absolute top-0.5 right-0.5 text-[8px] opacity-70">✨</span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 pt-2">
                <div className="flex items-center gap-1.5">
                    <div className="w-1 h-1 rounded-full bg-teal-500 opacity-60" />
                    <span className="text-xs font-light" style={{ color: 'var(--text-tertiary)', opacity: 0.6 }}>
                        {language === 'tr' ? 'yazı var' : 'has writing'}
                    </span>
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="text-[9px] opacity-60">✨</span>
                    <span className="text-xs font-light" style={{ color: 'var(--text-tertiary)', opacity: 0.6 }}>
                        {language === 'tr' ? 'AI perspektifi' : 'AI perspective'}
                    </span>
                </div>
            </div>
        </div>
    );
}
