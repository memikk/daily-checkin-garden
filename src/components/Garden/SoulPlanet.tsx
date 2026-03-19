/**
 * SoulPlanet v3 — Elite crystalline gem shapes
 *
 * Each gem is a unique faceted shape, NOT a plain sphere.
 * Built with layered CSS + SVG facet overlays to achieve real
 * gem/crystal character per mood:
 *
 *   Sitrin      (Citrine)     — Hexagonal prism + table-cut top facets, golden amber
 *   Ametist     (Amethyst)    — Tall octahedral diamond cut, deep violet
 *   Gül Kuvars  (Rose Quartz) — Rounded oval cabochon, soft pink milky glow
 *   Obsidyen    (Obsidian)    — Sharp irregular volcanic shard, chrome black
 *   Aytaşı      (Moonstone)   — Tall teardrop, silver-blue adularescence
 *   Meteorit    (Meteorite)   — Rough irregular rock fragment, dark iron
 */
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { GardenEntry } from '../../services/api';

/* ── Color palettes ───────────────────────────────────────────────────────── */
interface GemConfig {
  name: string;
  nameTr: string;
  shape: 'citrine' | 'amethyst' | 'rose_quartz' | 'obsidian' | 'moonstone' | 'meteorite';
  c1: string;   // brightest / highlight
  c2: string;   // mid
  c3: string;   // deep shadow
  c4: string;   // accent
  glow: string;
  glowAlt: string;
  ringColor: string;
}

const GEMS: Record<string, GemConfig> = {
  citrine: {
    name: 'Citrine', nameTr: 'Sitrin', shape: 'citrine',
    c1: '#fffde7', c2: '#fde047', c3: '#d97706', c4: '#f59e0b',
    glow: 'rgba(251,191,36,0.82)', glowAlt: 'rgba(245,158,11,0.4)',
    ringColor: '#fde047',
  },
  amethyst: {
    name: 'Amethyst', nameTr: 'Ametist', shape: 'amethyst',
    c1: '#f5f3ff', c2: '#a855f7', c3: '#4c1d95', c4: '#7c3aed',
    glow: 'rgba(124,58,237,0.88)', glowAlt: 'rgba(109,40,217,0.42)',
    ringColor: '#c4b5fd',
  },
  rose_quartz: {
    name: 'Rose Quartz', nameTr: 'Kuvars', shape: 'rose_quartz',
    c1: '#fff0f6', c2: '#f9a8d4', c3: '#be185d', c4: '#ec4899',
    glow: 'rgba(249,168,212,0.75)', glowAlt: 'rgba(236,72,153,0.38)',
    ringColor: '#fce7f3',
  },
  obsidian: {
    name: 'Obsidian', nameTr: 'Obsidyen', shape: 'obsidian',
    c1: '#d1d5db', c2: '#6b7280', c3: '#030712', c4: '#374151',
    glow: 'rgba(107,114,128,0.5)', glowAlt: 'rgba(55,65,81,0.3)',
    ringColor: '#9ca3af',
  },
  moonstone: {
    name: 'Moonstone', nameTr: 'Aytaşı', shape: 'moonstone',
    c1: '#f0f9ff', c2: '#7dd3fc', c3: '#0369a1', c4: '#38bdf8',
    glow: 'rgba(125,211,252,0.72)', glowAlt: 'rgba(56,189,248,0.38)',
    ringColor: '#e0f2fe',
  },
  meteorite: {
    name: 'Meteorite', nameTr: 'Meteorit', shape: 'meteorite',
    c1: '#78716c', c2: '#44403c', c3: '#1c1917', c4: '#292524',
    glow: 'rgba(120,113,108,0.3)', glowAlt: 'rgba(68,64,60,0.18)',
    ringColor: '#78716c',
  },
};

