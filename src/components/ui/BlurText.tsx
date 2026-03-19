import type { Variants } from 'framer-motion';
import { motion } from 'framer-motion';

interface BlurTextProps {
    text: string;
    className?: string;
    delay?: number;
    duration?: number;
    staggerDelay?: number;
    as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

export function BlurText({
    text,
    className = '',
    delay = 0,
    duration = 0.6,
    staggerDelay = 0.08,
    as: _as = 'span',
}: BlurTextProps) {
    const words = text.split(' ');

    const container = {
        hidden: {},
        visible: { transition: { staggerChildren: staggerDelay, delayChildren: delay } },
    };

    const word = {
        hidden: { opacity: 0, filter: 'blur(12px)', y: 8 },
        visible: {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            transition: { duration, ease: [0.22, 1, 0.36, 1] },
        },
    } as Variants;

    return (
        <motion.span
            variants={container}
            initial="hidden"
            animate="visible"
            className={`inline-flex flex-wrap gap-[0.3em] ${className}`}
            style={{ display: 'inline-flex' }}
        >
            {words.map((w, i) => (
                <motion.span key={i} variants={word} style={{ display: 'inline-block' }}>
                    {w}
                </motion.span>
            ))}
        </motion.span>
    );
}

interface BlurTextBlockProps {
    children: string;
    className?: string;
    delay?: number;
}

export function BlurTextBlock({ children, className = '', delay = 0 }: BlurTextBlockProps) {
    return (
        <motion.div
            initial={{ opacity: 0, filter: 'blur(10px)', y: 10 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
