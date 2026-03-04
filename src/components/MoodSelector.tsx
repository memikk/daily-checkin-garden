import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export type MoodOption = 'exhausted' | 'anxious' | 'reluctant' | 'calm' | 'okay' | 'good' | 'energetic';

interface MoodSelectorProps {
    selectedMood: MoodOption | null;
    onSelect: (mood: MoodOption) => void;
}

const MOODS: {
    id: MoodOption;
    label_tr: string;
    label_en: string;
    icon: string;
    accent: string;
    glow: string;
    border: string;
    textColor: string;
}[] = [
    {
        id: 'exhausted',
        label_tr: 'Bitkin',
        label_en: 'Exhausted',
        icon: '😫',
        accent: 'rgba(100,116,139,0.14)',
        glow: '0 0 18px rgba(100,116,139,0.28), 0 4px 12px rgba(0,0,0,0.07)',
        border: 'rgba(100,116,139,0.42)',
        textColor: '#334155',
    },
    {
        id: 'anxious',
        label_tr: 'Endişeli',
        label_en: 'Anxious',
        icon: '😟',
        accent: 'rgba(249,115,22,0.11)',
        glow: '0 0 18px rgba(249,115,22,0.26), 0 4px 12px rgba(0,0,0,0.07)',
        border: 'rgba(249,115,22,0.42)',
        textColor: '#9a3412',
    },
    {
        id: 'reluctant',
        label_tr: 'İsteksiz',
        label_en: 'Reluctant',
        icon: '😔',
        accent: 'rgba(96,165,250,0.11)',
        glow: '0 0 18px rgba(96,165,250,0.26), 0 4px 12px rgba(0,0,0,0.07)',
        border: 'rgba(96,165,250,0.46)',
        textColor: '#1d4ed8',
    },
    {
        id: 'calm',
        label_tr: 'Sakin',
        label_en: 'Calm',
        icon: '😌',
        accent: 'rgba(20,184,166,0.11)',
        glow: '0 0 18px rgba(20,184,166,0.28), 0 4px 12px rgba(0,0,0,0.07)',
        border: 'rgba(20,184,166,0.46)',
        textColor: '#0f766e',
    },
    {
        id: 'okay',
        label_tr: 'İdare Eder',
        label_en: 'Okay',
        icon: '😐',
        accent: 'rgba(52,211,153,0.11)',
        glow: '0 0 18px rgba(52,211,153,0.26), 0 4px 12px rgba(0,0,0,0.07)',
        border: 'rgba(52,211,153,0.46)',
        textColor: '#047857',
    },
    {
        id: 'good',
        label_tr: 'İyi',
        label_en: 'Good',
        icon: '🙂',
        accent: 'rgba(56,189,248,0.11)',
        glow: '0 0 18px rgba(56,189,248,0.26), 0 4px 12px rgba(0,0,0,0.07)',
        border: 'rgba(56,189,248,0.46)',
        textColor: '#0369a1',
    },
    {
        id: 'energetic',
        label_tr: 'Enerjik',
        label_en: 'Energetic',
        icon: '🤩',
        accent: 'rgba(251,191,36,0.13)',
        glow: '0 0 18px rgba(251,191,36,0.32), 0 4px 12px rgba(0,0,0,0.07)',
        border: 'rgba(251,191,36,0.52)',
        textColor: '#92400e',
    },
];

export const MoodSelector: React.FC<MoodSelectorProps> = ({ selectedMood, onSelect }) => {
    const { language } = useLanguage();

    return (
        <div>
            {/* Row 1: first 4 moods */}
            <div className="grid grid-cols-4 gap-2 mb-2">
                {MOODS.slice(0, 4).map((mood) => {
                    const isSelected = selectedMood === mood.id;
                    const label = language === 'tr' ? mood.label_tr : mood.label_en;
                    return (
                        <MoodButton
                            key={mood.id}
                            mood={mood}
                            isSelected={isSelected}
                            label={label}
                            onSelect={onSelect}
                        />
                    );
                })}
            </div>
            {/* Row 2: last 3 moods — centered */}
            <div className="flex justify-center gap-2">
                {MOODS.slice(4).map((mood) => {
                    const isSelected = selectedMood === mood.id;
                    const label = language === 'tr' ? mood.label_tr : mood.label_en;
                    return (
                        <div key={mood.id} style={{ width: 'calc(25% - 6px)' }}>
                            <MoodButton
                                mood={mood}
                                isSelected={isSelected}
                                label={label}
                                onSelect={onSelect}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

interface MoodButtonProps {
    mood: (typeof MOODS)[number];
    isSelected: boolean;
    label: string;
    onSelect: (mood: MoodOption) => void;
}

function MoodButton({ mood, isSelected, label, onSelect }: MoodButtonProps) {
    return (
        <button
            onClick={() => onSelect(mood.id)}
            className="flex flex-col items-center gap-1.5 px-1 py-3 rounded-2xl transition-all duration-200 ease-out select-none w-full"
            style={{
                background: isSelected ? mood.accent : 'rgba(255,255,255,0.42)',
                border: `1.5px solid ${isSelected ? mood.border : 'rgba(255,255,255,0.52)'}`,
                boxShadow: isSelected ? mood.glow : '0 2px 8px rgba(0,0,0,0.04)',
                transform: isSelected ? 'scale(1.06) translateY(-3px)' : 'scale(1)',
                backdropFilter: 'blur(10px)',
            }}
        >
            <span
                className="text-[22px] leading-none block"
                style={{
                    filter: isSelected ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.15))' : 'none',
                    transform: isSelected ? 'scale(1.18)' : 'scale(1)',
                    transition: 'transform 0.2s ease',
                }}
            >
                {mood.icon}
            </span>
            <span
                className="leading-tight text-center w-full"
                style={{
                    fontSize: '10px',
                    color: isSelected ? mood.textColor : 'var(--text-tertiary)',
                    fontWeight: isSelected ? 600 : 400,
                    wordBreak: 'break-word',
                    hyphens: 'auto',
                    transition: 'color 0.2s ease',
                }}
            >
                {label}
            </span>
        </button>
    );
}
