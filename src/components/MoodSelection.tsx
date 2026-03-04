import { useLanguage } from '../contexts/LanguageContext';

type Mood = 'easy' | 'normal' | 'hard' | 'very-hard';

interface MoodSelectionProps {
    onMoodSelected: (mood: Mood) => void;
    onBack: () => void;
}

export function MoodSelection({ onMoodSelected, onBack }: MoodSelectionProps) {
    const { t } = useLanguage();

    return (
        <div className="space-y-12">
            <div className="space-y-4 max-w-sm mx-auto px-4">
                {[
                    { id: 'easy', label: t.moodSelection.easy, gradient: 'from-emerald-400/20 to-teal-400/10', border: 'border-emerald-200/30' },
                    { id: 'normal', label: t.moodSelection.normal, gradient: 'from-blue-400/20 to-indigo-400/10', border: 'border-blue-200/30' },
                    { id: 'hard', label: t.moodSelection.hard, gradient: 'from-amber-400/20 to-orange-400/10', border: 'border-amber-200/30' },
                    { id: 'very-hard', label: t.moodSelection.veryHard, gradient: 'from-rose-400/20 to-red-400/10', border: 'border-rose-200/30' }
                ].map((m) => (
                    <button
                        key={m.id}
                        onClick={() => onMoodSelected(m.id as Mood)}
                        className={`w-full px-8 py-5 group relative overflow-hidden transition-all duration-300 active:scale-[0.98] rounded-[24px]`}
                        style={{
                            background: 'rgba(255,255,255,0.75)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid rgba(255,255,255,0.6)',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.06)'
                        }}
                    >
                        {/* Dynamic tinted gradient overlay */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${m.gradient} opacity-50 group-hover:opacity-100 transition-opacity duration-500`} />
                        {/* Shimmer effect */}
                        <div className="absolute inset-0 translate-x-[-100%] group-hover:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

                        <span className="relative z-10 text-theme-secondary font-medium text-lg tracking-wide">
                            {m.label}
                        </span>

                        {/* Subtle highlight ring on hover */}
                        <div className={`absolute inset-0 rounded-[24px] border border-white/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
                    </button>
                ))}
            </div>

            <div className="text-center pt-4">
                <button
                    onClick={onBack}
                    className="text-theme-tertiary text-sm font-light transition-calm hover:text-theme-secondary"
                >
                    ← {t.calendar.backButton}
                </button>
            </div>
        </div>
    );
}
