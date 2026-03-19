import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { AuroraBackground } from './ui/AuroraBackground';
import { BlurText } from './ui/BlurText';
import { FloatingOrbs } from './ui/FloatingOrbs';
import { MagneticButton } from './ui/MagneticButton';
import { ArrowRight } from 'iconsax-react';

interface WelcomePromptProps {
    onStartJournal: () => void;
    onViewUniverse: () => void;
}

export const WelcomePrompt: React.FC<WelcomePromptProps> = ({ onStartJournal, onViewUniverse }) => {
    const { language } = useLanguage();

    return (
        <div className="relative min-h-[100dvh] flex flex-col items-center justify-center p-6 overflow-hidden">
            {/* Aurora + floating orbs background */}
            <AuroraBackground intensity="medium" />
            <FloatingOrbs />

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 text-center space-y-10 max-w-sm w-full mx-auto"
            >
                {/* Logo/Icon */}
                <motion.div
                    animate={{
                        y: [0, -12, 4, -8, 0],
                        rotate: [0, 2, -1, 2, 0],
                    }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className="mx-auto relative"
                    style={{ width: 96, height: 96 }}
                >
                    {/* Outer glow ring */}
                    <motion.div
                        className="absolute inset-0 rounded-full"
                        animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.15, 1] }}
                        transition={{ duration: 3, repeat: Infinity }}
                        style={{
                            background: 'radial-gradient(circle, rgba(124,58,237,0.4) 0%, rgba(20,184,166,0.2) 50%, transparent 70%)',
                            filter: 'blur(12px)',
                        }}
                    />
                    {/* Glass circle */}
                    <div
                        className="w-24 h-24 rounded-full flex items-center justify-center text-5xl relative z-10"
                        style={{
                            background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(20,184,166,0.15))',
                            border: '1px solid rgba(255,255,255,0.15)',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 40px rgba(124,58,237,0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
                            backdropFilter: 'blur(16px)',
                        }}
                    >
                        ✨
                    </div>
                </motion.div>

                {/* Headline */}
                <div className="space-y-4">
                    <h1
                        className="text-4xl font-semibold tracking-tight"
                        style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}
                    >
                        <BlurText
                            text={language === 'tr' ? 'Hoş Geldin.' : 'Welcome back.'}
                            className="text-gradient"
                            delay={0.1}
                            staggerDelay={0.12}
                        />
                    </h1>
                    <motion.p
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.6 }}
                        className="text-base font-light leading-relaxed max-w-[280px] mx-auto"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {language === 'tr'
                            ? 'Bugün nasılsın? Hislerini kağıda dökmek veya sadece evrenini izlemek isteyebilirsin.'
                            : 'How are you today? Write down your thoughts, or take a moment in your universe.'}
                    </motion.p>
                </div>

                {/* Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.65, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-3"
                >
                    <MagneticButton className="w-full" onClick={onStartJournal}>
                        <button
                            onClick={onStartJournal}
                            className="w-full relative overflow-hidden rounded-2xl py-4 px-6 text-white text-base font-semibold"
                            style={{
                                background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 50%, #14b8a6 100%)',
                                boxShadow: '0 8px 32px rgba(124,58,237,0.4), 0 2px 8px rgba(0,0,0,0.25)',
                                letterSpacing: '0.01em',
                            }}
                        >
                            <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-400"
                                style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%)', borderRadius: 'inherit' }} />
                            <div className="absolute inset-x-4 top-0 h-px" style={{ background: 'rgba(255,255,255,0.28)' }} />
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                {language === 'tr' ? 'Yazmaya Başla' : 'Start Writing'}
                                <motion.span
                                    animate={{ x: [0, 4, 0] }}
                                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                                >
                                    <ArrowRight size={18} color="white" variant="Linear" />
                                </motion.span>
                            </span>
                        </button>
                    </MagneticButton>

                    <motion.button
                        onClick={onViewUniverse}
                        whileTap={{ scale: 0.97 }}
                        className="w-full rounded-2xl py-4 px-6 text-base font-light transition-all duration-300"
                        style={{
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'var(--text-secondary)',
                            backdropFilter: 'blur(8px)',
                        }}
                        onHoverStart={(e) => {
                            (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.08)';
                        }}
                        onHoverEnd={(e) => {
                            (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
                        }}
                    >
                        🌌 {language === 'tr' ? 'Sonraya Bırak / Evrene Git' : 'Maybe Later / Go to Universe'}
                    </motion.button>
                </motion.div>
            </motion.div>
        </div>
    );
};
