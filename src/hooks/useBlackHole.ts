import { useState, useEffect, useCallback } from 'react';
import { getAllSessions } from '../services/storage';
import { api } from '../services/api';

const RITUAL_THRESHOLD = 1; // Temporarily 1 for testing
const LAST_RITUAL_KEY = 'auracale-last-ritual'; // Single source of truth for key

export interface RitualOutcome {
    type: 'reflection' | 'silence' | 'rare' | 'supernova';
    content?: string;
    gemType?: string;
    date: string;
}

export interface CrystalGem {
    id: string; // date uniquely identifies a session
    mood: string;
    date: string;
}

export function useBlackHole() {
    const [availableGems, setAvailableGems] = useState<CrystalGem[]>([]);
    const [selectedGemIds, setSelectedGemIds] = useState<string[]>([]);
    const [isRitualActive, setIsRitualActive] = useState(false);
    const [outcome, setOutcome] = useState<RitualOutcome | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [daysUntilNextRitual, setDaysUntilNextRitual] = useState<number>(0);
    const [totalGemsSacrificed, setTotalGemsSacrificed] = useState<number>(0);

    // --- fetchStats is defined before useEffect to avoid closure issues ---
    const fetchStats = useCallback(async () => {
        try {
            const data = await api.getStats();
            if (data && data.success) {
                setTotalGemsSacrificed(data.totalGemsSacrificed ?? 0);
            }
        } catch (e) {
            // Stats endpoint might not be available; silently fail
        }
    }, []);

    // --- loadData is also defined before useEffect ---
    const loadData = useCallback(async () => {
        const lastRitualStr = localStorage.getItem(LAST_RITUAL_KEY);

        // Load local sessions for fallback/merging
        const localSessions = getAllSessions();

        // Last 30 days window for "active" gems
        const end = new Date().toISOString().split('T')[0];
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);
        const start = startDate.toISOString().split('T')[0];

        try {
            const backendEntries = await api.getGarden(start, end);

            // Merge backend and local sessions, deduplicate by date (backend wins)
            const entriesMap = new Map<string, { date: string; mood: string; content: string }>();

            // Add local first (as fallback)
            localSessions
                .filter(s => s.completed && s.date >= start && s.date <= end)
                .forEach(s => {
                    entriesMap.set(s.date, {
                        date: s.date,
                        mood: s.mood || 'normal',
                        content: s.writingText || '',
                    });
                });

            // Overwrite with backend entries (these are already filtered to non-sacrificed)
            if (backendEntries && backendEntries.length > 0) {
                backendEntries.forEach(e => {
                    entriesMap.set(e.date, {
                        date: e.date,
                        mood: e.mood,
                        content: e.content,
                    });
                });
            }

            const gems: CrystalGem[] = Array.from(entriesMap.values())
                .filter(e => Boolean(e.mood))
                .map(e => ({ id: e.date, mood: e.mood, date: e.date }));

            setAvailableGems(gems);
        } catch (error) {
            // Fallback to local only
            const gems: CrystalGem[] = localSessions
                .filter(s => Boolean(s.mood))
                .map(s => ({ id: s.date, mood: s.mood as string, date: s.date }));
            setAvailableGems(gems);
        }

        // Check cooldown
        if (lastRitualStr) {
            try {
                const lastRitual = JSON.parse(lastRitualStr);
                if (lastRitual.date) {
                    const lastDate = new Date(lastRitual.date).getTime();
                    const now = Date.now();
                    const oneDayMs = 24 * 60 * 60 * 1000;
                    const elapsed = now - lastDate;
                    if (elapsed < oneDayMs) {
                        setDaysUntilNextRitual(Math.ceil((oneDayMs - elapsed) / (1000 * 60 * 60 * 24)));
                    } else {
                        setDaysUntilNextRitual(0);
                    }
                }
            } catch {
                /* ignore parse errors */
            }
        }
    }, []);

    // Initial load — safely calls the memoized functions
    useEffect(() => {
        loadData();
        fetchStats();
    }, [loadData, fetchStats]);

    const hasEnoughGems = availableGems.length >= RITUAL_THRESHOLD;
    const canPerformRitual = hasEnoughGems && daysUntilNextRitual === 0;

    const startRitual = useCallback(async () => {
        await loadData();
        setIsRitualActive(true);
        setSelectedGemIds([]); // Always reset selection on open
        setOutcome(null);
    }, [loadData]);

    const cancelRitual = useCallback(() => {
        setIsRitualActive(false);
    }, []);

    const toggleGemSelection = useCallback((id: string) => {
        setSelectedGemIds(prev =>
            prev.includes(id) ? prev.filter(gid => gid !== id) : [...prev, id]
        );
    }, []);

    const triggerUniverse = useCallback(async (language: 'tr' | 'en') => {
        if (selectedGemIds.length === 0) return;
        setIsSubmitting(true);

        try {
            const selectedMoods = availableGems
                .filter(g => selectedGemIds.includes(g.id))
                .map(g => g.mood);

            // 15% probability of silence
            if (Math.random() < 0.15) {
                await new Promise(r => setTimeout(r, 2000));
                const silenceOutcome: RitualOutcome = { type: 'silence', date: new Date().toISOString() };
                setOutcome(silenceOutcome);
                localStorage.setItem(LAST_RITUAL_KEY, JSON.stringify(silenceOutcome));
                // Still mark as sacrificed and refresh
                await api.postRitual(selectedGemIds.length, selectedMoods, language, selectedGemIds);
                await loadData();
                await fetchStats();
                return;
            }

            const response = await api.postRitual(selectedGemIds.length, selectedMoods, language, selectedGemIds);

            const newOutcome: RitualOutcome = {
                type: 'reflection',
                content: response.reflection,
                date: new Date().toISOString(),
            };

            setOutcome(newOutcome);
            localStorage.setItem(LAST_RITUAL_KEY, JSON.stringify(newOutcome));

            // Refresh data to remove sacrificed gems and update stats
            await loadData();
            await fetchStats();

        } catch (error) {
            console.error('Ritual failed:', error);
            setOutcome({ type: 'silence', date: new Date().toISOString() });
        } finally {
            setIsSubmitting(false);
        }
    }, [selectedGemIds, availableGems, loadData, fetchStats]);

    return {
        isRitualActive,
        isSubmitting,
        outcome,
        availableGems,
        selectedGemIds,
        toggleGemSelection,
        startRitual,
        cancelRitual,
        triggerUniverse,
        loadData,
        threshold: RITUAL_THRESHOLD,
        hasEnoughGems,
        canPerformRitual,
        daysUntilNextRitual,
        totalGemsSacrificed,
    };
}
