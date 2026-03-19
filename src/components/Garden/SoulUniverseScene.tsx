/**
 * SoulUniverseScene — Ruh Evreni v3
 *
 * CHANGES v3:
 *   – Swipe-only carousel (no arrow buttons for day nav)
 *   – Wheel/trackpad drag support on desktop
 *   – Luminous "timeline rail" connecting the gems
 *   – Redesigned info panel with glassmorphism date pill
 *   – Month selector now pill-chips instead of arrows
 *   – Ambient floating particles inside carousel
 *   – Full aurora-teal/emerald/violet color update
 */
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion';
import { SoulPlanet } from './SoulPlanet';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import type { GardenEntry } from '../../services/api';
import { syncLocalDataToBackend, getAllSessions } from '../../services/storage';

/* ── helpers ──────────────────────────────────────────────────────────────── */
function moodToStoneEnergy(mood?: string): number {
  if (!mood) return 1;
  const m: Record<string, number> = {
    energetic: 5, good: 5, happy: 5, productive: 5,
    calm: 4, easy: 4, focused: 4,
    okay: 3, normal: 3,
    anxious: 2, hard: 2, reluctant: 2,
    exhausted: 1, 'very-hard': 1,
  };
  return m[mood] ?? 2;
}

function localSessionsToEntries(start: string, end: string): GardenEntry[] {
  return getAllSessions()
    .filter(s => s.completed && s.date >= start && s.date <= end)
    .map((s, idx) => ({
      id: idx,
      date: s.date,
      content: s.writingText || '',
      mood: s.mood || 'normal',
      plant_id: 1,
      growth_stage: moodToStoneEnergy(s.mood),
      ai_reflection: s.aiPerspective,
    }));
}

function calcStreak(entries: GardenEntry[]): number {
  if (entries.length === 0) return 0;
  const sorted = [...entries].map(e => e.date).sort().reverse();
  let count = 0;
  const checkDate = new Date();
  const todayStr = checkDate.toISOString().split('T')[0];
  if (!sorted.includes(todayStr)) checkDate.setDate(checkDate.getDate() - 1);
  for (let i = 0; i < 365; i++) {
    const ds = checkDate.toISOString().split('T')[0];
    if (sorted.includes(ds)) { count++; checkDate.setDate(checkDate.getDate() - 1); }
    else break;
  }
  return count;
}

/* ── Mood labels ──────────────────────────────────────────────────────────── */
const MOOD_LABELS: Record<string, { tr: string; en: string; emoji: string; color: string }> = {
  energetic: { tr: 'Enerjik',       en: 'Energetic',    emoji: '⚡', color: '#fbbf24' },
  happy:     { tr: 'Mutlu',         en: 'Happy',         emoji: '✨', color: '#fde047' },
  good:      { tr: 'İyi',           en: 'Good',          emoji: '🌟', color: '#fbbf24' },
  productive:{ tr: 'Üretken',       en: 'Productive',    emoji: '🔥', color: '#fb923c' },
  calm:      { tr: 'Sakin',         en: 'Calm',          emoji: '🌙', color: '#a78bfa' },
  easy:      { tr: 'Kolay',         en: 'Easy',          emoji: '🍃', color: '#6ee7b7' },
  focused:   { tr: 'Odaklı',        en: 'Focused',       emoji: '💎', color: '#818cf8' },
  okay:      { tr: 'İdare eder',    en: 'Okay',          emoji: '🌸', color: '#f9a8d4' },
  normal:    { tr: 'Normal',        en: 'Normal',         emoji: '☁️', color: '#94a3b8' },
  anxious:   { tr: 'Endişeli',      en: 'Anxious',       emoji: '🌑', color: '#6b7280' },
  hard:      { tr: 'Zor',           en: 'Hard',          emoji: '🪨', color: '#78716c' },
  reluctant: { tr: 'İsteksiz',      en: 'Reluctant',     emoji: '🌫️', color: '#9ca3af' },
  exhausted: { tr: 'Bitkin',        en: 'Exhausted',     emoji: '🌊', color: '#7dd3fc' },
  'very-hard':{ tr: 'Çok Zor',     en: 'Very Hard',     emoji: '❄️', color: '#bae6fd' },
  tired:     { tr: 'Yorgun',        en: 'Tired',          emoji: '💤', color: '#93c5fd' },
  confused:  { tr: 'Kafası Karışık',en: 'Confused',      emoji: '🌀', color: '#7dd3fc' },
  melancholic:{ tr: 'Melankolik',   en: 'Melancholic',   emoji: '🫧', color: '#8b5cf6' },
};

