import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { AuroraBackground } from './ui/AuroraBackground';
import { BlurText } from './ui/BlurText';
import { MagneticButton } from './ui/MagneticButton';
import { TiltCard } from './ui/TiltCard';

interface OnboardingProps {
    onComplete: () => void;
}

const SLIDE_COLORS: Array<[string, string, string]> = [
    ['rgba(124,58,237,0.45)', 'rgba(99,102,241,0.3)', 'rgba(20,184,166,0.2)'],
    ['rgba(6,182,212,0.4)', 'rgba(56,189,248,0.3)', 'rgba(124,58,237,0.2)'],
    ['rgba(20,184,166,0.45)', 'rgba(52,211,153,0.3)', 'rgba(6,182,212,0.2)'],
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
    const { t } = useLanguage();
    const [currentSlide, setCurrentSlide] = useState(0);

    const slides = [
        { icon: '✨', title: t.onboarding.slide1Title, desc: t.onboarding.slide1Desc },
        { icon: '🔒', title: t.onboarding.slide2Title, desc: t.onboarding.slide2Desc },
        { icon: '🪐', title: t.onboarding.slide3Title, desc: t.onboarding.slide3Desc },
    ];

    const hasNext = currentSlide < slides.length - 1;

    const handleNext = () => {
        if (hasNext) {
            setCurrentSlide(prev => prev + 1);
        } else {
            localStorage.setItem('hasCompletedOnboarding', 'true');
            onComplete();
        }
    };

    return (
        <div className="relative flex flex-col min-h-[100dvh] w-full max-w-md mx-auto overflow-hidden">
            {/* Animated aurora background — changes colour per slide */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={`aurora-${currentSlide}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="absolute inset-0"
                >
                    <AuroraBackground
                        intensity="high"
                        colors={SLIDE_COLORS[currentSlide]}
                    />
                </motion.div>
            </AnimatePresence>

            <div className="relative z-10 flex flex-col flex-1 pt-16 pb-12 px-6">
                {/* Slide counter */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-right text-xs font-medium tracking-widest"
                    style={{ color: 'rgba(255,255,255,0.3)' }}
                >
                    {currentSlide + 1} / {slides.length}
                </motion.div>

                {/* Slide content */}
                <div className="flex-1 flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlide}
                            initial={{ opacity: 0, x: 40, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -40, scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                            className="flex flex-col items-center text-center space-y-8"
                        >
                            {/* 3D Icon */}
                            <TiltCard maxTilt={16} glowColor="rgba(255,255,255,0.3)">
                                <motion.div
                                    animate={{ y: [0, -10, 4, -7, 0] }}
                                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                                    className="w-32 h-32 rounded-[2rem] flex items-center justify-center text-6xl relative"
                                    style={{
                                        background: 'rgba(255,255,255,0.08)',
                                        border: '1px solid rgba(255,255,255,0.18)',
                                        boxShadow: '0 16px 48px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.15)',
                                        backdropFilter: 'blur(20px)',
                                    }}
                                >
                                    {/* Top glint */}
                                    <div className="absolute inset-x-6 top-0 h-px"
                                        style={{ background: 'rgba(255,255,255,0.3)' }} />
                                    {slides[currentSlide].icon}
                                </motion.div>
                            </TiltCard>

                            {/* Text */}
                            <div className="space-y-4 px-2">
                                <h1 className="text-3xl font-bold tracking-tight"
                                    style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                                    <BlurText
                                        text={slides[currentSlide].title}
                                        className="text-white"
                                        delay={0}
                                        staggerDelay={0.1}
                                    />
                                </h1>
                                <motion.p
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3, duration: 0.5 }}
                                    className="text-base leading-relaxed max-w-[280px] mx-auto"
                                    style={{
                                        color: 'rgba(255,255,255,0.75)',
                                        fontWeight: 300,
                                    }}
                                >
                                    {slides[currentSlide].desc}
                                </motion.p>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Bottom controls */}
                <div className="flex flex-col items-center space-y-6 mt-auto">
                    {/* Progress dots */}
                    <div className="flex gap-2.5 items-center">
                        {slides.map((_, idx) => (
                            <motion.div
                                key={idx}
                                animate={{
                                    width: idx === currentSlide ? 28 : 8,
                                    opacity: idx === currentSlide ? 1 : 0.3,
                                    boxShadow: idx === currentSlide
                                        ? '0 0 8px rgba(255,255,255,0.6), 0 0 16px rgba(124,58,237,0.4)'
                                        : 'none',
                                }}
                                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                className="h-2 rounded-full bg-white cursor-pointer"
                                onClick={() => setCurrentSlide(idx)}
                            />
                        ))}
                    </div>

                    {/* CTA */}
                    <MagneticButton className="w-full" onClick={handleNext}>
                        <button
                            onClick={handleNext}
                            className="w-full py-4 px-8 rounded-2xl text-white font-semibold text-base relative overflow-hidden"
                            style={{
                                background: hasNext
                                    ? 'rgba(255,255,255,0.12)'
                                    : 'linear-gradient(135deg, #7c3aed, #14b8a6)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                backdropFilter: 'blur(16px)',
                                boxShadow: hasNext
                                    ? '0 4px 24px rgba(0,0,0,0.25)'
                                    : '0 8px 32px rgba(124,58,237,0.4)',
                                letterSpacing: '0.01em',
                            }}
                        >
                            <div className="absolute inset-x-0 top-0 h-px"
                                style={{ background: 'rgba(255,255,255,0.25)' }} />
                            {hasNext ? t.onboarding.next : `${t.onboarding.start} ✦`}
                        </button>
                    </MagneticButton>
                </div>
            </div>
        </div>
    );
};
