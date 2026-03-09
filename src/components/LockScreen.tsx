import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface LockScreenProps {
    onUnlock: () => void;
    correctPin: string;
}

export function LockScreen({ onUnlock, correctPin }: LockScreenProps) {
    const { language } = useLanguage();
    const [pin, setPin] = useState('');
    const [error, setError] = useState(false);

    const handleNumberClick = (num: number) => {
        if (pin.length >= 4) return;

        const newPin = pin + num;
        setPin(newPin);
        setError(false);

        if (newPin.length === 4) {
            if (newPin === correctPin) {
                setTimeout(onUnlock, 150);
            } else {
                setError(true);
                setTimeout(() => setPin(''), 500);
            }
        }
    };

    const handleDelete = () => {
        if (pin.length > 0) {
            setPin(pin.slice(0, -1));
            setError(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center fade-in bg-theme-base">

            <div className="absolute inset-0 bg-theme-base bg-opacity-90 backdrop-blur-3xl" />

            <div className="relative z-10 w-full max-w-sm px-8 flex flex-col items-center">
                {/* Lock Icon */}
                <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 transition-transform duration-300 ${error ? 'animate-[shake_0.4s_ease-in-out]' : ''}`}
                    style={{
                        background: error ? 'rgba(239, 68, 68, 0.1)' : 'var(--glass-bg)',
                        border: `1px solid ${error ? 'rgba(239, 68, 68, 0.3)' : 'var(--glass-border)'}`,
                        boxShadow: error ? '0 4px 20px rgba(239, 68, 68, 0.2)' : '0 4px 20px var(--glass-shadow)',
                        color: error ? '#ef4444' : 'var(--text-primary)'
                    }}
                >
                    {error ? (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                    ) : (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                    )}
                </div>

                <p className="text-lg font-medium text-theme-primary tracking-wide mb-8">
                    {language === 'tr' ? 'Parola Girin' : 'Enter Passcode'}
                </p>

                {/* PIN Dots */}
                <div className="flex gap-4 mb-12">
                    {[0, 1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className={`w-4 h-4 rounded-full transition-all duration-200 border`}
                            style={{
                                background: pin.length > i ? 'var(--text-primary)' : 'transparent',
                                borderColor: pin.length > i ? 'transparent' : 'var(--text-tertiary)',
                                opacity: pin.length > i ? 1 : 0.4
                            }}
                        />
                    ))}
                </div>

                {/* Numpad */}
                <div className="grid grid-cols-3 gap-x-8 gap-y-6 w-full max-w-[280px]">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                        <button
                            key={num}
                            onClick={() => handleNumberClick(num)}
                            className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-light text-theme-primary mx-auto transition-transform active:scale-90"
                            style={{
                                background: 'rgba(0,0,0,0.03)',
                                border: '1px solid rgba(255,255,255,0.05)'
                            }}
                        >
                            {num}
                        </button>
                    ))}
                    <div /> {/* Empty space for bottom-left */}
                    <button
                        onClick={() => handleNumberClick(0)}
                        className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-light text-theme-primary mx-auto transition-transform active:scale-90"
                        style={{
                            background: 'rgba(0,0,0,0.03)',
                            border: '1px solid rgba(255,255,255,0.05)'
                        }}
                    >
                        0
                    </button>
                    <button
                        onClick={handleDelete}
                        className="w-16 h-16 rounded-full flex items-center justify-center text-theme-primary mx-auto transition-transform active:scale-90"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path>
                            <line x1="18" y1="9" x2="12" y2="15"></line>
                            <line x1="12" y1="9" x2="18" y2="15"></line>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
