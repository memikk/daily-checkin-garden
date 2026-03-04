import { useState } from 'react';
import type { Session } from '../services/storage';
import { useLanguage } from '../contexts/LanguageContext';

interface DayDetailProps {
    session: Session;
    onBack: () => void;
}

export function DayDetail({ session, onBack }: DayDetailProps) {
    const { t, language } = useLanguage();
    const [showPerspective, setShowPerspective] = useState(false);

    const date = new Date(session.date);
    const formattedDate = date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });

    const getMoodLabel = (mood: string) => {
        const keys = mood as keyof typeof t.moodSelection;
        return t.moodSelection[keys] || mood;
    };

    return (
        <div className="space-y-8 slide-in">
            <button
                onClick={onBack}
                className="text-theme-tertiary text-base font-light hover:text-theme-secondary transition-calm active:scale-95"
            >
                ← {t.dayDetail.backButton}
            </button>

            <div className="space-y-6">
                <p className="text-theme-tertiary text-sm font-light">
                    {formattedDate}
                </p>

                {/* Show AI perspective button if exists */}
                {session.aiPerspective && !showPerspective && (
                    <button
                        onClick={() => setShowPerspective(true)}
                        className="w-full px-8 py-5 glass touch-feedback transition-calm text-theme-secondary font-light text-base rounded-3xl flex items-center justify-center gap-2"
                    >
                        <span>✨</span>
                        <span>{t.dayDetail.viewPerspective}</span>
                    </button>
                )}

                {/* Show AI perspective when button clicked */}
                {session.aiPerspective && showPerspective && (
                    <div className="space-y-4">
                        <div className="notebook-paper px-8 py-10 fade-in">
                            <p className="text-stone-700 text-lg leading-loose font-light">
                                {session.aiPerspective}
                            </p>
                            <p className="text-stone-400 text-xs mt-6 font-light italic">
                                {t.dayDetail.aiPerspectiveLabel}
                            </p>
                        </div>
                        <button
                            onClick={() => setShowPerspective(false)}
                            className="text-theme-tertiary text-sm font-light hover:text-theme-secondary transition-calm mx-auto block"
                        >
                            {t.dayDetail.hidePerspective}
                        </button>
                    </div>
                )}

                {/* Show writing content */}
                {session.hasWriting && session.writingText && (
                    <div className="glass p-8 rounded-3xl">
                        <p className="text-theme-primary leading-relaxed font-light text-base">
                            {session.writingText}
                        </p>
                    </div>
                )}

                {/* Show mood if no writing */}
                {session.hasMood && session.mood && !session.hasWriting && (
                    <div className="glass p-8 rounded-3xl">
                        <p className="text-theme-secondary font-light text-base">
                            {getMoodLabel(session.mood)}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
