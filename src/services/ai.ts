// AI Service with emotional intelligence
// Time-aware, restrained, silent

import type { Session } from './storage';

const QUIET_THOUGHTS = [
    "Not every day needs to be understood.",
    "It's okay if today stays unfinished.",
    "Some days just are.",
    "Rest is its own kind of answer.",
    "Tomorrow will be different, in its own way.",
    "The day is done. That's enough.",
    "Not everything needs to be carried into tomorrow.",
    "Some days end without answers.",
];

const RARE_SENTENCES = [
    "Not everything needs to be carried into tomorrow.",
    "Some days end without answers.",
    "Rest is also a form of understanding.",
    "The weight of a day doesn't always have a name.",
    "Sometimes the quiet is the answer.",
    "What stays with you will find its place.",
    "The day closes. That's all it needs to do.",
];

export interface AIResponseData {
    reflection: string;
    insight: string;
    question: string;
    isRare?: boolean; // Rare single-sentence response
}

export interface WeeklyReportData {
    overallPattern: string[];      // 2-3 bullet points about emotional/mental rhythm
    strengths: string[];           // 2-3 bullet points about what user did well
    unattended: string[];          // 1-2 bullet points about areas left unattended
    insight: string[];             // 1-2 bullet points connecting strengths and unattended
    guidance: string[];            // 1-2 bullet points with forward-looking advice
    correlations?: { word: string; mood: string; insight: string }[]; // AI text correlation analysis
    weekStart: string;             // YYYY-MM-DD
    weekEnd: string;               // YYYY-MM-DD
    totalDays: number;             // Number of days with entries
}

/**
 * Get current hour (0-23) for time-aware responses
 */
function getCurrentHour(): number {
    return new Date().getHours();
}

/**
 * Determine if this should be a rare response (1 in 7)
 */
function shouldUseRareSentence(): boolean {
    return Math.random() < 1 / 7;
}

/**
 * Get a rare sentence (never repeating the last one)
 */
let lastRareSentence = "";
function getRareSentence(): string {
    const available = RARE_SENTENCES.filter(s => s !== lastRareSentence);
    const sentence = available[Math.floor(Math.random() * available.length)];
    lastRareSentence = sentence;
    return sentence;
}

/**
 * Generate a calm thought for when user doesn't want to write
 */
export function getQuietThought(): string {
    const randomIndex = Math.floor(Math.random() * QUIET_THOUGHTS.length);
    return QUIET_THOUGHTS[randomIndex];
}

/**
 * Generate AI response based on user's writing
 * @param _userText - The user's writing (currently unused, for future use)
 * @param language - The user's selected language ('tr' or 'en')
 */
export async function generateAIResponse(_userText: string, language: 'tr' | 'en' = 'en'): Promise<AIResponseData> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const hour = getCurrentHour();

    // 1 in 7 chance of rare sentence (regardless of time)
    if (shouldUseRareSentence()) {
        return {
            reflection: getRareSentence(),
            insight: "",
            question: "",
            isRare: true
        };
    }

    // Time-aware responses
    // 20:00–22:00: Calm, reflective, slightly more expressive
    if (hour >= 20 && hour < 22) {
        if (language === 'tr') {
            return {
                reflection: "Bugün beklenenden daha fazlasını taşıdı gibi görünüyor. Bazen bir günün ağırlığı olanlardan değil, hissettirdiklerinden gelir.",
                insight: "Aklımızda kalanlar genellikle planlamadığımız anlardır.",
                question: "Bugünün hangi kısmı şu an sana en gerçek geliyor?"
            };
        }
        return {
            reflection: "It sounds like today held more than you expected. Sometimes the weight of a day isn't in what happened, but in how it made you feel.",
            insight: "The moments that linger are often the ones we didn't plan for.",
            question: "What part of today feels most true to you right now?"
        };
    }

    // 22:00–00:00: Shorter, softer, less interpretation
    if (hour >= 22 || hour < 0) {
        if (language === 'tr') {
            return {
                reflection: "Bugün kendine özgü bir şekle sahipti. Bazı günler böyledir.",
                insight: "Seninle kalanlar yerini bulacaktır.",
                question: "Şu an içinde en sessiz olan ne?"
            };
        }
        return {
            reflection: "Today had its own shape. Some days are like that.",
            insight: "What stays with you will find its place.",
            question: "What feels most quiet in you right now?"
        };
    }

    // 00:00–03:00: Extremely minimal, almost poetic
    if (hour >= 0 && hour < 3) {
        if (language === 'tr') {
            return {
                reflection: "Gün kapanıyor.",
                insight: "Dinlenmek de bir tür cevaptır.",
                question: ""
            };
        }
        return {
            reflection: "The day closes.",
            insight: "Rest is its own kind of answer.",
            question: ""
        };
    }

    // Default (shouldn't happen in night-time app, but safe fallback)
    if (language === 'tr') {
        return {
            reflection: "Paylaştığın için teşekkürler.",
            insight: "Bazı şeyler sadece yazılmaya ihtiyaç duyar.",
            question: ""
        };
    }
    return {
        reflection: "Thank you for sharing.",
        insight: "Some things just need to be written.",
        question: ""
    };
}

