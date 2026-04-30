import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useEffect } from 'react';

interface GemLoreModalProps {
    isOpen: boolean;
    onClose: () => void;
    language: 'tr' | 'en';
}

export const MOOD_LORE = [
    {
        id: 'calm',
        color: '#a78bfa',
        title: { tr: 'Ametist (Huzur & Sakinlik)', en: 'Amethyst (Peace & Calm)' },
        desc: { tr: 'Huzurun sessiz ağırlığı. Zihni dinlendirir ve içsel dengeyi sağlar.', en: 'The quiet weight of peace. Rests the mind and brings inner balance.' }
    },
    {
        id: 'happy',
        color: '#fcd34d',
        title: { tr: 'Güneş Taşı (Mutluluk & Neşe)', en: 'Sunstone (Happiness & Joy)' },
        desc: { tr: 'Parlak bir anın enerjisi. Yaşama sevincini ve pozitif aydınlığı yansıtır.', en: 'The energy of a bright moment. Reflects joy of life and positive light.' }
    },
    {
        id: 'focused',
        color: '#34d399',
        title: { tr: 'Zümrüt (Odak & Üretkenlik)', en: 'Emerald (Focus & Productivity)' },
        desc: { tr: 'Bıçağın ucu gibi keskin bir netlik. Hedefe kilitlenmiş bir zihni simgeler.', en: 'Sharp clarity like the edge of a blade. Symbolizes a locked-in mind.' }
    },
    {
        id: 'energetic',
        color: '#fb923c',
        title: { tr: 'Karnelyan (Enerji & Tutku)', en: 'Carnelian (Energy & Passion)' },
        desc: { tr: 'Kıvılcımlanan bir yaşam gücü. Harekete geçme ve yaratma arzusunun taşı.', en: 'A sparking life force. The stone of taking action and desire to create.' }
    },
    {
        id: 'tired',
        color: '#94a3b8',
        title: { tr: 'Ay Taşı (Yorgunluk & Dinlenme)', en: 'Moonstone (Exhaustion & Rest)' },
        desc: { tr: 'Tükenmişliğin yorgun tozu. Bedene ve ruha durup dinlenmesini fısıldar.', en: 'The weary dust of exhaustion. Whispers to the body and soul to rest.' }
    },
    {
        id: 'melancholic',
        color: '#1e293b',
        title: { tr: 'Obsidyen (Hüzün & Kaygı)', en: 'Obsidian (Sorrow & Anxiety)' },
        desc: { tr: 'Uzun bir hüznün karanlık yansıması. Zorlu duyguların dibe çöküşünü temsil eder.', en: 'The dark reflection of a long sorrow. Represents the settling of hard emotions.' }
    },
    {
        id: 'reluctant',
        color: '#9ca3af',
        title: { tr: 'Dumanlı Kuvars (Belirsizlik)', en: 'Smoky Quartz (Uncertainty)' },
        desc: { tr: 'Belirsizliğin gri sisi. Sisli bir zihni ve kararsız adımları gösterir.', en: 'The gray fog of uncertainty. Shows a blurry mind and hesitant steps.' }
    }
];

export function GemLoreModal({ isOpen, onClose, language }: GemLoreModalProps) {
    useEffect(() => {
        if (isOpen) {
            const oldOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            window.scrollTo(0, 0);
            return () => { document.body.style.overflow = oldOverflow; };
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const t = {
        title: language === 'tr' ? 'Kozmik Kristal Sözlüğü' : 'Cosmic Crystal Lexicon',
        close: language === 'tr' ? 'Kapat' : 'Close'
    };

    const modalContent = (
        <AnimatePresence>
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                />

                {/* Modal Container */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl overflow-hidden border border-white/10"
                    style={{
                        background: 'linear-gradient(180deg, rgba(30, 0, 50, 0.9) 0%, rgba(10, 0, 20, 0.95) 100%)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 1)'
                    }}
                >
                    {/* Header */}
                    <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
                        <h2 className="text-xl font-display text-[#e0aaff] tracking-wide">
                            {t.title}
                        </h2>
                        <button 
                            onClick={onClose}
                            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>

                    {/* Content List */}
                    <div className="p-6 overflow-y-auto custom-scrollbar flex-1 flex flex-col gap-6">
                        {MOOD_LORE.map((gem, idx) => (
                            <motion.div 
                                key={gem.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="flex gap-4 items-start p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
                            >
                                {/* Gem Visual */}
                                <div className="shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-black/50 border border-white/5"
                                     style={{ boxShadow: `inset 0 0 10px ${gem.color}40` }}>
                                    <div 
                                        className="w-5 h-5 rounded-full"
                                        style={{ 
                                            background: gem.color,
                                            boxShadow: `0 0 15px ${gem.color}`
                                        }}
                                    />
                                </div>

                                {/* Lore Text */}
                                <div>
                                    <h3 
                                        className="text-[15px] font-semibold mb-1"
                                        style={{ color: gem.color }}
                                    >
                                        {gem.title[language]}
                                    </h3>
                                    <p className="text-[13px] leading-relaxed text-[#cbd5e1] opacity-80">
                                        {gem.desc[language]}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-white/5 shrink-0 bg-black/20">
                        <button 
                            onClick={onClose}
                            className="w-full py-3 rounded-xl font-medium tracking-wide text-sm transition-colors text-[#e0aaff]/70 hover:text-[#e0aaff] hover:bg-white/5"
                        >
                            {t.close}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );

    if (typeof document === 'undefined') return null;
    return createPortal(modalContent, document.body);
}
