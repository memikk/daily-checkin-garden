import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { AuroraBackground } from './ui/AuroraBackground';
import { FloatingOrbs } from './ui/FloatingOrbs';
import { MagneticButton } from './ui/MagneticButton';
import { ArrowRight } from 'iconsax-react';
import { WelcomeLogo } from './ui/WelcomeLogo';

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
                {/* 3D Crystal Logo */}
                <div className="mx-auto flex items-center justify-center" style={{ width: 160, height: 190 }}>
                    <WelcomeLogo size={150} />
                </div>

                {/* Headline */}
                <div className="space-y-4">
                    <motion.h1
                        initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className="text-4xl font-semibold tracking-tight"
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontStyle: 'italic',
                            background: 'linear-gradient(135deg, #f5f3ff 0%, #c4b5fd 45%, #a78bfa 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                        }}
                    >
                        {language === 'tr' ? 'Hoş Geldin.' : 'Welcome back.'}
                    </motion.h1>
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

                    {/* $AURA Token Robinhood Launchpad Banner */}
                    <motion.a
                        href="https://www.ponsfamily.com/launchpad/0x317b7E47e70084B8faeb24F84E6A26DE3d3649b0"
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full mt-2 rounded-2xl p-3 flex items-center justify-between text-left transition-all"
                        style={{
                            background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(20,184,166,0.1) 100%)',
                            border: '1px solid rgba(167,139,250,0.25)',
                            backdropFilter: 'blur(10px)',
                        }}
                    >
                        <div className="flex items-center gap-2.5">
                            <span className="text-xl">✨</span>
                            <div>
                                <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-bold text-white font-mono">$AURA Token</span>
                                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30">
                                        Robinhood
                                    </span>
                                </div>
                                <p className="text-[10px] text-gray-400 font-light">
                                    {language === 'tr' ? 'Pons Launchpad üzerinde keşfet' : 'Explore on Pons Launchpad'}
                                </p>
                            </div>
                        </div>
                        <span className="text-xs text-teal-300 font-mono flex items-center gap-0.5">
                            0x317b... ↗
                        </span>
                    </motion.a>
                </motion.div>
            </motion.div>
        </div>
    );
};
