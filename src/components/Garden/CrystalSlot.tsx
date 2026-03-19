/**
 * CrystalSlot — Premium 3D CSS gem visuals for Ruh Evreni (Soul Universe).
 *
 * Each gem type has a unique polygon shape rendered in SVG + CSS layers:
 *   Sitrin     (Citrine)     — Hexagonal faceted gem, golden amber
 *   Ametist    (Amethyst)    — Octahedral diamond cut, deep violet
 *   Gül Kuvars (Rose Quartz) — Cushion oval cut, soft pink
 *   Obsidyen   (Obsidian)    — Jagged razor shard, charcoal
 *   Aytaşı     (Moonstone)   — Teardrop cabochon, silver-blue
 *   Meteorit   (Meteorite)   — Rough uncut rock, dark grey
 */
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { GardenEntry } from '../../services/api';

interface CrystalSlotProps {
    day: number;
    entry?: GardenEntry | null;
    isToday?: boolean;
    onClick?: () => void;
    isNight: boolean;
}

// ─── Gem config ──────────────────────────────────────────────────────────────
interface GemDef {
    name: string;
    type: 'citrine' | 'amethyst' | 'rose_quartz' | 'obsidian' | 'moonstone' | 'meteorite';
    c1: string;   // bright highlight
    c2: string;   // mid tone
    c3: string;   // deep shadow
    c4: string;   // extra face tone
    glow: string;
    glowAlt: string; // secondary glow
}

const GEMS: Record<string, GemDef> = {
    citrine: {
        name: 'Sitrin', type: 'citrine',
        c1: '#fff7c0', c2: '#fde047', c3: '#d97706', c4: '#f59e0b',
        glow: 'rgba(251,191,36,0.7)',
        glowAlt: 'rgba(245,158,11,0.4)',
    },
    amethyst: {
        name: 'Ametist', type: 'amethyst',
        c1: '#f0e6ff', c2: '#a855f7', c3: '#4c1d95', c4: '#7c3aed',
        glow: 'rgba(168,85,247,0.75)',
        glowAlt: 'rgba(124,58,237,0.45)',
    },
    rose_quartz: {
        name: 'Kuvars', type: 'rose_quartz',
        c1: '#fef3f8', c2: '#f9a8d4', c3: '#be185d', c4: '#ec4899',
        glow: 'rgba(249,168,212,0.65)',
        glowAlt: 'rgba(236,72,153,0.4)',
    },
    obsidian: {
        name: 'Obsidyen', type: 'obsidian',
        c1: '#9ca3af', c2: '#374151', c3: '#030712', c4: '#1f2937',
        glow: 'rgba(156,163,175,0.35)',
        glowAlt: 'rgba(55,65,81,0.5)',
    },
    moonstone: {
        name: 'Aytaşı', type: 'moonstone',
        c1: '#f0f9ff', c2: '#7dd3fc', c3: '#0369a1', c4: '#38bdf8',
        glow: 'rgba(125,211,252,0.65)',
        glowAlt: 'rgba(56,189,248,0.4)',
    },
    meteorite: {
        name: 'Meteorit', type: 'meteorite',
        c1: '#78716c', c2: '#44403c', c3: '#1c1917', c4: '#292524',
        glow: 'rgba(120,113,108,0.25)',
        glowAlt: 'rgba(68,64,60,0.2)',
    },
};

function moodToGem(mood?: string): GemDef {
    if (!mood) return GEMS.meteorite;
    const map: Record<string, GemDef> = {
        energetic: GEMS.citrine, happy: GEMS.citrine, good: GEMS.citrine,
        calm: GEMS.amethyst, easy: GEMS.amethyst,
        okay: GEMS.rose_quartz, normal: GEMS.rose_quartz,
        anxious: GEMS.obsidian, hard: GEMS.obsidian, reluctant: GEMS.obsidian,
        exhausted: GEMS.moonstone, 'very-hard': GEMS.moonstone,
        tired: GEMS.moonstone, focused: GEMS.amethyst,
        melancholic: GEMS.obsidian, confused: GEMS.moonstone,
        productive: GEMS.citrine,
    };
    return map[mood] ?? GEMS.rose_quartz;
}

