import axios from 'axios';

// Use strict production URL to prevent Vercel environment variable typos
export const API_URL = import.meta.env.PROD
    ? 'https://auracale-app.onrender.com/api'
    : 'http://localhost:3001/api';

export interface CheckInPayload {
    date: string; // YYYY-MM-DD
    content?: string;
    mood?: string;
    language?: string; // 'tr' | 'en'
    weather?: string;
}

export interface GardenEntry {
    id: number;
    date: string;
    content: string;
    mood: string;
    plant_id: number;
    growth_stage: number;
    ai_reflection?: string;
}

export const api = {
    /**
     * Get garden entries for a date range
     */
    getGarden: async (start?: string, end?: string): Promise<GardenEntry[]> => {
        try {
            const params = new URLSearchParams();
            if (start) params.append('start', start);
            if (end) params.append('end', end);

            const response = await axios.get(`${API_URL}/garden?${params.toString()}`);
            return response.data;
        } catch (error) {
            console.error('API Error (getGarden):', error);
            throw error;
        }
    },

    /**
     * Submit a check-in
     */
    checkIn: async (payload: CheckInPayload) => {
        try {
            const response = await axios.post(`${API_URL}/check-in`, payload);
            return response.data;
        } catch (error) {
            console.error('API Error (checkIn):', error);
            throw error;
        }
    },

    /**
     * Generate AI Report (Legacy/Full)
     */
    generateReport: async (entries: any[]) => {
        try {
            const response = await axios.post(`${API_URL}/ai/report`, { entries });
            return response.data;
        } catch (error) {
            console.error('API Error (generateReport):', error);
            throw error;
        }
    },

    /**
     * Fetch a random whisper from the community
     */
    fetchRandomWhisper: async (mood?: string) => {
        try {
            const params = new URLSearchParams();
            if (mood) params.append('mood', mood);
            params.append('language', 'tr');

            const response = await axios.get(`${API_URL}/whispers/random?${params.toString()}`);
            return response.data;
        } catch (error: any) {
            if (error.response?.status === 404) return null; // No whispers yet
            throw error;
        }
    },

    /**
     * Post an anonymous whisper to the community
     */
    postWhisper: async (content: string, mood: string) => {
        try {
            await axios.post(`${API_URL}/whispers`, { content, mood, language: 'tr' });
            return true;
        } catch (error) {
            console.error('Failed to post whisper', error);
            return false;
        }
    },

    /**
     * Send gems to the cosmic vortex for an AI reflection
     */
    postRitual: async (gemCount: number, recentMoods: string[], language: 'en' | 'tr' = 'en', selectedGemIds?: string[]) => {
        try {
            const response = await fetch(`${API_URL}/ritual`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gemCount, recentMoods, language, selectedGemIds })
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Failed to perform ritual', error);
            throw error;
        }
    },

    /**
     * Get user statistics
     */
    getStats: async () => {
        try {
            const response = await fetch(`${API_URL}/stats`);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Failed to fetch stats', error);
            throw error;
        }
    }
};
