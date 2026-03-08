import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCommunityPulse } from '../services/useCommunityPulse';
import { MoodSelector, type MoodOption } from './MoodSelector';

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
        'What\'s on your mind?',
        'What did you feel today?',
        'Tell yourself something…',
        'What stood out most today?',
        'Write this moment for your future self…',
        'Let your voice be heard — what do you want to say?',
    ],
};

function getTimeGreeting(language: 'tr' | 'en'): { text: string; emoji: string; accent: string } {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return {
        text: language === 'tr' ? 'Günaydın' : 'Good morning',
        emoji: '☀️',
        accent: 'rgba(251, 191, 36, 0.18)',
    };
    if (h >= 12 && h < 17) return {
        text: language === 'tr' ? 'İyi öğleden sonralar' : 'Good afternoon',
        emoji: '🌤️',
        accent: 'rgba(56, 189, 248, 0.15)',
    };
    if (h >= 17 && h < 21) return {
        text: language === 'tr' ? 'İyi akşamlar' : 'Good evening',
        emoji: '🌆',
        accent: 'rgba(249, 115, 22, 0.15)',
    };
    return {
        text: language === 'tr' ? 'İyi geceler' : 'Good night',
        emoji: '🌙',
        accent: 'rgba(99, 102, 241, 0.15)',
    };
}

function getTodayLabel(language: 'tr' | 'en'): string {
    return new Date().toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
}