// ─── Premium SVG gem shapes ───────────────────────────────────────────────────
function CitrineGem({ c1, c2, c3, c4 }: Pick<GemDef, 'c1' | 'c2' | 'c3' | 'c4'>) {
    // Hexagonal faceted gemstone with table cut, layered 3D
    return (
        <svg width="46" height="48" viewBox="0 0 46 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                {/* Complex gradients for rich 3D amber look */}
                <radialGradient id="cit-core" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={c1} />
                    <stop offset="40%" stopColor={c2} />
                    <stop offset="100%" stopColor={c3} />
                </radialGradient>
                <linearGradient id="cit-left" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={c4} stopOpacity="0.8" />
                    <stop offset="100%" stopColor={c3} stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="cit-right" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={c2} stopOpacity="0.9" />
                    <stop offset="100%" stopColor={c4} stopOpacity="0.6" />
                </linearGradient>
                <linearGradient id="cit-top" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor={c1} />
                    <stop offset="100%" stopColor={c2} stopOpacity="0.8" />
                </linearGradient>
                <filter id="cit-aura"><feGaussianBlur stdDeviation="3" /><feColorMatrix type="matrix" values="0 0 0 0 0.98   0 0 0 0 0.88   0 0 0 0 0.28   0 0 0 0.5 0" /></filter>
            </defs>
            {/* Ambient Aura */}
            <circle cx="23" cy="24" r="16" fill={c2} filter="url(#cit-aura)" opacity="0.4" />

            {/* Base Hexagon */}
            <polygon points="23,4 40,14 40,34 23,44 6,34 6,14" fill="url(#cit-core)" />

            {/* Left Bottom Shadow Face */}
            <polygon points="6,34 23,44 23,24 6,14" fill="url(#cit-left)" />

            {/* Right Light Face */}
            <polygon points="40,34 23,44 23,24 40,14" fill="url(#cit-right)" />

            {/* Top Table Cut */}
            <polygon points="23,4 40,14 23,24 6,14" fill="url(#cit-top)" />

            {/* Inner Hex Table Refraction */}
            <polygon points="23,8 34,14 23,20 12,14" fill={c1} opacity="0.4" />

            {/* Edge Glows */}
            <line x1="23" y1="4" x2="6" y2="14" stroke={c1} strokeWidth="1.5" strokeOpacity="0.8" strokeLinecap="round" />
            <line x1="23" y1="4" x2="40" y2="14" stroke={c1} strokeWidth="1.5" strokeOpacity="0.8" strokeLinecap="round" />
            <line x1="6" y1="14" x2="23" y2="24" stroke={c1} strokeWidth="1" strokeOpacity="0.6" />
            <line x1="40" y1="14" x2="23" y2="24" stroke={c1} strokeWidth="1" strokeOpacity="0.9" />
            <line x1="23" y1="24" x2="23" y2="44" stroke={c2} strokeWidth="1" strokeOpacity="0.7" />

            {/* Double Specular Highlight */}
            <ellipse cx="14" cy="12" rx="4" ry="2" fill="#fff" opacity="0.9" transform="rotate(-30 14 12)" style={{ filter: 'blur(0.5px)' }} />
            <ellipse cx="32" cy="16" rx="2" ry="1" fill="#fff" opacity="0.7" transform="rotate(30 32 16)" style={{ filter: 'blur(0.5px)' }} />

            {/* Core energy point */}
            <circle cx="23" cy="14" r="1.5" fill="#fff" opacity="0.8" style={{ filter: 'blur(1px)' }} />
        </svg>
    );
}

