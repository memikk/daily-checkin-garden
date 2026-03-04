import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface QuietThoughtProps {
    thought: string;
    onClose: () => void;
    onGoToGarden?: () => void;
}

export function QuietThought({ thought, onClose, onGoToGarden }: QuietThoughtProps) {
    const { t, language } = useLanguage();
    const [step, setStep] = useState(0);

    // Staggered reveal
    useEffect(() => {
        const timers = [
            setTimeout(() => setStep(1), 100),
            setTimeout(() => setStep(2), 500),
            setTimeout(() => setStep(3), 900),
        ];
        return () => timers.forEach(clearTimeout);
    }, []);

    // Split text into paragraphs for richer rendering
    const paragraphs = thought
        ? thought.split(/\n+/).filter(p => p.trim().length > 0)
        : [];

    return (
        <div className="space-y-5 animate-fade-scale">

            {/* ── Premium Header ── */}
            <div
                className="text-center space-y-1 transition-all duration-500"
                style={{ opacity: step >= 1 ? 1 : 0, transform: step >= 1 ? 'translateY(0)' : 'translateY(10px)' }}
            >
                {/* Large decorative icon */}
                <div
                    className="w-14 h-14 mx-auto rounded-full flex items-center justify-center text-2xl mb-3"
                    style={{
                        background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(168,85,247,0.08))',
                        border: '1.5px solid rgba(139,92,246,0.2)',
                        boxShadow: '0 4px 20px rgba(124,58,237,0.1)',
                        animation: 'float-orb 4s ease-in-out infinite',
                    }}
                >
                    ✨
                </div>
                <p
                    className="text-xs font-semibold tracking-[0.2em] uppercase"
                    style={{ color: 'rgba(124,58,237,0.6)' }}
                >
                    {language === 'tr' ? 'AI Yansıması' : 'AI Reflection'}
                </p>
                <div className="flex items-center justify-center gap-2 mt-1">
                    <div className="h-px w-12" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.3), transparent)' }} />
                    <span style={{ fontSize: '8px', color: 'rgba(139,92,246,0.4)', letterSpacing: '0.15em' }}>◆</span>
                    <div className="h-px w-12" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.3), transparent)' }} />
                </div>
            </div>

            {/* ── Content Card ── */}
            <div
                className="relative overflow-hidden rounded-3xl transition-all duration-600"
                style={{
                    opacity: step >= 2 ? 1 : 0,
                    transform: step >= 2 ? 'translateY(0)' : 'translateY(14px)',
                    background: 'rgba(255,255,255,0.65)',
                    backdropFilter: 'blur(18px)',
                    border: '1px solid rgba(255,255,255,0.7)',
                    boxShadow: '0 8px 40px rgba(124,58,237,0.08), 0 2px 12px rgba(0,0,0,0.05)',
                }}
            >
                {/* Top accent bar */}
                <div
                    className="h-1 w-full"
                    style={{ background: 'linear-gradient(90deg, #7c3aed, #a855f7, #c084fc)' }}
                />

                {/* Decorative background orb */}
                <div
                    className="absolute -top-8 -right-8 w-32 h-32 rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)' }}
                />

                {/* Large decorative quote mark */}
                <div
                    className="absolute top-4 left-5 text-7xl leading-none select-none pointer-events-none"
                    style={{ color: 'rgba(139,92,246,0.06)', fontFamily: 'Georgia, serif' }}
                >
                    "
                </div>

                <div className="px-7 py-7 relative z-10">
                    {thought ? (
                        <div className="space-y-4">
                            {paragraphs.map((para, i) => (
                                <p
                                    key={i}
                                    className="leading-[1.85] font-light text-base"
                                    style={{
                                        color: 'var(--text-primary)',
                                        opacity: step >= 2 ? 1 : 0,
                                        transform: step >= 2 ? 'translateY(0)' : 'translateY(8px)',
                                        transition: `opacity 500ms ${200 + i * 120}ms ease, transform 500ms ${200 + i * 120}ms ease`,
                                    }}
                                >
                                    {para}
                                </p>
                            ))}
                        </div>
                    ) : (
                        <p className="text-theme-tertiary text-base font-light italic text-center opacity-60">
                            {language === 'tr' ? 'Yansıma alınamadı.' : 'No reflection received.'}
                        </p>
                    )}
                </div>

                {/* Bottom decorative closing quote */}
                <div
                    className="absolute bottom-3 right-6 text-5xl leading-none select-none pointer-events-none rotate-180"
                    style={{ color: 'rgba(139,92,246,0.06)', fontFamily: 'Georgia, serif' }}
                >
                    "
                </div>
            </div>

            {/* ── Insight pill ── */}
            <div
                className="transition-all duration-500"
                style={{ opacity: step >= 2 ? 1 : 0, transform: step >= 2 ? 'translateY(0)' : 'translateY(10px)' }}
            >
                <div
                    className="flex items-center gap-3 px-5 py-3.5 rounded-2xl"
                    style={{
                        background: 'linear-gradient(135deg, rgba(224,231,255,0.5), rgba(237,233,254,0.4))',
                        border: '1px solid rgba(167,139,250,0.2)',
                        borderLeft: '3px solid rgba(139,92,246,0.45)',
                    }}
                >
                    <span className="text-lg">🌀</span>
                    <p className="text-sm font-light leading-relaxed" style={{ color: 'rgba(109,40,217,0.8)' }}>
                        {language === 'tr'
                            ? 'Bu yansıma, geçmiş yazılarının örüntülerinden doğdu.'
                            : 'This reflection emerged from patterns in your past writings.'}
                    </p>
                </div>
            </div>

            {/* ── Action Buttons ── */}
            <div
                className="flex flex-col gap-3 transition-all duration-500"
                style={{ opacity: step >= 3 ? 1 : 0, transform: step >= 3 ? 'translateY(0)' : 'translateY(8px)' }}
            >
                {onGoToGarden && (
                    <button
                        onClick={onGoToGarden}
                        className="w-full py-4 rounded-2xl text-white font-semibold text-base flex items-center justify-center gap-2.5 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                        style={{
                            background: 'linear-gradient(135deg, #22c55e, #14b8a6)',
                            boxShadow: '0 8px 28px rgba(20,184,166,0.3)',
                        }}
                    >
                        <span style={{ animation: 'float-orb 3s ease-in-out infinite' }}>🌿</span>
                        <span>{language === 'tr' ? 'Bahçemi Gör' : 'See My Garden'}</span>
                    </button>
                )}

                <button
                    onClick={onClose}
                    className="w-full py-3.5 rounded-2xl font-light text-sm transition-all hover:opacity-80 active:scale-95"
                    style={{
                        color: 'var(--text-tertiary)',
                        background: 'rgba(0,0,0,0.03)',
                        border: '1px solid rgba(0,0,0,0.06)',
                    }}
                >
                    {t.quietThought.close}
                </button>
            </div>
        </div>
    );
}
