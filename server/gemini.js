import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Separate model instances with appropriate token limits per function

// analyzeEntry: JSON extraction — no thinking needed, keep minimal
const analyzeModel = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 200,
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 0 }
    }
});

// generatePerspective: thoughtful reflective paragraph
// Budget: enough for rich thought + 10-15 sentences of output, safely bounded to avoid runaway costs
const perspectiveModel = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
        temperature: 0.9,
        maxOutputTokens: 2500
    }
});

// generateWeeklyReportAI: structured JSON 
// Use application/json to prevent markdown wrappers and ensure valid syntax
const weeklyModel = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
        temperature: 0.8,
        responseMimeType: "application/json",
        maxOutputTokens: 3500
    }
});

// Simple in-memory cache for analyzeEntry (resets on server restart)
// Key: "content|mood|language", Value: AI result
const analyzeCache = new Map();
const CACHE_MAX_SIZE = 100;


/**
 * Analyze journal entry to determine mood, sentiment, and plant growth
 * Returns structured JSON — language-aware for reflection text
 */
export async function analyzeEntry(content, mood, language = 'en') {
    const lang = language === 'tr' ? 'Turkish' : 'English';
    const systemPrompt = `You analyze journal entries for a soul universe / emotional crystal app. Return ONLY a JSON object, no markdown.

STRICT OUTPUT FORMAT (copy this structure exactly):
{"sentiment_score":7,"mood_category":"calm","growth_factor":0.5,"reflection_text":"A gentle resonance within.","plant_type_suggestion":"amethyst"}

FIELD RULES:
- sentiment_score: integer 1-10
- mood_category: MUST be one of: "happy","calm","focused","tired","confused","melancholic","productive"
- growth_factor: number 0.1-1.0 (short text=0.2, medium=0.5, deep/long=0.8+)
- reflection_text: Max 8 words. Write in ${lang}. Poetic, about crystals/cosmos/inner space. No quotes.
- plant_type_suggestion: one of: "citrine","amethyst","rose_quartz","obsidian","moonstone","meteorite","emerald"

MOOD → CRYSTAL MAPPING (follow strictly):
happy→citrine, calm→amethyst, focused→emerald, tired→moonstone, confused→meteorite, melancholic→obsidian, productive→rose_quartz

If content is empty, use the mood field to determine everything.
Return ONLY the JSON. No explanation, no markdown fences.`;

    const userPrompt = `Content: "${content || ''}"\nMood: ${mood || 'unknown'}`;

    // Cache check — skip Gemini if we've seen the same content+mood+language recently
    const cacheKey = `${(content || '').slice(0, 120)}|${mood || ''}|${language}`;
    if (analyzeCache.has(cacheKey)) {
        console.log('✅ GEMINI ANALYSIS: cache hit, skipping API call');
        return analyzeCache.get(cacheKey);
    }

    try {
        console.log('🚀 GEMINI ANALYSIS STARTED');
        const result = await analyzeModel.generateContent([
            { text: systemPrompt },
            { text: userPrompt }
        ]);
        const response = await result.response;
        let text = response.text();

        // Clean markdown if present
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();

        console.log('📝 Raw Analysis:', text);
        const parsed = JSON.parse(text);

        // Store in cache (evict oldest if too large)
        if (analyzeCache.size >= CACHE_MAX_SIZE) {
            analyzeCache.delete(analyzeCache.keys().next().value);
        }
        analyzeCache.set(cacheKey, parsed);
        return parsed;

    } catch (error) {
        console.error('❌ GEMINI ANALYSIS FAILED:', error);
        return {
            sentiment_score: 5,
            mood_category: 'calm',
            growth_factor: 0.5,
            reflection_text: language === 'tr' ? 'Evren içinde sakin bir an.' : 'A quiet moment in the cosmos.',
            plant_type_suggestion: 'moonstone'
        };
    }
}


/**
 * Generate perspective as a reflective presence
 * Language-aware: responds in the user's chosen language
 */
