/**
 * WelcomeLogo — Premium 3D crystal logo for the Welcome screen.
 * Uses gentle ±15° oscillation (not full rotation) so the gem never collapses to a needle.
 */
import { motion } from 'framer-motion';

interface WelcomeLogoProps {
    size?: number;
}

export function WelcomeLogo({ size = 160 }: WelcomeLogoProps) {
    const s = size;

    return (
        <div style={{
            position: 'relative',
            width: s,
            height: s * 1.2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            isolation: 'isolate',
        }}>

            {/* ── Outer deep glow ── */}
            <div style={{
                position: 'absolute',
                inset: '-40%',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(109,40,217,0.5) 0%, rgba(76,29,149,0.22) 45%, transparent 70%)',
                filter: 'blur(28px)',
                pointerEvents: 'none',
            }} />

            {/* ── Mid violet pulse ── */}
            <motion.div
                animate={{ opacity: [0.4, 0.75, 0.4], scale: [0.92, 1.08, 0.92] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                    position: 'absolute',
                    width: s * 1.3,
                    height: s * 1.3,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(124,58,237,0.38) 0%, transparent 68%)',
                    filter: 'blur(18px)',
                    pointerEvents: 'none',
                }}
            />

            {/* ── Slow outer ring ── */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                style={{
                    position: 'absolute',
                    width: s * 1.35,
                    height: s * 0.38,
                    borderRadius: '50%',
                    border: '1px solid rgba(196,181,253,0.3)',
                    pointerEvents: 'none',
                }}
            />
            {/* ── Fast inner ring ── */}
            <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                style={{
                    position: 'absolute',
                    width: s * 1.08,
                    height: s * 0.28,
                    borderRadius: '50%',
                    border: '0.5px solid rgba(167,139,250,0.22)',
                    pointerEvents: 'none',
                }}
            />

            {/* ── Gem: floating + gentle 3D tilt (NOT full Y rotation) ── */}
            <motion.div
                animate={{
                    y: [0, -12, 3, -8, 0],
                    rotateY: [-14, 14, -14],
                    rotateX: [-4, 4, -4],
                }}
                transition={{
                    y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
                    rotateY: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
                    rotateX: { duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 },
                }}
                style={{
                    perspective: s * 6,
                    transformStyle: 'preserve-3d',
                    filter: [
                        `drop-shadow(0 ${s * 0.06}px ${s * 0.18}px rgba(124,58,237,0.9))`,
                        `drop-shadow(0 0 ${s * 0.22}px rgba(167,139,250,0.65))`,
                        `drop-shadow(0 0 ${s * 0.08}px rgba(255,255,255,0.35))`,
                    ].join(' '),
                }}
            >
                <GemSVG size={s} />
            </motion.div>

            {/* ── Tip sparkle ── */}
            <motion.div
                animate={{ opacity: [0, 1, 0.3, 1, 0], scale: [0.4, 1.3, 0.7, 1.2, 0.4] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                style={{
                    position: 'absolute',
                    top: '3%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: '#fff',
                    boxShadow: '0 0 10px 4px rgba(255,255,255,0.95), 0 0 20px 6px rgba(196,181,253,0.7)',
                    pointerEvents: 'none',
                }}
            />
        </div>
    );
}

/* ─────────────────────────────────────────────
   Large, premium multi-faceted gem SVG
   Tall octahedral diamond cut — violet/gold
───────────────────────────────────────────── */
function GemSVG({ size }: { size: number }) {
    return (
        <svg
            width={size}
            height={size * 1.18}
            viewBox="0 0 120 142"
            fill="none"
            style={{ overflow: 'visible', display: 'block' }}
        >
            <defs>
                {/* Crown gradients */}
                <linearGradient id="g-crL" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f5f3ff" />
                    <stop offset="40%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#5b21b6" />
                </linearGradient>
                <linearGradient id="g-crR" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ddd6fe" />
                    <stop offset="55%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#4c1d95" />
                </linearGradient>
                <linearGradient id="g-crFr" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#6d28d9" stopOpacity="0.6" />
                </linearGradient>
                {/* Table */}
                <linearGradient id="g-table" x1="20%" y1="0%" x2="80%" y2="100%">
                    <stop offset="0%" stopColor="#ede9fe" />
                    <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.85" />
                </linearGradient>
                {/* Pavilion */}
                <linearGradient id="g-pvL" x1="0%" y1="0%" x2="60%" y2="100%">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#1e0050" />
                </linearGradient>
                <linearGradient id="g-pvR" x1="100%" y1="0%" x2="40%" y2="100%">
                    <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#2e1065" />
                </linearGradient>
                <linearGradient id="g-pvFr" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#4c1d95" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#0f0527" />
                </linearGradient>
                {/* Gold girdle accent */}
                <linearGradient id="g-gold" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
                    <stop offset="30%" stopColor="#fbbf24" stopOpacity="0.8" />
                    <stop offset="70%" stopColor="#fde68a" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                </linearGradient>
                {/* Inner glow */}
                <filter id="g-glow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
            </defs>

            {/* Inner depth glow */}
            <ellipse cx="60" cy="68" rx="28" ry="22" fill="#7c3aed" opacity="0.4" style={{ filter: 'blur(8px)' }} />

            {/* ═══ PAVILION (lower) ═══ */}
            <polygon points="5,62 60,72 60,138" fill="url(#g-pvL)" />
            <polygon points="115,62 60,72 60,138" fill="url(#g-pvR)" />
            <polygon points="5,62 60,72 115,62 60,80" fill="url(#g-pvFr)" />

            {/* Pavilion sub-facets */}
            <polygon points="5,62 30,78 60,72" fill="#6d28d9" opacity="0.3" />
            <polygon points="115,62 90,78 60,72" fill="#8b5cf6" opacity="0.22" />

            {/* ═══ CROWN (upper) ═══ */}
            <polygon points="5,62 60,72 22,26 60,5" fill="url(#g-crL)" />
            <polygon points="115,62 60,72 98,26 60,5" fill="url(#g-crR)" />
            <polygon points="5,62 60,72 98,26 60,5" fill="url(#g-crFr)" opacity="0.18" />

            {/* Crown sub-facets */}
            <polygon points="22,26 60,5 60,72 5,62" fill="#a78bfa" opacity="0.12" />
            <polygon points="22,26 60,72 42,44" fill="#c4b5fd" opacity="0.15" />
            <polygon points="98,26 60,72 78,44" fill="#ddd6fe" opacity="0.12" />

            {/* ═══ TABLE (top) ═══ */}
            <polygon points="22,26 98,26 60,5" fill="url(#g-table)" />
            <polygon points="22,26 98,26 60,5" stroke="#e9d5ff" strokeWidth="0.5" strokeOpacity="0.5" fill="none" />

            {/* ═══ GIRDLE LINE ═══ */}
            <line x1="5" y1="62" x2="115" y2="62" stroke="#c4b5fd" strokeWidth="1.2" strokeOpacity="0.55" />
            {/* Gold girdle band */}
            <rect x="5" y="59.5" width="110" height="5" fill="url(#g-gold)" opacity="0.7" />

            {/* ═══ STAR FACET LINES — Crown ═══ */}
            <line x1="60" y1="72" x2="22" y2="26" stroke="#e9d5ff" strokeWidth="0.8" strokeOpacity="0.6" />
            <line x1="60" y1="72" x2="98" y2="26" stroke="#c4b5fd" strokeWidth="0.8" strokeOpacity="0.65" />
            <line x1="60" y1="72" x2="60" y2="5"  stroke="#f5f3ff" strokeWidth="0.9" strokeOpacity="0.5" />
            <line x1="60" y1="72" x2="5"  y2="62" stroke="#a78bfa" strokeWidth="0.5" strokeOpacity="0.4" />
            <line x1="60" y1="72" x2="115" y2="62" stroke="#a78bfa" strokeWidth="0.5" strokeOpacity="0.4" />

            {/* Star facet lines — Pavilion */}
            <line x1="60" y1="72" x2="18" y2="95"  stroke="#c4b5fd" strokeWidth="0.5" strokeOpacity="0.3" />
            <line x1="60" y1="72" x2="102" y2="93" stroke="#a78bfa" strokeWidth="0.5" strokeOpacity="0.32" />
            <line x1="60" y1="72" x2="60"  y2="130" stroke="#c4b5fd" strokeWidth="0.6" strokeOpacity="0.25" />

            {/* ═══ CROWN EDGE HIGHLIGHTS ═══ */}
            <line x1="60" y1="5"  x2="5"   y2="62" stroke="#f5f3ff" strokeWidth="2.2" strokeOpacity="0.92" strokeLinecap="round" />
            <line x1="60" y1="5"  x2="115" y2="62" stroke="#ede9fe" strokeWidth="2"   strokeOpacity="0.85" strokeLinecap="round" />
            <line x1="22" y1="26" x2="5"   y2="62" stroke="#c4b5fd" strokeWidth="1.2" strokeOpacity="0.7" strokeLinecap="round" />
            <line x1="98" y1="26" x2="115" y2="62" stroke="#c4b5fd" strokeWidth="1.2" strokeOpacity="0.7" strokeLinecap="round" />
            <line x1="22" y1="26" x2="98"  y2="26" stroke="#ddd6fe" strokeWidth="0.8" strokeOpacity="0.55" />

            {/* ═══ CULET ═══ */}
            <circle cx="60" cy="138" r="2.5" fill="#a78bfa" opacity="0.6" style={{ filter: 'blur(2px)' }} />

            {/* ═══ SPECULAR HIGHLIGHTS ═══ */}
            {/* Primary left-upper */}
            <ellipse cx="34" cy="32" rx="9" ry="3" fill="#fff" opacity="0.96"
                transform="rotate(-52 34 32)" style={{ filter: 'blur(0.6px)' }} />
            {/* Secondary right upper */}
            <ellipse cx="80" cy="21" rx="5" ry="2" fill="#fff" opacity="0.82"
                transform="rotate(24 80 21)" style={{ filter: 'blur(0.4px)' }} />
            {/* Tip star */}
            <circle cx="60" cy="5" r="4" fill="#fff" opacity="0.97" style={{ filter: 'blur(0.7px)' }} />
            {/* Right crown glint */}
            <line x1="86" y1="18" x2="98" y2="34" stroke="#fff" strokeWidth="1.6" strokeOpacity="0.72" strokeLinecap="round" />
            {/* Small sub-facet glint */}
            <ellipse cx="42" cy="50" rx="3" ry="1.2" fill="#fff" opacity="0.55"
                transform="rotate(-30 42 50)" style={{ filter: 'blur(0.3px)' }} />
        </svg>
    );
}
