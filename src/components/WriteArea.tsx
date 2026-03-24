import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useCommunityPulse } from '../services/useCommunityPulse';
import { MoodSelector } from './MoodSelector';

type MoodOption = 'exhausted' | 'anxious' | 'reluctant' | 'calm' | 'okay' | 'good' | 'energetic';
import { FloatingIcon } from './ui/FloatingOrbs';
import { BlurText } from './ui/BlurText';
import { MorningIcon, AfternoonIcon, EveningIcon, NightIcon } from './ui/CosmicIcons';
import { MagneticButton } from './ui/MagneticButton';
import { AuroraBackground } from './ui/AuroraBackground';

interface WriteAreaProps {
    onSubmit: (text: string, mood: MoodOption) => void;
}

const placeholders = {
    tr: [
        'Bugün nasıl geçti?',
        'Aklında ne var?',
        'Bugün ne hissettin?',
        'Kendine bir şey anlatmak ister misin?',
        'Bugün seni en çok ne düşündürdü?',
        'Bu anı gelecekteki kendin için yaz…',
        'Sesin duyulsun, ne söylemek istersin?',
    ],
    en: [
        'How was your day?',
        "What's on your mind?",
        'What did you feel today?',
        'Tell yourself something…',
        'What stood out most today?',
        'Write this moment for your future self…',
        'Let your voice be heard — what do you want to say?',
    ],
};

function getTimeGreeting(language: 'tr' | 'en'): { text: string; icon: React.ReactNode; accent: string; colors: [string, string, string] } {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return {
        text: language === 'tr' ? 'Günaydın' : 'Good morning',
        icon: <MorningIcon />,
        accent: 'rgba(251,191,36,0.35)',
        colors: ['rgba(251,191,36,0.3)', 'rgba(249,115,22,0.2)', 'rgba(245,158,11,0.18)'],
    };
    if (h >= 12 && h < 17) return {
        text: language === 'tr' ? 'İyi öğleden sonralar' : 'Good afternoon',
        icon: <AfternoonIcon />,
        accent: 'rgba(56,189,248,0.35)',
        colors: ['rgba(56,189,248,0.3)', 'rgba(6,182,212,0.22)', 'rgba(14,165,233,0.18)'],
    };
    if (h >= 17 && h < 21) return {
        text: language === 'tr' ? 'İyi akşamlar' : 'Good evening',
        icon: <EveningIcon />,
        accent: 'rgba(249,115,22,0.35)',
        colors: ['rgba(249,115,22,0.28)', 'rgba(244,63,94,0.2)', 'rgba(251,146,60,0.18)'],
    };
    return {
        text: language === 'tr' ? 'İyi geceler' : 'Good night',
        icon: <NightIcon />,
        accent: 'rgba(167,139,250,0.35)',
        colors: ['rgba(167,139,250,0.3)', 'rgba(124,58,237,0.2)', 'rgba(139,92,246,0.18)'],
    };
}

function getTodayLabel(language: 'tr' | 'en'): string {
    return new Date().toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', {
        weekday: 'long', day: 'numeric', month: 'long',
    });
}