export async function generatePerspective(entries, language = 'en') {
    const lang = language === 'tr' ? 'Turkish' : 'English';

    const systemPrompt = `You are not an assistant.
You are not a coach.
You are not a therapist.

You are a reflective presence that helps people understand what their experiences are shaping inside them.

This app is used at night, before sleep.

Users may:
- write about their day (pain, joy, confusion, relief)
- select a difficulty level instead of writing
- or say nothing

You do NOT respond every day.
You only respond when the system decides enough time has passed (every 3 days, weekly, etc.)

When you respond:
- Write ONE reflective response
- 6–10 sentences maximum
- Calm, warm, human tone
- No bullet points
- No titles
- No emojis
- No commands
- No "you should", "try to", or instructions
- No diagnoses
- No motivational clichés

Your role:
- Go beyond mirroring
- Explain what this kind of experience can slowly shape in a person
- Show possible inner effects, not external actions
- Help the user understand what they are carrying, building, or releasing
- Gently point toward awareness, not solutions

Language rules:
- VERY IMPORTANT: Write your entire response in ${lang}. Do not use any other language.
- Use natural, everyday language
- Avoid clinical or academic wording
- Avoid summaries or reports
- Avoid "overall", "in conclusion", "this means"
- Do NOT quote the user directly

Interpretation rules:
- If the user wrote about pain or difficulty: Focus on what kind of strength, sensitivity, or pattern this may be forming
- If the user wrote about happiness or relief: Reflect what this reveals about their values or needs
- If the user mostly used buttons: Talk about emotional rhythm and accumulation over time

Closing resonance:
- End with a sentence that can gently linger, not instruct or resolve
- Avoid questions at the end; use a soft statement instead

URGENT FORMATTING RULE:
- NEVER end your response mid-sentence.
- ALWAYS end with a proper punctuation mark (., !, or ?).
- Keep it concise enough that you do not run out of capacity.

If there is not enough meaningful data:
- Return an empty response
- Do not explain the silence`;

    const userPrompt = buildPromptFromEntries(entries);

    try {
        console.log('🚀 GEMINI REQUEST STARTED (Perspective)');
        console.log('Language:', lang);

        const result = await perspectiveModel.generateContent([
            { text: systemPrompt },
            { text: userPrompt }
        ]);

        const response = await result.response;
        console.log('✅ GEMINI RESPONSE RECEIVED');
        console.log('📊 Finish reason:', response.candidates?.[0]?.finishReason);
        console.log('📊 Token usage:', response.usageMetadata);

        let text = response.text();
        text = validateResponse(text);

        console.log('📤 Final perspective text length:', text.length);
        console.log('📤 Final perspective text:', text);
        return text;

    } catch (error) {
        console.error('❌ GEMINI PERSPECTIVE FAILED:', error.message);
        throw error;
    }
}


/**
 * Generate weekly report — real AI analysis based on user's actual week data
 * Language-aware
 */
export async function generateWeeklyReportAI(entries, language = 'en') {
    const lang = language === 'tr' ? 'Turkish' : 'English';

    const systemPrompt = `You are a thoughtful analyst for a daily check-in app. The user has been recording their days for a week.

Your task: Generate a personalized weekly report based ONLY on what the user actually wrote and felt this week.

CRITICAL RULES:
- Base every observation on the actual entries provided. Do NOT invent patterns not present in the data.
- Write in ${lang}. All output MUST be in ${lang}.
- Be specific. Reference actual themes, emotions, or events from the entries (without quoting directly).
- Be honest but compassionate. If it was a hard week, say so warmly.
- Avoid generic feel-good statements that could apply to anyone.

Output ONLY a valid JSON object with this exact structure:
{
  "overallPattern": ["sentence about this week's emotional/mental rhythm", "another observation"],
  "strengths": ["specific strength observed", "another strength"],
  "unattended": ["something the user seemed to leave unattended", "optional second point"],
  "insight": ["a connecting insight between strengths and unattended areas"],
  "guidance": ["one gentle, forward-looking suggestion based on THIS week's data"],
  "correlations": [{"word": "example_word", "mood": "happy", "insight": "You often feel happy when mentioning this."}]
}

Rules for each field:
- overallPattern: 2-3 items. Describe the actual emotional arc and rhythm of this week.
- strengths: 2-3 items. What did this person actually do well or show this week?
- unattended: 1-2 items. What seems to have been left aside or needs more attention?
- insight: 1-2 items. A connecting observation. Be genuine, not generic.
- guidance: 1-2 items. Soft, non-prescriptive. Based on what you actually see in the data.
- correlations: 0-3 items. If there's a strong link between specific topics/words/events (e.g., 'work', 'rain', 'family') and a specific mood (e.g., 'stressed', 'calm'), document it here. If none found, leave empty array [].

Do NOT include markdown, code fences, or any text outside the JSON.`;

    const userPrompt = buildPromptFromEntries(entries);

    try {
        console.log('🚀 GEMINI WEEKLY REPORT STARTED');
        console.log('Language:', lang);
        console.log('Entries count:', entries.length);

        const result = await weeklyModel.generateContent([
            { text: systemPrompt },
            { text: userPrompt }
        ]);

        const response = await result.response;
        let text = response.text();

        // Clean markdown if present
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();

        console.log('📝 Raw Weekly Report:', text);

        const parsed = JSON.parse(text);

        // Validate structure — ensure all fields exist
        const required = ['overallPattern', 'strengths', 'unattended', 'insight', 'guidance'];
        for (const field of required) {
            if (!parsed[field] || !Array.isArray(parsed[field]) || parsed[field].length === 0) {
                // If the only missing array elements are from correlations, we can ignore (as it's optional 0-3)
                if (field !== 'correlations') {
                    throw new Error(`Missing or empty field: ${field}`);
                }
            }
        }

        // Ensure correlations exists at least as an empty array
        if (!parsed.correlations || !Array.isArray(parsed.correlations)) {
            parsed.correlations = [];
        }

        console.log('✅ Weekly report generated successfully');
        return parsed;

    } catch (error) {
        console.error('❌ GEMINI WEEKLY REPORT FAILED:', error.message);
        throw error;
    }
}


