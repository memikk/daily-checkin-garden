/**
 * GardenScreen — Zihin Bahçesi / Garden of Mind
 *
 * Premium full-screen garden component.
 * Visual layers:
 *   – Time-of-day sky gradient
 *   – Pixel sun / moon
 *   – Star field (night)
 *   – Drifting pixel clouds (day)
 *   – Ambient fireflies / pollen particles
 *   – Seasonal falling particles (snow / petals / leaves / pollen)
 *   – Pixel landscape silhouette (mountains, trees, ground, path)
 *   – Ground vignette
 *
 * NOTE: Focus-based auto-refresh removed (caused lag).
 */
import { useState, useEffect, useMemo } from 'react';
import { ViewTransition } from './ViewTransition';
import { GardenCalendar } from './Garden/GardenCalendar';
import { DayDetailModal } from './Garden/DayDetailModal';
import { useLanguage } from '../contexts/LanguageContext';
import { useCommunityPulse } from '../services/useCommunityPulse';
import { WhisperingTree } from './Garden/WhisperingTree';
import type { GardenEntry } from '../services/api';

interface GardenScreenProps {
    onBack: () => void;
}

/* ══════════════════════════════════════════════════
   TIME-OF-DAY THEME
══════════════════════════════════════════════════ */
function useTimeTheme() {
    const hour = new Date().getHours();
    return useMemo(() => {
        if (hour >= 5 && hour < 10) return {
            name: 'dawn' as const,
            skyTop: '#fce8b4', skyMid: '#f9c784', skyLow: '#f4a26b',
            groundFar: '#8aaa70', groundNear: '#6a9050',
            horizon: '#f4c478',
            sunColor: '#ffd700', sunX: 85, sunSize: 14,
            moonVisible: false,
            starCount: 0,
            cloudColor: '#fff4e0',
            ambientOverlay: 'rgba(255,200,100,0.08)',
            textColor: '#5a3800',
            isNight: false,
        };
        if (hour >= 10 && hour < 17) return {
            name: 'day' as const,
            skyTop: '#87ceeb', skyMid: '#b0ddf5', skyLow: '#d4eef8',
            groundFar: '#78b860', groundNear: '#5a9648',
            horizon: '#c8e8f0',
            sunColor: '#fff176', sunX: 70, sunSize: 18,
            moonVisible: false,
            starCount: 0,
            cloudColor: '#ffffff',
            ambientOverlay: 'rgba(200,240,200,0.06)',
            textColor: '#1a4a1a',
            isNight: false,
        };
        if (hour >= 17 && hour < 20) return {
            name: 'sunset' as const,
            skyTop: '#c84b11', skyMid: '#e07038', skyLow: '#f0a060',
            groundFar: '#4a6040', groundNear: '#384a30',
            horizon: '#f4a060',
            sunColor: '#ff8c42', sunX: 15, sunSize: 20,
            moonVisible: false,
            starCount: 3,
            cloudColor: '#ffc080',
            ambientOverlay: 'rgba(255,120,30,0.1)',
            textColor: '#2a1200',
            isNight: false,
        };
        return {
            name: 'night' as const,
            skyTop: '#0a0e1a', skyMid: '#111827', skyLow: '#1a2535',
            groundFar: '#1a2a1a', groundNear: '#0e1a0e',
            horizon: '#1a2535',
            sunColor: 'rgba(200,220,255,0.7)', sunX: 78, sunSize: 12,
            moonVisible: true,
            starCount: 30,
            cloudColor: 'rgba(80,100,130,0.5)',
            ambientOverlay: 'rgba(100,120,200,0.06)',
            textColor: '#a8c8a8',
            isNight: true,
        };
    }, [hour]);
}

