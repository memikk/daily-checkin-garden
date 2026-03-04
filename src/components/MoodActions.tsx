import { useLanguage } from '../contexts/LanguageContext';

type Mood = 'easy' | 'normal' | 'hard' | 'very-hard';

interface MoodActionsProps {
    mood: Mood;
    onClose: () => void;
}

export function MoodActions({ onClose }: MoodActionsProps) {
    const { t } = useLanguage();

    return (
        <div className="space-y-12 fade-in">
            {/* Gentle acknowledgment message */}
            <div className="text-center py-8 space-y-4">
                <p className="text-theme-secondary font-light text-lg leading-relaxed">
                    {t.moodActions.noted}
                </p>
                <p className="text-theme-tertiary font-light text-base">
                    {t.moodActions.subtitle}
                </p>
            </div>

            {/* Soft close action - matches theme */}
            <div className="text-center">
                <button
                    onClick={onClose}
                    className="px-10 py-4 text-theme-tertiary text-sm font-light transition-calm hover:text-theme-secondary hover:scale-105 active:scale-95 rounded-full"
                >
                    {t.aiResponse.continue}
                </button>
            </div>
        </div>
    );
}
