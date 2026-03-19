import { useState } from 'react';
import { type Language } from '../services/i18n';

interface LanguageSelectorProps {
    onSelectLanguage: (lang: Language) => void;
}

export function LanguageSelector({ onSelectLanguage }: LanguageSelectorProps) {
    const [hoveredLang, setHoveredLang] = useState<Language | null>(null);

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] animate-fade-scale px-6">
            <div className="w-full max-w-xs text-center space-y-10">

                {/* App icon & Intro */}
                <div className="space-y-6">
                    <div className="relative mx-auto w-28 h-28">
                        <div
                            className="absolute inset-0 rounded-full filter blur-xl opacity-60 animate-pulse"
                            style={{ background: 'radial-gradient(circle, rgba(20,184,166,0.6) 0%, transparent 70%)' }}
                        ></div>
                        <img
                            src="/icon.png"
                            alt="Auracale Logo"
                            className="relative w-full h-full object-cover rounded-[2rem] shadow-2xl z-10"
                            style={{ animation: 'float-orb 5s ease-in-out infinite' }}
                        />
                    </div>
                    <div className="space-y-3">
                        <h1 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-indigo-500">
                            Auracale
                        </h1>
                        <div className="space-y-2 px-2">
                            <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                                Your daily emotional compass.
                                <br /><span className="text-xs font-light opacity-80">Record moods, reflect with AI, and grow your soul universe.</span>
                            </p>
                            <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                                Günlük duygusal pusulanız.
                                <br /><span className="text-xs font-light opacity-80">Ruh halini kaydet, AI ile düşün ve ruh evrenini büyüt.</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div
                    className="flex items-center gap-3"
                    style={{ opacity: 0.4 }}
                >
                    <div className="flex-1 h-px" style={{ background: 'var(--text-tertiary)' }} />
                    <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-tertiary)' }}>
                        Language / Dil
                    </span>
                    <div className="flex-1 h-px" style={{ background: 'var(--text-tertiary)' }} />
                </div>

                {/* Language buttons */}
                <div className="space-y-4">
                    {(
                        [
                            { lang: 'en' as Language, label: 'English', sub: 'Continue in English', flag: '🇬🇧' },
                            { lang: 'tr' as Language, label: 'Türkçe', sub: 'Türkçe devam et', flag: '🇹🇷' },
                        ] as const
                    ).map(({ lang, label, sub, flag }) => {
                        const isHovered = hoveredLang === lang;
                        return (
                            <button
                                key={lang}
                                onClick={() => onSelectLanguage(lang)}
                                onMouseEnter={() => setHoveredLang(lang)}
                                onMouseLeave={() => setHoveredLang(null)}
                                className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-250 active:scale-[0.97] group"
                                style={{
                                    background: isHovered
                                        ? 'rgba(255,255,255,0.75)'
                                        : 'rgba(255,255,255,0.5)',
                                    border: `1.5px solid ${isHovered ? 'rgba(20,184,166,0.4)' : 'rgba(255,255,255,0.55)'}`,
                                    boxShadow: isHovered
                                        ? '0 8px 28px rgba(20,184,166,0.12), 0 2px 8px rgba(0,0,0,0.05)'
                                        : '0 2px 12px rgba(0,0,0,0.04)',
                                    transform: isHovered ? 'scale(1.02)' : 'scale(1)',
                                    backdropFilter: 'blur(12px)',
                                }}
                            >
                                <span className="text-3xl">{flag}</span>
                                <div className="text-left flex-1">
                                    <div
                                        className="font-semibold text-base"
                                        style={{ color: 'var(--text-primary)' }}
                                    >
                                        {label}
                                    </div>
                                    <div
                                        className="text-xs font-light"
                                        style={{ color: 'var(--text-tertiary)', opacity: 0.75 }}
                                    >
                                        {sub}
                                    </div>
                                </div>
                                <svg
                                    width="16" height="16"
                                    viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="2"
                                    strokeLinecap="round"
                                    style={{
                                        color: isHovered ? 'rgb(20,184,166)' : 'var(--text-tertiary)',
                                        opacity: isHovered ? 1 : 0.4,
                                        transition: 'all 0.2s',
                                    }}
                                >
                                    <path d="M9 18l6-6-6-6" />
                                </svg>
                            </button>
                        );
                    })}
                </div>

                <p className="text-xs font-light text-center" style={{ color: 'var(--text-tertiary)', opacity: 0.4 }}>
                    You can change this later in Settings · Daha sonra değiştirebilirsin
                </p>
            </div>
        </div>
    );
}