function moodToGem(mood?: string): GemConfig {
  if (!mood) return GEMS.meteorite;
  const map: Record<string, GemConfig> = {
    energetic: GEMS.citrine, happy: GEMS.citrine, good: GEMS.citrine, productive: GEMS.citrine,
    calm: GEMS.amethyst, easy: GEMS.amethyst, focused: GEMS.amethyst,
    okay: GEMS.rose_quartz, normal: GEMS.rose_quartz,
    anxious: GEMS.obsidian, hard: GEMS.obsidian, reluctant: GEMS.obsidian, melancholic: GEMS.obsidian,
    exhausted: GEMS.moonstone, 'very-hard': GEMS.moonstone, tired: GEMS.moonstone, confused: GEMS.moonstone,
  };
  return map[mood] ?? GEMS.rose_quartz;
}

/* ══════════════════════════════════════════════════════════════════
   SVG GEM SHAPES — one per gem type, all unique facet geometry
══════════════════════════════════════════════════════════════════ */

/** Citrine: Hexagonal prism with table-cut facets (top + girdle faces) */
function CitrineShape({ c1, c2, c3, c4, size }: GemConfig & { size: number }) {
  const s = size;
  return (
    <svg width={s} height={s * 1.1} viewBox="0 0 100 110" fill="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="cit-body" cx="38%" cy="30%" r="62%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="35%" stopColor={c2} />
          <stop offset="75%" stopColor={c3} />
          <stop offset="100%" stopColor="#7c2d12" />
        </radialGradient>
        <linearGradient id="cit-left" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c4} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c3} stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id="cit-right" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={c2} stopOpacity="0.85" />
          <stop offset="100%" stopColor={c4} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="cit-top" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} stopOpacity="0.85" />
        </linearGradient>
        <filter id="cit-glow"><feGaussianBlur stdDeviation="3.5" /></filter>
      </defs>
      {/* Glow */}
      <ellipse cx="50" cy="62" rx="30" ry="20" fill={c2} filter="url(#cit-glow)" opacity="0.5" />
      {/* Prism body — hexagonal */}
      <polygon points="50,18 76,33 76,68 50,83 24,68 24,33" fill="url(#cit-body)" />
      {/* Left face (darker) */}
      <polygon points="24,33 50,48 50,83 24,68" fill="url(#cit-left)" />
      {/* Right face (lighter) */}
      <polygon points="76,33 50,48 50,83 76,68" fill="url(#cit-right)" />
      {/* Table-cut top */}
      <polygon points="50,18 76,33 50,48 24,33" fill="url(#cit-top)" />
      {/* Inner girdle table (octagon) */}
      <polygon points="50,22 66,31 66,43 50,48 34,43 34,31" fill={c1} opacity="0.35" />
      {/* Star facet lines from center of table */}
      <line x1="50" y1="33" x2="50" y2="18" stroke={c1} strokeWidth="0.8" strokeOpacity="0.7" />
      <line x1="50" y1="33" x2="76" y2="33" stroke={c1} strokeWidth="0.8" strokeOpacity="0.5" />
      <line x1="50" y1="33" x2="24" y2="33" stroke={c1} strokeWidth="0.8" strokeOpacity="0.5" />
      {/* Edge highlights */}
      <line x1="50" y1="18" x2="24" y2="33" stroke={c1} strokeWidth="1.8" strokeOpacity="0.9" strokeLinecap="round" />
      <line x1="50" y1="18" x2="76" y2="33" stroke={c1} strokeWidth="1.8" strokeOpacity="0.9" strokeLinecap="round" />
      <line x1="50" y1="48" x2="24" y2="33" stroke={c1} strokeWidth="0.8" strokeOpacity="0.55" />
      <line x1="50" y1="48" x2="76" y2="33" stroke={c2} strokeWidth="1" strokeOpacity="0.9" />
      {/* Specular highlights */}
      <ellipse cx="36" cy="27" rx="6" ry="2.5" fill="#fff" opacity="0.92" transform="rotate(-35 36 27)" style={{ filter: 'blur(0.5px)' }} />
      <ellipse cx="60" cy="22" rx="3" ry="1.2" fill="#fff" opacity="0.7" transform="rotate(20 60 22)" />
      <circle cx="50" cy="18" r="2" fill="#fff" opacity="0.9" style={{ filter: 'blur(1px)' }} />
    </svg>
  );
}