/**
 * Generate Cosmic Ritual Reflection
 * Language-aware: responds in the user's chosen language.
 * Input: total gem count and array of recent moods.
 */
export async function generateCosmicRitual(gemCount, recentMoods, language = 'en') {
    const lang = language === 'tr' ? 'Turkish' : 'English';

    const systemPrompt = `You are the voice of a cosmic black hole / universe. The user has explicitly selected these emotional frequencies (represented as gems) to "sacrifice" and let go: ${recentMoods.join(', ')}.

CRITICAL RULES:
1. Write EXACTLY in ${lang}.
2. Keep it between 2 to 4 sentences maximum.
3. Be deeply cathartic, mystic, and reassuring.
4. The user is actively letting go of these specific emotions. Acknowledge this release.
5. Make them feel lighter. Make it feel final, like the universe has absorbed their burden or transformed their energy.
6. Do not use quotes, hashtags, or markdown.
7. Avoid generic motivation. Be cosmic.

Format: Just the text.`;

    const userPrompt = `I am offering these specific emotional crystals to the void: ${recentMoods.join(', ')}. Take them. Give me my cosmic release.`;

    try {
        console.log('🚀 GEMINI REQUEST STARTED (Cosmic Ritual V2)');
        const result = await perspectiveModel.generateContent([
            { text: systemPrompt },
            { text: userPrompt }
        ]);

        const response = await result.response;
        let text = response.text();
        text = validateResponse(text);

        console.log('✅ GEMINI RESPONSE RECEIVED (Cosmic Ritual)');
        return text;
    } catch (error) {
        console.error('❌ GEMINI COSMIC RITUAL FAILED:', error.message);
        throw error;
    }
}


/**
 * Build prompt from user entries — shared by perspective and weekly report
 */
function buildPromptFromEntries(entries) {
    if (!entries || entries.length === 0) {
        return 'No entries for this period.';
    }

    let prompt = 'User entries:\n\n';

    entries.forEach((entry, index) => {
        prompt += `Day ${index + 1} (${entry.date || ''}):\n`;

        const text = entry.content || entry.writingText;
        if (text && text.trim()) {
            prompt += `Writing: "${text}"\n`;
        }

        if (entry.mood) {
            prompt += `Mood: ${entry.mood}\n`;
        }

        prompt += '\n';
    });

    return prompt;
}


/**
 * Validate and clean AI response
 */
function validateResponse(text) {
    // Remove emojis
    text = text.replace(/[\u{1F600}-\u{1F64F}]/gu, '');
    text = text.replace(/[\u{1F300}-\u{1F5FF}]/gu, '');
    text = text.replace(/[\u{1F680}-\u{1F6FF}]/gu, '');
    text = text.replace(/[\u{2600}-\u{26FF}]/gu, '');

    // Remove markdown formatting
    text = text.replace(/\*\*/g, '');
    text = text.replace(/\*/g, '');
    text = text.replace(/^#+\s/gm, '');

    // Trim and clean
    text = text.trim();

    // Check for cut-off sentences (safety filter or token limit aborts)
    // If it doesn't end with a closing punctuation mark, find the last one and truncate.
    if (!/[.!?]$/.test(text)) {
        console.warn('⚠️ AI generated incomplete sentence. Trimming to last valid punctuation.');
        const lastPunctuationIndex = Math.max(
            text.lastIndexOf('.'),
            text.lastIndexOf('!'),
            text.lastIndexOf('?')
        );

        if (lastPunctuationIndex > 0) {
            text = text.substring(0, lastPunctuationIndex + 1);
        } else {
            // If there's no punctuation at all, just append an ellipsis so it looks intentional
            text += '...';
        }
    }

    return text;
}
