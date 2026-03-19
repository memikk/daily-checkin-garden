import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface MagneticButtonProps {
    children: React.ReactNode;
    className?: string;
    strength?: number;
    onClick?: () => void;
    disabled?: boolean;
    as?: 'button' | 'div';
}

export function MagneticButton({
    children,
    className = '',
    strength = 0.3,
    onClick,
    disabled = false,
    as: _as = 'button',
}: MagneticButtonProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [hovering, setHovering] = useState(false);

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springConfig = { stiffness: 350, damping: 20, mass: 0.5 };
    const springX = useSpring(x, springConfig);
    const springY = useSpring(y, springConfig);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (disabled || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        x.set((e.clientX - centerX) * strength);
        y.set((e.clientY - centerY) * strength);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
        setHovering(false);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => !disabled && setHovering(true)}
            onMouseLeave={handleMouseLeave}
            onClick={!disabled ? onClick : undefined}
            style={{ x: disabled ? 0 : springX, y: disabled ? 0 : springY, display: 'inline-block' }}
            className={className}
        >
            <motion.div
                animate={hovering && !disabled ? { scale: 1.04 } : { scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
                {children}
            </motion.div>
        </motion.div>
    );
}