function AmethystGem({ c1, c2, c3, c4 }: Pick<GemDef, 'c1' | 'c2' | 'c3' | 'c4'>) {
    // Octahedral diamond cut, advanced layered facets
    return (
        <svg width="44" height="52" viewBox="0 0 44 52" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="am-pav-left" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={c3} />
                    <stop offset="100%" stopColor="#2e1065" />
                </linearGradient>
                <linearGradient id="am-pav-right" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={c2} />
                    <stop offset="100%" stopColor={c3} stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="am-crown-left" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={c1} />
                    <stop offset="100%" stopColor={c2} stopOpacity="0.6" />
                </linearGradient>
                <linearGradient id="am-crown-right" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
                    <stop offset="100%" stopColor={c4} stopOpacity="0.7" />
                </linearGradient>
                <filter id="am-glow"><feGaussianBlur stdDeviation="3.5" /></filter>
            </defs>
            {/* Aura */}
            <circle cx="22" cy="26" r="16" fill={c2} filter="url(#am-glow)" opacity="0.3" />

            {/* Pavilion (Bottom pyramid) */}
            <polygon points="4,22 22,26 22,50" fill="url(#am-pav-left)" />
            <polygon points="40,22 22,26 22,50" fill="url(#am-pav-right)" />

            {/* Crown (Top pyramid/table) */}
            <polygon points="4,22 22,26 14,8 22,2" fill="url(#am-crown-left)" />
            <polygon points="40,22 22,26 30,8 22,2" fill="url(#am-crown-right)" />
            <polygon points="14,8 30,8 22,2" fill={c1} opacity="0.8" />

            {/* Internal Refractions */}
            <line x1="22" y1="26" x2="12" y2="40" stroke={c1} strokeWidth="0.5" strokeOpacity="0.4" />
            <line x1="22" y1="26" x2="32" y2="38" stroke={c2} strokeWidth="0.5" strokeOpacity="0.5" />
            <line x1="22" y1="26" x2="22" y2="45" stroke={c1} strokeWidth="1" strokeOpacity="0.3" />

            {/* Sharp Girdle Edge Line */}
            <line x1="4" y1="22" x2="22" y2="26" stroke={c1} strokeWidth="1.2" strokeOpacity="0.9" strokeLinecap="round" />
            <line x1="40" y1="22" x2="22" y2="26" stroke={c1} strokeWidth="1.2" strokeOpacity="0.7" strokeLinecap="round" />

            {/* Specular Glints */}
            <ellipse cx="14" cy="14" rx="4" ry="1.5" fill="#fff" opacity="0.9" transform="rotate(-45 14 14)" />
            <line x1="30" y1="8" x2="36" y2="18" stroke="#fff" strokeWidth="1" strokeOpacity="0.6" strokeLinecap="round" />

            {/* Core highlight */}
            <circle cx="22" cy="26" r="2" fill="#fff" opacity="0.8" style={{ filter: 'blur(1px)' }} />
        </svg>
    );
}