/* ══════════════════════════════════════════════════
   FLUID LANDSCAPE — The full scene SVG (Depth of Field)
══════════════════════════════════════════════════ */
function FluidLandscape() {
    const theme = useTimeTheme();

    // Night palette uses dark greens, Dawn/Sunset uses warm silhouettes, Day uses bright greens
    const pDistant = theme.isNight ? '#101a14' : theme.name === 'dawn' ? '#d99e6a' : theme.name === 'sunset' ? '#b05a30' : '#88c078';
    const pMid = theme.isNight ? '#142214' : theme.name === 'dawn' ? '#c48a5a' : theme.name === 'sunset' ? '#8a4025' : '#68a855';
    const pNear = theme.isNight ? '#0a140a' : theme.name === 'dawn' ? '#a57348' : theme.name === 'sunset' ? '#5c2d1c' : '#4a8a38';
    const pGround = theme.isNight ? '#081008' : theme.name === 'dawn' ? '#8a603a' : theme.name === 'sunset' ? '#3d1e12' : '#3a7a28';

    return (
        <svg
            className="absolute bottom-0 left-0 w-full pointer-events-none z-[15]"
            style={{ height: '220px', minHeight: '200px' }}
            viewBox="0 0 1000 200"
            preserveAspectRatio="none"
        >
            {/* Distant Hills */}
            <path
                d="M0,140 Q150,90 300,120 T600,100 T1000,130 L1000,200 L0,200 Z"
                fill={pDistant} opacity={0.8}
            />

            {/* Mid Hills */}
            <path
                d="M0,165 Q200,120 450,145 T850,130 T1000,155 L1000,200 L0,200 Z"
                fill={pMid} opacity={0.9}
            />

            {/* Near Ground Swoop */}
            <path
                d="M0,195 Q250,150 500,175 T1000,160 L1000,200 L0,200 Z"
                fill={pNear}
            />

            {/* Flat Base fill to connect smoothly */}
            <rect x="0" y="195" width="1000" height="5" fill={pGround} />
        </svg>
    );
}

/* ══════════════════════════════════════════════════
   FLUID CLOUDS (Atmospheric Sky)
══════════════════════════════════════════════════ */
function FluidClouds({ isNight }: { isNight: boolean }) {
    if (isNight) return null;
    const clouds = [
        { top: '8%', animDur: '48s', animDelay: '0s', col: '#ffffff', opacity: 0.9, scale: 1.2 },
        { top: '15%', animDur: '65s', animDelay: '15s', col: '#f8fdf8', opacity: 0.75, scale: 0.8 },
        { top: '5%', animDur: '80s', animDelay: '30s', col: '#ffffff', opacity: 0.6, scale: 1.0 },
    ];

    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
            {clouds.map((c, i) => (
                <div key={i} className="absolute"
                    style={{
                        top: c.top,
                        left: '-200px',
                        opacity: c.opacity,
                        transform: `scale(${c.scale})`,
                        animation: `cloud-scroll ${c.animDur} ${c.animDelay} linear infinite`
                    }}>
                    <svg width="140" height="60" viewBox="0 0 140 60">
                        <path
                            d="M30 40 A20 20 0 0 1 50 20 A25 25 0 0 1 95 25 A15 15 0 0 1 110 40 Z"
                            fill={c.col}
                        />
                    </svg>
                </div>
            ))}
        </div>
    );
}

/* ══════════════════════════════════════════════════
   PIXEL SUN / MOON
══════════════════════════════════════════════════ */
function PixelSunMoon() {
    const theme = useTimeTheme();
    const PX = 5;
    const sunPixels = [' XXX ', 'XXXXX', 'XXXXX', 'XXXXX', ' XXX '];
    const moonPixels = ['  MM ', ' MMMM', ' MMMM', ' MMMM', '  MM '];
    const shape = theme.moonVisible ? moonPixels : sunPixels;
    const col = theme.moonVisible ? '#e8e0d0' : theme.sunColor;
    const posLeft = theme.sunX < 50 ? `${theme.sunX}%` : undefined;
    const posRight = theme.sunX >= 50 ? `${100 - theme.sunX}%` : undefined;
    const glow = theme.moonVisible
        ? 'rgba(200,215,255,0.2)'
        : theme.name === 'day' ? 'rgba(255,240,100,0.3)'
            : theme.name === 'dawn' ? 'rgba(255,200,80,0.35)'
                : 'rgba(255,140,60,0.3)';

    return (
        <div className="absolute z-[1] pointer-events-none"
            style={{ top: '5%', left: posLeft, right: posRight, filter: `drop-shadow(0 0 ${theme.moonVisible ? 8 : 14}px ${glow})` }}>
            <svg width={shape[0].length * PX} height={shape.length * PX} style={{ imageRendering: 'pixelated' }}>
                {shape.map((row, ri) =>
                    [...row].map((ch, ci) =>
                        ch !== ' ' ? (
                            <rect key={`${ri}-${ci}`}
                                x={ci * PX} y={ri * PX}
                                width={PX} height={PX}
                                fill={col} shapeRendering="crispEdges" />
                        ) : null
                    )
                )}
            </svg>
        </div>
    );
}

