import { motion } from 'framer-motion';

interface Orb {
    size: number;
    color: string;
    top: string;
    left: string;
    duration: number;
    delay: number;
    blur: number;
}

const DEFAULT_ORBS: Orb[] = [
    { size: 80, color: 'rgba(124,58,237,0.25)', top: '10%', left: '15%', duration: 6, delay: 0, blur: 20 },
    { size: 60, color: 'rgba(20,184,166,0.2)', top: '60%', left: '75%', duration: 8, delay: 1.5, blur: 18 },
    { size: 100, color: 'rgba(6,182,212,0.15)', top: '75%', left: '20%', duration: 10, delay: 0.8, blur: 30 },
    { size: 50, color: 'rgba(167,139,250,0.22)', top: '25%', left: '80%', duration: 7, delay: 2.5, blur: 15 },
    { size: 70, color: 'rgba(244,63,94,0.12)', top: '85%', left: '55%', duration: 9, delay: 1, blur: 25 },
];

interface FloatingOrbsProps {
    orbs?: Orb[];
    className?: string;
}

export function FloatingOrbs({ orbs = DEFAULT_ORBS, className = '' }: FloatingOrbsProps) {
    return (
        <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
            {orbs.map((orb, i) => (
                <motion.div
                    key={i}
                    style={{
                        position: 'absolute',
                        width: orb.size,
                        height: orb.size,
                        borderRadius: '50%',
                        background: orb.color,
                        filter: `blur(${orb.blur}px)`,
                        top: orb.top,
                        left: orb.left,
                    }}
                    animate={{
                        y: [0, -20, 8, -12, 0],
                        x: [0, 8, -5, 10, 0],
                        scale: [1, 1.08, 0.95, 1.04, 1],
                        opacity: [0.7, 1, 0.75, 0.9, 0.7],
                    }}
                    transition={{
                        duration: orb.duration,
                        delay: orb.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
            ))}
        </div>
    );
}

/** A small inline floating icon orb (for greeting header) */
export function FloatingIcon({ icon, accent }: { icon: React.ReactNode; accent: string }) {
    return (
        <motion.div
            animate={{ y: [0, -8, 4, -5, 0], rotate: [0, 3, -2, 2, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="relative mx-auto w-[72px] h-[72px] flex items-center justify-center"
        >
            {/* Ambient glow */}
            <motion.div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{ background: `radial-gradient(circle, ${accent} 0%, transparent 70%)`, transform: 'scale(1.8)' }}
                animate={{ opacity: [0.5, 1, 0.5], scale: [1.6, 1.9, 1.6] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Glass circle */}
            <div
                className="w-[64px] h-[64px] rounded-full flex items-center justify-center text-[28px] relative z-10 text-white/90"
                style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(12px)',
                }}
            >
                {icon}
            </div>
        </motion.div>
    );
}