function RoseQuartzGem({ c1, c2, c3, c4 }: Pick<GemDef, 'c1' | 'c2' | 'c3' | 'c4'>) {
    // Cushion oval cabochon with soft translucency
    return (
        <svg width="46" height="46" viewBox="0 0 46 46" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="rq-base" cx="40%" cy="30%" r="60%">
                    <stop offset="0%" stopColor={c1} />
                    <stop offset="40%" stopColor={c2} />
                    <stop offset="80%" stopColor={c4} stopOpacity="0.9" />
                    <stop offset="100%" stopColor={c3} />
                </radialGradient>
                <radialGradient id="rq-milky" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
                    <stop offset="50%" stopColor={c2} stopOpacity="0.3" />
                    <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </radialGradient>
                <filter id="rq-glow"><feGaussianBlur stdDeviation="3" /></filter>
            </defs>
            {/* Aura */}
            <circle cx="23" cy="23" r="17" fill={c2} filter="url(#rq-glow)" opacity="0.4" />

            {/* Cushion Base Drop */}
            <rect x="5" y="5" width="36" height="36" rx="16" fill="url(#rq-base)" />

            {/* Milky Inner Adularescence */}
            <rect x="8" y="8" width="30" height="30" rx="12" fill="url(#rq-milky)" />

            {/* Octagonal Table Line (Subtle) */}
            <polygon points="16,10 30,10 36,16 36,30 30,36 16,36 10,30 10,16" stroke={c1} strokeWidth="1" opacity="0.4" fill="none" />

            {/* Inner Depth Facets */}
            <line x1="5" y1="5" x2="16" y2="16" stroke={c4} strokeWidth="1" opacity="0.3" />
            <line x1="41" y1="5" x2="30" y2="16" stroke={c4} strokeWidth="1" opacity="0.3" />
            <line x1="5" y1="41" x2="16" y2="30" stroke={c3} strokeWidth="1" opacity="0.4" />
            <line x1="41" y1="41" x2="30" y2="30" stroke={c3} strokeWidth="1" opacity="0.4" />

            {/* Specular Highlight (Soft & Milky) */}
            <path d="M 12 18 Q 18 10 26 12" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" style={{ filter: 'blur(1.5px)' }} fill="none" />
            <circle cx="14" cy="14" r="2" fill="#fff" opacity="0.9" />

            {/* Bottom edge reflection */}
            <path d="M 16 38 Q 23 40 30 38" stroke={c1} strokeWidth="2" strokeLinecap="round" opacity="0.5" style={{ filter: 'blur(1px)' }} fill="none" />
        </svg>
    );
}

function ObsidianGem({ c1, c2, c3, c4 }: Pick<GemDef, 'c1' | 'c2' | 'c3' | 'c4'>) {
    // Jagged razor volcanic shard
    return (
        <svg width="42" height="50" viewBox="0 0 42 50" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="ob-dark" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={c4} />
                    <stop offset="100%" stopColor="#000000" />
                </linearGradient>
                <linearGradient id="ob-mid" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={c2} />
                    <stop offset="100%" stopColor={c3} />
                </linearGradient>
                <linearGradient id="ob-sharp" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
                    <stop offset="50%" stopColor={c2} stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#000" stopOpacity="0.8" />
                </linearGradient>
                <filter id="ob-shadow"><feDropShadow dx="0" dy="8" stdDeviation="4" floodColor="#000" floodOpacity="0.8" /></filter>
            </defs>
            {/* Base silhouette with heavy shadow */}
            <polygon points="18,2 38,12 34,26 24,48 10,42 2,24 8,10" fill="#000" filter="url(#ob-shadow)" />

            {/* Deep dark fractured block */}
            <polygon points="18,2 38,12 24,28 10,42 2,24 8,10" fill="url(#ob-dark)" />

            {/* Midtone fracture */}
            <polygon points="38,12 34,26 24,48 24,28" fill="url(#ob-mid)" />

            {/* Sharp glassy face */}
            <polygon points="18,2 24,28 8,10" fill="url(#ob-sharp)" />

            {/* Conchoidal fracture lines (curved cracks) */}
            <path d="M 8 10 Q 14 18 20 16" stroke={c3} strokeWidth="1" opacity="0.8" fill="none" />
            <path d="M 12 20 Q 18 28 22 24" stroke={c3} strokeWidth="0.8" opacity="0.8" fill="none" />
            <path d="M 24 28 Q 28 36 32 32" stroke={c4} strokeWidth="1" opacity="0.6" fill="none" />

            {/* Razor sharp edge gleams */}
            <line x1="18" y1="2" x2="24" y2="28" stroke={c1} strokeWidth="1.5" strokeOpacity="0.9" strokeLinecap="round" />
            <line x1="24" y1="28" x2="38" y2="12" stroke={c1} strokeWidth="0.8" strokeOpacity="0.6" strokeLinecap="round" />
            <line x1="24" y1="28" x2="24" y2="48" stroke={c1} strokeWidth="1" strokeOpacity="0.5" />

            {/* Intense specular glint on the sharpest corner */}
            <circle cx="18" cy="2" r="1.5" fill="#fff" opacity="0.9" style={{ filter: 'blur(0.5px)' }} />
            <ellipse cx="21" cy="15" rx="1.5" ry="8" fill="#fff" opacity="0.5" transform="rotate(20 21 15)" style={{ filter: 'blur(1px)' }} />
        </svg>
    );
}

