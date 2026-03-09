import React, { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export const ReminderOverlay: React.FC = () => {
    const { language } = useLanguage();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const checkReminder = () => {
            const isEnabled = localStorage.getItem('daily-checkin-reminder-enabled') === 'true';
            const reminderTime = localStorage.getItem('daily-checkin-reminder-time');

            if (!isEnabled || !reminderTime) return;

            // Check if user has already completed a checkin today
            const today = new Date().toISOString().split('T')[0];
            const sessionsStr = localStorage.getItem('night-app-sessions');
            const sessions = sessionsStr ? JSON.parse(sessionsStr) : [];
            const hasCompletedToday = sessions.some((s: any) => s.date === today && s.completed);

            if (hasCompletedToday) return;

            const now = new Date();
            const currentHours = now.getHours().toString().padStart(2, '0');
            const currentMinutes = now.getMinutes().toString().padStart(2, '0');
            const currentTimeStr = `${currentHours}:${currentMinutes}`;

            // Check if we passed the reminder time today and haven't triggered it yet
            // To prevent spam, we only trigger once per day.
            const lastTriggerDate = localStorage.getItem('daily-checkin-last-reminder-date');

            if (currentTimeStr >= reminderTime && lastTriggerDate !== today) {
                // Time to show reminder
                setIsVisible(true);
                localStorage.setItem('daily-checkin-last-reminder-date', today);

                // Play a subtle notification sound if possible
                try {
                    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                    audio.volume = 0.3;
                    audio.play().catch(() => { /* Chrome block auto-play, ignore */ });
                } catch (e) {
                    // Ignore audio errors
                }
            }
        };

        // Check initially
        checkReminder();

        // Then check every minute
        const interval = setInterval(checkReminder, 60000);
        return () => clearInterval(interval);
    }, []);

    // Auto dismiss after 5 seconds if visible
    useEffect(() => {
        if (isVisible) {
            const timeout = setTimeout(() => {
                setIsVisible(false);
            }, 5000);
            return () => clearTimeout(timeout);
        }
    }, [isVisible]);

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 pointer-events-none fade-in">
            <div
                className="w-full max-w-sm rounded-3xl p-5 shadow-2xl flex items-center gap-4 pointer-events-auto transition-transform duration-500 hover:scale-[1.02]"
                style={{
                    background: 'var(--glass-bg)',
                    backdropFilter: 'blur(24px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.4)',
                }}
            >
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(147,53,250,0.2))', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <span className="text-2xl" style={{ animation: 'float-orb 3s ease-in-out infinite' }}>✨</span>
                </div>

                <div className="flex-1">
                    <h3 className="text-[15px] font-semibold text-theme-primary mb-1 font-display" style={{ fontStyle: 'italic' }}>
                        {language === 'tr' ? 'Kendine Zaman Ayır' : 'Take a Moment'}
                    </h3>
                    <p className="text-sm font-light text-theme-secondary opacity-90 leading-relaxed">
                        {language === 'tr'
                            ? 'Günlük perspektifini yazma saatin geldi. Nasıl hissediyorsun?'
                            : "It's time for your daily perspective. How are you feeling?"}
                    </p>
                </div>

                <button
                    onClick={() => setIsVisible(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 transition-colors flex-shrink-0"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2.5" strokeLinecap="round">
                        <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};
