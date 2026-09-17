import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, ExternalLink, Sparkles, X, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface AuraTokenModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const CONTRACT_ADDRESS = "0x317b7E47e70084B8faeb24F84E6A26DE3d3649b0";
export const LAUNCHPAD_URL = `https://www.ponsfamily.com/launchpad/${CONTRACT_ADDRESS}`;

export const AuraTokenModal: React.FC<AuraTokenModalProps> = ({ isOpen, onClose }) => {
    const { language } = useLanguage();
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(CONTRACT_ADDRESS);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
                    {/* Backdrop click */}
                    <div className="absolute inset-0" onClick={onClose} />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 15 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="relative z-10 w-full max-w-md rounded-3xl p-6 overflow-hidden text-white"
                        style={{
                            background: 'linear-gradient(145deg, rgba(16, 14, 34, 0.95) 0%, rgba(22, 18, 48, 0.95) 100%)',
                            border: '1px solid rgba(167, 139, 250, 0.25)',
                            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(124, 58, 237, 0.25)'
                        }}
                    >
                        {/* Glow ambient */}
                        <div className="absolute top-0 right-0 w-44 h-44 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute bottom-0 left-0 w-44 h-44 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

                        {/* Top Header */}
                        <div className="flex items-center justify-between pb-4 border-b border-white/10 relative z-10">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-500 via-indigo-500 to-teal-400 flex items-center justify-center text-xl shadow-lg border border-purple-300/30">
                                    ✨
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-lg font-bold tracking-tight text-white font-sans">
                                            Auracale
                                        </h3>
                                        <span className="px-2 py-0.5 text-[10px] font-black tracking-wider uppercase rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30">
                                            $AURA
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-teal-300/90 font-mono flex items-center gap-1">
                                        <ShieldCheck size={12} /> Robinhood Ecosystem Token
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Description Section */}
                        <div className="py-4 space-y-2 relative z-10 text-xs leading-relaxed text-gray-300">
                            <p className="font-light">
                                <strong className="text-purple-300 font-semibold">$AURA</strong> is the official utility and ecosystem token of <strong className="text-white">Auracale</strong> (auracale.xyz) — an AI-powered emotional compass and mindful digital universe.
                            </p>
                            <p className="text-[11px] text-gray-400">
                                Connect daily reflection, AI emotional insights, and decentralized mindfulness rewards.
                            </p>
                        </div>

                        {/* Contract Address Box */}
                        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-1.5 relative z-10">
                            <div className="flex items-center justify-between text-[11px] text-gray-400">
                                <span className="font-mono uppercase tracking-wider font-semibold text-purple-300">Contract Address</span>
                                <span className="text-[10px] text-emerald-400 font-medium">Verified Launchpad</span>
                            </div>
                            <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/5 border border-white/5 font-mono text-xs text-gray-200">
                                <span className="truncate select-all" title={CONTRACT_ADDRESS}>
                                    {CONTRACT_ADDRESS}
                                </span>
                                <button
                                    onClick={handleCopy}
                                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 hover:text-purple-200 transition-all text-[11px] font-sans font-medium flex-shrink-0"
                                >
                                    {copied ? (
                                        <>
                                            <Check size={13} className="text-emerald-400" />
                                            <span className="text-emerald-400">{language === 'tr' ? 'Kopyalandı' : 'Copied'}</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy size={13} />
                                            <span>{language === 'tr' ? 'Kopyala' : 'Copy'}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* CTA / Action Buttons */}
                        <div className="pt-4 space-y-2 relative z-10">
                            <a
                                href={LAUNCHPAD_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-3 px-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 text-white transition-all transform hover:brightness-110 active:scale-98 shadow-lg shadow-purple-500/25"
                                style={{
                                    background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 50%, #0d9488 100%)',
                                    border: '1px solid rgba(255, 255, 255, 0.2)'
                                }}
                            >
                                <Sparkles size={16} />
                                <span>{language === 'tr' ? "Pons Launchpad'de Görüntüle" : "View on Pons Launchpad"}</span>
                                <ExternalLink size={14} className="opacity-80" />
                            </a>

                            <button
                                onClick={onClose}
                                className="w-full py-2.5 rounded-xl text-xs text-gray-400 hover:text-white transition-colors text-center"
                            >
                                {language === 'tr' ? 'Kapat' : 'Close'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
