// Simple localStorage-based storage for daily sessions
// A session is complete when user writes OR selects a mood

import { api } from './api';

export interface Session {
    date: string; // YYYY-MM-DD
    completed: boolean;
    hasWriting?: boolean;
    writingText?: string;
    hasMood?: boolean;
    mood?: string; // exhausted | anxious | reluctant | calm | okay | good | energetic | easy | normal | hard | very-hard
    aiPerspective?: string; // AI-generated perspective text
    perspectiveRequested?: boolean; // Track if perspective was already requested
    weather?: string; // e.g., 'sunny', 'cloudy', 'rainy' 
    timestamp: number;
}

// Mock weather generator for the feature demo
function getRandomWeather(): string {
    const weathers = ['sunny', 'cloudy', 'rainy', 'snowy', 'stormy', 'clear'];
    return weathers[Math.floor(Math.random() * weathers.length)];
}

const STORAGE_KEY = 'night-app-sessions';

/**
 * Get today's date string (YYYY-MM-DD)
 */
export function getTodayDateString(): string {
    const now = new Date();
    return now.toISOString().split('T')[0];
}

/**
 * Get all sessions
 */
export function getAllSessions(): Session[] {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    try {
        const parsed = JSON.parse(data);
        // Support both array format and object (date-keyed map) format
        if (Array.isArray(parsed)) return parsed;
        if (typeof parsed === 'object' && parsed !== null) {
            return Object.values(parsed) as Session[];
        }
        return [];
    } catch {
        return [];
    }
}

/**
 * Save all sessions (internal use)
 */
