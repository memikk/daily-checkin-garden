import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

interface OnboardingProps {
    onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
    const { t } = useLanguage();
    const [currentSlide, setCurrentSlide] = useState(0);

    const slides = [
        {
            icon: "✨",
            title: t.onboarding.slide1Title,
            desc: t.onboarding.slide1Desc
        },
        {
            icon: "🔒",
            title: t.onboarding.slide2Title,
            desc: t.onboarding.slide2Desc
        },
        {
            icon: "🌱",
            title: t.onboarding.slide3Title,
            desc: t.onboarding.slide3Desc
        }
    ];

    const hasNext = currentSlide < slides.length - 1;

    const handleNext = () => {
        if (hasNext) {
            setCurrentSlide(prev => prev + 1);
        } else {
            // Finish onboarding
            localStorage.setItem('hasCompletedOnboarding', 'true');
            onComplete();
        }
    };

    return (
        <div className="flex flex-col h-full w-full max-w-md mx-auto pt-16 pb-12 px-6">
            <div className="flex-1 flex flex-col justify-center relative">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="flex flex-col items-center text-center space-y-8"
                    >
                        {/* Glass Icon Circle */}
                        <div className="w-32 h-32 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.1)] flex items-center justify-center text-6xl">
                            {slides[currentSlide].icon}
                        </div>

                        {/* Text Content */}
                        <div className="space-y-4 px-2">
                            <h1 className="text-3xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] tracking-wide">
                                {slides[currentSlide].title}
                            </h1>
                            <p className="text-lg text-white/95 font-medium leading-relaxed max-w-[280px] mx-auto drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)] bg-black/10 px-4 py-3 rounded-2xl border border-white/5">
                                {slides[currentSlide].desc}
                            </p>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Bottom Controls */}
            <div className="flex flex-col items-center space-y-8 mt-auto">
                {/* Dots indicator */}
                <div className="flex gap-3">
                    {slides.map((_, idx) => (
                        <div
                            key={idx}
                            className={`h-2 rounded-full transition-all duration-300 ${idx === currentSlide
                                ? 'w-8 bg-white/80'
                                : 'w-2 bg-white/20'
                                }`}
                        />
                    ))}
                </div>

                {/* Main Action Button */}
                <button
                    onClick={handleNext}
                    className="w-full py-4 px-8 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-medium text-lg backdrop-blur-md transition-all shadow-[0_8px_32px_rgba(0,0,0,0.1)] focus:outline-none focus:ring-2 focus:ring-white/30"
                >
                    {hasNext ? t.onboarding.next : t.onboarding.start}
                </button>
            </div>
        </div>
    );
};