/** Amethyst: Tall octahedral diamond cut with crown + pavilion */
function AmethystShape({ c1, c2, c3, c4, size }: GemConfig & { size: number }) {
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 90 112" fill="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="am-pavL" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c3} />
          <stop offset="100%" stopColor="#1e0050" />
        </linearGradient>
        <linearGradient id="am-pavR" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="am-crownL" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="am-crownR" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c4} stopOpacity="0.75" />
        </linearGradient>
        <filter id="am-glow"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      {/* Glow */}
      <ellipse cx="45" cy="58" rx="26" ry="18" fill={c2} filter="url(#am-glow)" opacity="0.35" />
      {/* Pavilion – bottom pyramid */}
      <polygon points="6,46 45,54 45,108" fill="url(#am-pavL)" />
      <polygon points="84,46 45,54 45,108" fill="url(#am-pavR)" />
      {/* Crown – top pyramid facets */}
      <polygon points="6,46 45,54 22,20 45,4" fill="url(#am-crownL)" />
      <polygon points="84,46 45,54 68,20 45,4" fill="url(#am-crownR)" />
      {/* Table (top flat) */}
      <polygon points="22,20 68,20 45,4" fill={c1} opacity="0.85" />
      {/* Girdle edge line */}
      <line x1="6" y1="46" x2="84" y2="46" stroke={c1} strokeWidth="1.4" strokeOpacity="0.7" />
      {/* Star facet sub-lines on pavilion */}
      <line x1="45" y1="54" x2="18" y2="78" stroke={c1} strokeWidth="0.6" strokeOpacity="0.35" />
      <line x1="45" y1="54" x2="72" y2="76" stroke={c2} strokeWidth="0.6" strokeOpacity="0.4" />
      <line x1="45" y1="54" x2="45" y2="100" stroke={c1} strokeWidth="0.8" strokeOpacity="0.3" />
      {/* Crown star lines */}
      <line x1="45" y1="54" x2="22" y2="20" stroke={c1} strokeWidth="0.8" strokeOpacity="0.5" />
      <line x1="45" y1="54" x2="68" y2="20" stroke={c2} strokeWidth="0.8" strokeOpacity="0.6" />
      {/* Culet point glow */}
      <circle cx="45" cy="108" r="1.5" fill={c2} opacity="0.6" style={{ filter: 'blur(1px)' }} />
      {/* Specular highlights */}
      <ellipse cx="28" cy="28" rx="5.5" ry="2" fill="#fff" opacity="0.95" transform="rotate(-45 28 28)" style={{ filter: 'blur(0.4px)' }} />
      <circle cx="45" cy="4" r="2.5" fill="#fff" opacity="0.9" style={{ filter: 'blur(0.5px)' }} />
      <line x1="64" y1="16" x2="72" y2="28" stroke="#fff" strokeWidth="1.2" strokeOpacity="0.65" strokeLinecap="round" />
    </svg>
  );
}