/* ══════════════════════════════════════════════════
   STARS (night only)
══════════════════════════════════════════════════ */
function StarField({ count }: { count: number }) {
    const stars = useMemo(() =>
        Array.from({ length: count }, (_, i) => ({
            x: `${(i * 31 + 7) % 95}%`,
            y: `${(i * 17 + 3) % 45}%`,
            size: 1 + (i % 3 === 0 ? 2 : i % 2 === 0 ? 3 : 2),
            delay: `${(i * 0.7) % 5}s`,
            dur: `${2 + (i % 4)}s`,
        })),
        [count]
    );
    if (count === 0) return null;
    return (
        <div className="absolute inset-0 z-[1] pointer-events-none">
            {stars.map((s, i) => (
                <div key={i} className="absolute rounded-full"
                    style={{
                        left: s.x, top: s.y,
                        width: s.size, height: s.size,
                        background: '#fff',
                        animation: `star-twinkle ${s.dur} ${s.delay} ease-in-out infinite`,
                        opacity: 0.8,
                    }} />
            ))}
        </div>
    );
}

/* ══════════════════════════════════════════════════
   FIREFLIES (night) / POLLEN (day)
══════════════════════════════════════════════════ */
function AmbientParticles({ isNight }: { isNight: boolean }) {
    const particles = useMemo(() =>
        Array.from({ length: isNight ? 18 : 12 }, (_, i) => ({
            x: `${8 + (i * 37 + 13) % 84}%`,
            y: `${30 + (i * 53 + 7) % 55}%`,
            delay: `${(i * 1.3) % 6}s`,
            dur: `${3 + (i * 0.7) % 4}s`,
            size: isNight ? (2 + i % 3) : (3 + i % 4),
        })),
        [isNight]
    );
    return (
        <div className="absolute inset-0 z-[3] pointer-events-none overflow-hidden">
            {particles.map((p, i) => (
                <div key={i} className="absolute rounded-full"
                    style={{
                        left: p.x, top: p.y,
                        width: p.size, height: p.size,
                        background: isNight
                            ? 'radial-gradient(circle, rgba(160,255,120,0.9) 0%, rgba(120,255,80,0.3) 60%, transparent 100%)'
                            : 'radial-gradient(circle, rgba(255,240,160,0.8) 0%, rgba(255,220,100,0.3) 60%, transparent 100%)',
                        boxShadow: isNight
                            ? `0 0 ${p.size * 4}px rgba(120,255,80,0.4)`
                            : `0 0 ${p.size * 2}px rgba(255,210,80,0.25)`,
                        animation: `firefly-float ${p.dur} ${p.delay} ease-in-out infinite`,
                    }} />
            ))}
        </div>
    );
}

