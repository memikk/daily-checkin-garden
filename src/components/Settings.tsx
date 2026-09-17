import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useBackground } from '../contexts/BackgroundContext';
import { useTheme } from '../contexts/ThemeContext';
import { clearAllSessions, getAllSessions, getWeeklyReports } from '../services/storage';
import { ArrowLeft2, Lock1, Notification as NotificationBell } from 'iconsax-react';

interface SettingsProps {
    onBack: () => void;
}

// ── Layout Components ──────────────────────────────────────────────────
export function Settings({ onBack }: SettingsProps) {
    const { language, t } = useLanguage();
    const { backgroundStyle, setBackgroundStyle } = useBackground();
    const { setIsDarkMode, fontSize, setFontSize, fontFamily, setFontFamily } = useTheme();
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [exportDone, setExportDone] = useState(false);

    // App Lock State
    const [isLockEnabled, setIsLockEnabled] = useState(() => !!localStorage.getItem('daily-checkin-pin'));
    const [tempPin, setTempPin] = useState('');
    const [isSettingPin, setIsSettingPin] = useState(false);

    // Reminder State
    const [isReminderEnabled, setIsReminderEnabled] = useState(() => localStorage.getItem('daily-checkin-reminder-enabled') === 'true');
    const [reminderTime, setReminderTime] = useState(() => localStorage.getItem('daily-checkin-reminder-time') || '20:00');

    // Helper to convert VAPID key
    const urlBase64ToUint8Array = (base64String: string) => {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/\-/g, '+')
            .replace(/_/g, '/');
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    };

    const syncPushSubscription = async (time: string) => {
        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();
            if (subscription) {
                const API_URL = import.meta.env.PROD ? 'https://auracale-app.onrender.com/api' : 'http://localhost:3001/api';
                await fetch(`${API_URL}/subscribe`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        subscription,
                        time,
                        timezoneOffset: new Date().getTimezoneOffset(),
                        language
                    })
                });
            }
        } catch (e) {
            console.error('Failed to sync push subscription:', e);
        }
    };

    const handleDeleteAll = async () => {
        if (!confirmDelete) {
            setConfirmDelete(true);
            return;
        }
        clearAllSessions();
        localStorage.removeItem('night-app-weekly-reports');
        try {
            const API_URL = import.meta.env.PROD ? 'https://auracale-app.onrender.com/api' : 'http://localhost:3001/api';
            await fetch(`${API_URL}/garden`, { method: 'DELETE' });
        } catch (e) {
            console.warn('Could not clear garden DB (server may be offline):', e);
        }
        setConfirmDelete(false);
        window.location.reload();
    };

    const handleExportData = () => {
        // ... (existing export logic)
        const sessions = getAllSessions();
        const reports = getWeeklyReports();
        const exportData = {
            exportedAt: new Date().toISOString(),
            appVersion: '1.0.0',
            sessions,
            weeklyReports: reports,
        };
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `daily-checkin-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        setExportDone(true);
        setTimeout(() => setExportDone(false), 3000);
    };

    const toggleAppLock = () => {
        if (isLockEnabled) {
            localStorage.removeItem('daily-checkin-pin');
            setIsLockEnabled(false);
            setTempPin('');
        } else {
            setIsSettingPin(true);
        }
    };

    const handlePinInput = (num: number) => {
        if (tempPin.length < 4) {
            const newPin = tempPin + num;
            setTempPin(newPin);
            if (newPin.length === 4) {
                localStorage.setItem('daily-checkin-pin', newPin);
                setIsLockEnabled(true);
                setTimeout(() => {
                    setIsSettingPin(false);
                    setTempPin('');
                }, 300);
            }
        }
    };

    const toggleReminder = async () => {
        const newValue = !isReminderEnabled;

        if (newValue) {
            // Turning ON
            if (!('Notification' in window) || !('serviceWorker' in navigator)) {
                alert(language === 'tr' ? 'Tarayıcınız bildirimleri desteklemiyor.' : 'Your browser does not support notifications.');
                return;
            }

            const permission = await Notification.requestPermission();
            if (permission !== 'granted') {
                alert(language === 'tr' ? 'Bildirim izni reddedildi.' : 'Notification permission denied.');
                return;
            }

            try {
                const API_URL = import.meta.env.PROD ? 'https://auracale-app.onrender.com/api' : 'http://localhost:3001/api';

                // Fetch VAPID key
                const vapidRes = await fetch(`${API_URL}/vapid-public-key`);
                const { key } = await vapidRes.json();

                // Subscribe
                const registration = await navigator.serviceWorker.ready;
                let subscription = await registration.pushManager.getSubscription();

                if (!subscription) {
                    subscription = await registration.pushManager.subscribe({
                        userVisibleOnly: true,
                        applicationServerKey: urlBase64ToUint8Array(key)
                    });
                }

                // Send to backend
                await fetch(`${API_URL}/subscribe`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        subscription,
                        time: reminderTime,
                        timezoneOffset: new Date().getTimezoneOffset(),
                        language
                    })
                });

                setIsReminderEnabled(true);
                localStorage.setItem('daily-checkin-reminder-enabled', 'true');
            } catch (e) {
                console.error('Push registration error:', e);
                alert(language === 'tr' ? 'Bildirim ayarlanırken bir hata oluştu.' : 'Failed to setup push notifications.');
            }
        } else {
            // Turning OFF
            setIsReminderEnabled(false);
            localStorage.setItem('daily-checkin-reminder-enabled', 'false');

            try {
                const registration = await navigator.serviceWorker.ready;
                const subscription = await registration.pushManager.getSubscription();
                if (subscription) {
                    const API_URL = import.meta.env.PROD ? 'https://auracale-app.onrender.com/api' : 'http://localhost:3001/api';
                    await fetch(`${API_URL}/unsubscribe`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ endpoint: subscription.endpoint })
                    });
                    // We don't strictly *have* to pushManager.unsubscribe() here, 
                    // just removing it from our DB stops the notifications.
                }
            } catch (e) {
                console.error('Unsubscribe error:', e);
            }
        }
    };

    const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newTime = e.target.value;
        setReminderTime(newTime);
        localStorage.setItem('daily-checkin-reminder-time', newTime);
        if (isReminderEnabled) {
            syncPushSubscription(newTime);
        }
    };

    const sectionLabel = (text: string) => (
        <p className="text-xs font-semibold tracking-[0.15em] uppercase mb-3"
            style={{ color: 'var(--text-tertiary)', opacity: 0.6 }}>
            {text}
        </p>
    );

    const divider = (
        <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.07), transparent)' }} />
    );

    return (
        <div className="space-y-7 fade-in pb-8">

            {/* ── Header ── */}
            <div className="flex items-center gap-4 pt-1">
                <button
                    onClick={onBack}
                    className="w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90 hover:scale-105 flex-shrink-0"
                    style={{
                        background: 'rgba(139,92,246,0.12)',
                        border: '1px solid rgba(139,92,246,0.25)',
                        boxShadow: '0 0 16px rgba(139,92,246,0.1)',
                    }}
                    aria-label={t.settings.backButton}
                >
                    <ArrowLeft2 size={18} color="rgba(167,139,250,0.9)" variant="Linear" />
                </button>
                <h1
                    className="text-2xl font-medium text-theme-primary"
                    style={{
                        fontFamily: 'var(--font-display)',
                        fontStyle: 'italic',
                        letterSpacing: '-0.01em',
                    }}
                >
                    {t.settings.title}
                </h1>
            </div>

            <div className="space-y-7">

                {/* ── Theme & Atmosphere ── */}
                <div className="space-y-4">
                    {sectionLabel(language === 'tr' ? 'Tema & Atmosfer' : 'Theme & Atmosphere')}

                    <div
                        className="rounded-3xl overflow-hidden"
                        style={{
                            background: 'var(--glass-bg)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid var(--glass-border)',
                            boxShadow: '0 4px 24px var(--glass-shadow)',
                        }}
                    >
                        {/* Font Size row */}
                        <div className="px-5 py-4 border-b" style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(20,184,166,0.1)', color: '#14b8a6' }}>
                                    <span className="text-sm">Aa</span>
                                </div>
                                <p className="text-sm font-medium text-theme-primary">
                                    {language === 'tr' ? 'Yazı Boyutu' : 'Font Size'}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                {(['small', 'normal', 'large'] as const).map((size) => {
                                    const labels = {
                                        small: language === 'tr' ? 'Küçük' : 'Small',
                                        normal: language === 'tr' ? 'Normal' : 'Normal',
                                        large: language === 'tr' ? 'Büyük' : 'Large',
                                    };
                                    const isActive = fontSize === size;
                                    return (
                                        <button
                                            key={size}
                                            onClick={() => setFontSize(size)}
                                            className="flex-1 py-2.5 rounded-xl text-sm transition-all duration-200 active:scale-95"
                                            style={{
                                                background: isActive
                                                    ? 'linear-gradient(135deg, rgba(20,184,166,0.2), rgba(14,165,233,0.15))'
                                                    : 'rgba(0,0,0,0.03)',
                                                border: `1.5px solid ${isActive ? 'rgba(20,184,166,0.45)' : 'transparent'}`,
                                                color: isActive ? 'var(--accent-teal, #14b8a6)' : 'var(--text-secondary)',
                                                fontWeight: isActive ? 600 : 400,
                                            }}
                                        >
                                            {labels[size]}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Typography Selection */}
                        <div className="px-5 py-4 border-b" style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(236,72,153,0.1)', color: '#ec4899' }}>
                                    <span className="text-sm">T</span>
                                </div>
                                <p className="text-sm font-medium text-theme-primary">
                                    {t.settings.typography}
                                </p>
                            </div>
                            <div className="flex flex-col gap-2">
                                {(
                                    [
                                        { id: 'sans', label: t.settings.fontDefault, css: "font-sans" },
                                        { id: 'serif', label: t.settings.fontSerif, css: "font-serif tracking-wide" },
                                        { id: 'mono', label: t.settings.fontMono, css: "font-mono text-xs" },
                                    ] as const
                                ).map(({ id, label, css }) => {
                                    const isActive = fontFamily === id;
                                    return (
                                        <button
                                            key={id}
                                            onClick={() => setFontFamily(id)}
                                            className="w-full text-left px-4 py-3 rounded-xl transition-all duration-200 active:scale-[0.98] flex items-center justify-between"
                                            style={{
                                                background: isActive
                                                    ? 'linear-gradient(135deg, rgba(236,72,153,0.1), rgba(139,92,246,0.1))'
                                                    : 'rgba(0,0,0,0.02)',
                                                border: `1.5px solid ${isActive ? 'rgba(236,72,153,0.3)' : 'transparent'}`,
                                                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                                            }}
                                        >
                                            <span className={`${css} ${isActive ? 'font-medium' : ''}`}>{label}</span>
                                            {isActive && (
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2.5">
                                                    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Background Selection */}
                        <div className="px-5 py-4">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.1)', color: '#8b5cf6' }}>
                                    <span className="text-sm">✨</span>
                                </div>
                                <p className="text-sm font-medium text-theme-primary">
                                    {language === 'tr' ? 'Arka Plan Teması' : 'Background Theme'}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                {(
                                    [
                                        {
                                            id: 'plain',
                                            label: t.settings.backgroundPlain,
                                            gradient: 'linear-gradient(135deg, #05040f 0%, #0a0818 50%, #110e2a 100%)',
                                            accent: 'rgba(124,58,237,0.5)',
                                            emoji: '🌑',
                                            isDark: true
                                        },
                                        {
                                            id: 'gradient',
                                            label: t.settings.backgroundGradient,
                                            gradient: 'linear-gradient(135deg, #06030f 0%, #130a2e 50%, #1a0f40 100%)',
                                            accent: 'rgba(139,92,246,0.6)',
                                            emoji: '🔮',
                                            isDark: true
                                        },
                                        {
                                            id: 'midnight',
                                            label: t.settings.backgroundMidnight,
                                            gradient: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)',
                                            accent: 'rgba(129,140,248,0.6)',
                                            emoji: '🌌',
                                            isDark: true
                                        },
                                        {
                                            id: 'sunset',
                                            label: t.settings.backgroundSunset,
                                            gradient: 'linear-gradient(135deg, #1a0510 0%, #3b0f22 50%, #6b1a30 100%)',
                                            accent: 'rgba(244,63,94,0.6)',
                                            emoji: '🌅',
                                            isDark: true
                                        },
                                        {
                                            id: 'forest',
                                            label: t.settings.backgroundForest,
                                            gradient: 'linear-gradient(135deg, #052015 0%, #0a3d20 50%, #14532d 100%)',
                                            accent: 'rgba(52,211,153,0.5)',
                                            emoji: '🌿',
                                            isDark: true
                                        },
                                        {
                                            id: 'ocean',
                                            label: t.settings.backgroundOcean,
                                            gradient: 'linear-gradient(135deg, #021520 0%, #0c3347 50%, #164e63 100%)',
                                            accent: 'rgba(6,182,212,0.6)',
                                            emoji: '🌊',
                                            isDark: true
                                        },
                                    ] as const
                                ).map(({ id, label, gradient, accent, emoji, isDark }) => {
                                    const isActive = backgroundStyle === id;
                                    return (
                                        <button
                                            key={id}
                                            onClick={() => {
                                                setBackgroundStyle(id);
                                                setIsDarkMode(isDark);
                                            }}
                                            className="relative overflow-hidden rounded-2xl transition-all duration-300 active:scale-95"
                                            style={{
                                                border: `1.5px solid ${isActive ? accent : 'rgba(255,255,255,0.07)'}`,
                                                boxShadow: isActive ? `0 0 20px ${accent}, 0 4px 12px rgba(0,0,0,0.3)` : '0 2px 8px rgba(0,0,0,0.2)',
                                            }}
                                        >
                                            {/* Gradient preview */}
                                            <div className="h-14 w-full" style={{ background: gradient }}>
                                                <div className="h-full w-full flex items-center justify-center">
                                                    <span className="text-2xl" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}>{emoji}</span>
                                                </div>
                                                {/* Star particles for cosmic effect */}
                                                <div className="absolute top-1 left-2 w-1 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.4)' }} />
                                                <div className="absolute top-3 right-4 w-0.5 h-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.3)' }} />
                                                <div className="absolute bottom-2 left-6 w-0.5 h-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.25)' }} />
                                            </div>

                                            {/* Label area */}
                                            <div className="px-3 py-2 flex items-center gap-2" style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(8px)' }}>
                                                {isActive && (
                                                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: accent, boxShadow: `0 0 6px ${accent}` }} />
                                                )}
                                                <span className="text-xs font-medium truncate"
                                                    style={{ color: isActive ? 'rgba(226,232,240,0.95)' : 'rgba(148,163,184,0.65)' }}>
                                                    {label}
                                                </span>
                                                {isActive && (
                                                    <svg className="ml-auto flex-shrink-0" width="12" height="12" viewBox="0 0 24 24" fill="none"
                                                        stroke={accent.replace('0.5)', '0.9)').replace('0.6)', '0.9)')} strokeWidth="3">
                                                        <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {divider}

                {/* ── Security & Privacy ── */}
                <div className="space-y-3">
                    {sectionLabel(language === 'tr' ? 'Güvenlik' : 'Security')}

                    <div
                        className="rounded-2xl px-5 py-4 flex flex-col gap-4"
                        style={{
                            background: 'var(--glass-bg)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid var(--glass-border)',
                        }}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <motion.div whileHover={{ rotate: [0, -8, 8, -4, 0], scale: 1.1 }} transition={{ duration: 0.4 }}
                                    className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.1)' }}>
                                    <Lock1 size={16} color="#ef4444" variant="Bold" />
                                </motion.div>
                                <p className="text-sm font-medium text-theme-primary">
                                    {language === 'tr' ? 'Uygulama Kilidi (PIN)' : 'App Lock (PIN)'}
                                </p>
                            </div>

                            {/* Custom Toggle Switch for Lock */}
                            <button
                                role="switch"
                                aria-checked={isLockEnabled}
                                onClick={toggleAppLock}
                                className="relative flex-shrink-0 transition-all duration-300 active:scale-95"
                                style={{
                                    width: 44,
                                    height: 26,
                                    borderRadius: 13,
                                    background: isLockEnabled ? 'linear-gradient(135deg, #ef4444, #f43f5e)' : 'rgba(0,0,0,0.12)',
                                    border: isLockEnabled ? '1.5px solid rgba(239,68,68,0.4)' : '1.5px solid rgba(0,0,0,0.1)',
                                }}
                            >
                                <div
                                    className="absolute top-[2px] transition-all duration-300 rounded-full"
                                    style={{
                                        width: 20, height: 20,
                                        left: isLockEnabled ? 20 : 2,
                                        background: 'white',
                                        boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
                                    }}
                                />
                            </button>
                        </div>

                        {/* PIN Entry Area (Visible only when setting PIN) */}
                        {isSettingPin && (
                            <div className="pt-4 border-t flex flex-col items-center gap-4 fade-in" style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
                                <p className="text-xs text-theme-primary opacity-80">
                                    {language === 'tr' ? 'Yeni PIN girin :' : 'Enter new PIN :'}
                                </p>
                                <div className="flex gap-3">
                                    {[0, 1, 2, 3].map(i => (
                                        <div key={i} className="w-3 h-3 rounded-full transition-all border"
                                            style={{
                                                background: tempPin.length > i ? '#ef4444' : 'transparent',
                                                borderColor: tempPin.length > i ? 'transparent' : 'var(--text-tertiary)',
                                            }}
                                        />
                                    ))}
                                </div>
                                <div className="grid grid-cols-5 gap-2 mt-2">
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => (
                                        <button key={n} onClick={() => handlePinInput(n)} className="w-10 h-10 rounded-xl text-sm font-medium transition-all active:scale-90"
                                            style={{ background: 'var(--btn-bg)', border: '1px solid var(--btn-border)' }}>
                                            {n}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {divider}

                {/* ── Notifications & Reminders ── */}
                <div className="space-y-3">
                    {sectionLabel(language === 'tr' ? 'Bildirimler' : 'Notifications')}

                    <div
                        className="rounded-2xl px-5 py-4 flex flex-col gap-4"
                        style={{
                            background: 'var(--glass-bg)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid var(--glass-border)',
                        }}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <motion.div animate={{ rotate: [0, 6, -6, 4, -4, 0] }} transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 5 }}
                                    className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.1)' }}>
                                    <NotificationBell size={18} color="#3b82f6" variant="Bold" />
                                </motion.div>
                                <p className="text-sm font-medium text-theme-primary">
                                    {t.settings.dailyReminder}
                                </p>
                            </div>

                            {/* Toggle Switch for Reminder */}
                            <button
                                role="switch"
                                aria-checked={isReminderEnabled}
                                onClick={toggleReminder}
                                className="relative flex-shrink-0 transition-all duration-300 active:scale-95"
                                style={{
                                    width: 44,
                                    height: 26,
                                    borderRadius: 13,
                                    background: isReminderEnabled ? 'linear-gradient(135deg, #3b82f6, #60a5fa)' : 'rgba(0,0,0,0.12)',
                                    border: isReminderEnabled ? '1.5px solid rgba(59,130,246,0.4)' : '1.5px solid rgba(0,0,0,0.1)',
                                }}
                            >
                                <div
                                    className="absolute top-[2px] transition-all duration-300 rounded-full"
                                    style={{
                                        width: 20, height: 20,
                                        left: isReminderEnabled ? 20 : 2,
                                        background: 'white',
                                        boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
                                    }}
                                />
                            </button>
                        </div>

                        {/* Time Picker (Visible only when reminder enabled) */}
                        {isReminderEnabled && (
                            <div className="pt-4 border-t flex items-center justify-between fade-in" style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
                                <p className="text-sm text-theme-primary opacity-80">
                                    {t.settings.reminderTime}
                                </p>
                                <input
                                    type="time"
                                    value={reminderTime}
                                    onChange={handleTimeChange}
                                    className="p-2 rounded-xl text-sm font-medium text-theme-primary outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                                    style={{
                                        background: 'rgba(0,0,0,0.04)',
                                        border: '1px solid var(--glass-border)'
                                    }}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {divider}

                {/* ── Data & Privacy ── */}
                <div className="space-y-3">
                    {sectionLabel(language === 'tr' ? 'Veri' : 'Data')}

                    {/* Export */}
                    <button
                        onClick={handleExportData}
                        className="w-full px-5 py-3.5 rounded-2xl text-sm font-light transition-all active:scale-[0.98] flex items-center justify-between"
                        style={{
                            background: exportDone ? 'rgba(34,197,94,0.1)' : 'var(--btn-bg)',
                            border: `1px solid ${exportDone ? 'rgba(34,197,94,0.3)' : 'var(--btn-border)'}`,
                            color: exportDone ? '#16a34a' : 'var(--text-secondary)',
                            backdropFilter: 'blur(10px)',
                        }}
                    >
                        <span>{exportDone
                            ? (language === 'tr' ? '✓  İndirildi!' : '✓  Downloaded!')
                            : (language === 'tr' ? '📤  Verileri Dışa Aktar' : '📤  Export My Data')
                        }</span>
                        <span className="text-xs opacity-50">{language === 'tr' ? 'JSON' : 'JSON'}</span>
                    </button>

                    {/* Delete */}
                    {!confirmDelete ? (
                        <button
                            onClick={handleDeleteAll}
                            className="w-full px-6 py-3.5 rounded-2xl text-sm font-light transition-all active:scale-[0.98]"
                            style={{
                                border: '1px solid rgba(251,113,133,0.3)',
                                color: '#fb7185',
                                background: 'rgba(254,226,226,0.08)',
                            }}
                        >
                            {language === 'tr' ? '🗑️  Tüm Verileri Sil' : '🗑️  Delete All Data'}
                        </button>
                    ) : (
                        <div className="space-y-3">
                            <p
                                className="text-xs text-center font-light italic"
                                style={{ color: '#fb7185', opacity: 0.8 }}
                            >
                                {language === 'tr' ? 'Emin misin? Bu işlem geri alınamaz.' : 'Are you sure? This cannot be undone.'}
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setConfirmDelete(false)}
                                    className="flex-1 px-4 py-3 rounded-2xl text-sm font-light transition-calm hover:scale-[1.01]"
                                    style={{
                                        background: 'var(--btn-bg)',
                                        border: '1px solid var(--btn-border)',
                                        color: 'var(--text-secondary)',
                                        backdropFilter: 'blur(10px)',
                                    }}
                                >
                                    {language === 'tr' ? 'İptal' : 'Cancel'}
                                </button>
                                <button
                                    onClick={handleDeleteAll}
                                    className="flex-1 px-4 py-3 rounded-2xl text-sm font-medium transition-all hover:opacity-90 active:scale-[0.98]"
                                    style={{
                                        background: 'linear-gradient(135deg, #f43f5e, #e11d48)',
                                        color: 'white',
                                        boxShadow: '0 4px 16px rgba(244,63,94,0.3)',
                                    }}
                                >
                                    {language === 'tr' ? 'Evet, Sil' : 'Yes, Delete'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {divider}

                {/* ── About ── */}
                <div className="space-y-3">
                    {sectionLabel(language === 'tr' ? 'Uygulama Hakkında' : 'About')}
                    <div
                        className="rounded-2xl px-5 py-4 space-y-3"
                        style={{
                            background: 'var(--glass-bg)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid var(--glass-border)',
                        }}
                    >
                        <div className="flex items-center gap-3">
                            <img
                                src="/icon.png"
                                alt="Auracale"
                                className="w-12 h-12 rounded-2xl object-cover"
                                style={{ boxShadow: '0 4px 16px rgba(20,184,166,0.25)' }}
                            />
                            <div>
                                <p className="text-sm font-semibold text-theme-primary">Auracale</p>
                                <p className="text-xs" style={{ color: 'var(--text-tertiary)', opacity: 0.7 }}>
                                    {language === 'tr' ? 'Sürüm 1.0.0' : 'Version 1.0.0'}
                                </p>
                            </div>
                        </div>
                        <p className="text-xs font-light leading-relaxed" style={{ color: 'var(--text-secondary)', opacity: 0.8 }}>
                            {language === 'tr'
                                ? 'Günlük düşüncelerini ve ruh halini kaydet, AI destekli içgörüler al, ruh evrenini büyüt.'
                                : 'Your daily emotional compass. Record moods, gain AI-powered insights, and grow your soul universe.'}
                        </p>
                        <div className="flex gap-4 pt-1">
                            <div className="text-center">
                                <p className="text-xs font-semibold text-theme-primary">
                                    {getAllSessions().filter(s => s.completed).length}
                                </p>
                                <p className="text-[10px]" style={{ color: 'var(--text-tertiary)', opacity: 0.65 }}>
                                    {language === 'tr' ? 'Gün' : 'Days'}
                                </p>
                            </div>
                            <div className="w-px self-stretch" style={{ background: 'rgba(0,0,0,0.08)' }} />
                            <div className="text-center">
                                <p className="text-xs font-semibold text-theme-primary">
                                    {getWeeklyReports().length}
                                </p>
                                <p className="text-[10px]" style={{ color: 'var(--text-tertiary)', opacity: 0.65 }}>
                                    {language === 'tr' ? 'Rapor' : 'Reports'}
                                </p>
                            </div>
                            <div className="w-px self-stretch" style={{ background: 'rgba(0,0,0,0.08)' }} />
                            <div className="text-center flex-1">
                                <p className="text-xs font-semibold text-theme-primary">TR / EN</p>
                                <p className="text-[10px]" style={{ color: 'var(--text-tertiary)', opacity: 0.65 }}>
                                    {language === 'tr' ? 'Dil' : 'Languages'}
                                </p>
                            </div>
                        </div>

                        {/* Token Contract Info */}
                        <div className="pt-2 border-t border-white/10 mt-2 space-y-2">
                            <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-purple-300">Robinhood Token ($AURA)</span>
                                <a
                                    href="https://www.ponsfamily.com/launchpad/0x317b7E47e70084B8faeb24F84E6A26DE3d3649b0"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] text-teal-300 hover:underline flex items-center gap-1"
                                >
                                    Pons Launchpad ↗
                                </a>
                            </div>
                            <div
                                onClick={() => {
                                    navigator.clipboard.writeText("0x317b7E47e70084B8faeb24F84E6A26DE3d3649b0");
                                    alert(language === 'tr' ? 'Kontrat adresi kopyalandı!' : 'Contract address copied!');
                                }}
                                className="cursor-pointer p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5 font-mono text-[10px] text-gray-300 truncate select-all flex items-center justify-between"
                                title="Click to copy"
                            >
                                <span className="truncate">0x317b7E47e70084B8faeb24F84E6A26DE3d3649b0</span>
                                <span className="text-[9px] text-purple-300 ml-2 uppercase font-sans">Kopyala</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