/* ── Floating Particle (ambient inside carousel) ─────────────────────────── */
function FloatingParticle({ x, y, size, delay, color }: {
  x: number; y: number; size: number; delay: number; color: string;
}) {
  return (
    <motion.div
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        pointerEvents: 'none',
        zIndex: 1,
      }}
      animate={{
        y: [0, -18, 0, 10, 0],
        opacity: [0, 0.6, 0.9, 0.4, 0],
        scale: [0.5, 1, 0.8, 1.1, 0.5],
      }}
      transition={{
        duration: 5 + delay,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
    />
  );
}

/* ── Main Component ───────────────────────────────────────────────────────── */
interface SoulUniverseSceneProps {
  onSelectDay: (info: { day: number; dateStr: string; entry: GardenEntry | undefined } | null) => void;
}

export const SoulUniverseScene: React.FC<SoulUniverseSceneProps> = ({ onSelectDay }) => {
  const { language } = useLanguage();

  const [viewDate, setViewDate] = useState(new Date());
  const [entries, setEntries] = useState<GardenEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  // Drag / swipe state
  const dragStartX = useRef(0);
  const dragStartY = useRef(0);
  const isDragging = useRef(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const wheelAccum = useRef(0);
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Spring-animated drag offset (visual-only)
  const dragX = useMotionValue(0);

  const todayStr = new Date().toISOString().split('T')[0];
  const monthName = viewDate.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { month: 'long' });
  const yearNum = viewDate.getFullYear();

  /* ── fetch ── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const start = new Date(year, month, 1).toISOString().split('T')[0];
    const end = new Date(year, month + 1, 0).toISOString().split('T')[0];
    try {
      const data = await api.getGarden(start, end);
      setEntries(data && data.length > 0 ? data : localSessionsToEntries(start, end));
    } catch {
      setEntries(localSessionsToEntries(start, end));
    } finally {
      setLoading(false);
    }
  }, [viewDate]);

  useEffect(() => {
    const init = async () => {
      setMounted(true);
      await syncLocalDataToBackend().catch(() => {});
      fetchData();
    };
    init();
  }, []);

  useEffect(() => {
    if (mounted) fetchData();
  }, [viewDate, mounted]);

  /* ── build days ── */
  const validDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  }, [viewDate]);

  const todayIndex = useMemo(() => {
    const isCurrentMonth =
      viewDate.getFullYear() === new Date().getFullYear() &&
      viewDate.getMonth() === new Date().getMonth();
    if (!isCurrentMonth) return validDays.length - 1;
    return validDays.indexOf(new Date().getDate());
  }, [validDays, viewDate]);

  useEffect(() => {
    setActiveIndex(todayIndex !== -1 ? todayIndex : validDays.length - 1);
  }, [validDays, todayIndex]);

  const streak = useMemo(() => calcStreak(entries), [entries]);

  const changeMonth = (offset: number) => {
    const d = new Date(viewDate);
    d.setMonth(d.getMonth() + offset);
    setViewDate(d);
  };

  const goTo = useCallback((idx: number) => {
    setActiveIndex(Math.max(0, Math.min(validDays.length - 1, idx)));
    animate(dragX, 0, { type: 'spring', stiffness: 300, damping: 30 });
  }, [validDays.length, dragX]);

  /* ── touch swipe ── */
  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartX.current = e.touches[0].clientX;
    dragStartY.current = e.touches[0].clientY;
    isDragging.current = true;
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current) return;
    const dx = e.touches[0].clientX - dragStartX.current;
    dragX.set(dx * 0.4);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    isDragging.current = false;
    const dx = dragStartX.current - e.changedTouches[0].clientX;
    const dy = Math.abs(dragStartY.current - e.changedTouches[0].clientY);
    // Only fire if predominantly horizontal
    if (Math.abs(dx) > 35 && Math.abs(dx) > dy) {
      goTo(activeIndex + (dx > 0 ? 1 : -1));
    } else {
      animate(dragX, 0, { type: 'spring', stiffness: 300, damping: 30 });
    }
  };

  /* ── mouse drag (desktop) ── */
  const handleMouseDown = (e: React.MouseEvent) => {
    dragStartX.current = e.clientX;
    isDragging.current = true;
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    dragX.set((e.clientX - dragStartX.current) * 0.4);
  };
  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const dx = dragStartX.current - e.clientX;
    if (Math.abs(dx) > 35) {
      goTo(activeIndex + (dx > 0 ? 1 : -1));
    } else {
      animate(dragX, 0, { type: 'spring', stiffness: 300, damping: 30 });
    }
  };

  /* ── wheel (trackpad) navigation ── */
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      wheelAccum.current += e.deltaX || e.deltaY;
      if (wheelTimer.current) clearTimeout(wheelTimer.current);
      wheelTimer.current = setTimeout(() => {
        if (Math.abs(wheelAccum.current) > 60) {
          goTo(activeIndex + (wheelAccum.current > 0 ? 1 : -1));
        }
        wheelAccum.current = 0;
      }, 80);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [activeIndex, goTo]);

  /* ── keyboard ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goTo(activeIndex + 1);
      if (e.key === 'ArrowLeft') goTo(activeIndex - 1);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeIndex, goTo]);

  const activeDay = validDays[activeIndex];
  const activeDateStr = activeDay
    ? `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}-${String(activeDay).padStart(2, '0')}`
    : '';
  const activeEntry = entries.find(e => e.date === activeDateStr);
  const isActiveDayToday = activeDateStr === todayStr;
  const ml = activeEntry ? (MOOD_LABELS[activeEntry.mood] ?? MOOD_LABELS.normal) : null;

  // Format active date nicely
  const activeDateFormatted = activeDateStr
    ? new Date(activeDateStr + 'T00:00:00').toLocaleDateString(
        language === 'tr' ? 'tr-TR' : 'en-US',
        { weekday: 'long', day: 'numeric', month: 'long' }
      )
    : '';

  // Ambient particles
  const particles = useMemo(() => [
    { x: 8,  y: 20, size: 3, delay: 0,   color: 'rgba(167,139,250,0.6)' },
    { x: 85, y: 35, size: 2, delay: 1.2, color: 'rgba(129,140,248,0.55)' },
    { x: 15, y: 70, size: 2, delay: 2.5, color: 'rgba(125,211,252,0.45)' },
    { x: 90, y: 72, size: 3, delay: 0.8, color: 'rgba(251,191,36,0.4)' },
    { x: 50, y: 10, size: 2, delay: 3,   color: 'rgba(196,181,253,0.5)' },
    { x: 70, y: 85, size: 2, delay: 1.7, color: 'rgba(167,139,250,0.45)' },
    { x: 30, y: 90, size: 3, delay: 2.1, color: 'rgba(249,168,212,0.48)' },
  ], []);

  return (
    <div style={{
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'var(--font-body)',
      opacity: mounted ? 1 : 0,
      transition: 'opacity 0.8s ease',
      userSelect: 'none',
    }}>

      {/* ═══════════════════════════════════════════
          MONTH SELECTOR — pill chips
      ═══════════════════════════════════════════ */}
      <div style={{ padding: '0 20px 16px', position: 'relative', zIndex: 20 }}>

        {/* Month + Year large display */}
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            fontWeight: 300,
            fontStyle: 'italic',
            background: 'linear-gradient(135deg, #c4b5fd, #a78bfa, #818cf8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
            lineHeight: 1,
            marginBottom: 2,
          }}>
            {monthName}
          </h2>
          <p style={{
            fontSize: '11px',
            letterSpacing: '5px',
            textTransform: 'uppercase',
            color: 'rgba(167,139,250,0.5)',
            fontFamily: '"SF Mono", monospace',
          }}>
            {yearNum}
          </p>
        </div>

        {/* Month navigation — compact pill strip */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <motion.button
            onClick={() => changeMonth(-1)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '5px 12px',
              borderRadius: 20,
              background: 'rgba(124,58,237,0.07)',
              border: '1px solid rgba(124,58,237,0.18)',
              color: 'rgba(167,139,250,0.85)',
              fontSize: '11px',
              fontFamily: '"SF Mono", monospace',
              letterSpacing: '0.06em',
            }}
          >
            ‹ {(() => {
              const d = new Date(viewDate);
              d.setMonth(d.getMonth() - 1);
              return d.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { month: 'short' });
            })()}
          </motion.button>

          {/* Stats badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '5px 14px',
            borderRadius: 20,
            background: 'rgba(14,14,35,0.7)',
            border: '1px solid rgba(110,231,183,0.1)',
            backdropFilter: 'blur(12px)',
          }}>
            <span style={{
              fontSize: '11px',
              color: 'rgba(167,139,250,0.6)',
              fontFamily: '"SF Mono", monospace',
              letterSpacing: '0.05em',
            }}>
              ◈ {entries.length}
            </span>
            {streak > 0 && (
              <>
                <div style={{ width: 1, height: 12, background: 'rgba(167,139,250,0.2)' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                  <span style={{ fontSize: '12px' }}>🔥</span>
                  <span style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#fcd78a',
                    fontFamily: 'var(--font-display)',
                  }}>
                    {streak}
                  </span>
                </div>
              </>
            )}
          </div>

          <motion.button
            onClick={() => changeMonth(1)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '5px 12px',
              borderRadius: 20,
              background: 'rgba(124,58,237,0.07)',
              border: '1px solid rgba(124,58,237,0.18)',
              color: 'rgba(167,139,250,0.85)',
              fontSize: '11px',
              fontFamily: '"SF Mono", monospace',
              letterSpacing: '0.06em',
            }}
          >
            {(() => {
              const d = new Date(viewDate);
              d.setMonth(d.getMonth() + 1);
              return d.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { month: 'short' });
            })()} ›
          </motion.button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          CAROUSEL — swipe only, no arrow buttons
      ═══════════════════════════════════════════ */}
      <div
        ref={carouselRef}
        style={{
          position: 'relative',
          width: '100%',
          height: 360,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '1400px',
          cursor: 'grab',
          overflow: 'hidden',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Ambient particles */}
        {particles.map((p, i) => (
          <FloatingParticle key={i} {...p} />
        ))}

        {/* Luminous timeline rail */}
        <div style={{
          position: 'absolute',
          left: '8%',
          right: '8%',
          top: '50%',
          height: 1,
          transform: 'translateY(-50%)',
          background: 'linear-gradient(90deg, transparent 0%, rgba(124,58,237,0.12) 15%, rgba(167,139,250,0.35) 50%, rgba(124,58,237,0.12) 85%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 2,
        }} />
        {/* Active node pulse on rail */}
        <motion.div
          animate={{ scale: [1, 1.6, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(196,181,253,0.95) 0%, rgba(124,58,237,0.6) 60%, transparent 100%)',
            boxShadow: '0 0 12px 4px rgba(167,139,250,0.55)',
            pointerEvents: 'none',
            zIndex: 3,
          }}
        />

        {/* Loading */}
        {loading && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 50,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(5,4,15,0.4)',
            backdropFilter: 'blur(6px)',
          }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              style={{
                width: 28, height: 28,
                border: '2px solid rgba(124,58,237,0.15)',
                borderTopColor: 'rgba(124,58,237,0.9)',
                borderRadius: '50%',
              }}
            />
          </div>
        )}

        {/* Ghost chevron nav — left edge */}
        {activeIndex > 0 && (
          <motion.button
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            whileHover={{ opacity: 1, backgroundColor: 'rgba(124,58,237,0.12)', x: -2 }}
            whileTap={{ scale: 0.88 }}
            onClick={() => goTo(activeIndex - 1)}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '22%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingLeft: 8,
              zIndex: 60,
              background: 'linear-gradient(90deg, rgba(10,6,40,0.22) 0%, transparent 100%)',
              borderRadius: '0 0 0 0',
              opacity: 0.45,
              transition: 'opacity 0.2s ease, background 0.2s ease',
            }}
          >
            <span style={{
              fontSize: 28,
              color: 'rgba(167,139,250,0.75)',
              fontWeight: 200,
              textShadow: '0 0 12px rgba(167,139,250,0.5)',
              lineHeight: 1,
              userSelect: 'none',
            }}>‹</span>
          </motion.button>
        )}

        {/* Ghost chevron nav — right edge */}
        {activeIndex < validDays.length - 1 && (
          <motion.button
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            whileHover={{ opacity: 1, backgroundColor: 'rgba(124,58,237,0.12)', x: 2 }}
            whileTap={{ scale: 0.88 }}
            onClick={() => goTo(activeIndex + 1)}
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: '22%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 8,
              zIndex: 60,
              background: 'linear-gradient(270deg, rgba(10,6,40,0.22) 0%, transparent 100%)',
              opacity: 0.45,
              transition: 'opacity 0.2s ease, background 0.2s ease',
            }}
          >
            <span style={{
              fontSize: 28,
              color: 'rgba(167,139,250,0.75)',
              fontWeight: 200,
              textShadow: '0 0 12px rgba(167,139,250,0.5)',
              lineHeight: 1,
              userSelect: 'none',
            }}>›</span>
          </motion.button>
        )}

        {/* Planets */}
        {validDays.map((day, i) => {
          const diff = i - activeIndex;
          const absDiff = Math.abs(diff);
          const sign = Math.sign(diff);
          if (absDiff > 3) return null;

          const dateStr = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const entry = entries.find(e => e.date === dateStr);
          const isToday = dateStr === todayStr;
          const isActive = diff === 0;

          // Premium coverflow depth values
          const baseX = diff * 150;
          const z = -absDiff * 90;
          const rotY = sign !== 0 ? sign * -35 : 0;
          const scale = isActive ? 1 : Math.max(0.46, 0.74 - absDiff * 0.14);
          const opacity = isActive ? 1 : Math.max(0.28, 1 - absDiff * 0.38);
          const blurPx = absDiff === 0 ? 0 : absDiff === 1 ? 1.5 : 3.5;

          // Gem size per position
          const gemSize = isActive ? 212 : absDiff === 1 ? 126 : 96;

          return (
            <motion.div
              key={day}
              animate={{
                x: baseX,
                z,
                rotateY: rotY,
                scale,
                opacity,
                filter: blurPx > 0 ? `blur(${blurPx}px)` : 'blur(0px)',
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 28, mass: 0.9 }}
              onClick={() => {
                if (!isActive) {
                  goTo(i);
                } else if (entry) {
                  onSelectDay({ day, dateStr, entry });
                }
              }}
              style={{
                position: 'absolute',
                transformStyle: 'preserve-3d',
                zIndex: 50 - absDiff * 10,
                cursor: isActive && entry ? 'pointer' : absDiff > 0 ? 'pointer' : 'default',
              }}
            >
              <SoulPlanet
                day={day}
                entry={entry}
                isToday={isToday}
                isActive={isActive}
                size={gemSize}
                language={language}
              />
            </motion.div>
          );
        })}

        {/* Swipe hint — shown briefly */}
        {mounted && activeIndex === todayIndex && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.5, 0] }}
            transition={{ duration: 2.2, delay: 1.8 }}
            style={{
              position: 'absolute',
              bottom: 6,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '9px',
              color: 'rgba(110,231,183,0.45)',
              fontFamily: '"SF Mono", monospace',
              letterSpacing: '0.15em',
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            <motion.span animate={{ x: [-4, 4, -4] }} transition={{ duration: 1.2, repeat: Infinity }}>‹</motion.span>
            {language === 'tr' ? 'kaydır' : 'swipe'}
            <motion.span animate={{ x: [4, -4, 4] }} transition={{ duration: 1.2, repeat: Infinity }}>›</motion.span>
          </motion.div>
        )}
      </div>

      {/* ═══════════════════════════════════════════
          INFO PANEL — glassmorphism card
      ═══════════════════════════════════════════ */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeDateStr}
          initial={{ opacity: 0, y: 16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          style={{
            margin: '16px 20px 0',
            padding: '18px 22px',
            borderRadius: 22,
            background: ml
              ? `linear-gradient(135deg, rgba(12,10,30,0.92) 0%, rgba(8,16,38,0.84) 100%)`
              : 'rgba(8,10,24,0.6)',
            border: ml
              ? `1px solid ${ml.color}30`
              : '1px solid rgba(124,58,237,0.12)',
            backdropFilter: 'blur(22px)',
            WebkitBackdropFilter: 'blur(22px)',
            boxShadow: ml
              ? `0 12px 40px rgba(0,0,0,0.4), 0 0 0 1px ${ml.color}12, inset 0 1px 0 rgba(255,255,255,0.06)`
              : '0 6px 24px rgba(0,0,0,0.32)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Top shimmer line */}
          <div style={{
            position: 'absolute',
            top: 0, left: '20%', right: '20%', height: 1,
            background: ml
              ? `linear-gradient(90deg, transparent, ${ml.color}50, transparent)`
              : 'linear-gradient(90deg, transparent, rgba(110,231,183,0.25), transparent)',
          }} />

          {activeEntry && ml ? (
            <>
              {/* Row: emoji + mood + date */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%' }}>
                {/* Emoji with glow */}
                <div style={{
                  width: 52, height: 52, flexShrink: 0,
                  borderRadius: 16,
                  background: `radial-gradient(circle, ${ml.color}22 0%, transparent 70%)`,
                  border: `1px solid ${ml.color}28`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '28px',
                  filter: `drop-shadow(0 0 10px ${ml.color}88)`,
                  boxShadow: `0 0 20px ${ml.color}18`,
                }}>
                  {ml.emoji}
                </div>

                {/* Mood name + date */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontSize: '19px',
                    fontWeight: 700,
                    color: 'rgba(248,246,255,0.97)',
                    fontFamily: 'var(--font-display)',
                    letterSpacing: '0.01em',
                    lineHeight: 1.1,
                    marginBottom: 3,
                  }}>
                    {language === 'tr' ? ml.tr : ml.en}
                    {isActiveDayToday && (
                      <span style={{
                        marginLeft: 8,
                        fontSize: '9px',
                        background: `${ml.color}22`,
                        border: `1px solid ${ml.color}40`,
                        color: ml.color,
                        borderRadius: 8,
                        padding: '2px 7px',
                        verticalAlign: 'middle',
                        fontFamily: '"SF Mono", monospace',
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                      }}>
                        {language === 'tr' ? 'bugün' : 'today'}
                      </span>
                    )}
                  </p>
                  <p style={{
                    fontSize: '12px',
                    color: `${ml.color}bb`,
                    fontFamily: 'var(--font-body)',
                    letterSpacing: '0.02em',
                    textTransform: 'capitalize',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}>
                    {activeDateFormatted}
                  </p>
                </div>

                {/* Tap arrow */}
                {activeEntry?.content && (
                  <div style={{
                    width: 32, height: 32, flexShrink: 0,
                    borderRadius: 10,
                    background: `${ml.color}14`,
                    border: `1px solid ${ml.color}28`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '14px',
                    color: `${ml.color}cc`,
                  }}>›</div>
                )}
              </div>

              {/* Divider */}
              <div style={{ width: '100%', height: 1, background: `linear-gradient(90deg, transparent, ${ml.color}20, transparent)` }} />

              {/* Bottom row: gem name + AI badge */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={{
                  fontSize: '10px',
                  color: 'rgba(167,139,250,0.45)',
                  fontFamily: '"SF Mono", monospace',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                }}>
                  {language === 'tr' ? '⊙ dokun' : '⊙ tap to open'}
                </span>
                {activeEntry.ai_reflection && (
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2.8, repeat: Infinity }}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '2px 8px',
                      borderRadius: 20,
                      background: 'rgba(124,58,237,0.1)',
                      border: '1px solid rgba(167,139,250,0.18)',
                    }}
                  >
                    <div style={{
                      width: 4, height: 4, borderRadius: '50%',
                      background: '#c4b5fd',
                      boxShadow: '0 0 5px rgba(167,139,250,0.9)',
                    }} />
                    <span style={{
                      fontSize: '8px',
                      color: 'rgba(167,139,250,0.75)',
                      fontFamily: '"SF Mono", monospace',
                      letterSpacing: '0.1em',
                    }}>AI</span>
                  </motion.div>
                )}
              </div>
            </>
          ) : (
            <div style={{ padding: '6px 0', textAlign: 'center', width: '100%' }}>
              <p style={{ fontSize: '26px', marginBottom: 6, opacity: 0.35 }}>◌</p>
              <p style={{
                fontSize: '14px',
                fontWeight: 500,
                color: 'rgba(248,246,255,0.55)',
                fontFamily: 'var(--font-display)',
                textTransform: 'capitalize',
                marginBottom: 4,
              }}>
                {activeDateFormatted}
              </p>
              <p style={{
                fontSize: '10px',
                color: 'rgba(124,58,237,0.4)',
                fontFamily: '"SF Mono", monospace',
                letterSpacing: '0.12em',
              }}>
                {language === 'tr' ? '— kayıt yok —' : '— no entry —'}
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ═══════════════════════════════════════════
          DAY DOTS — compact progress indicator
      ═══════════════════════════════════════════ */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        padding: '14px 20px 28px',
        flexWrap: 'wrap',
        maxWidth: '90%',
        margin: '0 auto',
      }}>
        {validDays.map((d, idx) => {
          const isAct = idx === activeIndex;
          const dStr = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const hasE = entries.some(e => e.date === dStr);
          const isTod = dStr === todayStr;

          return (
            <motion.button
              key={d}
              onClick={() => goTo(idx)}
              whileHover={{ scale: 1.4 }}
              whileTap={{ scale: 0.85 }}
              animate={{
                scale: isAct ? 1.5 : 1,
                opacity: isAct ? 1 : hasE ? 0.7 : 0.22,
              }}
              style={{
                width: isAct ? 10 : isTod ? 8 : hasE ? 6 : 4,
                height: isAct ? 10 : isTod ? 8 : hasE ? 6 : 4,
                borderRadius: '50%',
                background: isAct
                  ? 'linear-gradient(135deg, #6ee7b7, #34d399)'
                  : isTod
                    ? 'rgba(110,231,183,0.6)'
                    : hasE
                      ? 'rgba(167,139,250,0.5)'
                      : 'rgba(148,163,184,0.2)',
                boxShadow: isAct
                  ? '0 0 10px rgba(52,211,153,0.7), 0 0 4px rgba(52,211,153,0.4)'
                  : isTod
                    ? '0 0 6px rgba(110,231,183,0.4)'
                    : 'none',
                border: 'none',
                flexShrink: 0,
                transition: 'all 0.25s ease',
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
