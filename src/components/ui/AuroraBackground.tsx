import { useRef, useEffect } from 'react';

interface AuroraBackgroundProps {
    className?: string;
    intensity?: 'low' | 'medium' | 'high';
    colors?: [string, string, string];
}

export function AuroraBackground({
    className = '',
    intensity = 'medium',
    colors = ['rgba(124,58,237,0.45)', 'rgba(14,165,233,0.35)', 'rgba(20,184,166,0.3)'],
}: AuroraBackgroundProps) {
    const intensityMap = { low: 0.5, medium: 1, high: 1.5 };
    const scale = intensityMap[intensity];

    return (
        <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} style={{ zIndex: 0 }}>
            {/* Base dark layer */}
            <div className="absolute inset-0" style={{
                background: 'radial-gradient(ellipse at center, rgba(17,14,42,0.3) 0%, transparent 70%)',
            }} />

            {/* Aurora blob 1 - violet */}
            <div
                className="absolute rounded-full"
                style={{
                    width: `${60 * scale}%`,
                    height: `${50 * scale}%`,
                    top: '-10%',
                    left: '-10%',
                    background: `radial-gradient(ellipse, ${colors[0]} 0%, transparent 70%)`,
                    filter: 'blur(40px)',
                    animation: 'aurora-drift 18s ease-in-out infinite',
                    animationDelay: '0s',
                }}
            />
            {/* Aurora blob 2 - cyan */}
            <div
                className="absolute rounded-full"
                style={{
                    width: `${55 * scale}%`,
                    height: `${45 * scale}%`,
                    bottom: '-5%',
                    right: '-5%',
                    background: `radial-gradient(ellipse, ${colors[1]} 0%, transparent 70%)`,
                    filter: 'blur(50px)',
                    animation: 'aurora-drift 22s ease-in-out infinite',
                    animationDelay: '-7s',
                }}
            />
            {/* Aurora blob 3 - teal */}
            <div
                className="absolute rounded-full"
                style={{
                    width: `${45 * scale}%`,
                    height: `${40 * scale}%`,
                    top: '40%',
                    left: '30%',
                    background: `radial-gradient(ellipse, ${colors[2]} 0%, transparent 70%)`,
                    filter: 'blur(60px)',
                    animation: 'aurora-pulse 14s ease-in-out infinite',
                    animationDelay: '-3s',
                }}
            />
            {/* Stars/noise overlay */}
            <div className="absolute inset-0" style={{
                backgroundImage: `radial-gradient(1px 1px at 15% 25%, rgba(255,255,255,0.35) 0%, transparent 0%),
                                  radial-gradient(1px 1px at 70% 15%, rgba(255,255,255,0.25) 0%, transparent 0%),
                                  radial-gradient(1px 1px at 85% 60%, rgba(255,255,255,0.3) 0%, transparent 0%),
                                  radial-gradient(1px 1px at 35% 80%, rgba(255,255,255,0.2) 0%, transparent 0%),
                                  radial-gradient(1px 1px at 55% 45%, rgba(255,255,255,0.25) 0%, transparent 0%)`,
            }} />
        </div>
    );
}

interface AuroraFullScreenProps {
    children?: React.ReactNode;
    className?: string;
}

export function AuroraFullScreen({ children, className = '' }: AuroraFullScreenProps) {
    return (
        <div className={`relative min-h-screen overflow-hidden ${className}`}>
            <AuroraBackground intensity="high" />
            <div className="relative z-10">{children}</div>
        </div>
    );
}
