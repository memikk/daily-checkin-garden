import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SparkleIcon, VoidIcon } from '../ui/CosmicIcons';
import type { RitualOutcome, CrystalGem } from '../../hooks/useBlackHole';
import { BlackHoleScene } from './BlackHolePortal';

interface RitualModalProps {
    isOpen: boolean;
    onClose: () => void;
    availableGems: CrystalGem[];
    selectedGemIds: string[];
    toggleGemSelection: (id: string) => void;
    onTrigger: () => void;
    isSubmitting: boolean;
    outcome: RitualOutcome | null;
    language: 'tr' | 'en';
}

// Helper to get a tiny gem particle color based on mood
const getMoodColor = (mood: string) => {
    switch (mood) {
        case 'calm': case 'okay': return '#a78bfa'; // Amethyst
        case 'happy': case 'good': return '#fcd34d'; // Citrine/Sunstone
        case 'focused': return '#34d399'; // Emerald
        case 'tired': case 'exhausted': return '#94a3b8'; // Moonstone/Smoky Quartz
        case 'energetic': return '#fb923c'; // Carnelian
        case 'melancholic': case 'anxious': return '#1e293b'; // Obsidian
        case 'reluctant': return '#9ca3af'; 
        default: return '#e2e8f0';
    }
};

const getLoreText = (mood: string, lang: 'tr' | 'en') => {
    const lores: Record<string, { tr: string; en: string }> = {
        calm: { tr: "Huzurun sessiz ağırlığı...", en: "The quiet weight of peace..." },
        okay: { tr: "Huzurun sessiz ağırlığı...", en: "The quiet weight of peace..." },
        happy: { tr: "Parlak bir anın enerjisi...", en: "The energy of a bright moment..." },
        good: { tr: "Parlak bir anın enerjisi...", en: "The energy of a bright moment..." },
        focused: { tr: "Bıçağın ucu gibi keskin bir netlik...", en: "Sharp clarity like the edge of a blade..." },
        tired: { tr: "Tükenmişliğin yorgun tozu...", en: "The weary dust of exhaustion..." },
        exhausted: { tr: "Tükenmişliğin yorgun tozu...", en: "The weary dust of exhaustion..." },
        energetic: { tr: "Kıvılcımlanan bir yaşam gücü...", en: "A sparking life force..." },
        melancholic: { tr: "Uzun bir hüznün karanlık yansıması...", en: "The dark reflection of a long sorrow..." },
        anxious: { tr: "Çalkantılı bir zihnin yankısı...", en: "The echo of a turbulent mind..." },
        reluctant: { tr: "Belirsizliğin gri sisi...", en: "The gray fog of uncertainty..." }
    };
    return lores[mood]?.[lang] || (lang === 'tr' ? "Bilinmeyen bir kozmik frekans..." : "An unknown cosmic frequency...");
};

