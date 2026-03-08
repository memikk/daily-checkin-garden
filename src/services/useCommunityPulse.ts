import { useState, useEffect } from 'react';
import { API_URL } from './api';

/**
 * Hook to gently ping the backend and get the actual active user count.
 */
export function useCommunityPulse() {
    // Default to a small base number while fetching
    const [activeUsers, setActiveUsers] = useState<number>(12);

    useEffect(() => {
        let mounted = true;

        const fetchPulse = async () => {
            try {
                const res = await fetch(`${API_URL}/community/pulse`);
                if (!res.ok) throw new Error('Failed to fetch pulse');
                const data = await res.json();
                if (mounted && data && typeof data.count === 'number') {
                    setActiveUsers(data.count);
                }
            } catch (err) {
                console.error('Community pulse fetch error:', err);
            }
        };

        // Fetch immediately
        fetchPulse();

        // Then poll every 30 seconds
        const pulseInterval = setInterval(fetchPulse, 30_000);

        return () => {
            mounted = false;
            clearInterval(pulseInterval);
        };
    }, []);

    return activeUsers;
}