/* ══════════════════════════════════════════════════
   SEASONAL FALLING PARTICLES
══════════════════════════════════════════════════ */
function SeasonalParticles() {
    const month = new Date().getMonth();
    const season = month <= 1 || month === 11 ? 'winter'
        : month <= 4 ? 'spring'
            : month <= 7 ? 'summer' : 'autumn';

    const particles = useMemo(() => {
        const count = season === 'winter' ? 18 : season === 'spring' ? 12 : season === 'autumn' ? 10 : 6;
        return Array.from({ length: count }, (_, i) => ({
            left: `${3 + (i * 19 + 7) % 94}%`,
            delay: `${(i * 1.8) % 10}s`,
            dur: `${6 + (i * 1.2) % 8}s`,
            size: season === 'winter' ? 3 + (i % 3) : 4 + (i % 4),
            color: season === 'winter' ? '#e8f4ff'
                : season === 'spring' ? (i % 3 === 0 ? '#ffb3c8' : i % 3 === 1 ? '#ffd4b0' : '#c8b6ff')
                    : season === 'autumn' ? (i % 4 === 0 ? '#d4623b' : i % 4 === 1 ? '#e8a040' : i % 4 === 2 ? '#c45530' : '#d49430')
                        : 'rgba(180,240,160,0.4)',
            isSnow: season === 'winter',
        }));
    }, [season]);

    return (
        <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
            {particles.map((p, i) => (
                <div key={i} className="absolute"
                    style={{
                        left: p.left, top: '-12px',
                        width: p.size,
                        height: p.isSnow ? p.size : Math.round(p.size * 0.6),
                        background: p.color,
                        borderRadius: p.isSnow ? '50%' : '50% 0 50% 0',
                        opacity: p.isSnow ? 0.75 : 0.55,
                        animation: `petal-fall ${p.dur} ${p.delay} ease-in-out infinite`,
                        boxShadow: p.isSnow ? `0 0 ${p.size}px rgba(220,240,255,0.5)` : 'none',
                    }} />
            ))}
        </div>
    );
}

/* ══════════════════════════════════════════════════
   GLOBAL AURA (Community Presence)
══════════════════════════════════════════════════ */
function GlobalAura({ isNight }: { isNight: boolean }) {
    const { language } = useLanguage();

    // Fetch real-time active users from backend
    const activeUsers = useCommunityPulse();

    // Estimate a calm ratio for the garden vibe, base it on the live users
    const [stats, setStats] = useState({ calm: 4, total: activeUsers });

    useEffect(() => {
        setStats({
            total: activeUsers,
            calm: Math.max(1, Math.floor(activeUsers * 0.35)) // rough estimation that 35% sought calm
        });
    }, [activeUsers]);

    return (
        <div className="w-full px-5 py-2 mt-1 mb-4 animate-enter flex flex-col items-center text-center relative z-20 pointer-events-none select-none">
            <div className="flex items-center gap-1.5 mb-1.5">
                <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-50" style={{ backgroundColor: isNight ? '#86efac' : '#10b981' }}></span>
                    <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: isNight ? '#86efac' : '#10b981' }}></span>
                </span>
                <span className="text-[9px] font-semibold tracking-[0.2em] uppercase" style={{ color: isNight ? 'rgba(255,255,255,0.45)' : 'rgba(6,78,59,0.45)' }}>
                    {language === 'tr' ? 'KÜRESEL AURA' : 'GLOBAL AURA'}
                </span>
            </div>

            <p className="text-[12px] font-light leading-relaxed max-w-[280px]" style={{ color: isNight ? 'rgba(255,255,255,0.85)' : 'rgba(6,78,59,0.85)' }}>
                {language === 'tr'
                    ? `Bugün hislerinde yalnız değilsin. ${stats.total.toLocaleString()} kişi günü yansıttı, ${stats.calm.toLocaleString()} kişi sakinliği aradı.`
                    : `You are not alone in how you feel. ${stats.total.toLocaleString()} people reflected today, ${stats.calm.toLocaleString()} sought calm.`}
            </p>

            {/* Glowing constellation dots */}
            <div className="flex gap-2.5 mt-2.5 opacity-70">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="w-1 h-1 rounded-full" style={{
                        background: isNight ? '#a7f3d0' : '#10b981',
                        boxShadow: `0 0 ${4 + (i % 3) * 2}px ${isNight ? 'rgba(167,243,208,0.8)' : 'rgba(16,185,129,0.6)'}`,
                        animation: `star-twinkle ${3 + Math.random() * 3}s ${Math.random() * 2}s ease-in-out infinite`
                    }} />
                ))}
            </div>
        </div>
    );
}

