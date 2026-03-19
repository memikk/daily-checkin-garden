import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { CrystalSlot } from './CrystalSlot';
// Ambient sound removed — cosmic sound-free experience
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import type { GardenEntry } from '../../services/api';
import { syncLocalDataToBackend, getAllSessions } from '../../services/storage';
import { ArrowLeft2, ArrowRight2 } from 'iconsax-react';
import { StarfieldCanvas } from '../ui/StarfieldCanvas';
import { AuroraBackground } from '../ui/AuroraBackground';

interface GardenCalendarProps {
    onSelectDay: (day: { day: number; dateStr: string; entry: GardenEntry | undefined } | null) => void;
    isNight: boolean;
}

/** Mooddan taşın enerji/parlaklık seviyesini (eskiden büyüme aşaması) türetir */
function moodToStoneEnergy(mood?: string): number {
    if (!mood) return 1;
    const map: Record<string, number> = {
        energetic: 5, good: 5, happy: 5,
        calm: 4, okay: 3, normal: 3,
        anxious: 2, hard: 2, reluctant: 2,
        exhausted: 1, 'very-hard': 1, easy: 4,
    };
    return map[mood] ?? 2;
}

/** Mooddan taş tipini (crystal / meteorit vb.) türetir */
function moodToStoneType(mood?: string): number {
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
            plant_id: moodToStoneType(s.mood),
            growth_stage: moodToStoneEnergy(s.mood),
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
    const g = t.universe;
    const [viewDate, setViewDate] = useState(new Date());
    const [entries, setEntries] = useState<GardenEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [achievementToast, setAchievementToast] = useState<string | null>(null);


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

    // Auto-scroll to today-node when calendar loads in
    useEffect(() => {
        if (!loading && mounted) {
            // Slight delay so DOM can paint the snap items
            setTimeout(() => {
                const todayEl = document.getElementById('today-node');
                if (todayEl) {
                    todayEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 500);
        }
    }, [loading, mounted]);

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

    // ── Orbital Carousel Logic ──
    const validDays = useMemo(() => days.filter(d => d !== null) as number[], [days]);
    const todayIndex = useMemo(() => validDays.indexOf(new Date().getDate()), [validDays]);
    
    // Set initial index to today if we are in current month, otherwise the last day of the viewed month
    const [activeIndex, setActiveIndex] = useState(todayIndex !== -1 ? todayIndex : validDays.length - 1);

    // Ensure activeIndex is valid when month changes
    useEffect(() => {
        if (todayIndex !== -1) {
            setActiveIndex(todayIndex);
        } else {
            setActiveIndex(validDays.length - 1);
        }
    }, [validDays, todayIndex]);

    const handleDragEnd = (_event: any, info: any) => {
        const threshold = 50;
        if (info.offset.x < -threshold) {
             // swiped left -> next day
             setActiveIndex(prev => Math.min(validDays.length - 1, prev + 1));
        } else if (info.offset.x > threshold) {
             // swiped right -> prev day
             setActiveIndex(prev => Math.max(0, prev - 1));
        }
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const monthName = viewDate.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { month: 'long' });
    const yearNum = viewDate.getFullYear();
    const stoneCount = entries.filter(e => e.growth_stage >= 2).length;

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
            { id: 'first', icon: '◈', title: g.achievements.first, unlocked: entries.length >= 1 },
            { id: 'three', icon: '🔮', title: g.achievements.three, unlocked: entries.length >= 3 },
            { id: 'week', icon: '💫', title: g.achievements.week, unlocked: streak >= 7 },
            { id: 'twoweek', icon: '🌌', title: g.achievements.twoweek, unlocked: streak >= 14 },
            { id: 'month', icon: '🪐', title: g.achievements.month, unlocked: streak >= 30 },
            { id: 'bloom5', icon: '⚡', title: g.achievements.bloom5, unlocked: stoneCount >= 5 },
            { id: 'bloom10', icon: '🪄', title: g.achievements.bloom10, unlocked: stoneCount >= 10 },
            { id: 'writer', icon: '✍️', title: g.achievements.writer, unlocked: entries.filter(e => e.content && e.content.length > 100).length >= 5 },
        ];
        return badges;
    }, [entries, streak, stoneCount, g.achievements]);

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
        const totalStones = entries.filter(e => e.growth_stage >= 2).length;
        const totalHighEnergy = entries.filter(e => e.growth_stage >= 4).length;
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

        return { totalEntries, totalStones, totalHighEnergy, avgLength, mostActiveDay: dayNames[maxDay] };
    }, [entries, language]);

    return (
        <div
            className={`w-full flex flex-col transition-opacity duration-1000 overflow-hidden ${mounted ? 'opacity-100' : 'opacity-0'}`}
            style={{ fontFamily: 'var(--font-body)', height: '100dvh' }}
        >
            {/* Cosmic Background (ReactBits inspired) */}
            <AuroraBackground intensity="medium" className="opacity-80" />
            <StarfieldCanvas starCount={200} speed={0.4} />

            {/* ════════════════════════════
                 CONTENT AREA
            ════════════════════════════ */}

            {/* Header */}
            <header className="relative z-50 pt-4 pb-4 px-6 flex-shrink-0" style={{ animation: 'garden-fade-in 1.2s ease forwards' }}>

                {/* Stats hover toggle */}
                <div className="flex items-center justify-end gap-2 mb-2 max-w-md mx-auto">
                    <div className="relative z-50">
                        <button
                            onClick={() => setShowStats(!showStats)}
                            className="p-2 rounded-full transition-all active:scale-90"
                            style={{
                                color: 'rgba(167,139,250,0.8)',
                                background: showStats ? 'rgba(124,58,237,0.15)' : 'transparent',
                                border: showStats ? '1px solid rgba(124,58,237,0.3)' : '1px solid transparent',
                            }}
                            title={g.statsLabels.achievementsTitle}
                        >
                            <span style={{ fontSize: '14px' }}>🪐</span>
                        </button>
                        {unlockedCount > 0 && (
                            <div
                                className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center pointer-events-none"
                                style={{
                                    background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
                                    fontSize: '8px',
                                    fontWeight: 700,
                                    color: 'white',
                                }}
                            >
                                {unlockedCount}
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats Panel (collapsible, fixed absolute to not affect layout) */}
                {showStats && (
                    <div
                        className="absolute top-16 left-6 right-6 z-[100] max-w-md mx-auto mb-5 rounded-2xl overflow-hidden animate-garden-in"
                        style={{
                            background: 'linear-gradient(135deg, rgba(10,8,30,0.88), rgba(20,10,50,0.92))',
                            border: '1px solid rgba(124,58,237,0.15)',
                            backdropFilter: 'blur(16px)',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(167,139,250,0.06)',
                        }}
                    >
                        {/* Stats Grid */}
                        <div className="grid grid-cols-4 gap-1 p-3">
                            {[
                                { label: g.statsLabels.entries, value: stats.totalEntries, icon: '📝' },
                                { label: g.statsLabels.crystals, value: stats.totalStones, icon: '💎' },
                                { label: g.statsLabels.fullPower, value: stats.totalHighEnergy, icon: '✨' },
                                { label: g.statsLabels.avgWords, value: stats.avgLength, icon: '✍️' },
                            ].map((s, i) => (
                                <div key={i} className="text-center py-2">
                                    <div style={{ fontSize: '16px' }}>{s.icon}</div>
                                    <div style={{
                                        fontSize: '18px',
                                        fontWeight: 700,
                                        color: 'rgba(196,181,253,0.9)',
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
                <div className="flex items-center justify-between max-w-md mx-auto pointer-events-auto">
                    <motion.button onClick={() => changeMonth(-1)}
                        whileHover={{ scale: 1.15, x: -2 }} whileTap={{ scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                        className="p-3 rounded-full transition-all duration-500 hover:bg-white/20"
                        style={{ color: isNight ? '#a8b8a8' : 'var(--garden-earth-warm)' }}
                        aria-label="Previous month">
                        <ArrowLeft2 size={20} color={isNight ? '#a8b8a8' : 'var(--garden-earth-warm)'} variant="Linear" />
                    </motion.button>

                    <div className="text-center select-none">
                        <h1 className="leading-tight pointer-events-none" style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '2rem', fontWeight: 400, fontStyle: 'italic',
                            color: isNight ? '#d4d8d4' : 'var(--garden-text)',
                            letterSpacing: '-0.02em',
                            textShadow: isNight ? '0 0 20px rgba(200,220,255,0.15)' : '0 1px 8px rgba(255,255,255,0.3)',
                        }}>
                            {monthName}
                        </h1>
                        <p className="mt-1 pointer-events-none" style={{
                            fontSize: '11px', fontWeight: 300, letterSpacing: '3px', textTransform: 'uppercase',
                            color: isNight ? '#8a9a8a' : 'var(--garden-text-whisper)',
                        }}>
                            {yearNum}
                        </p>
                    </div>

                    <motion.button onClick={() => changeMonth(1)}
                        whileHover={{ scale: 1.15, x: 2 }} whileTap={{ scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                        className="p-3 rounded-full transition-all duration-500 hover:bg-white/20"
                        style={{ color: isNight ? '#a8b8a8' : 'var(--garden-earth-warm)' }}
                        aria-label="Next month">
                        <ArrowRight2 size={20} color={isNight ? '#a8b8a8' : 'var(--garden-earth-warm)'} variant="Linear" />
                    </motion.button>
                </div>

                {/* ── Status Row: gems + streak ── */}
                <div className="flex items-center justify-center gap-4 mt-3 pointer-events-none">
                    {stoneCount > 0 && (
                        <p className="animate-garden-in" style={{
                            fontSize: '11px',
                            color: 'rgba(167,139,250,0.8)',
                            fontFamily: '"SF Mono", monospace',
                            letterSpacing: '0.05em',
                            animationDelay: '0.3s', opacity: 0,
                        }}>
                            ◈ {stoneCount} {language === 'tr' ? 'kristal' : 'crystals'}
                        </p>
                    )}

                    {/* ── Streak Wooden Sign ── */}
                    {streak > 0 && (
                        <motion.div
                            className="animate-garden-in flex items-center gap-2 px-4 py-2 rounded-2xl relative overflow-hidden"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5, type: 'spring', stiffness: 300, damping: 20 }}
                            style={{
                                background: isNight
                                    ? 'linear-gradient(135deg, rgba(60,30,10,0.7), rgba(80,40,10,0.8))'
                                    : 'linear-gradient(135deg, rgba(255,237,200,0.75), rgba(255,210,140,0.8))',
                                border: `1px solid ${isNight ? 'rgba(255,140,30,0.35)' : 'rgba(230,120,20,0.3)'}`,
                                boxShadow: isNight
                                    ? '0 0 20px rgba(255,140,30,0.18), 0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,200,100,0.1)'
                                    : '0 0 16px rgba(255,160,40,0.2), 0 4px 12px rgba(0,0,0,0.08)',
                                backdropFilter: 'blur(8px)',
                            }}
                        >
                            {/* Glow pulse ring */}
                            <motion.div
                                className="absolute inset-0 rounded-2xl pointer-events-none"
                                animate={{ boxShadow: ['0 0 12px rgba(255,120,20,0.1)', '0 0 24px rgba(255,140,30,0.25)', '0 0 12px rgba(255,120,20,0.1)'] }}
                                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                            />
                            {/* Flame icon with bounce */}
                            <motion.span
                                animate={{ y: [0, -2, 0, -1, 0], scale: [1, 1.12, 1, 1.06, 1] }}
                                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                                style={{ fontSize: '18px', filter: 'drop-shadow(0 0 6px rgba(255,140,30,0.7))' }}
                            >🔥</motion.span>
                            {/* Count */}
                            <div className="flex flex-col items-start">
                                <span style={{
                                    fontSize: '16px',
                                    fontWeight: 800,
                                    lineHeight: 1,
                                    color: isNight ? '#fcd78a' : '#92400e',
                                    fontFamily: 'var(--font-display)',
                                    textShadow: isNight ? '0 0 10px rgba(255,200,80,0.5)' : 'none',
                                    letterSpacing: '-0.02em',
                                }}>{streak}</span>
                                <span style={{
                                    fontSize: '9px',
                                    color: isNight ? '#d97706' : '#b45309',
                                    fontStyle: 'italic',
                                    letterSpacing: '0.02em',
                                }}>{streak === 1 ? g.daySingular : g.dayPlural}</span>
                            </div>
                        </motion.div>
                    )}
                </div>
            </header>

            {/* Cosmic Field — 3D Orbital Carousel */}
            <motion.div
                className="flex-1 relative z-10 w-full"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.05}
                onDragEnd={handleDragEnd}
                style={{
                    perspective: '1200px',
                    touchAction: 'pan-y',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transformStyle: 'preserve-3d'
                }}
            >
                <div 
                    className="relative w-full max-w-2xl h-full"
                    style={{ transformStyle: 'preserve-3d' }}
                >
                    {validDays.map((day, i) => {
                        const dateStr = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const entry = entries.find(e => e.date === dateStr);
                        const isToday = dateStr === todayStr;

                        // 3D CoverFlow Math
                        const diff = i - activeIndex; 
                        const absDiff = Math.abs(diff);
                        const sign = Math.sign(diff);
                        
                        // Items beyond threshold are hidden deep back
                        const isVisible = absDiff <= 5;
                        if (!isVisible) return null;

                        // Cover flow logic:
                        // Center item is big, front facing (rotY = 0)
                        // Side items spread out horizontally (x), push back smoothly (z), tilt towards center (rotateY)
                        const spreadFactor = 120; // Distance between items
                        const depthFactor = 80;  // How far back non-active items go
                        const tiltAngle = 35;    // The degree to which side cards tilt inward
                        
                        const x = diff * spreadFactor;
                        const z = -absDiff * depthFactor;
                        
                        // Active item = 0 rotation. Right items (-) rotate inward. Left items (+) rotate inward.
                        const rotateY = sign !== 0 ? sign * -tiltAngle : 0;
                        const scale = 1.2 - (absDiff * 0.12);

                        return (
                            <motion.div
                                key={day}
                                id={isToday ? 'today-node' : `day-node-${day}`}
                                className="absolute top-1/2 left-1/2 flex justify-center items-center"
                                initial={false}
                                animate={{
                                    x: `calc(-50% + ${x}px)`,
                                    y: '-50%',
                                    z: z,
                                    rotateY: rotateY,
                                    scale: scale,
                                    opacity: 1 - (absDiff * 0.15),
                                    filter: absDiff > 0 ? `blur(${absDiff}px)` : 'blur(0px)'
                                }}
                                transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                                style={{
                                    width: '130px',
                                    height: '130px',
                                    transformStyle: 'preserve-3d',
                                    zIndex: 50 - absDiff,
                                }}
                            >
                                <CrystalSlot
                                    day={day}
                                    entry={entry}
                                    isToday={isToday}
                                    onClick={() => {
                                        if (diff === 0) {
                                            // Open active item
                                            onSelectDay({ day, dateStr, entry });
                                        } else {
                                            // Bring clicked item to front
                                            setActiveIndex(i);
                                        }
                                    }}
                                     isNight={isNight}
                                 />
                             </motion.div>
                        );
                    })}
                </div>
            </motion.div>
 
             {/* Pagination / Controls Area (Moved Closer to Carousel) */}
             <div className="relative z-50 flex-shrink-0 flex items-center justify-center gap-12 bg-transparent pb-10 pt-4 pointer-events-none w-full max-w-sm mx-auto">
                  <motion.button 
                     onClick={() => setActiveIndex(prev => Math.max(0, prev - 1))}
                     whileHover={{ scale: 1.15, x: -2 }}
                     whileTap={{ scale: 0.9 }}
                     className="p-3 rounded-full bg-white/5 border border-white/10 backdrop-blur-md pointer-events-auto"
                     disabled={activeIndex === 0}
                     style={{ opacity: activeIndex === 0 ? 0.3 : 1, boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}
                  >
                     <ArrowLeft2 size={24} color="#a78bfa" variant="Linear" />
                  </motion.button>
                 
                 <div className="text-center font-bold text-sm text-[rgba(167,139,250,0.9)] tracking-[0.2em] pointer-events-auto filter drop-shadow-[0_2px_8px_rgba(167,139,250,0.5)]" style={{ fontFamily: 'var(--font-display)' }}>
                    DAY {validDays[activeIndex]} 
                 </div>

                 <motion.button 
                     onClick={() => setActiveIndex(prev => Math.min(validDays.length - 1, prev + 1))}
                     whileHover={{ scale: 1.15, x: 2 }}
                     whileTap={{ scale: 0.9 }}
                     className="p-3 rounded-full bg-white/5 border border-white/10 backdrop-blur-md pointer-events-auto"
                     disabled={activeIndex === validDays.length - 1}
                     style={{ opacity: activeIndex === validDays.length - 1 ? 0.3 : 1, boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}
                  >
                     <ArrowRight2 size={24} color="#a78bfa" variant="Linear" />
                  </motion.button>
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
                            fontSize: '16px',
                            color: 'rgba(148,163,184,0.7)',
                            letterSpacing: '0.1em',
                            fontFamily: '"SF Mono", monospace',
                        }}
                    >
                        {language === 'tr' ? 'yükleniyor…' : 'loading…'}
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
