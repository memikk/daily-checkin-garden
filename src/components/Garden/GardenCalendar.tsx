import React, { useEffect, useState, useMemo } from 'react';
import { SoilTile } from './SoilTile';
import { useAmbientSound } from './useAmbientSound';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import type { GardenEntry } from '../../services/api';
import { syncLocalDataToBackend, getAllSessions } from '../../services/storage';

interface GardenCalendarProps {
    onSelectDay: (day: { day: number; dateStr: string; entry: GardenEntry | undefined } | null) => void;
    isNight: boolean;
}

/** Mooddan growth stage türetir */
function moodToGrowthStage(mood?: string): number {
    if (!mood) return 1;
    const map: Record<string, number> = {
        energetic: 5, good: 5, happy: 5,
        calm: 4, okay: 3, normal: 3,
        anxious: 2, hard: 2, reluctant: 2,
        exhausted: 1, 'very-hard': 1, easy: 4,
    };
    return map[mood] ?? 2;
}

/** Mooddan plant_id türetir (farklı bitki tipleri için) */
function moodToPlantId(mood?: string): number {
    const idMap: Record<string, number> = {
        energetic: 3, good: 3, happy: 3,
        calm: 2, okay: 2, normal: 2, easy: 2,
        anxious: 1, hard: 1, reluctant: 1,
        exhausted: 0, 'very-hard': 0,
    };
    return idMap[mood ?? ''] ?? 1;
}

/** localStorage'daki Sessions'u GardenEntry'ye çevirir */
function localSessionsToEntries(start: string, end: string): GardenEntry[] {
    const sessions = getAllSessions();
    return sessions
        .filter(s => s.completed && s.date >= start && s.date <= end)
        .map((s, idx) => ({
            id: idx,
            date: s.date,
            content: s.writingText || '',
            mood: s.mood || 'normal',
            plant_id: moodToPlantId(s.mood),
            growth_stage: moodToGrowthStage(s.mood),
            ai_reflection: s.aiPerspective,
        }));
}

/**
 * GardenCalendar — The Living Garden of Days.
 *
 * Premium features:
 *   – Time-of-day ambient lighting (sky color changes with real time)
 *   – Flying bird silhouettes across the sky
 *   – Falling petal particles from above
 *   – Edge-only decorations (never overlap grid content)
 *   – Layered parallax background
 */
