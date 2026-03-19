/**
 * WelcomeLogo — Premium 3D rotating crystal logo for the Welcome screen.
 *
 * Design: multi-faceted octahedral gem derived from Auracale's violet/gold theme.
 * Animation: slow Y-axis rotation via CSS perspective + Framer Motion floating.
 * No external deps beyond framer-motion.
 */
import { motion } from 'framer-motion';

interface WelcomeLogoProps {
    size?: number;
}

export function WelcomeLogo({ size = 140 }: WelcomeLogoProps) {
    const s = size;

    return (
        <div style={{ position: 'relative', width: s, height: s * 1.15, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

            {/* ── Outer atmosphere glow ── */}
            <motion.div
                animate={{ opacity: [0.35, 0.65, 0.35], scale: [1, 1.12, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                    position: 'absolute',
                    width: s * 1.55,
                    height: s * 1.55,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(124,58,237,0.55) 0%, rgba(99,102,241,0.28) 45%, transparent 72%)',
                    filter: `blur(${s * 0.12}px)`,
                    pointerEvents: 'none',
                }}
            />

            {/* ── Secondary golden accent glow ── */}
            <motion.div
                animate={{ opacity: [0.2, 0.45, 0.2], scale: [0.95, 1.08, 0.95] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
                style={{
                    position: 'absolute',
                    width: s * 1.1,
                    height: s * 1.1,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(251,191,36,0.22) 0%, transparent 65%)',
                    filter: `blur(${s * 0.08}px)`,
                    pointerEvents: 'none',
                }}
            />

            {/* ── Rotating ring ── */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                style={{
                    position: 'absolute',
                    width: s * 1.28,
                    height: s * 0.36,
                    borderRadius: '50%',
                    border: '1px solid rgba(196,181,253,0.35)',
                    boxShadow: '0 0 12px rgba(124,58,237,0.25)',
                    pointerEvents: 'none',
                }}
            />
            <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                style={{
                    position: 'absolute',
                    width: s * 1.5,
                    height: s * 0.28,
                    borderRadius: '50%',
                    border: '0.5px solid rgba(196,181,253,0.18)',
                    pointerEvents: 'none',
                }}
            />

            {/* ── 3D rotating gem wrapper ── */}
            <motion.div
                /* Floating y-axis motion */
                animate={{ y: [0, -10, 3, -7, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'relative', perspective: `${s * 5}px` }}
            >
                {/* CSS 3D Y-rotation */}
                <div style={{
                    animation: 'logo-rotateY 22s linear infinite',
                    transformStyle: 'preserve-3d',
                    filter: `drop-shadow(0 ${s * 0.07}px ${s * 0.2}px rgba(124,58,237,0.85))
                             drop-shadow(0 0 ${s * 0.28}px rgba(124,58,237,0.6))`,
                }}>
                    <CrystalSVG size={s} />
                </div>
            </motion.div>

            {/* ── Tip sparkle ── */}
            <motion.div
                animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                style={{
                    position: 'absolute',
                    top: '4%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#fff',
                    boxShadow: '0 0 8px 3px rgba(255,255,255,0.9)',
                    pointerEvents: 'none',
                }}
            />

            {/* CSS keyframe injected once */}
            <style>{`
                @keyframes logo-rotateY {
                    0%   { transform: perspective(${s * 5}px) rotateY(0deg); }
                    100% { transform: perspective(${s * 5}px) rotateY(360deg); }
                }
            `}</style>
        </div>
    );
}

/* ─────────────────────────────────────────────
   The actual gem SVG — tall octahedral cut
   Violet/indigo body, golden highlights
───────────────────────────────────────────── */
function CrystalSVG({ size }: { size: number }) {
    const w = size;
    const h = size * 1.15;
    return (
        <svg
            width={w}
            height={h}
            viewBox="0 0 100 115"
            fill="none"
            style={{ overflow: 'visible' }}
        >
            <defs>
                {/* Crown (top) gradient */}
                <linearGradient id="wl-crownL" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f0eaff" />
                    <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#5b21b6" />
                </linearGradient>
                <linearGradient id="wl-crownR" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#c7b2fd" />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.85" />
                </linearGradient>
                {/* Pavilion (bottom) gradient */}
                <linearGradient id="wl-pavL" x1="0%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#6d28d9" />
                    <stop offset="100%" stopColor="#1e0050" />
                </linearGradient>
                <linearGradient id="wl-pavR" x1="100%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#2e1065" />
                </linearGradient>
                {/* Table top */}
                <linearGradient id="wl-table" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#ede9fe" />
                    <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.9" />
                </linearGradient>
                {/* Gold accent */}
                <linearGradient id="wl-gold" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
                    <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
                </linearGradient>
                {/* Inner glow filter */}
                <filter id="wl-glow">
                    <feGaussianBlur stdDeviation="3.5" />
                </filter>
                <filter id="wl-softglow">
                    <feGaussianBlur stdDeviation="1.5" />
                </filter>
            </defs>

            {/* Soft inner glow */}
            <ellipse cx="50" cy="56" rx="26" ry="20" fill="#7c3aed" filter="url(#wl-glow)" opacity="0.45" />

            {/* ── Pavilion (lower half) ── */}
            {/* Left pavilion face */}
            <polygon points="4,50 50,58 50,112" fill="url(#wl-pavL)" />
            {/* Right pavilion face */}
            <polygon points="96,50 50,58 50,112" fill="url(#wl-pavR)" />
            {/* Front pavilion highlight */}
            <polygon points="4,50 50,58 96,50 50,66" fill="#6d28d9" opacity="0.55" />

            {/* ── Crown (upper half) ── */}
            {/* Left crown main */}
            <polygon points="4,50 50,58 20,22 50,4" fill="url(#wl-crownL)" />
            {/* Right crown main */}
            <polygon points="96,50 50,58 80,22 50,4" fill="url(#wl-crownR)" />
            {/* Left crown secondary */}
            <polygon points="4,50 50,58 20,22" fill="#a78bfa" opacity="0.25" />
            {/* Right crown secondary */}
            <polygon points="96,50 50,58 80,22" fill="#c4b5fd" opacity="0.18" />

            {/* ── Table (flat top) ── */}
            <polygon points="20,22 80,22 50,4" fill="url(#wl-table)" opacity="0.92" />

            {/* ── Girdle edge line ── */}
            <line x1="4" y1="50" x2="96" y2="50" stroke="#c4b5fd" strokeWidth="1" strokeOpacity="0.6" />

            {/* ── Crown star facet lines ── */}
            <line x1="50" y1="58" x2="20" y2="22" stroke="#e9d5ff" strokeWidth="0.7" strokeOpacity="0.55" />
            <line x1="50" y1="58" x2="80" y2="22" stroke="#c4b5fd" strokeWidth="0.7" strokeOpacity="0.6" />
            <line x1="50" y1="58" x2="50" y2="4" stroke="#f5f3ff" strokeWidth="0.8" strokeOpacity="0.45" />

            {/* ── Pavilion star lines ── */}
            <line x1="50" y1="58" x2="16" y2="80" stroke="#c4b5fd" strokeWidth="0.5" strokeOpacity="0.3" />
            <line x1="50" y1="58" x2="84" y2="78" stroke="#a78bfa" strokeWidth="0.5" strokeOpacity="0.35" />
            <line x1="50" y1="58" x2="50" y2="105" stroke="#c4b5fd" strokeWidth="0.6" strokeOpacity="0.28" />

            {/* ── Golden equatorial accent ── */}
            <rect x="4" y="48" width="92" height="4" fill="url(#wl-gold)" opacity="0.65" />

            {/* ── Crown edge highlights ── */}
            <line x1="50" y1="4" x2="4" y2="50" stroke="#f5f3ff" strokeWidth="1.8" strokeOpacity="0.9" strokeLinecap="round" />
            <line x1="50" y1="4" x2="96" y2="50" stroke="#ede9fe" strokeWidth="1.6" strokeOpacity="0.85" strokeLinecap="round" />
            <line x1="20" y1="22" x2="4" y2="50" stroke="#c4b5fd" strokeWidth="1" strokeOpacity="0.7" />
            <line x1="80" y1="22" x2="96" y2="50" stroke="#c4b5fd" strokeWidth="1" strokeOpacity="0.7" />

            {/* ── Culet point glow ── */}
            <circle cx="50" cy="112" r="2" fill="#a78bfa" opacity="0.7" style={{ filter: 'blur(1.5px)' }} />

            {/* ── Primary specular highlight ── */}
            <ellipse cx="30" cy="28" rx="7" ry="2.5" fill="#fff" opacity="0.96"
                transform="rotate(-48 30 28)" style={{ filter: 'blur(0.5px)' }} />
            {/* ── Secondary specular ── */}
            <ellipse cx="65" cy="18" rx="4" ry="1.5" fill="#fff" opacity="0.75"
                transform="rotate(22 65 18)" />
            {/* ── Tip star ── */}
            <circle cx="50" cy="4" r="3" fill="#fff" opacity="0.95" style={{ filter: 'blur(0.6px)' }} />
            {/* ── Right table glint ── */}
            <line x1="70" y1="14" x2="80" y2="28" stroke="#fff" strokeWidth="1.4"
                strokeOpacity="0.7" strokeLinecap="round" />

            {/* ── Sub-facet shimmer strip ── */}
            <polygon points="30,50 50,58 70,50 50,44" fill="#e9d5ff" opacity="0.12" />
        </svg>
    );
}
