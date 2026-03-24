/**
 * GardenScreen — Ruh Evreni / Soul Universe (v2 — igloo.inc redesign)
 */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ViewTransition } from './ViewTransition';
import { DayDetailModal } from './Garden/DayDetailModal';
import { useLanguage } from '../contexts/LanguageContext';
import { useCommunityPulse } from '../services/useCommunityPulse';
import { WhisperingCrystal } from './Garden/WhisperingCrystal';
import { SoulUniverseScene } from './Garden/SoulUniverseScene';
import CosmicAurora from './ui/CosmicAurora';
import CosmicParticles from './ui/CosmicParticles';

import { BlackHolePortal } from './Garden/BlackHolePortal';
import { RitualModal } from './Garden/RitualModal';
import { GemLoreModal } from './Garden/GemLoreModal';
import { useBlackHole } from '../hooks/useBlackHole';
import { SparkleIcon } from './ui/CosmicIcons';
import type { GardenEntry } from '../services/api';
import { ArrowLeft2 } from 'iconsax-react';

interface GardenScreenProps {
    onBack: () => void;
    onGoToShop?: () => void;
}

function useCosmicTheme() {
    return { isNight: true };
}

/* ════════════════════════════════════════════
   GLOBAL AURA (Community Pulse)
════════════════════════════════════════════ */
function GlobalAura() {
    const { language } = useLanguage();
    const activeUsers = useCommunityPulse();
    const [stats, setStats] = useState({ total: activeUsers });

    useEffect(() => {
        setStats({ total: activeUsers });
    }, [activeUsers]);

    return (
        <div className="w-full px-5 py-2 mt-1 mb-4 flex flex-col items-center text-center relative z-20 pointer-events-none select-none">
            <div className="flex items-center gap-1.5 mb-1.5">
                <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                        style={{ backgroundColor: '#a78bfa' }} />
                    <span className="relative inline-flex rounded-full h-2 w-2"
                        style={{ backgroundColor: '#a78bfa' }} />
                </span>
                <span className="text-[9px] font-semibold tracking-[0.2em] uppercase"
                    style={{ color: 'rgba(167,139,250,0.5)', fontFamily: '"SF Mono",monospace' }}>
                    {language === 'tr' ? 'KÜRESEL AURA' : 'GLOBAL AURA'}
                </span>
            </div>
            <p className="text-[12px] font-light leading-relaxed max-w-[280px]"
                style={{ color: 'rgba(196,181,253,0.8)' }}>
                {language === 'tr'
                    ? `Evrende yalnız değilsin. ${stats.total.toLocaleString()} kristal bugün parladı.`
                    : `You are not alone. ${stats.total.toLocaleString()} crystals glowed today.`}
            </p>
            <div className="flex gap-3 mt-2.5 opacity-70">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="w-1 h-1 rounded-full" style={{
                        background: i % 3 === 0 ? '#a78bfa' : i % 3 === 1 ? '#7dd3fc' : '#fde68a',
                        boxShadow: `0 0 ${4 + (i % 3) * 2}px ${i % 3 === 0 ? 'rgba(167,139,250,0.8)' : i % 3 === 1 ? 'rgba(125,211,252,0.8)' : 'rgba(253,230,138,0.7)'}`,
                        animation: `cosmic-twinkle ${2 + (i % 4)}s ${i * 0.4}s ease-in-out infinite`,
                    }} />
                ))}
            </div>
        </div>
    );
}

