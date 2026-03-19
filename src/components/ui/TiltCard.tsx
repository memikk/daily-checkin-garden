import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface TiltCardProps {
    children: React.ReactNode;
    className?: string;
    maxTilt?: number;
    scale?: number;
    glowColor?: string;
    disabled?: boolean;
}

export function TiltCard({
    children,
    className = '',
    maxTilt = 12,
    scale = 1.03,
    glowColor = 'rgba(124, 58, 237, 0.2)',
    disabled = false,
}: TiltCardProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [hovering, setHovering] = useState(false);

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const springConfig = { stiffness: 300, damping: 25, mass: 0.5 };
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]), springConfig);
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]), springConfig);
    const scaleSpring = useSpring(hovering && !disabled ? scale : 1, { stiffness: 300, damping: 20 });

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (disabled || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        mouseX.set((e.clientX - centerX) / rect.width);
        mouseY.set((e.clientY - centerY) / rect.height);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
        setHovering(false);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => !disabled && setHovering(true)}
            onMouseLeave={handleMouseLeave}
            style={{
                rotateX: disabled ? 0 : rotateX,
                rotateY: disabled ? 0 : rotateY,
                scale: disabled ? 1 : scaleSpring,
                transformStyle: 'preserve-3d',
                transformOrigin: 'center center',
                filter: hovering && !disabled
                    ? `drop-shadow(0 20px 40px ${glowColor})`
                    : 'none',
            }}
            className={`perspective-container ${className}`}
        >
            {children}
        </motion.div>
    );
}
