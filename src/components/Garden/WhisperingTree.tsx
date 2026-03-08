import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, MessageCircleHeart, Send, X } from 'lucide-react';
import { api } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

interface WhisperingTreeProps {
    currentMood: string | null;
}

/* ══════════════════════════════════════════════════
   PIXEL TREE MAGIC (Detailed 15x15 Shaded Vibe)
══════════════════════════════════════════════════ */
function PixelTree() {
    const PX = 4.5;
    const shape = [
        '       .       ',
        '      ...      ',
        '     .***.     ',
        '    .*@**..    ',
        '   ..***@**.   ',
        '  .*@*****..   ',
        ' ..***@***@*.  ',
        ' .**@*******.  ',
        '.**@**@***@**. ',
        ' ..*********.. ',
        '  .***@***@*.  ',
        '   ..****...   ',
        '      ||       ',
        '      ||       ',
        '     =||=      ',
    ];

    const colorMap: Record<string, string> = {
        '.': '#6ee7b7', // Highlight (Emerald 300)
        '*': '#10b981', // Base (Emerald 500)
        '@': '#047857', // Shadow (Emerald 700)
        '|': '#78350f', // Trunk (Amber 900)
        '=': '#451a03', // Roots
    };

    return (
        <svg width={shape[0].length * PX} height={shape.length * PX} style={{ imageRendering: 'pixelated' }}>
            {shape.map((row, ri) =>
                [...row].map((ch, ci) => {
                    if (ch === ' ') return null;
                    return (
                        <rect
                            key={`${ri}-${ci}`}
                            x={ci * PX} y={ri * PX}
                            width={PX} height={PX}
                            fill={colorMap[ch]}
                            shapeRendering="crispEdges"
                            style={ch !== '|' && ch !== '=' ? { opacity: 0.95 } : undefined}
                        />
                    );
                })
            )}
        </svg>
    );
}

