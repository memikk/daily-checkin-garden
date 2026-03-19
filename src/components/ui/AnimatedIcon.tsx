/**
 * AnimatedIcon — wraps an Iconsax icon with Framer Motion hover/pulse animation.
 * 
 * Usage:
 *   <AnimatedIcon icon={ArrowLeft2} size={18} color="rgba(167,139,250,0.9)" animate="hover-scale" />
 */

import { motion } from 'framer-motion';
import type { ComponentType } from 'react';

type IconsaxProps = {
    size?: number | string;
    color?: string;
    variant?: 'Linear' | 'Outline' | 'Broken' | 'Bold' | 'Bulk' | 'TwoTone';
    className?: string;
    style?: React.CSSProperties;
};

type AnimatePreset = 'hover-scale' | 'hover-spin' | 'hover-bounce' | 'pulse' | 'none';

interface AnimatedIconProps extends IconsaxProps {
    icon: ComponentType<IconsaxProps>;
    animate?: AnimatePreset;
    hoverColor?: string;
}

const animationVariants: Record<AnimatePreset, object> = {
    'hover-scale': {
        whileHover: { scale: 1.25 },
        transition: { type: 'spring', stiffness: 400, damping: 15 },
    },
    'hover-bounce': {
        whileHover: { y: -2, scale: 1.15 },
        transition: { type: 'spring', stiffness: 500, damping: 12 },
    },
    'hover-spin': {
        whileHover: { rotate: 20, scale: 1.15 },
        transition: { type: 'spring', stiffness: 300, damping: 10 },
    },
    'pulse': {
        animate: { scale: [1, 1.08, 1] },
        transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
    },
    'none': {},
};

export function AnimatedIcon({
    icon: Icon,
    animate = 'hover-scale',
    color,
    hoverColor: _hoverColor,
    size = 20,
    variant = 'Linear',
    className,
    style,
}: AnimatedIconProps) {
    const anim = animationVariants[animate];

    return (
        <motion.span
            className={`inline-flex items-center justify-center ${className ?? ''}`}
            style={style}
            {...anim}
        >
            <Icon
                size={size}
                color={color ?? 'currentColor'}
                variant={variant}
            />
        </motion.span>
    );
}
