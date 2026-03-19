import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface AIResponseProps {
    reflection: string;
    insight: string;
    question: string;
    onClose: () => void;
    onGoToGarden?: () => void;
}

export function AIResponse({ reflection, insight, question, onClose, onGoToGarden }: AIResponseProps) {
    const { t, language } = useLanguage();
    const [step, setStep] = useState(0);

    // Stagger reveal: reflection → insight → question buttons
    useEffect(() => {
        const timers = [
            setTimeout(() => setStep(1), 150),
            setTimeout(() => setStep(2), 600),
            setTimeout(() => setStep(3), 1100),
        ];
        return () => timers.forEach(clearTimeout);
    }, []);

    return (
        <div className="space-y-4 animate-fade-scale">

            {/* ── Reflection Card ── */}
            <div
                className="relative overflow-hidden rounded-2xl p-6 transition-all duration-500"
                style={{
                    opacity: step >= 1 ? 1 : 0,
                    transform: step >= 1 ? 'translateY(0)' : 'translateY(12px)',
                    background: 'linear-gradient(135deg, rgba(15,10,40,0.82), rgba(25,15,60,0.78))',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(124,58,237,0.18)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(167,139,250,0.06)',
                }}
            >
                {/* Decorative violet orb */}
                <div
                    className="absolute -top-6 -right-6 w-24 h-24 rounded-full pointer-events-none"
                    style={{
                        background: 'radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)',
                    }}
                />
                {/* Large decorative quote */}
                <div
                    className="absolute top-3 left-5 text-6xl leading-none select-none pointer-events-none"
                    style={{ color: 'rgba(167,139,250,0.12)', fontFamily: 'Georgia, serif' }}
                >
                    "
                </div>
                <p className="leading-relaxed font-light text-base relative z-10 pt-1"
                    style={{ color: 'rgba(226,218,255,0.92)' }}>
                    {reflection}
                </p>
            </div>

            {/* ── Insight Card ── */}
            {insight && (
                <div
                    className="rounded-2xl p-5 transition-all duration-500"
                    style={{
                        opacity: step >= 2 ? 1 : 0,
                        transform: step >= 2 ? 'translateY(0)' : 'translateY(12px)',
                        background: 'rgba(10,6,30,0.75)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(99,102,241,0.15)',
                        borderLeft: '3px solid rgba(124,58,237,0.55)',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                    }}
                >
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-semibold tracking-widest uppercase"
                            style={{ color: 'rgba(167,139,250,0.65)' }}>
                            {language === 'tr' ? '💡 Farkındalık' : '💡 Insight'}
                        </span>
                    </div>
                    <p className="leading-relaxed font-light italic text-sm"
                        style={{ color: 'rgba(196,181,253,0.85)' }}>
                        {insight}
                    </p>
                </div>
            )}

            {/* ── Question Card ── */}
            {question && (
                <div
                    className="rounded-2xl p-5 transition-all duration-500"
                    style={{
                        opacity: step >= 3 ? 1 : 0,
                        transform: step >= 3 ? 'translateY(0)' : 'translateY(12px)',
                        background: 'linear-gradient(135deg, rgba(17,10,50,0.7), rgba(30,10,60,0.65))',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(139,92,246,0.2)',
                        borderLeft: '3px solid rgba(139,92,246,0.5)',
                        boxShadow: '0 4px 16px rgba(124,58,237,0.12)',
                    }}
                >
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-semibold tracking-widest uppercase"
                            style={{ color: 'rgba(167,139,250,0.6)' }}>
                            {language === 'tr' ? '🌀 Düşündürücü' : '🌀 Reflect'}
                        </span>
                    </div>
                    <p className="leading-relaxed font-light text-sm"
                        style={{ color: 'rgba(221,214,254,0.88)' }}>
                        {question}
                    </p>
                </div>
            )}

            {/* ── Action Buttons ── */}
            <div
                className="flex flex-col gap-3 pt-1 transition-all duration-500"
                style={{
                    opacity: step >= 3 ? 1 : 0,
                    transform: step >= 3 ? 'translateY(0)' : 'translateY(8px)',
                }}
            >
                {/* Primary — Ruh Evreni (cosmic violet) */}
                {onGoToGarden && (
                    <button
                        onClick={onGoToGarden}
                        className="w-full py-4 rounded-2xl text-white font-semibold text-base flex items-center justify-center gap-2.5 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300"
                        style={{
                            background: 'linear-gradient(135deg, #4c1d95, #6d28d9, #5b21b6)',
                            boxShadow: '0 8px 28px rgba(109,40,217,0.35), inset 0 1px 0 rgba(196,181,253,0.15)',
                            letterSpacing: '0.01em',
                        }}
                    >
                        <span className="text-lg" style={{ animation: 'float-orb 3s ease-in-out infinite' }}>◈</span>
                        <span>{language === 'tr' ? 'Ruh Evrenimi Gör' : 'See Soul Universe'}</span>
                    </button>
                )}

                {/* Secondary — Continue */}
                <button
                    onClick={onClose}
                    className="w-full py-3 rounded-2xl font-light text-sm transition-all hover:opacity-80 active:scale-95"
                    style={{
                        color: 'rgba(148,163,184,0.7)',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.08)',
                    }}
                >
                    {t.aiResponse.continue}
                </button>
            </div>
        </div>
    );
}