export const GardenCalendar: React.FC<GardenCalendarProps> = ({ onSelectDay, isNight }) => {
    const { t, language } = useLanguage();
    const g = t.garden;
    const [viewDate, setViewDate] = useState(new Date());
    const [entries, setEntries] = useState<GardenEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [achievementToast, setAchievementToast] = useState<string | null>(null);
    const { isPlaying: isSoundOn, toggle: toggleSound } = useAmbientSound();

    useEffect(() => {
        const init = async () => {
            setMounted(true);
            // Sync local data to backend once on mount
            await syncLocalDataToBackend();
            // Then fetch initial data
            fetchData();
        };
        init();
    }, []); // Empty dependency array ensures this runs once on mount

    useEffect(() => {
        // This useEffect will now only trigger on viewDate changes after initial mount
        if (mounted) {
            fetchData();
        }
    }, [viewDate, mounted]); // Added 'mounted' to dependencies to ensure it waits for initial sync/fetch

    const fetchData = async () => {
        setLoading(true);
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const start = new Date(year, month, 1).toISOString().split('T')[0];
        const end = new Date(year, month + 1, 0).toISOString().split('T')[0];
        try {
            const data = await api.getGarden(start, end);
            if (data && data.length > 0) {
                setEntries(data);
            } else {
                // Backend boş döndü — localStorage'a düş
                const localEntries = localSessionsToEntries(start, end);
                setEntries(localEntries);
            }
        } catch (error) {
            console.warn('Backend erişilemiyor, localStorage kullanılıyor:', error);
            // API yokken localStorage'dan oku
            const localEntries = localSessionsToEntries(start, end);
            setEntries(localEntries);
        } finally {
            setLoading(false);
        }
    };

    const changeMonth = (offset: number) => {
        const d = new Date(viewDate);
        d.setMonth(d.getMonth() + offset);
        setViewDate(d);
    };

    const days = useMemo(() => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDay = new Date(year, month, 1).getDay();
        const result: (number | null)[] = [];
        for (let i = 0; i < firstDay; i++) result.push(null);
        for (let i = 1; i <= daysInMonth; i++) result.push(i);
        return result;
    }, [viewDate]);

    const todayStr = new Date().toISOString().split('T')[0];
    const monthName = viewDate.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { month: 'long' });
    const yearNum = viewDate.getFullYear();
    const plantCount = entries.filter(e => e.growth_stage >= 2).length;

    // ── Streak calculation ──
    const streak = useMemo(() => {
        if (entries.length === 0) return 0;
        const sorted = [...entries]
            .map(e => e.date)
            .sort()
            .reverse();

        let count = 0;
        const today = new Date();
        const checkDate = new Date(today);

        // Check if today has an entry, if not start from yesterday
        const todayDateStr = checkDate.toISOString().split('T')[0];
        if (!sorted.includes(todayDateStr)) {
            checkDate.setDate(checkDate.getDate() - 1);
        }

        for (let i = 0; i < 365; i++) {
            const ds = checkDate.toISOString().split('T')[0];
            if (sorted.includes(ds)) {
                count++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }
        return count;
    }, [entries]);

    // Season (used in stats display)
    const currentMonth = new Date().getMonth();
    const season = currentMonth <= 1 || currentMonth === 11 ? 'winter'
        : currentMonth <= 4 ? 'spring'
            : currentMonth <= 7 ? 'summer' : 'autumn';


    // ── Achievements calculation ──
    const achievements = useMemo(() => {
        const badges: { id: string; icon: string; title: string; unlocked: boolean }[] = [
            { id: 'first', icon: '🌱', title: g.achievements.first, unlocked: entries.length >= 1 },
            { id: 'three', icon: '🌿', title: g.achievements.three, unlocked: entries.length >= 3 },
            { id: 'week', icon: '🌻', title: g.achievements.week, unlocked: streak >= 7 },
            { id: 'twoweek', icon: '🌳', title: g.achievements.twoweek, unlocked: streak >= 14 },
            { id: 'month', icon: '🏆', title: g.achievements.month, unlocked: streak >= 30 },
            { id: 'bloom5', icon: '💐', title: g.achievements.bloom5, unlocked: plantCount >= 5 },
            { id: 'bloom10', icon: '🎋', title: g.achievements.bloom10, unlocked: plantCount >= 10 },
            { id: 'writer', icon: '✍️', title: g.achievements.writer, unlocked: entries.filter(e => e.content && e.content.length > 100).length >= 5 },
        ];
        return badges;
    }, [entries, streak, plantCount, g.achievements]);

    const unlockedCount = achievements.filter(a => a.unlocked).length;

    // Show achievement toast when new one is unlocked
    useEffect(() => {
        const shownKey = 'garden-achievements-shown';
        const shown = JSON.parse(localStorage.getItem(shownKey) || '[]') as string[];
        const newlyUnlocked = achievements.find(a => a.unlocked && !shown.includes(a.id));
        if (newlyUnlocked) {
            setAchievementToast(`${newlyUnlocked.icon} ${newlyUnlocked.title}!`);
            localStorage.setItem(shownKey, JSON.stringify([...shown, newlyUnlocked.id]));
            setTimeout(() => setAchievementToast(null), 3500);
        }
    }, [achievements]);

    // ── Stats calculation ──
    const stats = useMemo(() => {
        const totalEntries = entries.length;
        const totalPlants = entries.filter(e => e.growth_stage >= 2).length;
        const totalBlooms = entries.filter(e => e.growth_stage >= 4).length;
        const withContent = entries.filter(e => e.content && e.content.trim().length > 0);
        const avgLength = withContent.length > 0
            ? Math.round(withContent.reduce((sum, e) => sum + e.content.length, 0) / withContent.length)
            : 0;

        // Most active weekday
        const dayCounts = [0, 0, 0, 0, 0, 0, 0];
        entries.forEach(e => {
            const d = new Date(e.date + 'T00:00:00').getDay();
            dayCounts[d]++;
        });
        const maxDay = dayCounts.indexOf(Math.max(...dayCounts));
        const dayNames = language === 'tr'
            ? ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']
            : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        return { totalEntries, totalPlants, totalBlooms, avgLength, mostActiveDay: dayNames[maxDay] };
    }, [entries, language]);

    return (
        <div
            className={`w-full flex flex-col transition-opacity duration-1000 ${mounted ? 'opacity-100' : 'opacity-0'}`}
            style={{ fontFamily: 'var(--font-body)' }}
        >

            {/* ════════════════════════════
                 CONTENT AREA
            ════════════════════════════ */}

            {/* Header */}
            <header className="relative z-30 pt-4 pb-4 px-6" style={{ animation: 'garden-fade-in 1.2s ease forwards' }}>

                {/* Sound + Stats toggle row */}
                <div className="flex items-center justify-end gap-2 mb-4 max-w-md mx-auto">

                    {/* Achievements button */}
                    <div className="relative">
                        <button
                            onClick={() => setShowStats(!showStats)}
                            className="p-2 rounded-full transition-all hover:bg-white/20 active:scale-90"
                            style={{
                                color: isNight ? '#e8c888' : 'var(--garden-earth-warm)',
                                opacity: 0.6,
                            }}
                            title={g.statsLabels.achievementsTitle}
                        >
                            <span style={{ fontSize: '14px' }}>🏆</span>
                        </button>
                        {unlockedCount > 0 && (
                            <div
                                className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center"
                                style={{
                                    background: isNight ? '#5a9a5a' : '#4a8a3a',
                                    fontSize: '8px',
                                    fontWeight: 700,
                                    color: 'white',
                                }}
                            >
                                {unlockedCount}
                            </div>
                        )}
                    </div>

                    {/* Sound toggle */}
                    <button
                        onClick={toggleSound}
                        className="p-2 rounded-full transition-all hover:bg-white/20 active:scale-90"
                        style={{
                            color: isNight ? '#8aaa8a' : 'var(--garden-leaf-mid)',
                            opacity: isSoundOn ? 1 : 0.4,
                        }}
                        title={isSoundOn ? 'Mute' : 'Ambient Sound'}
                    >
                        {isSoundOn ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                                <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
                            </svg>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                                <line x1="23" y1="9" x2="17" y2="15" />
                                <line x1="17" y1="9" x2="23" y2="15" />
                            </svg>
                        )}
                    </button>
                </div>

                {/* Stats Panel (collapsible) */}
                {showStats && (
                    <div
                        className="max-w-md mx-auto mb-5 rounded-2xl overflow-hidden animate-garden-in"
                        style={{
                            background: isNight
                                ? 'linear-gradient(135deg, rgba(30,45,30,0.8), rgba(20,35,20,0.9))'
                                : 'linear-gradient(135deg, rgba(255,255,255,0.7), rgba(245,250,245,0.8))',
                            border: `1px solid ${isNight ? 'rgba(80,120,80,0.15)' : 'rgba(0,0,0,0.05)'}`,
                            backdropFilter: 'blur(10px)',
                            boxShadow: isNight
                                ? '0 8px 24px rgba(0,0,0,0.3)'
                                : '0 4px 16px rgba(0,0,0,0.06)',
                        }}
                    >
                        {/* Stats Grid */}
                        <div className="grid grid-cols-4 gap-1 p-3">
                            {[
                                { label: g.statsLabels.entries, value: stats.totalEntries, icon: '📝' },
                                { label: g.statsLabels.plants, value: stats.totalPlants, icon: '🌱' },
                                { label: g.statsLabels.blooms, value: stats.totalBlooms, icon: '🌸' },
                                { label: g.statsLabels.avgWords, value: stats.avgLength, icon: '✍️' },
                            ].map((s, i) => (
                                <div key={i} className="text-center py-2">
                                    <div style={{ fontSize: '16px' }}>{s.icon}</div>
                                    <div style={{
                                        fontSize: '18px',
                                        fontWeight: 700,
                                        color: isNight ? '#f0fdf4' : 'var(--garden-earth-dark)',
                                        fontFamily: 'var(--font-display)',
                                    }}>
                                        {s.value}
                                    </div>
                                    <div style={{
                                        fontSize: '9px',
                                        color: isNight ? '#bbf7d0' : 'var(--garden-text-whisper)',
                                        letterSpacing: '0.5px',
                                    }}>
                                        {s.label}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Extra stats line */}
                        <div
                            className="flex items-center justify-center gap-4 px-3 py-2"
                            style={{
                                borderTop: `1px solid ${isNight ? 'rgba(80,120,80,0.1)' : 'rgba(0,0,0,0.04)'}`,
                                fontSize: '10px',
                                color: isNight ? '#6a8a6a' : 'var(--garden-text-whisper)',
                            }}
                        >
                            <span>{g.statsLabels.mostActive}: <strong>{stats.mostActiveDay}</strong></span>
                            <span>{g.statsLabels.season}: <strong>{g.seasons[season]}</strong></span>
                        </div>

                        {/* Achievements */}
                        <div
                            className="px-3 py-2"
                            style={{
                                borderTop: `1px solid ${isNight ? 'rgba(80,120,80,0.1)' : 'rgba(0,0,0,0.04)'}`,
                            }}
                        >
                            <div style={{
                                fontSize: '9px',
                                fontWeight: 600,
                                letterSpacing: '1px',
                                textTransform: 'uppercase' as const,
                                color: isNight ? '#7a9a7a' : 'var(--garden-text-whisper)',
                                marginBottom: '6px',
                            }}>
                                {g.statsLabels.achievementsTitle} ({unlockedCount}/{achievements.length})
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {achievements.map(a => (
                                    <div
                                        key={a.id}
                                        className="flex items-center gap-1 px-2 py-1 rounded-lg"
                                        title={a.title}
                                        style={{
                                            background: a.unlocked
                                                ? (isNight ? 'rgba(80,120,80,0.2)' : 'rgba(100,160,100,0.1)')
                                                : (isNight ? 'rgba(40,50,40,0.3)' : 'rgba(0,0,0,0.03)'),
                                            opacity: a.unlocked ? 1 : 0.4,
                                            border: `1px solid ${a.unlocked
                                                ? (isNight ? 'rgba(80,120,80,0.2)' : 'rgba(100,160,100,0.1)')
                                                : 'transparent'
                                                }`,
                                        }}
                                    >
                                        <span style={{ fontSize: '12px', filter: a.unlocked ? 'none' : 'grayscale(1)' }}>
                                            {a.icon}
                                        </span>
                                        <span style={{
                                            fontSize: '9px',
                                            color: isNight ? '#d1fae5' : 'var(--garden-earth-mid)',
                                            fontWeight: a.unlocked ? 500 : 400,
                                        }}>
                                            {a.title}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
                <div className="flex items-center justify-between max-w-md mx-auto">
                    <button onClick={() => changeMonth(-1)}
                        className="p-3 rounded-full transition-all duration-500 hover:bg-white/20 active:scale-95"
                        style={{ color: isNight ? '#a8b8a8' : 'var(--garden-earth-warm)' }}
                        aria-label="Previous month">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                            <path d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>

                    <div className="text-center select-none">
                        <h1 className="leading-tight" style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '2rem', fontWeight: 400, fontStyle: 'italic',
                            color: isNight ? '#d4d8d4' : 'var(--garden-text)',
                            letterSpacing: '-0.02em',
                            textShadow: isNight ? '0 0 20px rgba(200,220,255,0.15)' : '0 1px 8px rgba(255,255,255,0.3)',
                        }}>
                            {monthName}
                        </h1>
                        <p className="mt-1" style={{
                            fontSize: '11px', fontWeight: 300, letterSpacing: '3px', textTransform: 'uppercase',
                            color: isNight ? '#8a9a8a' : 'var(--garden-text-whisper)',
                        }}>
                            {yearNum}
                        </p>
                    </div>

                    <button onClick={() => changeMonth(1)}
                        className="p-3 rounded-full transition-all duration-500 hover:bg-white/20 active:scale-95"
                        style={{ color: isNight ? '#a8b8a8' : 'var(--garden-earth-warm)' }}
                        aria-label="Next month">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                            <path d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>

                {/* ── Status Row: plants + streak ── */}
                <div className="flex items-center justify-center gap-4 mt-3">
                    {plantCount > 0 && (
                        <p className="animate-garden-in" style={{
                            fontSize: '11px', fontStyle: 'italic',
                            color: isNight ? '#8aaa8a' : 'var(--garden-leaf-mid)',
                            animationDelay: '0.3s', opacity: 0,
                        }}>
                            🌱 {plantCount} {plantCount === 1 ? g.plantSingular : g.plantPlural}
                        </p>
                    )}

                    {/* ── Streak Wooden Sign ── */}
                    {streak > 0 && (
                        <div className="animate-garden-in flex items-center gap-1.5 px-3 py-1 rounded-lg"
                            style={{
                                animationDelay: '0.5s', opacity: 0,
                                background: isNight
                                    ? 'linear-gradient(135deg, rgba(60,45,25,0.6), rgba(50,35,20,0.7))'
                                    : 'linear-gradient(135deg, rgba(139,115,85,0.15), rgba(180,155,120,0.2))',
                                border: `1px solid ${isNight ? 'rgba(100,80,50,0.3)' : 'rgba(139,115,85,0.15)'}`,
                                boxShadow: isNight
                                    ? '0 2px 8px rgba(0,0,0,0.2)'
                                    : '0 1px 4px rgba(139,115,85,0.1)',
                            }}>
                            <span style={{ fontSize: '13px' }}>🔥</span>
                            <span style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                color: isNight ? '#e8c888' : 'var(--garden-earth-warm)',
                                fontFamily: 'var(--font-body)',
                            }}>
                                {streak}
                            </span>
                            <span style={{
                                fontSize: '10px',
                                color: isNight ? '#a89868' : 'var(--garden-earth-mid)',
                                fontStyle: 'italic',
                            }}>
                                {streak === 1 ? g.daySingular : g.dayPlural}
                            </span>
                        </div>
                    )}
                </div>
            </header>

            {/* Weekday + Field (single glass panel to avoid visual jitter) */}
            <div className="flex-1 relative z-10 px-3 pb-48">
                <div
                    className="max-w-lg mx-auto rounded-3xl p-2"
                    style={{
                        background: isNight ? 'rgba(10, 18, 12, 0.22)' : 'rgba(255,255,255,0.22)',
                        border: `1px solid ${isNight ? 'rgba(120, 200, 140, 0.10)' : 'rgba(255,255,255,0.28)'}`,
                        backdropFilter: 'blur(10px)',
                        boxShadow: isNight ? '0 10px 40px rgba(0,0,0,0.28)' : '0 10px 40px rgba(0,0,0,0.08)',
                    }}
                >
                    {/* Weekday labels */}
                    <div className="grid grid-cols-7 mb-2">
                        {(language === 'tr'
                            ? ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']
                            : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                        ).map((d, i) => (
                            <div key={i} className="text-center py-1.5" style={{
                                fontSize: '9px', fontWeight: 800, letterSpacing: '0.8px',
                                color: isNight ? '#9be3b0' : '#2d4d12',
                                textShadow: isNight
                                    ? '0 1px 4px rgba(0,0,0,0.9)'
                                    : '0 1px 6px rgba(255,255,255,1)',
                                opacity: 0.95,
                            }}>
                                {d}
                            </div>
                        ))}
                    </div>

                    {/* The Garden Field (fixed row height -> no block shifting) */}
                    <div
                        className="grid grid-cols-7"
                        style={{ columnGap: '2px', rowGap: '6px', gridAutoRows: '148px' }}
                    >
                        {days.map((day, i) => {
                            if (!day) return <div key={`empty-${i}`} className="h-full" />;
                            const dateStr = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                            const entry = entries.find(e => e.date === dateStr);
                            const isToday = dateStr === todayStr;
                            return (
                                <SoilTile
                                    key={day}
                                    day={day}
                                    entry={entry}
                                    isToday={isToday}
                                    onClick={() => onSelectDay({ day, dateStr, entry })}
                                    isNight={isNight}
                                />
                            );
                        })}
                    </div>
                </div>
            </div>



            {/* Loading mist — adapts to day/night */}
            {loading && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
                    style={{
                        background: isNight
                            ? 'rgba(8, 18, 12, 0.65)'
                            : 'rgba(232, 243, 232, 0.5)',
                        backdropFilter: 'blur(8px)',
                        transition: 'opacity 0.5s ease',
                    }}
                >
                    <p
                        className="animate-breathe"
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontStyle: 'italic',
                            fontSize: '16px',
                            color: isNight ? '#86efac' : 'var(--garden-earth-warm)',
                            letterSpacing: '0.5px',
                            textShadow: isNight ? '0 0 20px rgba(34, 197, 94, 0.2)' : 'none',
                        }}
                    >
                        {language === 'tr' ? 'büyüyor…' : 'growing…'}
                    </p>
                </div>
            )}

            {/* Day Detail Modal - MOVED TO PARENT */}

            {/* Achievement Toast */}
            {achievementToast && (
                <div
                    className="fixed top-6 left-1/2 z-[200] animate-garden-in"
                    style={{
                        transform: 'translateX(-50%)',
                        background: isNight
                            ? 'linear-gradient(135deg, rgba(40,60,40,0.95), rgba(30,50,30,0.98))'
                            : 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(250,255,250,0.98))',
                        border: `1px solid ${isNight ? 'rgba(100,160,100,0.2)' : 'rgba(100,160,100,0.15)'}`,
                        borderRadius: '16px',
                        padding: '10px 20px',
                        boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                        backdropFilter: 'blur(12px)',
                        whiteSpace: 'nowrap',
                    }}
                >
                    <span style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: isNight ? '#c8e8c8' : 'var(--garden-leaf-mid)',
                    }}>
                        {achievementToast}
                    </span>
                </div>
            )}
        </div>
    );
};
