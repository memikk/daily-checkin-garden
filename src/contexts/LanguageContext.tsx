import { createContext, useContext, useState, type ReactNode } from 'react';
import { type Language, getTranslations, type Translations } from '../services/i18n';

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'daily-checkin-language';

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguageState] = useState<Language>(() => {
        const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
        return (stored as Language) || 'en';
    });

    const setLanguage = (lang: Language) => {
        console.log('🌍 Language changing from', language, 'to', lang);
        setLanguageState(lang);
        localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
        console.log('✅ Language saved to localStorage:', lang);
    };

    const t = getTranslations(language);

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within LanguageProvider');
    }
    return context;
}

export function hasLanguagePreference(): boolean {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) !== null;
}
