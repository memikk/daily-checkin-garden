import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface WelcomePromptProps {
    onStartJournal: () => void;
    onViewGarden: () => void;
}

export const WelcomePrompt: React.FC<WelcomePromptProps> = ({ onStartJournal, onViewGarden }) => {
    const { language } = useLanguage();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
    }, []);

    return (
        <div className={`min-h-[100dvh] flex flex-col items-center justify-center p-6 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="text-center space-y-8 max-w-sm w-full mx-auto">
                <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(147,53,250,0.1))', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <span className="text-4xl" style={{ animation: 'float-orb 4s ease-in-out infinite' }}>✨</span>
                </div>

                <h1 className="text-3xl tracking-tight text-theme-primary font-display" style={{ fontStyle: 'italic' }}>
                    {language === 'tr' ? 'Hoş Geldin.' : 'Welcome back.'}
                </h1>

                <p className="text-theme-secondary font-light text-base leading-relaxed max-w-[280px] mx-auto opacity-80">
                    {language === 'tr'
                        ? 'Bugün nasılsın? Hislerini kağıda dökmek veya sadece bahçeni izlemek isteyebilirsin.'
                        : 'How are you today? You can write down your thoughts, or just take a moment in your garden.'}
                </p>

                <div className="pt-8 space-y-4">
                    <button
                        onClick={onStartJournal}
                        className="w-full relative overflow-hidden rounded-2xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] group p-4"
                        style={{
                            background: 'var(--text-primary)',
                            color: 'var(--bg-base)',
                        }}
                    >
                        <span className="font-medium">
                            {language === 'tr' ? 'Yazmaya Başla' : 'Start Writing'}
                        </span>
                    </button>

                    <button
                        onClick={onViewGarden}
                        className="w-full rounded-2xl p-4 transition-colors duration-200 hover:bg-black/5 dark:hover:bg-white/5 active:bg-black/10 dark:active:bg-white/10"
                        style={{
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--glass-border)'
                        }}
                    >
                        <span className="font-light">
                            {language === 'tr' ? 'Sonraya Bırak / Bahçeye Git' : 'Maybe Later / Go to Garden'}
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};