export function RitualModal({
    isOpen, onClose, availableGems, selectedGemIds, toggleGemSelection, onTrigger, isSubmitting, outcome, language
}: RitualModalProps) {
    const [step, setStep] = useState<'intro' | 'sucking' | 'outcome'>('intro');
    const [hoveredGemId, setHoveredGemId] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) {
            setStep('intro');
        } else if (isSubmitting) {
            setStep('sucking');
        } else if (outcome) {
            setStep('outcome');
        }
    }, [isOpen, isSubmitting, outcome]);

    const handleConfirm = () => {
        if (selectedGemIds.length === 0) return;
        onTrigger();
    };

    if (!isOpen) return null;

    const t = {
        title: language === 'tr' ? 'Evrene Adak' : 'Cosmic Offering',
        subtitle: language === 'tr' ? 'Gitmesine izin vermek istediğiniz enerjileri seçin.' : 'Select the energies you wish to let go.',
        send: language === 'tr' ? `Seçilenleri Gönder (${selectedGemIds.length})` : `Send Selected (${selectedGemIds.length})`,
        cancel: language === 'tr' ? 'Vazgeç' : 'Cancel',
        ritualText: language === 'tr' ? 'Arınma gerçekleşiyor...' : 'Catharsis unfolding...',
        silenceTitle: language === 'tr' ? 'Sessizlik' : 'Silence',
        silenceDesc: language === 'tr' ? 'Evren yükünüzü sessizce kabul etti.' : 'The universe quietly accepted your burden.',
        reflectionTitle: language === 'tr' ? 'Kozmik Yansıma' : 'Cosmic Reflection',
        close: language === 'tr' ? 'Uyan' : 'Awaken',
        emptySelection: language === 'tr' ? 'Önce evrene sunacağınız kristali seçin.' : 'First select a crystal to offer.'
    };

    const hoveredGem = availableGems.find(g => g.id === hoveredGemId);
    const activeLore = hoveredGem ? getLoreText(hoveredGem.mood, language) : t.emptySelection;

    const selectedMoods = availableGems.filter(g => selectedGemIds.includes(g.id)).map(g => g.mood);

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black"
                    onClick={outcome ? onClose : undefined}
                >
                    {/* Stars / Dark matter background */}
                    <div 
                        className="absolute inset-0 opacity-40" 
                        style={{ background: 'radial-gradient(circle at 50% -20%, #240046 0%, #000 70%)' }} 
                    />
                </motion.div>

                {/* Main 3D Black Hole Background layer */}
                {(step === 'intro' || step === 'sucking') && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: step === 'sucking' ? 1 : 0.8, scale: step === 'sucking' ? 1.2 : 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        transition={{ duration: step === 'sucking' ? 3 : 1, ease: "easeInOut" }}
                        className="absolute inset-0 pointer-events-none flex items-center justify-center z-[151]"
                    >
                        {/* Huge Black Hole rendering */}
                        <div className="w-[800px] h-[800px] max-w-[150vw] max-h-[150vw]">
                            <BlackHoleScene />
                        </div>
                    </motion.div>
                )}

                {/* Content Overlay */}
                <div className="relative z-[152] w-full max-w-md flex flex-col items-center justify-center">
                    <AnimatePresence mode="wait">
                        
                        {/* STEP 1: INTRO */}
                        {step === 'intro' && (
                            <motion.div 
                                key="intro"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="flex flex-col items-center text-center p-8 rounded-3xl backdrop-blur-xl border border-purple-500/20 shadow-2xl w-full"
                                style={{ background: 'rgba(10, 0, 20, 0.7)' }}
                            >
                                <h2 className="text-2xl mb-2 font-display text-purple-100">{t.title}</h2>
                                <p className="text-sm text-purple-300/70 mb-6 max-w-[250px] leading-relaxed">
                                    {t.subtitle}
                                </p>

                                {/* Lore display */}
                                <div className="h-10 mb-6 px-4 flex items-center justify-center w-full rounded-2xl bg-black/40 border border-white/5">
                                    <p className="text-xs transition-colors duration-300 italic"
                                       style={{ color: hoveredGem ? getMoodColor(hoveredGem.mood) : 'rgba(255,255,255,0.4)', textShadow: hoveredGem ? `0 0 10px ${getMoodColor(hoveredGem.mood)}` : 'none' }}>
                                        {activeLore}
                                    </p>
                                </div>

                                {/* Selectable Grid of Gems */}
                                <div className="flex gap-3 mb-6 sm:mb-10 flex-wrap justify-center max-w-[280px] max-h-[35vh] overflow-y-auto overscroll-contain custom-scrollbar p-2">
                                    {availableGems.map((gem) => {
                                        const isSelected = selectedGemIds.includes(gem.id);
                                        const color = getMoodColor(gem.mood);
                                        
                                        return (
                                            <motion.button 
                                                key={gem.id}
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => toggleGemSelection(gem.id)}
                                                onMouseEnter={() => setHoveredGemId(gem.id)}
                                                onMouseLeave={() => setHoveredGemId(null)}
                                                className="w-12 h-12 rounded-full cursor-pointer relative flex items-center justify-center transition-all duration-300"
                                                style={{ 
                                                    background: isSelected ? 'rgba(0,0,0,0.5)' : 'transparent',
                                                    border: isSelected ? `2px solid ${color}` : `1px solid rgba(255,255,255,0.1)`,
                                                    boxShadow: isSelected ? `0 0 20px ${color}, inset 0 0 10px ${color}` : 'none',
                                                    opacity: isSelected ? 1 : 0.6
                                                }}
                                            >
                                                {/* The gem itself */}
                                                <div 
                                                    className="w-4 h-4 rounded-full transition-all duration-300" 
                                                    style={{ 
                                                        background: color, 
                                                        boxShadow: `0 0 12px ${color}`,
                                                        transform: isSelected ? 'scale(0.8)' : 'scale(1)'
                                                    }} 
                                                />
                                                
                                                {/* Checkmark overlay when selected */}
                                                {isSelected && (
                                                    <motion.div 
                                                        initial={{ opacity: 0, scale: 0 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                                                    >
                                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 2px ${color})` }}>
                                                            <polyline points="20 6 9 17 4 12" />
                                                        </svg>
                                                    </motion.div>
                                                )}
                                            </motion.button>
                                        );
                                    })}
                                </div>

                                <div className="flex flex-col gap-3 w-full">
                                    <button 
                                        onClick={handleConfirm}
                                        disabled={selectedGemIds.length === 0}
                                        className="w-full py-4 rounded-2xl font-medium tracking-wide transition-all data-[disabled=true]:opacity-50 data-[disabled=true]:cursor-not-allowed"
                                        data-disabled={selectedGemIds.length === 0}
                                        style={{
                                            background: selectedGemIds.length > 0 ? 'linear-gradient(90deg, #3c096c, #7b2cbf)' : 'rgba(255,255,255,0.1)',
                                            color: selectedGemIds.length > 0 ? 'white' : 'rgba(255,255,255,0.4)',
                                            boxShadow: selectedGemIds.length > 0 ? '0 0 20px rgba(123, 44, 191, 0.4)' : 'none'
                                        }}
                                    >
                                        {t.send}
                                    </button>
                                    <button 
                                        onClick={onClose}
                                        className="w-full py-3 rounded-2xl text-sm font-medium text-purple-300/50 hover:text-purple-200 hover:bg-white/5 transition-colors"
                                    >
                                        {t.cancel}
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* STEP 2: SUCKING ANIMATION (Submitting) */}
                        {step === 'sucking' && (
                            <motion.div 
                                key="sucking"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col items-center"
                            >
                                {/* Gems being sucked in animation */}
                                <div className="relative w-32 h-32 mb-12">
                                    {selectedMoods.map((mood, idx) => (
                                        <motion.div 
                                            key={idx}
                                            animate={{ 
                                                x: [Math.random() * 100 - 50, 0],
                                                y: [Math.random() * 100 - 50, 0],
                                                scale: [1, 0],
                                                opacity: [1, 0]
                                            }}
                                            transition={{ 
                                                duration: 1.5, 
                                                delay: idx * 0.15, 
                                                ease: "easeIn",
                                                repeat: Infinity,
                                                repeatDelay: 2
                                            }}
                                            className="absolute left-1/2 top-1/2 w-4 h-4 rounded-full -ml-2 -mt-2"
                                            style={{ 
                                                background: getMoodColor(mood),
                                                boxShadow: `0 0 15px ${getMoodColor(mood)}`
                                            }}
                                        />
                                    ))}
                                </div>
                                <p className="text-purple-300/80 font-mono text-xs tracking-[0.2em] uppercase animate-pulse">
                                    {t.ritualText}
                                </p>
                            </motion.div>
                        )}

                        {/* STEP 3: OUTCOME */}
                        {step === 'outcome' && outcome && (
                            <motion.div 
                                key="outcome"
                                initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
                                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className="flex flex-col items-center text-center p-8 rounded-[32px] w-full"
                                style={{ 
                                    background: 'linear-gradient(180deg, rgba(36, 0, 70, 0.4) 0%, rgba(16, 0, 43, 0.8) 100%)',
                                    border: outcome.type === 'reflection' ? '1px solid rgba(224, 170, 255, 0.3)' : '1px solid rgba(100, 116, 139, 0.2)',
                                    boxShadow: outcome.type === 'reflection' 
                                        ? '0 0 60px rgba(123, 44, 191, 0.2), inset 0 0 20px rgba(224, 170, 255, 0.1)' 
                                        : 'none',
                                    backdropFilter: 'blur(20px)'
                                }}
                            >
                                <div className="w-16 h-16 rounded-full mb-6 flex items-center justify-center"
                                    style={{
                                        background: outcome.type === 'reflection' 
                                            ? 'radial-gradient(circle, rgba(224, 170, 255, 0.4) 0%, transparent 70%)'
                                            : 'none'
                                    }}
                                >
                                    <span className="text-3xl text-white flex items-center justify-center">
                                        {outcome.type === 'reflection' ? <SparkleIcon className="w-8 h-8" /> : <VoidIcon className="w-8 h-8" />}
                                    </span>
                                </div>

                                <h2 className="text-xl mb-4 font-display" style={{ 
                                    color: outcome.type === 'reflection' ? '#e0aaff' : '#94a3b8',
                                    letterSpacing: '0.05em'
                                }}>
                                    {outcome.type === 'reflection' ? t.reflectionTitle : t.silenceTitle}
                                </h2>

                                <p className="text-[15px] leading-relaxed mb-8" style={{ 
                                    color: outcome.type === 'reflection' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(148, 163, 184, 0.8)',
                                    fontStyle: outcome.type === 'reflection' ? 'italic' : 'normal'
                                }}>
                                    "{outcome.type === 'reflection' ? outcome.content : t.silenceDesc}"
                                </p>

                                <button 
                                    onClick={onClose}
                                    className="px-8 py-3 rounded-full text-sm font-medium transition-all"
                                    style={{
                                        border: outcome.type === 'reflection' ? '1px solid rgba(224, 170, 255, 0.4)' : '1px solid rgba(148, 163, 184, 0.3)',
                                        color: outcome.type === 'reflection' ? '#e0aaff' : '#94a3b8',
                                        background: 'rgba(255,255,255,0.05)'
                                    }}
                                >
                                    {t.close}
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </AnimatePresence>
    );
}