function MoonstoneGem({ c1, c2, c3 }: Pick<GemDef, 'c1' | 'c2' | 'c3' | 'c4'>) {
    // Teardrop cabochon with adularescence glow
    return (
        <svg width="40" height="52" viewBox="0 0 40 52" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="ms-base" cx="40%" cy="35%" r="65%">
                    <stop offset="0%" stopColor={c1} />
                    <stop offset="40%" stopColor={c2} stopOpacity="0.8" />
                    <stop offset="80%" stopColor={c3} stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#020617" />
                </radialGradient>
                <linearGradient id="ms-cloud" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={c1} stopOpacity="0.7" />
                    <stop offset="40%" stopColor={c2} stopOpacity="0.3" />
                    <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </linearGradient>
                <filter id="ms-blur"><feGaussianBlur stdDeviation="3" /></filter>
                <filter id="ms-glow"><feGaussianBlur stdDeviation="4" /></filter>
            </defs>
            {/* Glowing Aura */}
            <ellipse cx="20" cy="30" rx="16" ry="18" fill={c2} filter="url(#ms-glow)" opacity="0.3" />

            {/* Teardrop Drop shadow */}
            <path d="M20,2 C32,20 36,32 36,40 C36,49 29,50 20,50 C11,50 4,49 4,40 C4,32 8,20 20,2 Z" fill="#000" opacity="0.6" style={{ filter: 'blur(2px)' }} />

            {/* Main Cabochon Body */}
            <path d="M20,2 C32,20 36,32 36,40 C36,49 29,50 20,50 C11,50 4,49 4,40 C4,32 8,20 20,2 Z" fill="url(#ms-base)" />

            {/* Inner Adularescence Cloud */}
            <path d="M20,8 C28,22 30,30 30,38 C30,44 25,46 20,46 C15,46 10,44 10,38 C10,30 12,22 20,8 Z" fill="url(#ms-cloud)" filter="url(#ms-blur)" />

            {/* Subtle Inner Refraction Ring */}
            <path d="M20,5 C29,20 32,32 32,40 C32,46 26,47 20,47 C14,47 8,46 8,40 C8,32 11,20 20,5 Z" stroke={c2} strokeWidth="1" strokeOpacity="0.3" fill="none" />

            {/* Vertical Highlight (Cabochon signature) */}
            <ellipse cx="14" cy="24" rx="3" ry="12" fill="#fff" opacity="0.6" transform="rotate(-15 14 24)" style={{ filter: 'blur(1.5px)' }} />

            {/* Top point glint */}
            <circle cx="20" cy="5" r="2" fill="#fff" opacity="0.9" style={{ filter: 'blur(0.5px)' }} />
            <ellipse cx="20" cy="5" rx="4" ry="1" fill="#fff" opacity="0.5" style={{ filter: 'blur(1px)' }} />
        </svg>
    );
}