/* ════════════════════════════════════════════
   MAIN SCREEN
════════════════════════════════════════════ */
export function GardenScreen({ onBack, onGoToShop }: GardenScreenProps) {
    const { language } = useLanguage();
    const [mounted, setMounted] = useState(false);
    const [selectedDay, setSelectedDay] = useState<{ day: number; dateStr: string; entry: GardenEntry | undefined } | null>(null);
    const [isLoreOpen, setIsLoreOpen] = useState(false);
    const theme = useCosmicTheme();
    const todayStr = new Date().toISOString().split('T')[0];
    const blackHole = useBlackHole();

    useEffect(() => {
        const t = setTimeout(() => setMounted(true), 60);
        return () => clearTimeout(t);
    }, []);

    const title = language === 'tr' ? 'Ruh Evreni' : 'Soul Universe';

    return (
        <ViewTransition
            className={`min-h-screen flex flex-col relative overflow-hidden transition-opacity duration-1000 ${mounted ? 'opacity-100' : 'opacity-0'}`}
        >
            {/* ── Deep space base gradient ── */}
            <div className="absolute inset-0 z-0" style={{
                background: `linear-gradient(180deg,
                    #010208 0%,
                    #030614 18%,
                    #060b22 40%,
                    #090f32 62%,
                    #0c1240 82%,
                    #0e1448 100%)`,
            }} />

            {/* ── CosmicAurora WebGL background ── */}
            <CosmicAurora
                colorStops={['#0a0428', '#1e0a5e', '#050d20']}
                amplitude={0.6}
                blend={0.65}
                speed={0.35}
                style={{ position: 'absolute', inset: 0, zIndex: 1 }}
            />

            {/* ── CosmicParticles star-dust ── */}
            <CosmicParticles
                particleCount={120}
                particleSpread={8}
                speed={0.04}
                particleColors={['#ffffff', '#c4b5fd', '#7dd3fc', '#e2e8f0']}
                alphaParticles
                particleBaseSize={50}
                sizeRandomness={1.0}
                cameraDistance={25}
                style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none' }}
            />

            {/* ── Bottom vignette ── */}
            <div className="absolute bottom-0 left-0 right-0 pointer-events-none z-[20]" style={{
                height: '160px',
                background: 'linear-gradient(to top, rgba(4,6,20,0.92) 0%, rgba(4,6,20,0.4) 50%, transparent 100%)',
            }} />

            {/* ── Header ── */}
            <header
                className="relative z-50 px-5 pb-2 flex items-center justify-between flex-shrink-0"
                style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}
            >
                <motion.button
                    onClick={onBack}
                    whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    className="w-11 h-11 flex items-center justify-center rounded-full"
                    style={{
                        background: 'rgba(8,10,28,0.75)',
                        backdropFilter: 'blur(14px)',
                        border: '1px solid rgba(124,58,237,0.28)',
                        boxShadow: '0 0 18px rgba(124,58,237,0.14)',
                    }}
                >
                    <ArrowLeft2 size={18} color="rgba(167,139,250,0.9)" variant="Linear" />
                </motion.button>

                <div className="text-center">
                    <h1 style={{
                        fontSize: '17px',
                        fontWeight: 600,
                        background: 'linear-gradient(135deg, #c4b5fd, #a78bfa, #818cf8)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontFamily: 'var(--font-display)',
                        letterSpacing: '0.08em',
                    }}>
                        {title}
                    </h1>
                    <div className="flex items-center justify-center gap-1 mt-0.5">
                        <div className="w-10 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(167,139,250,0.4), transparent)' }} />
                        <span style={{ fontSize: '9px', color: 'rgba(167,139,250,0.5)', letterSpacing: '0.12em' }}>◈</span>
                        <div className="w-10 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(167,139,250,0.4), transparent)' }} />
                    </div>
                </div>

                <div className="w-11 h-11" />
            </header>

            {/* ── Scrollable content ── */}
            <div
                className="flex-1 relative z-10 w-full overflow-y-auto overflow-x-hidden"
                style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            >
                <GlobalAura />

                {/* ── Whispering Crystal (Fısıltıları Duy) — preserved ── */}
                <div className="relative z-[30] w-full pointer-events-auto mb-2">
                    <WhisperingCrystal currentMood="calm" isNight={theme.isNight} />
                </div>

                {/* ── Soul Universe 3D Gem Scene ── */}
                <div className="relative z-10 w-full mb-16 px-4">
                    <SoulUniverseScene 
                        onSelectDay={setSelectedDay} 
                        refreshKey={blackHole.availableGems.length} 
                    />
                </div>
                {/* ── Cosmic Ritual Portal ── */}
                <div className="relative z-20 w-full pb-32 pointer-events-auto px-4 mt-8 flex flex-col items-center gap-6">
                    <BlackHolePortal 
                        availableCount={blackHole.availableGems.length}
                        language={language}
                        isCooldown={!blackHole.canPerformRitual}
                        daysUntilNextRitual={blackHole.daysUntilNextRitual}
                        onTrigger={blackHole.startRitual} 
                        onRefresh={blackHole.loadData}
                    />

                    <div className="flex flex-wrap items-center justify-center gap-4">
                        {/* Gem Lore Lexicon Trigger */}
                        <motion.button
                            onClick={() => setIsLoreOpen(true)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-xs sm:text-sm font-medium tracking-wide text-white/70 hover:text-white hover:bg-white/10 transition-colors shadow-lg backdrop-blur-sm"
                        >
                            <SparkleIcon />
                            {language === 'tr' ? 'Kristallerin Sırları' : 'Secrets of the Crystals'}
                        </motion.button>

                        {/* Shop Trigger */}
                        <motion.button
                            onClick={onGoToShop}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-xs sm:text-sm font-medium tracking-wide text-indigo-200 hover:bg-indigo-500/30 transition-colors shadow-lg backdrop-blur-sm"
                        >
                            <span>🛍️</span>
                            {language === 'tr' ? 'Mağaza' : 'Shop'}
                        </motion.button>
                    </div>

                    {/* Ritual Stats */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-4 px-6 py-4 rounded-3xl bg-black/20 border border-white/5 text-center"
                    >
                        <p className="text-[10px] uppercase tracking-[0.2em] text-purple-300/40 mb-1">
                            {language === 'tr' ? 'TOPLAM SERBEST BIRAKILAN RUH' : 'TOTAL SPIRITS RELEASED'}
                        </p>
                        <p className="text-2xl font-bold text-white tracking-tighter">
                            {blackHole.totalGemsSacrificed.toLocaleString()}
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Day Detail Modal */}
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
            
            {/* Ritual Modal */}
            <RitualModal 
                isOpen={blackHole.isRitualActive}
                onClose={blackHole.cancelRitual}
                availableGems={blackHole.availableGems}
                selectedGemIds={blackHole.selectedGemIds}
                toggleGemSelection={blackHole.toggleGemSelection}
                onTrigger={() => blackHole.triggerUniverse(language)}
                isSubmitting={blackHole.isSubmitting}
                outcome={blackHole.outcome}
                language={language}
            />

            {/* Gem Lore Lexicon Modal */}
            <GemLoreModal
                isOpen={isLoreOpen}
                onClose={() => setIsLoreOpen(false)}
                language={language}
            />
        </ViewTransition>
    );
}

/* ════════════════════════════════════════════
   KEYFRAMES (injected once)
════════════════════════════════════════════ */
const styleId = 'garden-screen-styles-v6';
['garden-screen-styles-v3', 'garden-screen-styles-v4', 'garden-screen-styles-v5'].forEach(id => {
    const el = document.getElementById(id); if (el) el.remove();
});
if (!document.getElementById(styleId)) {
    const s = document.createElement('style');
    s.id = styleId;
    s.textContent = `
        @keyframes cosmic-twinkle {
            0%, 100% { opacity: 0.12; transform: scale(0.65); }
            50%       { opacity: 1;    transform: scale(1.25); }
        }
        @keyframes soul-pulse {
            0%, 100% { opacity: 0.45; transform: scale(1); box-shadow: 0 0 12px rgba(52,211,153,0.3); }
            50%       { opacity: 1;   transform: scale(1.04); box-shadow: 0 0 22px rgba(52,211,153,0.6); }
        }
        @keyframes garden-fade-in {
            from { opacity: 0; transform: translateY(8px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes animate-garden-in {
            from { opacity: 0; transform: translateY(6px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        .animate-garden-in { animation: animate-garden-in 0.5s ease forwards; }
    `;
    document.head.appendChild(s);
}
