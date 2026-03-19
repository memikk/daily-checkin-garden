import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';

type Mood = 'exhausted' | 'anxious' | 'reluctant' | 'calm' | 'okay' | 'good' | 'energetic';

interface MoodSelectorProps {
    selectedMood: Mood | null;
    onMoodSelect: (mood: Mood) => void;
}

interface MoodConfig {
    emoji: string;
    label_tr: string;
    label_en: string;
    gradient: string;
    glow: string;
    border: string;
    ring: string;
}

const MOODS: Record<Mood, MoodConfig> = {
    exhausted: {
        emoji: '😫',
        label_tr: 'Bitkin',
        label_en: 'Exhausted',
        gradient: 'linear-gradient(135deg, rgba(100,116,139,0.25), rgba(71,85,105,0.2))',
        glow: 'rgba(100,116,139,0.4)',
        border: 'rgba(100,116,139,0.35)',
        ring: '#94a3b8',
    },
    anxious: {
        emoji: '😬',
        label_tr: 'Endişeli',
        label_en: 'Anxious',
        gradient: 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(234,88,12,0.15))',
        glow: 'rgba(249,115,22,0.4)',
        border: 'rgba(249,115,22,0.35)',
        ring: '#fb923c',
    },
    reluctant: {
        emoji: '😔',
        label_tr: 'İsteksiz',
        label_en: 'Reluctant',
        gradient: 'linear-gradient(135deg, rgba(96,165,250,0.2), rgba(59,130,246,0.15))',
        glow: 'rgba(96,165,250,0.4)',
        border: 'rgba(96,165,250,0.35)',
        ring: '#60a5fa',
    },
    calm: {
        emoji: '😌',
        label_tr: 'Sakin',
        label_en: 'Calm',
        gradient: 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(8,145,178,0.15))',
        glow: 'rgba(6,182,212,0.4)',
        border: 'rgba(6,182,212,0.35)',
        ring: '#22d3ee',
    },
    okay: {
        emoji: '🙂',
        label_tr: 'İdare Eder',
        label_en: 'Okay',
        gradient: 'linear-gradient(135deg, rgba(132,204,22,0.2), rgba(101,163,13,0.15))',
        glow: 'rgba(132,204,22,0.4)',
        border: 'rgba(132,204,22,0.35)',
        ring: '#a3e635',
    },
    good: {
        emoji: '😊',
        label_tr: 'İyi',
        label_en: 'Good',
        gradient: 'linear-gradient(135deg, rgba(34,197,94,0.22), rgba(16,185,129,0.16))',
        glow: 'rgba(34,197,94,0.4)',
        border: 'rgba(34,197,94,0.35)',
        ring: '#4ade80',
    },
    energetic: {
        emoji: '⚡',
        label_tr: 'Enerjik',
        label_en: 'Energetic',
        gradient: 'linear-gradient(135deg, rgba(234,179,8,0.22), rgba(202,138,4,0.16))',
        glow: 'rgba(234,179,8,0.4)',
        border: 'rgba(234,179,8,0.35)',
        ring: '#facc15',
    },
};

const MOOD_ORDER: Mood[] = ['exhausted', 'anxious', 'reluctant', 'calm', 'okay', 'good', 'energetic'];

export function MoodSelector({ selectedMood, onMoodSelect }: MoodSelectorProps) {
    const { language } = useLanguage();
    const [hoveredMood, setHoveredMood] = useState<Mood | null>(null);

    return (
        <div className="space-y-3">
            {/* Pill/bubble mood selector */}
            <div className="flex flex-wrap gap-2.5 justify-center px-1">
                {MOOD_ORDER.map((mood, i) => {
                    const cfg = MOODS[mood];
                    const isSelected = selectedMood === mood;
                    const isHovered = hoveredMood === mood;
                    const label = language === 'tr' ? cfg.label_tr : cfg.label_en;

                    return (
                        <motion.button
                            key={mood}
                            initial={{ opacity: 0, scale: 0.75, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{
                                delay: i * 0.055,
                                type: 'spring',
                                stiffness: 380,
                                damping: 22,
                            }}
                            whileHover={{ scale: 1.1, y: -2 }}
                            whileTap={{ scale: 0.93 }}
                            onClick={() => onMoodSelect(mood)}
                            onHoverStart={() => setHoveredMood(mood)}
                            onHoverEnd={() => setHoveredMood(null)}
                            className="relative flex items-center gap-2 px-4 py-2.5 rounded-full transition-all duration-200"
                            style={{
                                background: isSelected
                                    ? cfg.gradient
                                    : isHovered
                                        ? 'rgba(255,255,255,0.06)'
                                        : 'rgba(255,255,255,0.03)',
                                border: `1.5px solid ${isSelected ? cfg.border : isHovered ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.07)'}`,
                                boxShadow: isSelected
                                    ? `0 0 20px ${cfg.glow}, 0 4px 12px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)`
                                    : isHovered
                                        ? `0 0 12px rgba(255,255,255,0.06), 0 2px 8px rgba(0,0,0,0.2)`
                                        : 'none',
                                cursor: 'pointer',
                            }}
                        >
                            {/* Selected indicator ring */}
                            {isSelected && (
                                <motion.div
                                    layoutId="mood-ring"
                                    className="absolute inset-0 rounded-full pointer-events-none"
                                    style={{
                                        border: `2px solid ${cfg.ring}`,
                                        boxShadow: `0 0 12px ${cfg.glow}`,
                                    }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                                />
                            )}

                            {/* Emoji with animated scale on select */}
                            <motion.span
                                className="text-xl leading-none"
                                animate={isSelected ? { scale: [1, 1.35, 1.1], rotate: [-5, 5, 0] } : { scale: 1, rotate: 0 }}
                                transition={{ duration: 0.4, ease: 'easeOut' }}
                            >
                                {cfg.emoji}
                            </motion.span>

                            {/* Label */}
                            <span
                                className="text-xs font-semibold whitespace-nowrap"
                                style={{
                                    color: isSelected
                                        ? cfg.ring
                                        : isHovered
                                            ? 'rgba(226,232,240,0.85)'
                                            : 'rgba(148,163,184,0.65)',
                                    transition: 'color 0.2s',
                                }}
                            >
                                {label}
                            </span>

                            {/* Selected dot */}
                            {isSelected && (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-1.5 h-1.5 rounded-full"
                                    style={{ background: cfg.ring }}
                                />
                            )}
                        </motion.button>
                    );
                })}
            </div>

            {/* Selected mood confirmation strip */}
            <AnimatePresence>
                {selectedMood && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, y: -4 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="flex items-center justify-center gap-2 py-2"
                    >
                        <div className="h-px flex-1 max-w-[60px]"
                            style={{ background: `linear-gradient(90deg, transparent, ${MOODS[selectedMood].border})` }} />
                        <span className="text-[11px] font-semibold tracking-wider"
                            style={{ color: MOODS[selectedMood].ring, opacity: 0.75 }}>
                            ✓ {language === 'tr' ? MOODS[selectedMood].label_tr : MOODS[selectedMood].label_en}
                        </span>
                        <div className="h-px flex-1 max-w-[60px]"
                            style={{ background: `linear-gradient(90deg, ${MOODS[selectedMood].border}, transparent)` }} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