/* ══════════════════════════════════════════════════
   MAIN GARDEN SCREEN
══════════════════════════════════════════════════ */
export function GardenScreen({ onBack }: GardenScreenProps) {
    const { language } = useLanguage();
    const [mounted, setMounted] = useState(false);

    const [selectedDay, setSelectedDay] = useState<{ day: number; dateStr: string; entry: GardenEntry | undefined } | null>(null);
    const theme = useTimeTheme();

    const todayStr = new Date().toISOString().split('T')[0];

    useEffect(() => {
        const t = setTimeout(() => setMounted(true), 60);
        return () => clearTimeout(t);
        // NOTE: focus-based auto-refresh intentionally removed — caused lag
    }, []);

    const title = language === 'tr' ? 'Zihin Bahçesi' : 'Garden of Mind';

    return (
        <ViewTransition
            className={`min-h-screen flex flex-col relative overflow-hidden transition-opacity duration-1000 ${mounted ? 'opacity-100' : 'opacity-0'}`}
        >
            {/* ── Sky gradient ── */}
            <div className="absolute inset-0 z-0" style={{
                background: `linear-gradient(180deg,
                    ${theme.skyTop} 0%,
                    ${theme.skyMid} 40%,
                    ${theme.skyLow} 70%,
                    ${theme.horizon} 100%
                )`,
            }} />

            {/* ── Sun / Moon ── */}
            <PixelSunMoon />

            {/* ── Stars ── */}
            <StarField count={theme.starCount} />

            {/* ── Clouds ── */}
            <FluidClouds isNight={theme.isNight} />

            {/* ── Fireflies / Pollen ── */}
            <AmbientParticles isNight={theme.isNight} />

            {/* ── Seasonal falling particles ── */}
            <SeasonalParticles />

            {/* ── Fluid Landscape silhouette ── */}
            <FluidLandscape />

            {/* ── Atmospheric overlay ── */}
            <div className="absolute inset-0 pointer-events-none z-0"
                style={{ background: theme.ambientOverlay }} />

            {/* ── Ground vignette (above landscape so it darkens the bottom) ── */}
            <div className="absolute bottom-0 left-0 right-0 pointer-events-none z-[20]"
                style={{
                    height: '140px',
                    background: `linear-gradient(to top,
                        ${theme.isNight ? 'rgba(8,20,8,0.82)' : 'rgba(50,90,35,0.4)'} 0%,
                        transparent 60%,
                        transparent 100%
                    )`,
                }} />

            {/* ── Header (safe area for notched devices) ── */}
            <header
                className="relative z-50 px-5 pb-2 flex items-center justify-between flex-shrink-0"
                style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}
            >
                <button
                    onClick={onBack}
                    className="w-11 h-11 flex items-center justify-center rounded-full transition-all active:scale-90"
                    style={{
                        background: theme.isNight ? 'rgba(30,50,30,0.6)' : 'rgba(255,255,255,0.55)',
                        backdropFilter: 'blur(12px)',
                        border: `1px solid ${theme.isNight ? 'rgba(80,120,80,0.3)' : 'rgba(255,255,255,0.7)'}`,
                        boxShadow: '0 2px 12px rgba(0,60,30,0.1)',
                    }}
                >
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path d="M11 4L6 9L11 14"
                            stroke={theme.isNight ? '#86efac' : '#065f46'}
                            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>

                {/* Title */}
                <div className="text-center">
                    <h1 className="font-semibold tracking-wide" style={{
                        fontSize: '17px',
                        color: theme.isNight ? '#bbf7d0' : '#064e3b',
                        fontFamily: 'ui-serif, Georgia, serif',
                        textShadow: theme.isNight
                            ? '0 0 12px rgba(100,200,100,0.3)'
                            : '0 1px 6px rgba(255,255,255,0.9)',
                        letterSpacing: '0.05em',
                    }}>
                        {title}
                    </h1>
                    <div className="flex items-center justify-center gap-1 mt-0.5">
                        <div className="w-10 h-px" style={{ background: `linear-gradient(90deg, transparent, ${theme.isNight ? 'rgba(134,239,172,0.4)' : 'rgba(6,95,70,0.25)'}, transparent)` }} />
                        <span style={{ fontSize: '9px', color: theme.isNight ? 'rgba(134,239,172,0.5)' : 'rgba(6,95,70,0.4)', letterSpacing: '0.12em' }}>✦</span>
                        <div className="w-10 h-px" style={{ background: `linear-gradient(90deg, transparent, ${theme.isNight ? 'rgba(134,239,172,0.4)' : 'rgba(6,95,70,0.25)'}, transparent)` }} />
                    </div>
                </div>

                {/* Spacer to balance header */}
                <div className="w-11 h-11" />
            </header>

            {/* ── Garden Calendar content ── */}
            <div
                className="flex-1 relative z-10 w-full overflow-y-auto overflow-x-hidden scrollbar-hidden"
                style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            >
                {/* ── Global Aura Indicator ── */}
                <div className="mb-4">
                    <GlobalAura isNight={theme.isNight} />
                </div>

                {/* ── The Whispering Tree (Flagship Community Feature) ── */}
                <div className="flex justify-center mt-4 mb-8 z-[30] relative pointer-events-auto">
                    <WhisperingTree currentMood="calm" />
                </div>

                <div className="relative z-10 w-full mb-12">
                    <GardenCalendar
                        onSelectDay={setSelectedDay}
                        isNight={theme.isNight}
                    />
                </div>
            </div>

            {/* Day Detail Modal - Fixed at Screen Level */}
            {selectedDay && (
                <DayDetailModal
                    day={selectedDay.day}
                    dateStr={selectedDay.dateStr}
                    entry={selectedDay.entry}
                    isToday={selectedDay.dateStr === todayStr}
                    isNight={theme.isNight}
                    onClose={() => setSelectedDay(null)}
                />
            )}
        </ViewTransition>
    );
}