function MeteoriteGem({ c1, c2, c3, c4 }: Pick<GemDef, 'c1' | 'c2' | 'c3' | 'c4'>) {
    // Rough uncut rock fragment — irregular, ancient
    return (
        <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="met-base" cx="30%" cy="30%" r="70%">
                    <stop offset="0%" stopColor={c2} />
                    <stop offset="50%" stopColor={c4} stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#000000" />
                </radialGradient>
                <radialGradient id="met-pit1" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#000" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="met-pit2" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#000" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </radialGradient>
                <filter id="met-shadow"><feDropShadow dx="0" dy="5" stdDeviation="3" floodColor="#000" floodOpacity="0.7" /></filter>
            </defs>
            {/* Irregular rough base silhouette */}
            <polygon points="15,4 32,8 40,22 36,36 24,42 8,38 4,22 8,10" fill="#000" filter="url(#met-shadow)" />
            <polygon points="15,4 32,8 40,22 36,36 24,42 8,38 4,22 8,10" fill="url(#met-base)" />

            {/* Ablation pits (Regmaglypts) */}
            <circle cx="16" cy="18" r="6" fill="url(#met-pit1)" />
            <circle cx="28" cy="26" r="8" fill="url(#met-pit1)" />
            <circle cx="12" cy="30" r="5" fill="url(#met-pit2)" />
            <circle cx="30" cy="12" r="4" fill="url(#met-pit2)" />

            {/* Crust crack lines */}
            <path d="M 8 10 Q 14 14 16 18" stroke={c3} strokeWidth="1" opacity="0.5" fill="none" />
            <path d="M 32 8 Q 28 16 28 26" stroke={c3} strokeWidth="1.5" opacity="0.6" fill="none" />
            <path d="M 40 22 Q 34 24 28 26" stroke={c3} strokeWidth="1" opacity="0.4" fill="none" />
            <path d="M 24 42 Q 22 34 16 18" stroke="#000" strokeWidth="2" opacity="0.5" fill="none" />

            {/* Fusion crust outer gleam (metallic/burned sheen) */}
            <path d="M 15 4 Q 24 6 32 8" stroke={c1} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" fill="none" />
            <path d="M 4 22 Q 6 16 8 10" stroke={c1} strokeWidth="1" strokeLinecap="round" opacity="0.3" fill="none" />

            {/* Tiny metallic flecks (specular) */}
            <circle cx="15" cy="4" r="1.5" fill="#fff" opacity="0.6" />
            <circle cx="32" cy="8" r="1" fill="#fff" opacity="0.4" />
            <circle cx="8" cy="13" r="0.8" fill="#fff" opacity="0.5" />
        </svg>
    );
}

// ─── Gem visual dispatcher ───────────────────────────────────────────────────
function GemVisual({ gem, hasEntry }: { gem: GemDef; hasEntry: boolean }) {
    if (!hasEntry) {
        return (
            <div style={{
                width: 20, height: 20, borderRadius: '50%',
                background: `radial-gradient(circle at 40% 35%, ${gem.c2}22, ${gem.c3}11)`,
                border: `1px solid ${gem.c1}18`,
            }} />
        );
    }

    const props = { c1: gem.c1, c2: gem.c2, c3: gem.c3, c4: gem.c4 };

    switch (gem.type) {
        case 'citrine': return <CitrineGem {...props} />;
        case 'amethyst': return <AmethystGem {...props} />;
        case 'rose_quartz': return <RoseQuartzGem {...props} />;
        case 'obsidian': return <ObsidianGem {...props} />;
        case 'moonstone': return <MoonstoneGem {...props} />;
        case 'meteorite': return <MeteoriteGem {...props} />;
        default: return <RoseQuartzGem {...props} />;
    }
}