type Mood = 'easy' | 'normal' | 'hard' | 'very-hard';

/**
 * Generate mood-based AI response
 */
export async function generateMoodResponse(mood: Mood): Promise<AIResponseData> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    const hour = getCurrentHour();

    // 1 in 7 chance of rare sentence
    if (shouldUseRareSentence()) {
        return {
            reflection: getRareSentence(),
            insight: "",
            question: "",
            isRare: true
        };
    }

    // Time-aware mood responses
    if (hour >= 20 && hour < 22) {
        const responses: Record<Mood, AIResponseData> = {
            'easy': {
                reflection: "A lighter day. Those are worth noticing.",
                insight: "Ease doesn't always announce itself.",
                question: ""
            },
            'normal': {
                reflection: "An ordinary day. Sometimes that's exactly what's needed.",
                insight: "The unremarkable days hold their own kind of value.",
                question: ""
            },
            'hard': {
                reflection: "Today asked a lot of you.",
                insight: "Hard days don't need to be fixed, just acknowledged.",
                question: ""
            },
            'very-hard': {
                reflection: "You made it through a difficult day.",
                insight: "Sometimes endurance is enough.",
                question: ""
            }
        };
        return responses[mood];
    }

    // Late night (22:00–03:00): Shorter, gentler
    const lateNightResponses: Record<Mood, AIResponseData> = {
        'easy': {
            reflection: "A good day.",
            insight: "Rest well.",
            question: ""
        },
        'normal': {
            reflection: "The day is done.",
            insight: "That's enough.",
            question: ""
        },
        'hard': {
            reflection: "It was a hard day.",
            insight: "Tomorrow will be different.",
            question: ""
        },
        'very-hard': {
            reflection: "You're here. That matters.",
            insight: "Rest now.",
            question: ""
        }
    };
    return lateNightResponses[mood];
}

/**
 * Generate weekly report based on week's sessions
 * Calls the real Gemini backend for personalized analysis.
 */
export async function generateWeeklyReport(sessions: Session[], language: 'tr' | 'en' = 'en'): Promise<WeeklyReportData> {

    // Calculate week boundaries
    const dates = sessions.map(s => s.date).sort();
    const weekStart = dates[0];
    const weekEnd = dates[dates.length - 1];
    const totalDays = sessions.length;

    // Build entries payload for backend
    const entries = sessions.map(s => ({
        date: s.date,
        content: s.writingText || '',
        mood: s.mood || ''
    }));

    try {
        console.log('🚀 [Frontend] Calling /api/ai/weekly-report...');
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000); // Extended to 60s for full thinking budget

        const API_URL = import.meta.env.PROD ? 'https://auracale-app.onrender.com/api' : 'http://localhost:3001/api';
        const response = await fetch(`${API_URL}/ai/weekly-report`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ entries, language }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            const errBody = await response.json().catch(() => ({}));
            throw new Error(`HTTP ${response.status}: ${errBody.message || errBody.error || response.statusText}`);
        }

        const data = await response.json();

        // Validate structure
        const required = ['overallPattern', 'strengths', 'unattended', 'insight', 'guidance'] as const;
        for (const field of required) {
            if (!data[field] || !Array.isArray(data[field])) {
                throw new Error(`Invalid response: missing field '${field}'`);
            }
        }

        console.log('✅ Weekly report received from backend');
        return { ...data, weekStart, weekEnd, totalDays };

    } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        console.error('❌ [Frontend] Weekly report failed:', msg);
        throw new Error(msg);
    }
}

/**
 * Call backend API to generate AI reflection from calendar entries
 */
export async function generateReflection(entries: { date: string; content: string }[], language: 'tr' | 'en' = 'en'): Promise<string> {
    console.log('🚀 [Frontend] Calling backend API for reflection...');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000); // Extended to 45s for full thinking budget

    const API_URL = import.meta.env.PROD ? 'https://auracale-app.onrender.com/api' : 'http://localhost:3001/api';
    const response = await fetch(`${API_URL}/ai/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries, language }),
        signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(`HTTP ${response.status}: ${errBody.message || errBody.error || response.statusText}`);
    }

    const data = await response.json();
    if (!data.reflection) {
        throw new Error('No reflection text in API response');
    }

    console.log('✅ [Frontend] Reflection received');
    return data.reflection;
}
