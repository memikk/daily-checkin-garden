import { useRef } from 'react';
import { motion } from 'framer-motion';

interface SpotlightCardProps {
    children: React.ReactNode;
    className?: string;
    glowColor?: string;
    spotlightSize?: number;
}

export function SpotlightCard({
    children,
    className = '',
    glowColor = 'rgba(124, 58, 237, 0.15)',
    spotlightSize = 400,
}: SpotlightCardProps) {
    const divRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!divRef.current) return;
        const rect = divRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        divRef.current.style.setProperty('--mouse-x', `${x}px`);
        divRef.current.style.setProperty('--mouse-y', `${y}px`);
        divRef.current.style.setProperty('--spotlight-color', glowColor);
        divRef.current.style.setProperty('--spotlight-size', `${spotlightSize}px`);
    };

    return (
        <motion.div
            ref={divRef}
            onMouseMove={handleMouseMove}
            whileHover={{ y: -3 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={`spotlight-card ${className}`}
            style={{
                background: 'var(--surface-1)',
                border: '1px solid var(--border-glass)',
                borderRadius: '1.25rem',
                backdropFilter: 'blur(24px)',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Spotlight halo */}
            <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                    borderRadius: 'inherit',
                    background: `radial-gradient(var(--spotlight-size, 400px) circle at var(--mouse-x, 50%) var(--mouse-y, 50%), var(--spotlight-color, rgba(124,58,237,0.15)), transparent 60%)`,
                }}
            />
            {/* Top glint */}
            <div
                className="absolute inset-x-0 top-0 h-px pointer-events-none"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)' }}
            />
            <div className="relative z-10">{children}</div>
        </motion.div>
    );
}