export function WriteArea({ onSubmit }: WriteAreaProps) {
    const { language } = useLanguage();
    const [mood, setMood] = useState<MoodOption | null>(null);
    const [note, setNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [focused, setFocused] = useState(false);
    const [placeholder] = useState(() => {
        const list = placeholders[language as 'tr' | 'en'] || placeholders.en;
        return list[Math.floor(Math.random() * list.length)];
    });

    const activeUsers = useCommunityPulse();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const greeting = getTimeGreeting(language as 'tr' | 'en');
    const todayLabel = getTodayLabel(language as 'tr' | 'en');

    useEffect(() => {
        const ta = textareaRef.current;
        if (!ta) return;
        ta.style.height = 'auto';
        ta.style.height = `${Math.max(ta.scrollHeight, 130)}px`;
    }, [note]);

    const handleSubmit = () => {
        if (!mood) return;
        setIsSubmitting(true);
        onSubmit(note, mood);
    };

    const charCount = note.length;
    const charWarning = charCount > 500 ? '#f87171' : charCount > 300 ? '#fbbf24' : 'var(--text-muted)';

    return (
        <div className="space-y-7 relative">
            {/* ── Greeting Header ── */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-3xl overflow-hidden pt-8 pb-6 px-4"
                style={{
                    background: 'var(--surface-1)',
                    border: '1px solid var(--border-glass)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 20px 60px rgba(0,0,0,0.35)',
                }}
            >
                {/* Aurora layer inside header */}
                <AuroraBackground intensity="low" colors={greeting.colors} />

                <div className="relative z-10 text-center space-y-4">
                    {/* Date pill */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.15, duration: 0.5 }}
                        className="flex justify-center"
                    >
                        <div
                            className="px-4 py-1.5 rounded-full text-xs font-medium tracking-wider"
                            style={{
                                background: 'rgba(255,255,255,0.06)',
                                border: '1px solid rgba(255,255,255,0.12)',
                                color: 'var(--text-secondary)',
                                backdropFilter: 'blur(8px)',
                                letterSpacing: '0.06em',
                            }}
                        >
                            {todayLabel}
                        </div>
                    </motion.div>

                    {/* Floating icon */}
                    <FloatingIcon icon={greeting.icon} accent={greeting.accent} />

                    {/* Greeting text */}
                    <div className="space-y-1.5">
                        <h2
                            className="text-[1.75rem] font-medium tracking-tight"
                            style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}
                        >
                            <BlurText
                                text={greeting.text}
                                delay={0.2}
                                className="text-gradient"
                            />
                        </h2>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.55, duration: 0.6 }}
                            className="text-sm font-light"
                            style={{ color: 'var(--text-tertiary)' }}
                        >
                            {language === 'tr' ? 'Bugün nasıl hissediyorsun?' : 'How are you feeling today?'}
                        </motion.p>
                    </div>
                </div>
            </motion.div>

            {/* ── Mood Label Divider ── */}
            <motion.div
                initial={{ opacity: 0, scaleX: 0.6 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="flex items-center gap-3 px-2"
            >
                <div className="flex-1 h-px" style={{
                    background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.4), transparent)',
                }} />
                <span className="text-[9px] tracking-[0.28em] uppercase font-semibold"
                    style={{ color: 'var(--text-tertiary)' }}>
                    {language === 'tr' ? 'ruh halin' : 'your mood'}
                </span>
                <div className="flex-1 h-px" style={{
                    background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.4), transparent)',
                }} />
            </motion.div>

            {/* ── Mood Selector ── */}
            <MoodSelector selectedMood={mood} onMoodSelect={setMood} />

            {/* ── Writing Area ── */}
            <AnimatePresence>
                {mood && (
                    <motion.div
                        initial={{ opacity: 0, y: 16, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                        className="space-y-3"
                    >
                        {/* Textarea card */}
                        <motion.div
                            className="relative rounded-2xl"
                            animate={focused ? {
                                boxShadow: '0 0 0 2px rgba(20,184,166,0.3), 0 0 30px rgba(20,184,166,0.12), 0 12px 40px rgba(0,0,0,0.35)',
                            } : {
                                boxShadow: '0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
                            }}
                            transition={{ duration: 0.3 }}
                            style={{
                                background: focused
                                    ? 'rgba(17,14,42,0.92)'
                                    : 'rgba(26,21,64,0.6)',
                                border: focused
                                    ? '1.5px solid rgba(20,184,166,0.4)'
                                    : '1.5px solid rgba(255,255,255,0.08)',
                                backdropFilter: 'blur(20px)',
                            }}
                        >
                            <textarea
                                ref={textareaRef}
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                onFocus={() => setFocused(true)}
                                onBlur={() => setFocused(false)}
                                placeholder={placeholder}
                                rows={4}
                                className="w-full px-5 py-4 bg-transparent font-light text-base rounded-2xl focus:outline-none resize-none leading-relaxed"
                                style={{
                                    color: 'var(--text-primary)',
                                    minHeight: '130px',
                                    fontFamily: 'var(--font-body)',
                                }}
                                autoFocus
                            />
                            <style>{`textarea::placeholder { color: rgba(122, 112, 170, 0.45); }`}</style>
                            {/* Top glint */}
                            <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl pointer-events-none"
                                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)' }} />
                            {charCount > 0 && (
                                <span className="absolute bottom-3 right-4 text-xs font-mono transition-colors"
                                    style={{ color: charWarning }}>
                                    {charCount}
                                </span>
                            )}
                        </motion.div>

                        {/* Writing hint */}
                        {note.trim() === '' && (
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center text-xs font-light"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                {language === 'tr'
                                    ? 'Yazmak zorunda değilsin — sadece hissin yeterli.'
                                    : "You don't have to write — your feeling is enough."}
                            </motion.p>
                        )}

                        {/* ── Submit Button ── */}
                        <MagneticButton
                            className="w-full"
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                        >
                            <motion.button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                whileTap={{ scale: 0.97 }}
                                className="w-full relative overflow-hidden rounded-2xl py-[18px] text-white text-base font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                                style={{
                                    background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 40%, #14b8a6 100%)',
                                    boxShadow: '0 8px 32px rgba(124,58,237,0.4), 0 2px 8px rgba(0,0,0,0.25)',
                                    letterSpacing: '0.02em',
                                    fontFamily: 'var(--font-body)',
                                }}
                            >
                                {/* Shimmer overlay */}
                                <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500"
                                    style={{
                                        background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 50%)',
                                        borderRadius: 'inherit',
                                    }} />
                                {/* Top glint */}
                                <div className="absolute inset-x-4 top-0 h-px"
                                    style={{ background: 'rgba(255,255,255,0.3)' }} />

                                <span className="relative z-10 flex items-center justify-center gap-2">
                                    {isSubmitting ? (
                                        <>
                                            <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
                                                style={{ animation: 'spin 0.8s linear infinite' }} />
                                            {language === 'tr' ? 'Kaydediliyor…' : 'Saving…'}
                                        </>
                                    ) : (
                                        <>
                                            {language === 'tr' ? 'Günü Tamamla' : 'Complete Check-in'}
                                            <motion.svg
                                                width="16" height="16" viewBox="0 0 24 24" fill="none"
                                                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                                                animate={{ x: [0, 3, 0] }}
                                                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                                            >
                                                <polyline points="20 6 9 17 4 12" />
                                            </motion.svg>
                                        </>
                                    )}
                                </span>
                            </motion.button>
                        </MagneticButton>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Bottom State ── */}
            <AnimatePresence mode="wait">
                {!mood ? (
                    <motion.p
                        key="hint"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="text-center text-sm font-light"
                        style={{ color: 'var(--text-muted)' }}
                    >
                        <motion.span
                            animate={{ opacity: [0.4, 0.8, 0.4] }}
                            transition={{ duration: 2.5, repeat: Infinity }}
                        >
                            ✦ {language === 'tr' ? 'Devam etmek için bir his seç' : 'Select a feeling to continue'}
                        </motion.span>
                    </motion.p>
                ) : (
                    <motion.div
                        key="pulse"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center justify-center gap-2"
                    >
                        <div className="relative w-2 h-2 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-teal-400 opacity-40"
                                style={{ animation: 'pulse-glow-teal 3s ease-in-out infinite' }} />
                            <div className="relative w-1.5 h-1.5 rounded-full bg-teal-400" />
                        </div>
                        <p className="text-[11px] font-medium tracking-wider uppercase"
                            style={{ color: 'var(--text-tertiary)' }}>
                            {language === 'tr'
                                ? `${activeUsers} kişi şu an yansıtıyor`
                                : `${activeUsers} people reflecting right now`}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