/** Rose Quartz: Oval cushion-cut cabochon — soft rounded gem */
function RoseQuartzShape({ c1, c2, c3, c4, size }: GemConfig & { size: number }) {
  return (
    <svg width={size} height={size * 0.94} viewBox="0 0 100 94" fill="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="rq-body" cx="36%" cy="28%" r="65%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="28%" stopColor={c2} />
          <stop offset="65%" stopColor={c4} stopOpacity="0.95" />
          <stop offset="100%" stopColor={c3} />
        </radialGradient>
        <radialGradient id="rq-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="55%" stopColor={c2} stopOpacity="0.25" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
        <filter id="rq-blur"><feGaussianBlur stdDeviation="3.5" /></filter>
      </defs>
      {/* Outer glow */}
      <ellipse cx="50" cy="48" rx="38" ry="30" fill={c2} filter="url(#rq-blur)" opacity="0.45" />
      {/* Cushion base */}
      <rect x="10" y="10" width="80" height="74" rx="32" fill="url(#rq-body)" />
      {/* Milky adularescence */}
      <rect x="14" y="14" width="72" height="66" rx="28" fill="url(#rq-glow)" />
      {/* Octagonal table outline */}
      <polygon points="32,17 68,17 83,32 83,62 68,77 32,77 17,62 17,32"
        stroke={c1} strokeWidth="1" opacity="0.35" fill="none" />
      {/* Diagonal depth facets */}
      <line x1="10" y1="10" x2="28" y2="30" stroke={c4} strokeWidth="1.2" opacity="0.35" />
      <line x1="90" y1="10" x2="72" y2="30" stroke={c4} strokeWidth="1.2" opacity="0.35" />
      <line x1="10" y1="84" x2="28" y2="64" stroke={c3} strokeWidth="1" opacity="0.4" />
      <line x1="90" y1="84" x2="72" y2="64" stroke={c3} strokeWidth="1" opacity="0.4" />
      {/* Soft curved specular (cabochon signature) */}
      <path d="M22 34 Q34 18 52 22" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.82" style={{ filter: 'blur(2px)' }} fill="none" />
      <circle cx="24" cy="23" r="4" fill="#fff" opacity="0.88" style={{ filter: 'blur(1px)' }} />
      {/* Bottom edge reflection */}
      <path d="M32 79 Q50 84 68 79" stroke={c1} strokeWidth="2.5" strokeLinecap="round" opacity="0.45" style={{ filter: 'blur(1px)' }} fill="none" />
    </svg>
  );
}

/** Obsidian: Jagged volcanic shard with conchoidal fracture surfaces */
function ObsidianShape({ c1, c2, c3, c4, size }: GemConfig & { size: number }) {
  return (
    <svg width={size * 0.95} height={size * 1.18} viewBox="0 0 90 106" fill="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="ob-dark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c4} />
          <stop offset="60%" stopColor={c3} />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>
        <linearGradient id="ob-mid" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={c2} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <linearGradient id="ob-face" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.85" />
          <stop offset="45%" stopColor={c2} stopOpacity="0.4" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.9" />
        </linearGradient>
        <filter id="ob-shadow"><feDropShadow dx="0" dy="10" stdDeviation="5" floodColor="#000" floodOpacity="0.9" /></filter>
      </defs>
      {/* Drop shadow */}
      <polygon points="36,4 78,16 74,38 62,58 42,100 14,88 6,52 16,20" fill="#000" filter="url(#ob-shadow)" />
      {/* Main dark body */}
      <polygon points="36,4 78,16 74,38 62,58 42,100 14,88 6,52 16,20" fill="url(#ob-dark)" />
      {/* Right mid-tone fracture face */}
      <polygon points="78,16 74,38 62,58 42,100 42,58" fill="url(#ob-mid)" />
      {/* Main glassy shear face */}
      <polygon points="36,4 42,58 16,20" fill="url(#ob-face)" />
      {/* Conchoidal fracture arcs (curved stress cracks) */}
      <path d="M16 20 Q26 36 36 32" stroke={c3} strokeWidth="1.2" opacity="0.85" fill="none" />
      <path d="M22 38 Q33 52 42 48" stroke={c3} strokeWidth="1" opacity="0.8" fill="none" />
      <path d="M42 58 Q52 70 62 64" stroke={c4} strokeWidth="1.2" opacity="0.65" fill="none" />
      <path d="M30 68 Q38 80 48 76" stroke={c4} strokeWidth="0.8" opacity="0.5" fill="none" />
      {/* Sharp edge highlights */}
      <line x1="36" y1="4" x2="42" y2="58" stroke={c1} strokeWidth="2" strokeOpacity="0.95" strokeLinecap="round" />
      <line x1="42" y1="58" x2="78" y2="16" stroke={c1} strokeWidth="1" strokeOpacity="0.7" strokeLinecap="round" />
      <line x1="42" y1="58" x2="42" y2="100" stroke={c2} strokeWidth="1.2" strokeOpacity="0.55" />
      {/* Chrome specular glint on sharpest edge */}
      <circle cx="36" cy="4" r="2" fill="#fff" opacity="0.95" style={{ filter: 'blur(0.5px)' }} />
      <ellipse cx="39" cy="28" rx="2" ry="12" fill="#fff" opacity="0.45" transform="rotate(22 39 28)" style={{ filter: 'blur(1.5px)' }} />
    </svg>
  );
}

