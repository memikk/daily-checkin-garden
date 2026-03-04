import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useBackground } from '../contexts/BackgroundContext';
import { useTheme } from '../contexts/ThemeContext';
import { clearAllSessions, getAllSessions, getWeeklyReports } from '../services/storage';

interface SettingsProps {
    onBack: () => void;
}

// ── Toggle Switch Component ──────────────────────────────────────────────────
function ToggleSwitch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            role="switch"
            aria-checked={on}
            onClick={() => onChange(!on)}
            className="relative flex-shrink-0 transition-all duration-300 active:scale-95"
            style={{
                width: 44,
                height: 26,
                borderRadius: 13,
                background: on
                    ? 'linear-gradient(135deg, #14b8a6, #0ea5e9)'
                    : 'rgba(0,0,0,0.12)',
                border: on ? '1.5px solid rgba(20,184,166,0.4)' : '1.5px solid rgba(0,0,0,0.1)',
                boxShadow: on ? '0 2px 8px rgba(20,184,166,0.35)' : 'none',
            }}
        >
            <div
                className="absolute top-[2px] transition-all duration-300 rounded-full"
                style={{
                    width: 20,
                    height: 20,
                    left: on ? 20 : 2,
                    background: 'white',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
                }}
            />
        </button>
    );
}

// ── Simple Row Item ──────────────────────────────────────────────────────────
function SettingRow({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-3 py-0.5">
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-theme-primary">{label}</p>
                {sub && <p className="text-xs font-light mt-0.5" style={{ color: 'var(--text-tertiary)', opacity: 0.75 }}>{sub}</p>}
            </div>
            {children}
        </div>
    );
}

export function Settings({ onBack }: SettingsProps) {
    const { language, setLanguage, t } = useLanguage();
    const { backgroundStyle, setBackgroundStyle } = useBackground();
    const { isDarkMode, setIsDarkMode, fontSize, setFontSize } = useTheme();
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [exportDone, setExportDone] = useState(false);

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
                        background: 'var(--btn-bg)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid var(--btn-border)',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                    }}
                    aria-label={t.settings.backButton}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M10 3L5 8L10 13" stroke="var(--text-secondary)" strokeWidth="1.8"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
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

                {/* ── Appearance ── */}
                <div className="space-y-4">
                    {sectionLabel(language === 'tr' ? 'Görünüm' : 'Appearance')}

                    <div
                        className="rounded-2xl overflow-hidden"
                        style={{
                            background: 'var(--glass-bg)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid var(--glass-border)',
                            boxShadow: '0 4px 16px var(--glass-shadow)',
                        }}
                    >
                        {/* Dark Mode row */}
                        <div className="px-4 py-3.5 border-b" style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
                            <SettingRow
                                label={language === 'tr' ? '🌙  Karanlık Mod' : '🌙  Dark Mode'}
                                sub={language === 'tr' ? 'Koyu arka plan ve tonlar' : 'Dark background and tones'}
                            >
                                <ToggleSwitch on={isDarkMode} onChange={setIsDarkMode} />
                            </SettingRow>
                        </div>

                        {/* Font Size row */}
                        <div className="px-4 py-3.5">
                            <p className="text-sm font-medium text-theme-primary mb-2.5">
                                {language === 'tr' ? '🔤  Yazı Boyutu' : '🔤  Font Size'}
                            </p>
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
                                                    : 'rgba(0,0,0,0.04)',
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
                    </div>
                </div>

                {divider}

                {/* ── Language ── */}
                <div className="space-y-3">
                    {sectionLabel(t.settings.language)}
                    <div className="flex gap-3">
                        {(['en', 'tr'] as const).map((lang) => {
                            const isActive = language === lang;
                            return (
                                <button
                                    key={lang}
                                    onClick={() => setLanguage(lang)}
                                    className="flex-1 px-5 py-3.5 transition-calm font-light text-sm rounded-2xl flex items-center justify-center gap-2.5"
                                    style={{
                                        background: isActive
                                            ? 'linear-gradient(135deg, rgba(61,52,43,0.85), rgba(45,38,30,0.9))'
                                            : 'var(--btn-bg)',
                                        border: isActive ? '1px solid rgba(255,255,255,0.15)' : '1px solid var(--btn-border)',
                                        color: isActive ? '#fef3c7' : 'var(--text-secondary)',
                                        boxShadow: isActive
                                            ? '0 6px 20px rgba(0,0,0,0.12)'
                                            : '0 2px 8px rgba(0,0,0,0.04)',
                                        backdropFilter: 'blur(10px)',
                                    }}
                                >
                                    <span>{lang === 'en' ? '🇬🇧' : '🇹🇷'}</span>
                                    <span>{lang === 'en' ? 'English' : 'Türkçe'}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {divider}

                {/* ── Background Style ── */}
                <div className="space-y-3">
                    {sectionLabel(t.settings.background)}
                    <div className="grid grid-cols-2 gap-2.5">
                        {(
                            [
                                { id: 'plain', label: t.settings.backgroundPlain, preview: 'bg-stone-100' },
                                { id: 'gradient', label: t.settings.backgroundGradient, preview: 'bg-gradient-to-br from-amber-50 to-orange-100' },
                                { id: 'midnight', label: t.settings.backgroundMidnight, preview: 'bg-gradient-to-br from-slate-900 to-indigo-900' },
                                { id: 'sunset', label: t.settings.backgroundSunset, preview: 'bg-gradient-to-br from-orange-200 to-rose-400' },
                                { id: 'forest', label: t.settings.backgroundForest, preview: 'bg-gradient-to-br from-emerald-100 to-green-300' },
                                { id: 'ocean', label: t.settings.backgroundOcean, preview: 'bg-gradient-to-br from-cyan-100 to-teal-300' },
                            ] as const
                        ).map(({ id, label, preview }) => (
                            <button
                                key={id}
                                onClick={() => setBackgroundStyle(id)}
                                className="w-full px-4 py-3 transition-calm text-sm rounded-2xl flex items-center gap-2.5"
                                style={{
                                    background: backgroundStyle === id
                                        ? 'var(--btn-hover-bg)'
                                        : 'var(--btn-bg)',
                                    border: `1.5px solid ${backgroundStyle === id ? 'rgba(20,184,166,0.4)' : 'var(--btn-border)'}`,
                                    boxShadow: backgroundStyle === id
                                        ? '0 4px 16px rgba(20,184,166,0.1), 0 2px 8px rgba(0,0,0,0.04)'
                                        : '0 1px 4px rgba(0,0,0,0.03)',
                                    color: backgroundStyle === id ? 'var(--text-primary)' : 'var(--text-secondary)',
                                    fontWeight: backgroundStyle === id ? 500 : 400,
                                    backdropFilter: 'blur(10px)',
                                }}
                            >
                                <span className={`w-5 h-5 rounded-full ${preview} border border-white/40 shadow-sm flex-shrink-0`} />
                                <span className="text-sm font-light">{label}</span>
                                {backgroundStyle === id && (
                                    <span className="ml-auto">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(20,184,166,0.8)" strokeWidth="2.5">
                                            <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {divider}

                {/* ── Data & Privacy ── */}
                <div className="space-y-3">
                    {sectionLabel(language === 'tr' ? 'Veri & Gizlilik' : 'Data & Privacy')}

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
                                ? 'Günlük düşüncelerini ve ruh halini kaydet, AI destekli içgörüler al, duygusal bahçeni büyüt.'
                                : 'Your daily emotional compass. Record moods, gain AI-powered insights, and grow your inner garden.'}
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
                    </div>
                </div>

            </div>
        </div>
    );
}
