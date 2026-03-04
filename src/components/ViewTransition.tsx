import type { ReactNode } from "react";

interface ViewTransitionProps {
    children: ReactNode;
    className?: string;
}

/**
 * Wrapper component for gentle view transitions
 * Respects prefers-reduced-motion automatically via CSS
 */
export function ViewTransition({ children, className = "" }: ViewTransitionProps) {
    return (
        <div className={`transition-calm ${className}`}>
            {children}
        </div>
    );
}
