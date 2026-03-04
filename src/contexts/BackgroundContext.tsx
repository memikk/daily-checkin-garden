import { createContext, useContext, useState, type ReactNode } from 'react';

export type BackgroundStyle = 'plain' | 'gradient' | 'midnight' | 'sunset' | 'forest' | 'ocean';

interface BackgroundContextType {
    backgroundStyle: BackgroundStyle;
    setBackgroundStyle: (style: BackgroundStyle) => void;
}

const BackgroundContext = createContext<BackgroundContextType | undefined>(undefined);

const BACKGROUND_STORAGE_KEY = 'daily-checkin-background';

export function BackgroundProvider({ children }: { children: ReactNode }) {
    const [backgroundStyle, setBackgroundStyleState] = useState<BackgroundStyle>(() => {
        const stored = localStorage.getItem(BACKGROUND_STORAGE_KEY);
        return (stored as BackgroundStyle) || 'plain';
    });

    const setBackgroundStyle = (style: BackgroundStyle) => {
        setBackgroundStyleState(style);
        localStorage.setItem(BACKGROUND_STORAGE_KEY, style);
    };

    return (
        <BackgroundContext.Provider value={{ backgroundStyle, setBackgroundStyle }}>
            {children}
        </BackgroundContext.Provider>
    );
}

export function useBackground() {
    const context = useContext(BackgroundContext);
    if (!context) {
        throw new Error('useBackground must be used within BackgroundProvider');
    }
    return context;
}
