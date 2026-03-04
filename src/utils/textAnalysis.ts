import type { Entry } from "../types";

/**
 * Analyzes text to find the most common word (excluding common stop words)
 */
export function getMostCommonWord(entries: Entry[]): string | null {
    // Common stop words to exclude
    const stopWords = new Set([
        "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
        "of", "with", "by", "from", "as", "is", "was", "are", "were", "been",
        "be", "have", "has", "had", "do", "does", "did", "will", "would", "could",
        "should", "may", "might", "can", "i", "you", "he", "she", "it", "we",
        "they", "my", "your", "his", "her", "its", "our", "their", "this", "that",
        "these", "those", "am", "so", "just", "very", "too", "also"
    ]);

    const wordCounts = new Map<string, number>();

    entries.forEach(entry => {
        if (!entry.note) return;

        // Split by non-word characters and filter
        const words = entry.note
            .toLowerCase()
            .split(/\W+/)
            .filter(word =>
                word.length > 2 &&
                !stopWords.has(word) &&
                !/^\d+$/.test(word) // Exclude pure numbers
            );

        words.forEach(word => {
            wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
        });
    });

    if (wordCounts.size === 0) return null;

    // Find the word with highest count
    let maxCount = 0;
    let mostCommon = null;

    wordCounts.forEach((count, word) => {
        if (count > maxCount) {
            maxCount = count;
            mostCommon = word;
        }
    });

    return mostCommon;
}

/**
 * Counts mood frequencies in entries
 */
export function getMoodFrequency(entries: Entry[]): Map<string, number> {
    const moodCounts = new Map<string, number>();

    entries.forEach(entry => {
        moodCounts.set(entry.mood, (moodCounts.get(entry.mood) || 0) + 1);
    });

    return moodCounts;
}

/**
 * Gets the most frequent mood from entries
 */
export function getMostFrequentMood(entries: Entry[]): string | null {
    if (entries.length === 0) return null;

    const moodCounts = getMoodFrequency(entries);
    let maxCount = 0;
    let mostFrequent = null;

    moodCounts.forEach((count, mood) => {
        if (count > maxCount) {
            maxCount = count;
            mostFrequent = mood;
        }
    });

    return mostFrequent;
}