/** Moonstone: Tall elongated teardrop cabochon with inner adularescence band */
function MoonstoneShape({ c1, c2, c3, c4: _c4, size }: GemConfig & { size: number }) {
  return (
    <svg width={size * 0.85} height={size * 1.25} viewBox="0 0 80 100" fill="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="ms-body" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="32%" stopColor={c2} stopOpacity="0.85" />
          <stop offset="72%" stopColor={c3} stopOpacity="0.9" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <linearGradient id="ms-cloud" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.75" />
          <stop offset="50%" stopColor={c2} stopOpacity="0.35" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </linearGradient>
        <filter id="ms-glow"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id="ms-cloud-blur"><feGaussianBlur stdDeviation="3.5" /></filter>
      </defs>
      {/* Atmospheric glow */}
      <ellipse cx="40" cy="62" rx="30" ry="34" fill={c2} filter="url(#ms-glow)" opacity="0.32" />
      {/* Drop shadow */}
      <path d="M40,4 C58,28 68,48 68,66 C68,82 56,96 40,96 C24,96 12,82 12,66 C12,48 22,28 40,4Z" fill="#000" opacity="0.55" style={{ filter: 'blur(3px)' }} />
      {/* Main teardrop body */}
      <path d="M40,4 C58,28 68,48 68,66 C68,82 56,96 40,96 C24,96 12,82 12,66 C12,48 22,28 40,4Z" fill="url(#ms-body)" />
      {/* Inner adularescence cloud shimmer */}
      <path d="M40,10 C54,30 62,48 62,65 C62,78 52,90 40,90 C28,90 18,78 18,65 C18,48 26,30 40,10Z"
        fill="url(#ms-cloud)" filter="url(#ms-cloud-blur)" />
      {/* Subtle outline refraction ring */}
      <path d="M40,6 C56,30 66,48 66,66 C66,80 54,94 40,94 C26,94 14,80 14,66 C14,48 24,30 40,6Z"
        stroke={c2} strokeWidth="1" strokeOpacity="0.28" fill="none" />
      {/* Vertical cabochon highlight stripe */}
      <ellipse cx="28" cy="50" rx="5" ry="22" fill="#fff" opacity="0.58" transform="rotate(-14 28 50)" style={{ filter: 'blur(2px)' }} />
      {/* Tip point specular */}
      <circle cx="40" cy="5" r="3" fill="#fff" opacity="0.92" style={{ filter: 'blur(0.5px)' }} />
      <ellipse cx="40" cy="5" rx="7" ry="2" fill="#fff" opacity="0.5" style={{ filter: 'blur(1.5px)' }} />
      {/* Bottom iridescent sheen */}
      <path d="M26 86 Q40 92 54 86" stroke={c1} strokeWidth="2" strokeLinecap="round" opacity="0.45" style={{ filter: 'blur(1px)' }} fill="none" />
    </svg>
  );
}