export function WhisperingTree({ currentMood }: WhisperingTreeProps) {
    const { language } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [whisper, setWhisper] = useState<{ content: string; mood: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Writing mode
    const [isWriting, setIsWriting] = useState(false);
    const [myWhisper, setMyWhisper] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasContributed, setHasContributed] = useState(false);

    const loadWhisper = async () => {
        setIsLoading(true);
        try {
            // Try to fetch a whisper matching current mood, or completely random if no mood
            const data = await api.fetchRandomWhisper(currentMood || undefined);
            if (data) {
                setWhisper(data);
            } else {
                setWhisper(null); // No whispers yet
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpen = () => {
        setIsOpen(true);
        loadWhisper();
    };

    const handleClose = () => {
        setIsOpen(false);
        setTimeout(() => {
            setIsWriting(false);
            setMyWhisper('');
        }, 300);
    };

    const handleSubmit = async () => {
        if (!myWhisper.trim()) return;
        setIsSubmitting(true);

        // Use user's current mood, or default to calm
        const successful = await api.postWhisper(myWhisper.trim(), currentMood || 'calm');

        setIsSubmitting(false);
        if (successful) {
            setHasContributed(true);
            setIsWriting(false);
            setMyWhisper('');

            // Reload a new whisper as a reward
            loadWhisper();
        }
    };

    return (
        <>
            {/* The Tree Button in the Garden */}
            <motion.button
                onClick={handleOpen}
                className="relative group w-24 h-32 flex flex-col items-center justify-end"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            >
                {/* Glow Behind Tree */}
                <div className="absolute bottom-4 w-20 h-20 rounded-full bg-emerald-400/20 blur-xl group-hover:bg-emerald-400/30 transition-colors duration-500 animate-pulse" style={{ animationDuration: '4s' }} />

                {/* Tree Icon / Graphic */}
                <div className="relative z-10 drop-shadow-[0_0_12px_rgba(52,211,153,0.6)] group-hover:drop-shadow-[0_0_18px_rgba(52,211,153,0.8)] transition-all transform group-hover:-translate-y-1">
                    <PixelTree />
                </div>

                {/* Floating "Leaves" (Particles) */}
                <motion.div
                    className="absolute top-0 right-2 w-1.5 h-1.5 rounded-full bg-emerald-300 drop-shadow-glow"
                    animate={{ y: [0, -10, 0], x: [0, 5, 0], opacity: [0, 1, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="absolute top-4 left-2 w-1 h-1 rounded-full bg-teal-200 drop-shadow-glow"
                    animate={{ y: [0, -15, 0], x: [0, -5, 0], opacity: [0, 0.8, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                />

                <span className="mt-2 text-[10px] font-medium tracking-widest uppercase text-emerald-800/60 group-hover:text-emerald-700/80 transition-colors">
                    {language === 'tr' ? 'Fısıldayan Ağaç' : 'Whispering Tree'}
                </span>
            </motion.button>

            {/* The Modal */}
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleClose}
                            className="absolute inset-0 bg-stone-900/60 backdrop-blur-md"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-sm rounded-[2rem] overflow-hidden shadow-2xl pointer-events-auto z-[101]"
                            style={{
                                background: 'rgba(255, 255, 255, 0.85)',
                                backdropFilter: 'blur(20px)',
                                border: '1px solid rgba(255,255,255,0.6)',
                            }}
                        >
                            <button
                                onClick={handleClose}
                                className="absolute top-4 right-4 p-2 rounded-full bg-black/5 hover:bg-black/10 transition-colors text-stone-500 z-[102]"
                            >
                                <X size={20} />
                            </button>

                            <div className="px-6 pt-10 pb-8 flex flex-col items-center">
                                {/* Header */}
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-teal-50 flex items-center justify-center mb-6 shadow-inner">
                                    <Leaf className="text-emerald-500" size={24} />
                                </div>

                                <h3 className="text-xl font-medium text-stone-800 mb-1 font-display">
                                    {language === 'tr' ? 'Ağacın Fısıltısı' : "The Tree's Whisper"}
                                </h3>
                                <p className="text-xs text-stone-500 mb-8 text-center max-w-[240px]">
                                    {language === 'tr'
                                        ? 'Dünyanın bir yerinde, seninle benzer hisleri paylaşan birinden anonim bir not.'
                                        : 'An anonymous note from someone somewhere in the world sharing a similar feeling.'}
                                </p>

                                {/* Content Area */}
                                <div className="w-full relative min-h-[120px] mb-8">
                                    <AnimatePresence mode="wait">
                                        {!isWriting ? (
                                            <motion.div
                                                key="reading"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="w-full flex flex-col items-center justify-center text-center space-y-6"
                                            >
                                                {isLoading ? (
                                                    <div className="w-6 h-6 rounded-full border-2 border-emerald-200 border-t-emerald-500 animate-spin" />
                                                ) : whisper ? (
                                                    <>
                                                        <p className="text-lg text-theme-primary font-light italic leading-relaxed px-4">
                                                            "{whisper.content}"
                                                        </p>
                                                        <div className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100/50">
                                                            <span className="text-[10px] uppercase font-medium tracking-wider text-emerald-600">
                                                                {language === 'tr' ? 'HİS: ' : 'MOOD: '} {whisper.mood}
                                                            </span>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <p className="text-stone-400 italic font-light">
                                                        {language === 'tr' ? 'Ağaç henüz çok sessiz. Rüzgar ilk fısıltıyı bekliyor.' : 'The tree is quiet. The wind awaits the first whisper.'}
                                                    </p>
                                                )}

                                                {!hasContributed && (
                                                    <button
                                                        onClick={() => setIsWriting(true)}
                                                        className="mt-4 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 transition-colors shadow-lg shadow-stone-900/20 active:scale-95"
                                                    >
                                                        <MessageCircleHeart size={16} />
                                                        {language === 'tr' ? 'Sen de bir fısıltı bırak' : 'Leave a whisper'}
                                                    </button>
                                                )}
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="writing"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="w-full flex flex-col space-y-4"
                                            >
                                                <textarea
                                                    value={myWhisper}
                                                    onChange={(e) => setMyWhisper(e.target.value)}
                                                    placeholder={language === 'tr' ? 'Kimliğini gizlice bırakacağın tek bir cesaret, umut veya anı cümlesi...' : 'One anonymous sentence of courage, hope, or memory...'}
                                                    className="w-full h-28 p-4 rounded-xl bg-white/50 border border-emerald-100 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-500/10 outline-none resize-none text-sm text-stone-700 placeholder:text-stone-400 transition-all font-light"
                                                    autoFocus
                                                    maxLength={200}
                                                />
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] text-stone-400 font-mono">
                                                        {myWhisper.length} / 200
                                                    </span>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => setIsWriting(false)}
                                                            className="px-4 py-2 rounded-lg text-xs font-medium text-stone-500 hover:bg-black/5 transition-colors"
                                                        >
                                                            {language === 'tr' ? 'İptal' : 'Cancel'}
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                handleSubmit();
                                                            }}
                                                            disabled={!myWhisper.trim() || isSubmitting}
                                                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all pointer-events-auto"
                                                        >
                                                            {isSubmitting ? (
                                                                <div className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                                            ) : (
                                                                <Send size={14} />
                                                            )}
                                                            {language === 'tr' ? 'Fısılda' : 'Whisper'}
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
