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
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        const API_URL = import.meta.env.PROD ? 'https://auracale-app.onrender.com/api' : 'http://localhost:3001/api';
        const response = await fetch(`${API_URL}/ai/weekly-report`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ entries, language }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`Backend returned ${response.status}`);
        }

        const data = await response.json();

        // Validate structure
        const required = ['overallPattern', 'strengths', 'unattended', 'insight', 'guidance'] as const;
        for (const field of required) {
            if (!data[field] || !Array.isArray(data[field])) {
                throw new Error(`Missing field: ${field}`);
            }
        }

        console.log('✅ Weekly report received from backend');
        return { ...data, weekStart, weekEnd, totalDays };

    } catch (error) {
        console.warn('⚠️ Weekly report backend failed, using data-aware fallback:', error);

        const hasDifficultDays = sessions.some(s => ['very-hard', 'hard', 'exhausted', 'anxious'].includes(s.mood || ''));
        const hasGoodDays = sessions.some(s => ['good', 'energetic', 'calm', 'okay', 'easy'].includes(s.mood || ''));
        const hasWriting = sessions.some(s => s.hasWriting);

        if (language === 'tr') {
            return {
                overallPattern: [
                    `Bu hafta ${totalDays} gün kayıt tutuldu.`,
                    hasWriting ? 'Yazma eylemine yer verildi.' : 'Bu hafta çoğunlukla ruh hali seçimleriyle geçti.',
                    hasDifficultDays && hasGoodDays ? 'Hem zorlu hem de hafif anlar iç içe geçti.' : hasDifficultDays ? 'Ağırlıklı olarak yoğun bir hafta geçirildi.' : 'Genel olarak dengeli bir hafta geçirildi.'
                ],
                strengths: [
                    'Bu hafta kaydettiklerin, kendine zaman ayırdığının göstergesi.',
                    'Düzenli kayıt tutmak, öz farkındalık için güçlü bir temel oluşturuyor.'
                ],
                unattended: ['Bazı duygular yazıya dökülmemiş olabilir.'],
                insight: ['Devam eden kayıtlar, ileride dönüp bakıldığında anlam kazanır.'],
                guidance: ['Gelecek hafta, bir günün hangi anının sende en çok iz bıraktığını not etmeyi deneyebilirsin.'],
                correlations: [],
                weekStart, weekEnd, totalDays
            };
        }

        return {
            overallPattern: [
                `You logged ${totalDays} day${totalDays !== 1 ? 's' : ''} this week.`,
                hasWriting ? 'Writing was part of your week.' : 'Most entries were mood check-ins this week.',
                hasDifficultDays && hasGoodDays ? 'Both heavier and lighter moments were present.' : hasDifficultDays ? 'It was a mostly intense week.' : 'Overall a balanced week.'
            ],
            strengths: [
                'Your entries this week show you made space for self-reflection.',
                'Consistent logging is a strong foundation for self-awareness.'
            ],
            unattended: ['Some emotions may have stayed unwritten this week.'],
            insight: ['What you\'ve recorded holds more meaning than it may seem in the moment.'],
            guidance: ['Next week, try noting which specific moment stayed with you the longest.'],
            correlations: [],
            weekStart, weekEnd, totalDays
        };
    }
}

/**
 * Call backend API to generate AI reflection from calendar entries
 */
const FALLBACK_REFLECTIONS = {
    tr: [
        "Bugün paylaştıkların, yüzeyde sakin görünse de altında derin bir akıntı taşıyor. Bazen hayatın hızı içinde kendi sesimizi duymakta zorlanabiliriz, ancak senin yazdıklarında kendine dönme ve anı yakalama çabası hissediliyor. Bu farkındalık anları, ileride dönüp baktığında sana yol gösterecek en değerli işaretler olacak. Kendine bu alanı tanıdığın için teşekkürler.",
        "Yazdıklarında dikkat çeken bir dürüstlük ve açıklık var. Zorlukların içinden geçerken bile bir anlam arayışı içindesin ve bu, sahip olduğun içsel gücün bir yansıması. Belki bugün her şey çözülmedi ama duygularını kağıda dökmek, zihnindeki düğümleri gevşetmek için atılmış en büyük adım. Bu sürece güven.",
        "Bugünün getirdiği duygular, geçici olsalar da sana dair kalıcı şeyler söylüyor. İfade ettiklerinde, hem bir kabulleniş hem de daha iyisi için bir umut var. Bu dengeyi korumak her zaman kolay değildir, ancak sen bunu başarıyorsun. Kendine şefkat göstermeyi unutma; bazen sadece 'buradayım' demek bile yeterlidir.",
        "Satır aralarında, söylenenden fazlası var. Sanki bir yükü omuzlarından bırakıp, daha hafif bir adımla yarına hazırlanıyorsun. Bu yazma eylemi, sadece bir kayıt tutmak değil, aynı zamanda kendini onarmak için kullandığın güçlü bir araç. Bugün kendine yaptığın bu iyilik, zihinsel berraklığın için çok kıymetli."
    ],
    en: [
        "What you've shared today, while seemingly calm on the surface, carries a deep undercurrent. Sometimes in the speed of life, we struggle to hear our own voice, but your writing shows an effort to return to yourself and capture the moment. These moments of awareness will be the most valuable signs guiding you when you look back. Thank you for giving yourself this space.",
        "There is a striking honesty and openness in your writing. Even while moving through difficulties, you are in search of meaning, and this is a reflection of your inner strength. Perhaps everything wasn't resolved today, but pouring your emotions onto paper is the biggest step towards loosening the knots in your mind. Trust this process.",
        "The emotions today brought, while temporary, say lasting things about you. In what you've expressed, there is both acceptance and hope for something better. Maintaining this balance isn't always easy, but you are managing it. Don't forget to show yourself compassion; sometimes just saying 'I am here' is enough.",
        "Between the lines, there is more than what is said. It's as if you are laying down a burden from your shoulders and preparing for tomorrow with a lighter step. This act of writing is not just keeping a record, but a powerful tool you use to heal yourself. This kindness you did for yourself today is precious for your mental clarity."
    ]
};

export async function generateReflection(entries: { date: string; content: string }[], language: 'tr' | 'en' = 'en'): Promise<string> {
    try {
        console.log('🚀 [Frontend] Calling backend API for reflection...');
        // Try to fetch from backend
        // Set a timeout to avoid long waits
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

        const API_URL = import.meta.env.PROD ? 'https://auracale-app.onrender.com/api' : 'http://localhost:3001/api';
        const response = await fetch(`${API_URL}/ai/report`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ entries, language }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`Backend returned error status: ${response.status}`);
        }

        const data = await response.json();
        if (!data.reflection) {
            throw new Error('No reflection text in API response');
        }

        return data.reflection;

    } catch (error) {
        console.warn('⚠️ [Frontend] Backend unavailable or failed, using fallback reflection:', error);

        // Use fallback
        const reflections = FALLBACK_REFLECTIONS[language] || FALLBACK_REFLECTIONS.en;
        const randomReflection = reflections[Math.floor(Math.random() * reflections.length)];

        // Simulate a small delay for better UX
        await new Promise(resolve => setTimeout(resolve, 1500));

        return randomReflection;
    }
}
