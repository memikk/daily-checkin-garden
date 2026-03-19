import type { Session } from '../services/storage';
import { getAllSessions } from '../services/storage';
import { useLanguage } from '../contexts/LanguageContext';
import { motion } from 'framer-motion';
import { ArrowLeft2 } from 'iconsax-react';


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
                <motion.button
                    onClick={onBack}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-10 h-10 flex items-center justify-center rounded-full flex-shrink-0"
                    style={{
                        background: 'rgba(139,92,246,0.12)',
                        border: '1px solid rgba(139,92,246,0.25)',
                        boxShadow: '0 0 16px rgba(139,92,246,0.1)',
                    }}
                    aria-label={t.calendar.backButton}
                >
                    <ArrowLeft2 size={18} color="rgba(167,139,250,0.9)" variant="Linear" />
                </motion.button>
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
                    const isToday = day.isToday;
                    const isCompleted = day.session?.completed;

                    return (
                        <motion.button
                            key={day.date}
                            onClick={() => day.session && onSelectDay(day.session)}
                            disabled={!hasSession}
                            whileHover={hasSession ? { scale: 1.12 } : undefined}
                            whileTap={hasSession ? { scale: 0.92 } : undefined}
                            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                            className="aspect-square rounded-full flex items-center justify-center relative"
                            style={{
                                background: isToday
                                    ? 'radial-gradient(circle at 35% 35%, rgba(45,212,191,0.45), rgba(20,184,166,0.2) 60%, rgba(13,148,136,0.08))'
                                    : isCompleted
                                        ? 'radial-gradient(circle at 35% 35%, rgba(167,139,250,0.35), rgba(124,58,237,0.15) 60%, rgba(91,33,182,0.05))'
                                        : hasSession
                                            ? 'radial-gradient(circle at 35% 35%, rgba(255,255,255,0.1), rgba(255,255,255,0.04))'
                                            : 'transparent',
                                border: isToday
                                    ? '1.5px solid rgba(45,212,191,0.7)'
                                    : isCompleted
                                        ? '1px solid rgba(167,139,250,0.45)'
                                        : hasSession
                                            ? '1px solid rgba(255,255,255,0.12)'
                                            : '1px solid transparent',
                                boxShadow: isToday
                                    ? '0 0 16px rgba(20,184,166,0.35), 0 0 32px rgba(20,184,166,0.12), inset 0 1px 0 rgba(255,255,255,0.15)'
                                    : isCompleted
                                        ? '0 0 12px rgba(124,58,237,0.25), 0 0 24px rgba(124,58,237,0.08), inset 0 1px 0 rgba(255,255,255,0.1)'
                                        : 'none',
                                color: isToday
                                    ? 'rgba(45,212,191,0.95)'
                                    : isCompleted
                                        ? 'rgba(196,181,253,0.9)'
                                        : hasSession
                                            ? 'rgba(226,232,240,0.7)'
                                            : 'rgba(100,116,139,0.4)',
                                fontWeight: hasSession ? 600 : 300,
                                fontSize: '13px',
                                opacity: !hasSession ? 0.35 : 1,
                                cursor: hasSession ? 'pointer' : 'default',
                                backdropFilter: hasSession ? 'blur(4px)' : 'none',
                            }}
                        >
                            {/* Today pulsing outer ring */}
                            {isToday && (
                                <motion.div
                                    className="absolute inset-0 rounded-full pointer-events-none"
                                    animate={{ opacity: [0.5, 1, 0.5], scale: [0.95, 1.05, 0.95] }}
                                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                                    style={{ border: '2px solid rgba(45,212,191,0.35)' }}
                                />
                            )}
                            {day.dayNum}
                            {/* Writing dot — floating star above cell */}
                            {hasWriting && (
                                <motion.span
                                    className="absolute -bottom-0.5 left-1/2 -translate-x-1/2"
                                    animate={{ opacity: [0.5, 1, 0.5] }}
                                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                                    style={{
                                        width: 4, height: 4, borderRadius: '50%',
                                        background: 'rgba(20,184,166,0.8)',
                                        boxShadow: '0 0 5px rgba(20,184,166,0.6)',
                                        display: 'block',
                                    }}
                                />
                            )}
                            {hasPerspective && (
                                <motion.span
                                    className="absolute -top-0.5 -right-0.5 text-[8px]"
                                    animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.2, 1] }}
                                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                                >✨</motion.span>
                            )}
                        </motion.button>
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