/** Meteorite: Rough irregular iron-nickel fragment with ablation pits */
function MeteoriteShape({ c1, c2, c3, c4, size }: GemConfig & { size: number }) {
  return (
    <svg width={size} height={size * 0.96} viewBox="0 0 100 96" fill="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="met-body" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor={c2} />
          <stop offset="42%" stopColor={c4} stopOpacity="0.92" />
          <stop offset="82%" stopColor={c3} />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>
        <radialGradient id="met-pit" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.88" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
        <filter id="met-drop"><feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#000" floodOpacity="0.75" /></filter>
      </defs>
      {/* Shadow */}
      <polygon points="28,6 66,12 84,28 82,54 66,82 38,90 14,74 8,44 16,22" fill="#000" filter="url(#met-drop)" />
      {/* Body */}
      <polygon points="28,6 66,12 84,28 82,54 66,82 38,90 14,74 8,44 16,22" fill="url(#met-body)" />
      {/* Ablation pits (regmaglypts) */}
      <circle cx="32" cy="34" r="12" fill="url(#met-pit)" />
      <circle cx="60" cy="52" r="16" fill="url(#met-pit)" />
      <circle cx="24" cy="62" r="10" fill="url(#met-pit)" />
      <circle cx="64" cy="22" r="8" fill="url(#met-pit)" />
      <circle cx="46" cy="72" r="7" fill="url(#met-pit)" />
      {/* Crust crack lines */}
      <path d="M16 22 Q26 30 32 34" stroke={c3} strokeWidth="1.3" opacity="0.6" fill="none" />
      <path d="M66 12 Q60 28 60 52" stroke={c3} strokeWidth="1.5" opacity="0.65" fill="none" />
      <path d="M84 28 Q72 40 60 52" stroke={c3} strokeWidth="1.2" opacity="0.5" fill="none" />
      <path d="M38 90 Q44 72 46 72" stroke="#000" strokeWidth="2.5" opacity="0.55" fill="none" />
      {/* Fusion crust sheen (burned outer surface) */}
      <path d="M28 6 Q48 8 66 12" stroke={c1} strokeWidth="2" strokeLinecap="round" opacity="0.5" fill="none" />
      <path d="M8 44 Q10 30 16 22" stroke={c1} strokeWidth="1.3" strokeLinecap="round" opacity="0.35" fill="none" />
      {/* Metallic flecks (Widmanstätten pattern glints) */}
      <circle cx="28" cy="6" r="2" fill="#fff" opacity="0.55" />
      <circle cx="66" cy="12" r="1.5" fill="#fff" opacity="0.4" />
      <circle cx="18" cy="24" r="1.2" fill="#fff" opacity="0.45" />
      <circle cx="72" cy="34" r="1" fill="#fff" opacity="0.3" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════
   GEM DISPATCHER
══════════════════════════════════════════════════════════════════ */
function GemShape({ gem, size }: { gem: GemConfig; size: number }) {
  const props = { ...gem, size };
  switch (gem.shape) {
    case 'citrine':     return <CitrineShape     {...props} />;
    case 'amethyst':    return <AmethystShape    {...props} />;
    case 'rose_quartz': return <RoseQuartzShape  {...props} />;
    case 'obsidian':    return <ObsidianShape    {...props} />;
    case 'moonstone':   return <MoonstoneShape   {...props} />;
    case 'meteorite':   return <MeteoriteShape   {...props} />;
    default:            return <RoseQuartzShape  {...props} />;
  }
}

/* ══════════════════════════════════════════════════════════════════
   MAIN SOULPLANET COMPONENT
══════════════════════════════════════════════════════════════════ */
interface SoulPlanetProps {
  day: number;
  entry?: GardenEntry | null;
  isToday?: boolean;
  isActive: boolean;
  size?: number;
  language?: string;
}

export const SoulPlanet: React.FC<SoulPlanetProps> = ({
  day,
  entry,
  isToday = false,
  isActive,
  size = 120,
  language = 'en',
}) => {
  const gem = useMemo(() => moodToGem(entry?.mood), [entry?.mood]);
  const hasEntry = !!entry;
  const s = size;

  if (!hasEntry) {
    // Empty day — subtle ghost orb with day number
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <motion.div
          animate={{ opacity: [0.2, 0.35, 0.2] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: (day % 6) * 0.4 }}
          style={{
            width: s * 0.42,
            height: s * 0.42,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 40% 35%, rgba(100,116,139,0.28) 0%, rgba(30,27,75,0.12) 60%, transparent 100%)',
            border: '1px solid rgba(100,116,139,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <span style={{
            fontSize: s * 0.16,
            color: 'rgba(100,116,139,0.28)',
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
          }}>{day}</span>
        </motion.div>
      </div>
    );
  }

  const glowSize = isActive ? s * 1.55 : s * 1.1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
      <motion.div
        animate={{
          y: [0, -7, 0, -3, 0],
          rotate: [0, isActive ? 1.2 : 0.4, -0.6, 0.3, 0],
        }}
        transition={{
          duration: 4.5 + (day % 5) * 0.6,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: (day % 7) * 0.3,
        }}
        style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {/* Outer atmospheric glow */}
        <div style={{
          position: 'absolute',
          width: glowSize,
          height: glowSize,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${gem.glow} 0%, transparent 68%)`,
          filter: `blur(${isActive ? 16 : 8}px)`,
          opacity: isActive ? 0.95 : 0.5,
          pointerEvents: 'none',
          transition: 'all 0.55s ease',
        }} />
        {/* Secondary glow ring */}
        <div style={{
          position: 'absolute',
          width: s * 1.28,
          height: s * 1.28,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${gem.glowAlt} 0%, transparent 62%)`,
          filter: 'blur(6px)',
          opacity: isActive ? 0.75 : 0.3,
          pointerEvents: 'none',
        }} />

        {/* Today ring */}
        {isToday && (
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4], scale: [0.97, 1.02, 0.97] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              width: s * 1.24,
              height: s * 1.24,
              borderRadius: '50%',
              border: `1.5px solid ${gem.ringColor}`,
              boxShadow: `0 0 14px ${gem.glow}, inset 0 0 8px ${gem.glow}`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Orbital rings (active) */}
        {isActive && (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
              style={{
                position: 'absolute',
                width: s * 1.5,
                height: s * 0.46,
                borderRadius: '50%',
                border: `1px solid ${gem.ringColor}80`,
                pointerEvents: 'none',
              }}
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              style={{
                position: 'absolute',
                width: s * 1.72,
                height: s * 0.36,
                borderRadius: '50%',
                border: `0.5px solid ${gem.ringColor}45`,
                pointerEvents: 'none',
              }}
            />
          </>
        )}

        {/* Gem shape SVG container */}
        <div style={{
          position: 'relative',
          width: s,
          height: s,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          filter: `drop-shadow(0 ${s * 0.1}px ${s * 0.22}px ${gem.glow})
                   drop-shadow(0 0 ${isActive ? s * 0.35 : s * 0.18}px ${gem.glow})`,
          transition: 'filter 0.5s ease',
        }}>
          <GemShape gem={gem} size={s} />
        </div>
      </motion.div>

      {/* Label */}
      <div style={{
        textAlign: 'center',
        marginTop: 8,
        pointerEvents: 'none',
      }}>
        <div style={{
          fontSize: isActive ? '13px' : '11px',
          fontWeight: isToday ? 700 : hasEntry ? 600 : 400,
          color: isToday ? gem.ringColor : 'rgba(226,232,240,0.9)',
          fontFamily: 'var(--font-display)',
          textShadow: `0 0 ${isActive ? 14 : 8}px ${gem.glow}`,
          lineHeight: 1,
          letterSpacing: '0.02em',
          transition: 'font-size 0.3s ease',
        }}>
          {day}
        </div>
        <div style={{
          fontSize: '7.5px',
          color: `${gem.ringColor}${isActive ? 'cc' : '88'}`,
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          fontFamily: '"SF Mono", monospace',
          marginTop: 3,
          transition: 'opacity 0.3s ease',
        }}>
          {language === 'tr' ? gem.nameTr : gem.name}
        </div>
      </div>
    </div>
  );
};

export { moodToGem, GEMS };
export type { GemConfig };
