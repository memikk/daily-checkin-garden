import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export type FontFamily = 'sans' | 'serif' | 'mono';

interface ThemeContextType {
    isDarkMode: boolean;
    setIsDarkMode: (dark: boolean) => void;
    fontSize: 'small' | 'normal' | 'large';
    setFontSize: (size: 'small' | 'normal' | 'large') => void;
    fontFamily: FontFamily;
    setFontFamily: (font: FontFamily) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const DARK_MODE_KEY = 'daily-checkin-dark';
const FONT_SIZE_KEY = 'daily-checkin-fontsize';
const FONT_FAMILY_KEY = 'daily-checkin-fontfamily';

const FONT_SIZE_MAP = {
    small: '14px',
    normal: '16px',
    large: '18px',
};

const FONT_FAMILY_MAP = {
    sans: "'Inter', -apple-system, sans-serif",
    serif: "'Merriweather', 'Georgia', serif",
    mono: "'JetBrains Mono', 'Courier New', monospace",
};

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [isDarkMode, setIsDarkModeState] = useState<boolean>(() => {
        return localStorage.getItem(DARK_MODE_KEY) === 'true';
    });

    const [fontSize, setFontSizeState] = useState<'small' | 'normal' | 'large'>(() => {
        const stored = localStorage.getItem(FONT_SIZE_KEY);
        return (stored as 'small' | 'normal' | 'large') || 'normal';
    });

    const [fontFamily, setFontFamilyState] = useState<FontFamily>(() => {
        const stored = localStorage.getItem(FONT_FAMILY_KEY);
        return (stored as FontFamily) || 'sans';
    });

    useEffect(() => {
        if (isDarkMode) {
            document.body.classList.add('dark');
        } else {
            document.body.classList.remove('dark');
        }
    }, [isDarkMode]);

    useEffect(() => {
        document.documentElement.style.setProperty('--base-font-size', FONT_SIZE_MAP[fontSize]);
        document.body.style.fontSize = FONT_SIZE_MAP[fontSize];
    }, [fontSize]);

    useEffect(() => {
        document.documentElement.style.setProperty('--font-display', FONT_FAMILY_MAP[fontFamily]);
        // Also overwrite standard Tailwind sans to affect the whole document consistently
        document.documentElement.style.fontFamily = FONT_FAMILY_MAP[fontFamily];
    }, [fontFamily]);

    const setIsDarkMode = (dark: boolean) => {
        setIsDarkModeState(dark);
        localStorage.setItem(DARK_MODE_KEY, String(dark));
    };

    const setFontSize = (size: 'small' | 'normal' | 'large') => {
        setFontSizeState(size);
        localStorage.setItem(FONT_SIZE_KEY, size);
    };

    const setFontFamily = (font: FontFamily) => {
        setFontFamilyState(font);
        localStorage.setItem(FONT_FAMILY_KEY, font);
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, setIsDarkMode, fontSize, setFontSize, fontFamily, setFontFamily }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
}