function saveAllSessions(sessions: Session[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

/**
 * Get today's session (if exists)
 */
export function getTodaySession(): Session | null {
    const today = getTodayDateString();
    const sessions = getAllSessions();
    return sessions.find(s => s.date === today) || null;
}

/**
 * Check if today's session is already completed
 */
export function isTodayCompleted(): boolean {
    const session = getTodaySession();
    return session?.completed || false;
}

/**
 * Save writing session (marks as completed)
 */
export function saveWritingSession(text: string): void {
    const today = getTodayDateString();
    const sessions = getAllSessions();
    const existingIndex = sessions.findIndex(s => s.date === today);

    const session: Session = {
        date: today,
        completed: true,
        hasWriting: true,
        writingText: text,
        weather: getRandomWeather(),
        timestamp: Date.now()
    };

    if (existingIndex >= 0) {
        sessions[existingIndex] = session;
    } else {
        sessions.push(session);
    }

    saveAllSessions(sessions);

    // Also send to backend for Gemini AI analysis (fire-and-forget)
    const lang = localStorage.getItem('daily-checkin-language') || 'en';
    api.checkIn({ date: today, content: text, language: lang, weather: session.weather }).catch(err =>
        console.warn('⚠️ Backend check-in failed (garden will update later):', err)
    );
}

/**
 * Save mood session (marks as completed)
 */
export function saveMoodSession(mood: 'easy' | 'normal' | 'hard' | 'very-hard'): void {
    const today = getTodayDateString();
    const sessions = getAllSessions();
    const existingIndex = sessions.findIndex(s => s.date === today);

    const session: Session = {
        date: today,
        completed: true,
        hasMood: true,
        mood: mood,
        weather: getRandomWeather(),
        timestamp: Date.now()
    };

    if (existingIndex >= 0) {
        sessions[existingIndex] = { ...sessions[existingIndex], ...session };
    } else {
        sessions.push(session);
    }

    saveAllSessions(sessions);

    // Also send to backend for Gemini AI analysis (fire-and-forget)
    const lang = localStorage.getItem('daily-checkin-language') || 'en';
    api.checkIn({ date: today, mood: mood, language: lang, weather: session.weather }).catch(err =>
        console.warn('⚠️ Backend check-in failed (garden will update later):', err)
    );
}

/**
 * Save combined check-in session (text + mood)
 */
export function saveCheckInSession(text: string, mood: string): void {
    const today = getTodayDateString();
    const sessions = getAllSessions();
    const existingIndex = sessions.findIndex(s => s.date === today);

    // Cast mood string to specific type if needed, or update Session type to be looser
    // For now assuming the mood string matches the union type or we extend the type
    const session: Session = {
        date: today,
        completed: true,
        hasWriting: !!text,
        writingText: text,
        hasMood: true,
        mood: mood,
        weather: getRandomWeather(),
        timestamp: Date.now()
    };

    if (existingIndex >= 0) {
        sessions[existingIndex] = { ...sessions[existingIndex], ...session };
    } else {
        sessions.push(session);
    }

    saveAllSessions(sessions);

    const lang = localStorage.getItem('daily-checkin-language') || 'en';
    api.checkIn({ date: today, content: text, mood: mood, language: lang, weather: session.weather }).catch(err =>
        console.warn('⚠️ Backend check-in failed:', err)
    );
}

/**
 * Sync all local sessions to the backend database
 * Useful when data is added manually via console or when offline entries need to be saved
 */
export async function syncLocalDataToBackend(): Promise<void> {
    const sessions = getAllSessions();
    if (sessions.length === 0) return;

    console.log(`🔄 Syncing ${sessions.length} local sessions to garden DB...`);

    // We do this in sequence or small batches to avoid overwhelming the server/AI
    for (const session of sessions) {
        if (!session.completed) continue;

        try {
            await api.checkIn({
                date: session.date,
                content: session.writingText || '',
                mood: session.mood || 'normal',
                language: localStorage.getItem('daily-checkin-language') || 'en',
                weather: session.weather || 'sunny'
            });
        } catch (e) {
            console.warn(`Failed to sync session for ${session.date}:`, e);
        }
    }
    console.log('✅ Sync completed');
}

/**
 * Get sessions from the last 7 days
 */
export function getLastSevenDays(): Session[] {
    const sessions = getAllSessions();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoString = sevenDaysAgo.toISOString().split('T')[0];

    return sessions.filter(s => s.date >= sevenDaysAgoString);
}

/**
 * Get sessions from the current month
 */
export function getCurrentMonthEntries(): Session[] {
    const sessions = getAllSessions();
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    // Get first and last day of current month
    const firstDay = new Date(year, month, 1).toISOString().split('T')[0];
    const lastDay = new Date(year, month + 1, 0).toISOString().split('T')[0];

    return sessions.filter(s => s.date >= firstDay && s.date <= lastDay);
}

/**
 * Clear all data (for testing or user request)
 */
export function clearAllSessions(): void {
    localStorage.removeItem(STORAGE_KEY);
}

/**
 * Save AI perspective to today's session
 */
export function saveAIPerspective(perspective: string): void {
    const today = getTodayDateString();
    const sessions = getAllSessions();
    const existingIndex = sessions.findIndex(s => s.date === today);

    if (existingIndex >= 0) {
        // Update existing session
        sessions[existingIndex].aiPerspective = perspective;
        sessions[existingIndex].perspectiveRequested = true;
    } else {
        // Create an empty shell session just to store the perspective state
        // if they requested it before writing today's entry
        sessions.push({
            date: today,
            timestamp: Date.now(),
            hasWriting: false,
            hasMood: false,
            completed: false, // Not fully completed
            aiPerspective: perspective,
            perspectiveRequested: true
        });
    }

    saveAllSessions(sessions);
}

/**
 * Alias for clearAllSessions (for backwards compatibility)
 */
export const deleteAllData = clearAllSessions;

// ============================================================================
// WEEKLY REPORTS
// ============================================================================

import type { WeeklyReportData } from './ai';

export interface WeeklyReport extends WeeklyReportData {
    id: string;                // Unique identifier (week start date)
    generatedAt: number;       // Timestamp when generated
    language: 'tr' | 'en';     // Language of the report
}

const WEEKLY_REPORTS_KEY = 'night-app-weekly-reports';

/**
 * Get start of week (Monday) for a given date
 */
function getWeekStart(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    return new Date(d.setDate(diff));
}

/**
 * Get sessions for a specific week (Monday-Sunday)
 */
export function getWeekSessions(weekStartDate: Date): Session[] {
    const allSessions = getAllSessions();
    const weekStart = getWeekStart(weekStartDate);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6); // Sunday

    const weekStartStr = weekStart.toISOString().split('T')[0];
    const weekEndStr = weekEnd.toISOString().split('T')[0];

    return allSessions.filter(session => {
        return session.date >= weekStartStr && session.date <= weekEndStr;
    });
}

/**
 * Get current week's sessions (Monday-Sunday of current week)
 */
export function getCurrentWeekSessions(): Session[] {
    return getWeekSessions(new Date());
}

/**
 * Save a weekly report
 */
export function saveWeeklyReport(report: WeeklyReport): void {
    const reports = getWeeklyReports();
    const existingIndex = reports.findIndex(r => r.id === report.id);

    if (existingIndex >= 0) {
        reports[existingIndex] = report;
    } else {
        reports.push(report);
    }

    localStorage.setItem(WEEKLY_REPORTS_KEY, JSON.stringify(reports));
}

/**
 * Get all weekly reports
 */
export function getWeeklyReports(): WeeklyReport[] {
    const data = localStorage.getItem(WEEKLY_REPORTS_KEY);
    if (!data) return [];

    try {
        return JSON.parse(data);
    } catch {
        return [];
    }
}

/**
 * Check if a weekly report exists for a specific week
 */
export function hasWeeklyReport(weekStartDate: Date): boolean {
    const weekStart = getWeekStart(weekStartDate);
    const weekStartStr = weekStart.toISOString().split('T')[0];
    const reports = getWeeklyReports();
    return reports.some(r => r.id === weekStartStr);
}

/**
 * Get weekly report for a specific week
 */
export function getWeeklyReport(weekStartDate: Date): WeeklyReport | null {
    const weekStart = getWeekStart(weekStartDate);
    const weekStartStr = weekStart.toISOString().split('T')[0];
    const reports = getWeeklyReports();
    return reports.find(r => r.id === weekStartStr) || null;
}
