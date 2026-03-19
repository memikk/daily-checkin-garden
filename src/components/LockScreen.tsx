import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Lock1, CloseCircle, ArrowLeft } from 'iconsax-react';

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
                        <motion.div
                            animate={{ rotate: [-6, 6, -5, 5, -3, 3, 0] }}
                            transition={{ duration: 0.4 }}
                        >
                            <CloseCircle size={28} color="#ef4444" variant="Bold" />
                        </motion.div>
                    ) : (
                        <motion.div
                            animate={{ scale: [1, 1.06, 1] }}
                            transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
                        >
                            <Lock1 size={28} color="rgba(167,139,250,0.9)" variant="Bulk" />
                        </motion.div>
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
                        <ArrowLeft size={22} color="rgba(167,139,250,0.8)" variant="Linear" />
                    </button>
                </div>
            </div>
        </div>
    );
}