// ─── Main Component ──────────────────────────────────────────────────────────
export const CrystalSlot: React.FC<CrystalSlotProps> = ({
    day, entry, isToday = false, onClick
}) => {
    const gem = useMemo(() => moodToGem(entry?.mood), [entry?.mood]);
    const hasEntry = !!entry;

    return (
        <motion.div
            onClick={onClick}
            role={hasEntry ? 'button' : undefined}
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 0,
                cursor: hasEntry ? 'pointer' : 'default',
                position: 'relative',
                width: '100%',
                height: 100,
            }}
            whileHover={hasEntry ? { scale: 1.07 } : undefined}
            whileTap={hasEntry ? { scale: 0.92 } : undefined}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
        >
            {/* Ambient glow underneath gem */}
            {hasEntry && (
                <div style={{
                    position: 'absolute',
                    bottom: 32,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 36,
                    height: 16,
                    borderRadius: '50%',
                    background: gem.glow,
                    filter: 'blur(10px)',
                    opacity: isToday ? 0.9 : 0.55,
                    pointerEvents: 'none',
                    zIndex: 1,
                }} />
            )}

            {/* Floating gem with bob + very subtle rotation */}
            <motion.div
                animate={hasEntry ? {
                    y: [0, -5, 0],
                    rotate: [0, 1.5, -1, 0.5, 0],
                } : {}}
                transition={{
                    duration: 3.5 + (day % 4) * 0.4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: (day % 7) * 0.25,
                }}
                style={{
                    position: 'relative',
                    zIndex: 2,
                    marginBottom: 4,
                    filter: hasEntry
                        ? `drop-shadow(0 4px 8px ${gem.glow}) drop-shadow(0 0 16px ${gem.glowAlt})`
                        : 'none',
                }}
            >
                <GemVisual gem={gem} hasEntry={hasEntry} />
            </motion.div>

            {/* Base card */}
            <div style={{
                width: '100%',
                background: isToday
                    ? `linear-gradient(160deg, ${gem.c3}28, rgba(6,8,24,0.92))`
                    : 'rgba(6,8,24,0.78)',
                borderRadius: '10px',
                border: isToday
                    ? `1px solid ${gem.c1}55`
                    : `1px solid rgba(255,255,255,${hasEntry ? '0.075' : '0.03'})`,
                boxShadow: isToday
                    ? `0 0 18px ${gem.glow}, inset 0 1px 0 rgba(255,255,255,0.07)`
                    : hasEntry
                        ? `0 0 10px ${gem.glowAlt}, inset 0 1px 0 rgba(255,255,255,0.04)`
                        : 'none',
                backdropFilter: 'blur(8px)',
                padding: '5px 3px 4px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1,
                position: 'relative',
                overflow: 'hidden',
            }}>
                {/* Today pulsing outline */}
                {isToday && (
                    <motion.div
                        style={{
                            position: 'absolute', inset: 0, borderRadius: 10,
                            border: `1px solid ${gem.c2}66`,
                            pointerEvents: 'none',
                        }}
                        animate={{ opacity: [0.3, 0.9, 0.3] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    />
                )}

                {/* Day number */}
                <span style={{
                    fontSize: '13px',
                    fontWeight: isToday ? 700 : hasEntry ? 600 : 400,
                    color: isToday
                        ? gem.c1
                        : hasEntry
                            ? 'rgba(226,232,240,0.9)'
                            : 'rgba(100,116,139,0.35)',
                    lineHeight: 1,
                    textShadow: isToday ? `0 0 12px ${gem.glow}` : 'none',
                    fontFamily: 'var(--font-display)',
                }}>
                    {day}
                </span>

                {/* Gem name */}
                {hasEntry && (
                    <span style={{
                        fontSize: '6.5px',
                        color: `${gem.c1}bb`,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        fontFamily: '"SF Mono", monospace',
                        lineHeight: 1,
                    }}>
                        {gem.name.split(' ')[0]}
                    </span>
                )}

                {/* AI reflection dot */}
                {entry?.ai_reflection && (
                    <motion.div
                        animate={{ scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }}
                        transition={{ duration: 2.2, repeat: Infinity }}
                        style={{
                            width: 4, height: 4, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #c4b5fd, #818cf8)',
                            boxShadow: '0 0 6px rgba(167,139,250,0.8)',
                            marginTop: 1,
                        }}
                    />
                )}
            </div>
        </motion.div>
    );
};