export function WriteArea({ onSubmit }: WriteAreaProps) {
    const { language } = useLanguage();
    const [mood, setMood] = useState<MoodOption | null>(null);
    const [note, setNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [focused, setFocused] = useState(false);
    const [placeholder] = useState(() => {
        const list = placeholders[language] || placeholders.en;
        return list[Math.floor(Math.random() * list.length)];
    });

    // Fetch real-time active users from backend
    const activeUsers = useCommunityPulse();

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const greeting = getTimeGreeting(language as 'tr' | 'en');
    const todayLabel = getTodayLabel(language as 'tr' | 'en');

    useEffect(() => {
        const ta = textareaRef.current;
        if (!ta) return;
        ta.style.height = 'auto';
        ta.style.height = `${Math.max(ta.scrollHeight, 130)} px`;
    }, [note]);

    const handleSubmit = () => {
        if (!mood) return;
        setIsSubmitting(true);
        onSubmit(note, mood);
    };

    const charCount = note.length;
    const charWarning = charCount > 500 ? 'text-rose-400' : charCount > 300 ? 'text-amber-400' : 'text-stone-300';

    return (
        <div className="space-y-7 animate-enter">

            {/* ── Greeting Header ── */}
            <div className="text-center space-y-3 pt-2 pb-1">

                {/* Date pill */}
                <div className="flex justify-center">
                    <div
                        className="px-3.5 py-1 rounded-full text-xs font-medium tracking-wide"
                        style={{
                            background: 'rgba(255,255,255,0.52)',
                            border: '1px solid rgba(255,255,255,0.65)',
                            color: 'var(--text-tertiary)',
                            letterSpacing: '0.04em',
                            backdropFilter: 'blur(8px)',
                        }}
                    >
                        {todayLabel}
                    </div>
                </div>

                {/* Emoji with glow ring */}
                <div className="relative mx-auto w-[72px] h-[72px] flex items-center justify-center">
                    {/* Ambient glow */}
                    <div
                        className="absolute inset-0 rounded-full pointer-events-none"
                        style={{
                            background: `radial - gradient(circle, ${greeting.accent} 0 %, transparent 72 %)`,
                            animation: 'breathe 4s ease-in-out infinite',
                            transform: 'scale(1.6)',
                        }}
                    />
                    {/* Glass circle */}
                    <div
                        className="w-[64px] h-[64px] rounded-full flex items-center justify-center text-[28px]"
                        style={{
                            background: 'rgba(255,255,255,0.58)',
                            border: '1.5px solid rgba(255,255,255,0.75)',
                            boxShadow:
                                '0 4px 20px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.8)',
                            animation: 'float-orb 4s ease-in-out infinite',
                            backdropFilter: 'blur(10px)',
                        }}
                    >
                        {greeting.emoji}
                    </div>
                </div>

                {/* Heading */}
                <div className="space-y-1.5">
                    <h2
                        className="text-[1.65rem] font-medium text-theme-primary tracking-tight"
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontStyle: 'italic',
                            letterSpacing: '-0.01em',
                        }}
                    >
                        {greeting.text}
                    </h2>
                    <p
                        className="text-sm font-light leading-relaxed"
                        style={{ color: 'var(--text-tertiary)', opacity: 0.75 }}
                    >
                        {language === 'tr' ? 'Bugün nasıl hissediyorsun?' : 'How are you feeling today?'}
                    </p>
                </div>
            </div>

            {/* Decorative divider */}
            <div className="flex items-center gap-3 px-4" style={{ opacity: 0.3 }}>
                <div className="flex-1 h-px" style={{ background: 'var(--text-tertiary)' }} />
                <span
                    className="text-[9px] tracking-[0.22em] uppercase font-medium"
                    style={{ color: 'var(--text-tertiary)' }}
                >
                    {language === 'tr' ? 'ruh halin' : 'your mood'}
                </span>
                <div className="flex-1 h-px" style={{ background: 'var(--text-tertiary)' }} />
            </div>

            {/* ── Mood Selector ── */}
            <MoodSelector selectedMood={mood} onSelect={setMood} />

            {/* ── Writing Area — slides in after mood ── */}
            <div
                className={`transition - all duration - 500 ease - out overflow - hidden ${mood ? 'max-h-[700px] opacity-100 translate-y-0' : 'max-h-0 opacity-0 translate-y-3'
                    } `}
            >
                <div className="space-y-3">
                    {/* Textarea card */}
                    <div
                        className="relative rounded-2xl transition-all duration-300"
                        style={{
                            background: focused
                                ? 'rgba(255,255,255,0.8)'
                                : 'rgba(255,255,255,0.55)',
                            border: focused
                                ? '1.5px solid rgba(20,184,166,0.45)'
                                : '1.5px solid rgba(255,255,255,0.6)',
                            boxShadow: focused
                                ? '0 0 0 4px rgba(20,184,166,0.08), 0 8px 28px rgba(0,0,0,0.07)'
                                : '0 4px 16px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.7)',
                            backdropFilter: 'blur(14px)',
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
                            className="w-full px-5 py-4 bg-transparent text-theme-primary font-light text-base rounded-2xl focus:outline-none transition-all placeholder:text-theme-tertiary/40 resize-none leading-relaxed"
                            style={{ minHeight: '130px' }}
                            autoFocus={!!mood}
                        />
                        {charCount > 0 && (
                            <span
                                className={`absolute bottom - 3 right - 4 text - xs font - mono transition - colors ${charWarning} `}
                            >
                                {charCount}
                            </span>
                        )}
                    </div>

                    {/* Writing hint */}
                    {note.trim() === '' && (
                        <p
                            className="text-center text-xs font-light"
                            style={{ color: 'var(--text-tertiary)', opacity: 0.45 }}
                        >
                            {language === 'tr'
                                ? 'Yazmak zorunda değilsin — sadece hissin yeterli.'
                                : "You don't have to write — your feeling is enough."}
                        </p>
                    )}

                    {/* ── Submit Button ── */}
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="w-full relative overflow-hidden rounded-2xl py-[18px] text-white text-base font-semibold hover:shadow-xl active:scale-[0.98] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed group"
                        style={{
                            background: 'linear-gradient(135deg, #2dd4bf 0%, #14b8a6 40%, #0ea5e9 100%)',
                            boxShadow: '0 8px 32px rgba(20,184,166,0.35), 0 2px 8px rgba(20,184,166,0.2)',
                            letterSpacing: '0.01em',
                        }}
                    >
                        <div
                            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            style={{
                                background: 'linear-gradient(135deg, #5eead4 0%, #2dd4bf 40%, #38bdf8 100%)',
                            }}
                        />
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
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                </>
                            )}
                        </span>
                    </button>
                </div>
            </div>

            {/* Hint when no mood selected */}
            {!mood ? (
                <p
                    className="text-center text-sm font-light animate-pulse"
                    style={{ color: 'var(--text-tertiary)', opacity: 0.5 }}
                >
                    {language === 'tr' ? '↑ Devam etmek için bir his seç' : '↑ Select a feeling to continue'}
                </p>
            ) : (
                /* Resonance Pulse Indicator */
                <div className="flex items-center justify-center gap-2 mt-4 fade-in">
                    <div className="relative w-2 h-2 flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full bg-theme-accent opacity-40 animate-ping" style={{ animationDuration: '3s' }} />
                        <div className="relative w-1.5 h-1.5 rounded-full bg-theme-accent opacity-80" />
                    </div>
                    <p className="text-[11px] font-medium tracking-wide uppercase" style={{ color: 'var(--text-tertiary)', opacity: 0.6 }}>
                        {language === 'tr' ? `Şu an dünyada ${activeUsers} kişi günü yansıtıyor` : `${activeUsers} people are reflecting right now`}
                    </p>
                </div>
            )}
        </div>
    );
}