/* ══════════════════════════════════════════════════
   INJECT KEYFRAMES
══════════════════════════════════════════════════ */
const styleId = 'garden-screen-styles-v4';
const oldStyleId = 'garden-screen-styles-v3';
if (typeof document !== 'undefined') {
    const old = document.getElementById(oldStyleId);
    if (old) old.remove();
}
if (!document.getElementById(styleId)) {
    const s = document.createElement('style');
    s.id = styleId;
    s.textContent = `
        @keyframes cloud-scroll {
            from { transform: translateX(0); }
            to   { transform: translateX(110vw); }
        }
        @keyframes star-twinkle {
            0%, 100% { opacity: 0.2; transform: scale(0.8); }
            50%       { opacity: 1;   transform: scale(1.3); }
        }
        @keyframes firefly-float {
            0%, 100% { transform: translate(0, 0);      opacity: 0.3; }
            25%       { transform: translate(8px, -12px); opacity: 0.9; }
            50%       { transform: translate(15px, -4px); opacity: 0.5; }
            75%       { transform: translate(6px, -18px); opacity: 1;   }
        }
        @keyframes petal-fall {
            0%   { transform: translateY(-10px) rotate(0deg);   opacity: 0; }
            10%  { opacity: 0.7; }
            90%  { opacity: 0.4; }
            100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
        @keyframes sparkle {
            0%, 100% { opacity: 0; transform: scale(0.5); }
            50%       { opacity: 1; transform: scale(1.3); }
        }
        @keyframes sway {
            0%, 100% { transform: rotate(-1.2deg) translateX(-0.5px); }
            25%      { transform: rotate(0.6deg) translateX(0.3px); }
            50%      { transform: rotate(1.2deg) translateX(0.5px); }
            75%      { transform: rotate(-0.5deg) translateX(-0.2px); }
        }
        @keyframes garden-fade-in {
            from { opacity: 0; transform: translateY(8px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes emerge {
            from { opacity: 0; transform: translateY(5px) scale(0.93); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes animate-garden-in {
            from { opacity: 0; transform: translateY(6px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        .animate-garden-in {
            animation: animate-garden-in 0.5s ease forwards;
        }
    `;
    document.head.appendChild(s);
}
