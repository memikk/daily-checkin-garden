import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { WriteArea } from "./components/WriteArea";
import { AIResponse } from "./components/AIResponse";
import { QuietThought } from "./components/QuietThought";
import { CompletedState } from "./components/CompletedState";
import { Calendar } from "./components/Calendar";
import { DayDetail } from "./components/DayDetail";
import { PerspectiveArchive } from "./components/PerspectiveArchive";
import { LanguageSelector } from "./components/LanguageSelector";
import { Settings } from "./components/Settings";
import { WeeklyReport } from "./components/WeeklyReport";
import { WeeklyReportArchive } from "./components/WeeklyReportArchive";
import { GardenScreen } from "./components/GardenScreen";
import { ViewTransition } from "./components/ViewTransition";
import { Onboarding } from "./components/Onboarding";
import { LockScreen } from "./components/LockScreen";
import { ReminderOverlay } from "./components/ReminderOverlay";
import { WelcomePrompt } from "./components/WelcomePrompt";
import { ToastManager, type ToastMessage, type ToastType } from "./components/Toast";
import { SpotlightCard } from "./components/ui/SpotlightCard";
import {
    generateAIResponse,
    generateWeeklyReport,
    type AIResponseData,
    type WeeklyReportData
} from "./services/ai";
import {
    isTodayCompleted,
    saveCheckInSession,
    getAllSessions,
    getLastSevenDays,
    saveWeeklyReport,
    getWeeklyReports,
    type Session,
    type WeeklyReport as WeeklyReportType
} from "./services/storage";
import { useLanguage, hasLanguagePreference } from "./contexts/LanguageContext";
import { useBackground } from "./contexts/BackgroundContext";
import { StarfieldCanvas } from "./components/ui/StarfieldCanvas";
import { AuraTokenModal } from "./components/AuraTokenModal";

type AppState = "language-select" | "onboarding" | "welcome" | "writing" | "response" | "loading" | "completed" | "calendar" | "day-detail" | "perspective-archive" | "settings" | "weekly-report" | "weekly-report-loading" | "report-history" | "garden" | "shop";



declare global {
    interface Window {
        hasGeneratedWeeklyReport?: boolean;
    }
}

function App() {
    const { t, language, setLanguage } = useLanguage();
    const { backgroundStyle } = useBackground();
    const [state, setState] = useState<AppState>("writing");
    const [previousState, setPreviousState] = useState<AppState>("writing");
    const [aiResponse, setAiResponse] = useState<AIResponseData | null>(null);
    const [moodResponseText, setMoodResponseText] = useState<string>("");
    const [selectedSession, setSelectedSession] = useState<Session | null>(null);
    const [weeklyReportData, setWeeklyReportData] = useState<WeeklyReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const [isLocked, setIsLocked] = useState(false);
    const [savedPin, setSavedPin] = useState<string | null>(null);
    const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);

    const addToast = (text: string, type: ToastType = 'info') => {
        const newToast = { id: Date.now().toString() + Math.random(), text, type };
        setToasts(prev => [...prev, newToast]);
    };

    const removeToast = (id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    // Apply background style to body
    useEffect(() => {
        // Remove all background classes
        document.body.classList.remove('bg-gradient', 'bg-midnight', 'bg-sunset', 'bg-forest', 'bg-ocean');

        // Add selected background class if not plain
        if (backgroundStyle !== 'plain') {
            document.body.classList.add(`bg-${backgroundStyle}`);
        }
    }, [backgroundStyle]);

    // Check language preference, today's completion, and PIN on mount
    useEffect(() => {
        const hasCompletedOnboarding = localStorage.getItem('hasCompletedOnboarding');
        const pin = localStorage.getItem('daily-checkin-pin');

        if (pin) {
            setSavedPin(pin);
            setIsLocked(true);
        }

        if (!hasLanguagePreference()) {
            setState("language-select");
        } else if (!hasCompletedOnboarding) {
            setState("onboarding");
        } else if (isTodayCompleted()) {
            setState("completed");
        } else {
            // New flow: Direct to Welcome Prompt first instead of Writing directly
            setState("welcome");
        }
        setLoading(false);
    }, []);


    // Dev helper — type createTestData() in browser console to inject 7 days of test sessions
    useEffect(() => {
        (window as any).createTestData = () => {
            const ago = (days: number) => { const d = new Date(); d.setDate(d.getDate() - days); return d.toISOString().split('T')[0]; };
            const sessions = [
                { date: ago(6), completed: true, hasWriting: true, writingText: 'Bugün biraz daha rahat bir gündü. Sabah erken kalktım ve spor yaptım, bu beni çok iyi hissettirdi. Öğleden sonra arkadaşlarımla kahve içtik ve uzun zamandır görmediğim insanlarla sohbet ettim.', timestamp: Date.now() - 6 * 864e5 },
                { date: ago(5), completed: true, hasWriting: true, writingText: 'Bugün çok stresli bir gündü. İşte büyük bir proje teslim etmem gerekiyordu ve son dakikaya kadar çalıştım. Her şey yolunda gitti ama süreç gerçekten yorucuydu. Kendime zaman ayırmayı unutuyorum.', timestamp: Date.now() - 5 * 864e5 },
                { date: ago(4), completed: true, hasWriting: true, writingText: 'Bugün kendimi çok mutlu hissettim. Ailemle birlikte dışarı çıktık, yemek yedik ve uzun bir yürüyüş yaptık. Bu tür günler bana hayatın güzelliğini hatırlatıyor.', timestamp: Date.now() - 4 * 864e5 },
                { date: ago(3), completed: true, hasWriting: true, writingText: 'Biraz karışık duygular içindeyim. Sabah işe giderken trafik kötüydü ama öğleden sonra güzel bir haber aldım. Akşam kendime bir çay yapıp kitap okudum.', timestamp: Date.now() - 3 * 864e5 },
                { date: ago(2), completed: true, hasWriting: true, writingText: 'Yorgun ama tatmin dolu bir günün ardından kendimi hafif hissediyorum. Zor bir süreçten geçiyorum ama öğrendiklerimin farkındayım.', timestamp: Date.now() - 2 * 864e5 },
                { date: ago(1), completed: true, hasWriting: true, writingText: 'Sessiz ve düşünceli bir gündü. Kendimle baş başa kalmak istedim. Kafamda dönen sorulara cevap aramak yerine sadece hissetmeyi seçtim.', timestamp: Date.now() - 864e5 },
                { date: new Date().toISOString().split('T')[0], completed: true, hasWriting: true, writingText: 'Bugün huzurluyum. Küçük şeylerin farkındayım — kahvenin tadı, pencereden giren ışık. Bazen sadece burada olmak yeterli.', timestamp: Date.now() }
            ];
            localStorage.setItem('night-app-sessions', JSON.stringify(sessions));
            Object.keys(localStorage).filter(k => k.startsWith('weekly-report-') || k === 'ai-perspectives').forEach(k => localStorage.removeItem(k));
            console.log('✅ 7 günlük test verisi eklendi. Sayfa yenileniyor...');
            window.location.reload();
        };
        (window as any).testReminder = () => {
            localStorage.setItem('daily-checkin-reminder-enabled', 'true');
            // Remove today's completion if any
            const today = new Date().toISOString().split('T')[0];
            const sessionsStr = localStorage.getItem('night-app-sessions');
            if (sessionsStr) {
                let sessions = JSON.parse(sessionsStr);
                sessions = sessions.filter((s: any) => s.date !== today);
                localStorage.setItem('night-app-sessions', JSON.stringify(sessions));
            }
            // Set reminder time to current time
            const now = new Date();
            const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
            localStorage.setItem('daily-checkin-reminder-time', timeStr);
            // Re-trigger by deleting last-reminder-date
            localStorage.removeItem('daily-checkin-last-reminder-date');
            console.log('✅ Hatırlatıcı testi hazır. 1 dakika içinde (veya hemen reload atarsanız) popup çıkacak.');
            window.location.reload();
        };
        console.log('🛠️ Dev: createTestData() veya testReminder() yazarak test yapabilirsiniz');
    }, []);

    if (loading) {
        return (
            <div className="flex h-[100dvh] items-center justify-center p-6">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full" style={{ border: '2px solid transparent', borderTopColor: 'rgba(124,58,237,0.8)', animation: 'spin 1.2s linear infinite' }} />
                    <div className="absolute inset-2 rounded-full" style={{ border: '1.5px solid transparent', borderTopColor: 'rgba(20,184,166,0.7)', animation: 'spin 0.9s linear infinite reverse' }} />
                    <div className="absolute inset-4 rounded-full" style={{ border: '1px solid transparent', borderTopColor: 'rgba(6,182,212,0.6)', animation: 'spin 0.6s linear infinite' }} />
                </div>
            </div>
        );
    }

    if (isLocked && savedPin) {
        return (
            <LockScreen
                correctPin={savedPin}
                onUnlock={() => setIsLocked(false)}
            />
        );
    }

    // Always return to the correct home state based on whether today is completed
    const getHomeState = (): AppState => isTodayCompleted() ? "completed" : "welcome";

    const handleOnboardingComplete = () => {
        setState(getHomeState());
    };

    const handleViewReportHistory = () => {
        setState("report-history");
    };

    const handleBackFromReportHistory = () => {
        setState(getHomeState());
    };

    const handleSelectReport = (report: WeeklyReportData) => {
        setWeeklyReportData(report);
        setState("weekly-report");
    };

    const handleCheckInSubmit = async (text: string, mood: string) => {
        setState("loading");
        try {
            // Save session with writing and mood
            saveCheckInSession(text, mood);

            // Get AI response
            // We might want to pass mood to AI response generation too?
            // For now, existing AI logic mostly uses text for analysis, but server uses mood for plant.
            // Let's stick to text analysis for the reflection for now.
            const response = await generateAIResponse(text, language);
            setAiResponse(response);
            setState("response");
        } catch (error) {
            console.error(error);
            setAiResponse(null);
            setMoodResponseText(t.completedState.sentences[0]);
            setState("response");
        }
    };



    const handleCloseFromResponse = () => {
        setState("completed");
    };


    const handleSelectDay = (session: Session) => {
        setSelectedSession(session);
        setState("day-detail");
    };

    const handleBackToCalendar = () => {
        setState("calendar");
    };

    const handleBackFromCalendar = () => {
        setState(getHomeState());
    };

    const handleViewArchive = () => {
        setState("perspective-archive");
    };

    const handleBackFromArchive = () => {
        setState(getHomeState());
    };

    const handleOpenSettings = () => {
        setPreviousState(state);
        setState("settings");
    };

    const handleBackFromSettings = () => {
        setState(previousState);
    };

    const handleViewWeeklyReport = async () => {
        console.log('📊 handleViewWeeklyReport called');

        // Get sessions from last 7 days
        const last7DaysSessions = getLastSevenDays();
        console.log(`Last 7 days has ${last7DaysSessions.length} sessions`);

        if (last7DaysSessions.length < 3) {
            console.log('❌ Not enough data - need 3+ days');
            alert(t.weeklyReport.needMoreDays);
            return;
        }

        setState("weekly-report-loading");

        try {
            // Check if report already exists for today (reports made today covers last 7 days)
            const todayStr = new Date().toISOString().split('T')[0];

            // Generate new report
            console.log('🤖 Generating new weekly report...');
            const reportData = await generateWeeklyReport(last7DaysSessions, language);

            const report: WeeklyReportType = {
                ...reportData,
                id: todayStr, // ID is today's date
                generatedAt: Date.now(),
                language
            };

            saveWeeklyReport(report);
            setWeeklyReportData(reportData);
            setState("weekly-report");
            console.log('✅ Weekly report generated and saved');
        } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            console.error('❌ Failed to generate weekly report:', msg);
            addToast(`Haftalık rapor hatası:\n${msg}`, 'error');
            setState("completed");
        }
    };

    const handleBackFromWeeklyReport = () => {
        setState(getHomeState());
    };

    const handleViewGarden = () => {
        setState("garden");
    };

    const handleBackFromGarden = () => {
        setState(getHomeState());
    };

    const handleRequestPerspective = async () => {
        console.log('🔍 handleRequestPerspective called');

        const allSessions = getAllSessions();
        const uniqueDays = new Set(allSessions.map(s => s.date)).size;

        if (uniqueDays < 3) {
            console.log('❌ Not enough data - need 3+ days');
            return;
        }

        // Reset aiResponse so QuietThought (not AIResponse) is shown
        setAiResponse(null);
        setState("loading");

        try {
            const { generateReflection } = await import('./services/ai');
            const { saveAIPerspective } = await import('./services/storage');
            console.log('📡 Calling backend API for perspective...');

            // Include all sessions (with writing AND mood) for richer context
            const entries = allSessions
                .filter(s => s.hasWriting && s.writingText)
                .map(s => ({ date: s.date, content: s.writingText! }));

            // Pass language so AI responds in the correct language
            const perspective = await generateReflection(entries, language);
            console.log('✅ Got perspective:', perspective);

            saveAIPerspective(perspective);
            setMoodResponseText(perspective);
            setState("response");
        } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            console.error('❌ Perspective API failed:', msg);
            addToast(`Perspektif hatası:\n${msg}`, 'error');
            setState("completed");
        }
    };


    if (loading) {
        return null;
    }

    return (
        <div className="app-container" style={{ position: 'relative' }}>
            {/* Global Animated Starfield Background */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <StarfieldCanvas starCount={120} speed={0.25} />
            </div>

            {/* Global $AURA Token Badge Button */}
            <div className="fixed top-4 right-4 z-40">
                <motion.button
                    onClick={() => setIsTokenModalOpen(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-xl shadow-lg transition-all"
                    style={{
                        background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.25) 0%, rgba(20, 184, 166, 0.25) 100%)',
                        border: '1px solid rgba(167, 139, 250, 0.35)',
                        boxShadow: '0 4px 20px rgba(124, 58, 237, 0.25)',
                        color: '#f3e8ff'
                    }}
                >
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-bold tracking-wider font-mono">$AURA</span>
                    <span className="text-[10px] text-purple-300 font-normal">Robinhood</span>
                </motion.button>
            </div>

            <ToastManager toasts={toasts} removeToast={removeToast} />

            {/* Aura Token Modal */}
            <AuraTokenModal isOpen={isTokenModalOpen} onClose={() => setIsTokenModalOpen(false)} />

            {state === "language-select" && (
                <ViewTransition>
                    <LanguageSelector
                        onSelectLanguage={(lang) => {
                            setLanguage(lang);
                            const hasCompletedOnboarding = localStorage.getItem('hasCompletedOnboarding');
                            if (!hasCompletedOnboarding) {
                                setState("onboarding");
                            } else {
                                setState("welcome");
                            }
                        }}
                    />
                </ViewTransition>
            )}

            {state === "onboarding" && (
                <ViewTransition>
                    <Onboarding onComplete={handleOnboardingComplete} />
                </ViewTransition>
            )}

            {state === "welcome" && (
                <ViewTransition>
                    <WelcomePrompt
                        onStartJournal={() => setState("writing")}
                        onViewUniverse={() => setState("garden")}
                    />
                </ViewTransition>
            )}

            {state === "writing" && (
                <ViewTransition>
                    <WriteArea
                        onSubmit={handleCheckInSubmit}
                    />
                </ViewTransition>
            )}


            {state === "loading" && (
                <ViewTransition>
                    <div className="flex flex-col items-center justify-center py-24 gap-6">
                        <div className="relative w-24 h-24 flex items-center justify-center">
                            {/* Outer glow */}
                            <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)', filter: 'blur(8px)', animation: 'breathe 3s ease-in-out infinite' }} />
                            <div className="absolute inset-0 rounded-full" style={{ border: '1.5px solid transparent', borderTopColor: 'rgba(124,58,237,0.8)', borderRightColor: 'rgba(124,58,237,0.2)', animation: 'spin 1.4s linear infinite' }} />
                            <div className="absolute inset-3 rounded-full" style={{ border: '1.5px solid transparent', borderTopColor: 'rgba(20,184,166,0.7)', animation: 'spin 1s linear infinite reverse' }} />
                            <div className="absolute inset-6 rounded-full" style={{ border: '1px solid transparent', borderTopColor: 'rgba(6,182,212,0.6)', animation: 'spin 0.7s linear infinite' }} />
                            <motion.span className="text-3xl relative z-10" style={{ color: '#a78bfa', fontFamily: 'serif' }} animate={{ y: [0, -5, 2, -3, 0], scale: [1, 1.1, 0.95, 1.05, 1] }} transition={{ duration: 3, repeat: Infinity }}>◈</motion.span>
                        </div>
                        <div className="text-center space-y-1.5">
                            <p className="text-xs tracking-[4px] uppercase font-medium" style={{ color: 'var(--text-tertiary)' }}>
                                {language === 'tr' ? 'Düşünüyorum' : 'Thinking'}
                            </p>
                            <div className="flex gap-1 justify-center">
                                {[0, 1, 2].map(i => (
                                    <motion.div key={i} className="w-1 h-1 rounded-full" style={{ background: 'var(--aurora-violet)' }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} />
                                ))}
                            </div>
                        </div>
                    </div>
                </ViewTransition>
            )}

            {state === "response" && (() => {
                console.log('🎨 Rendering response state');
                console.log('aiResponse:', aiResponse);
                console.log('moodResponseText:', moodResponseText);
                console.log('Will render:', aiResponse ? 'AIResponse component' : 'QuietThought component');

                return (
                    <ViewTransition>
                        {aiResponse ? (
                            <AIResponse
                                reflection={aiResponse.reflection}
                                insight={aiResponse.insight}
                                question={aiResponse.question}
                                onClose={handleCloseFromResponse}
                                onGoToGarden={handleViewGarden}
                            />
                        ) : (
                            <QuietThought thought={moodResponseText} onClose={handleCloseFromResponse} onGoToGarden={handleViewGarden} />
                        )}
                    </ViewTransition>
                );
            })()}

            {state === "completed" && (
                <ViewTransition>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col justify-center min-h-[85vh] space-y-6"
                    >
                        <CompletedState />

                        {/* ── Action Cards ── */}
                        <div className="max-w-sm mx-auto w-full px-1 space-y-3">

                            {/* Ruh Evreni / Soul Universe Card */}
                            <SpotlightCard
                                glowColor="rgba(124,58,237,0.22)"
                                className="w-full cursor-pointer"
                            >
                                <motion.button
                                    onClick={handleViewGarden}
                                    whileHover={{ scale: 1.015 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full px-5 py-4 flex items-center justify-between rounded-2xl relative overflow-hidden"
                                    style={{
                                        background: 'linear-gradient(135deg, rgba(10,8,32,0.9) 0%, rgba(30,15,70,0.85) 50%, rgba(15,20,55,0.9) 100%)',
                                        border: '1.5px solid rgba(124,58,237,0.3)',
                                        boxShadow: '0 0 30px rgba(124,58,237,0.12), inset 0 1px 0 rgba(167,139,250,0.08)',
                                    }}
                                >
                                    {/* Corner bracket decorations */}
                                    <div style={{ position: 'absolute', top: 6, left: 6, width: 8, height: 8, borderTop: '1px solid rgba(167,139,250,0.5)', borderLeft: '1px solid rgba(167,139,250,0.5)', borderRadius: '1px 0 0 0' }} />
                                    <div style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderTop: '1px solid rgba(167,139,250,0.5)', borderRight: '1px solid rgba(167,139,250,0.5)', borderRadius: '0 1px 0 0' }} />
                                    <div style={{ position: 'absolute', bottom: 6, left: 6, width: 8, height: 8, borderBottom: '1px solid rgba(167,139,250,0.5)', borderLeft: '1px solid rgba(167,139,250,0.5)', borderRadius: '0 0 0 1px' }} />
                                    <div style={{ position: 'absolute', bottom: 6, right: 6, width: 8, height: 8, borderBottom: '1px solid rgba(167,139,250,0.5)', borderRight: '1px solid rgba(167,139,250,0.5)', borderRadius: '0 0 1px 0' }} />

                                    {/* Text */}
                                    <div className="text-left relative z-10">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span style={{ fontSize: '9px', color: 'rgba(167,139,250,0.6)', fontFamily: '"SF Mono",monospace', letterSpacing: '0.1em' }}>SOUL_UNIVERSE.EXE</span>
                                        </div>
                                        <span className="font-semibold text-[15px]"
                                            style={{
                                                fontFamily: 'var(--font-display)',
                                                background: 'linear-gradient(135deg, #c4b5fd, #a78bfa, #818cf8)',
                                                WebkitBackgroundClip: 'text',
                                                WebkitTextFillColor: 'transparent',
                                                letterSpacing: '0.03em',
                                            }}>
                                            {t.universe.title}
                                        </span>
                                        <p className="text-xs font-light mt-0.5" style={{ color: 'rgba(148,163,184,0.7)', fontFamily: '"SF Mono",monospace', fontSize: '9px', letterSpacing: '0.05em' }}>{t.universe.subtitle}</p>
                                    </div>

                                    {/* Crystal orb mini-visual */}
                                    <div className="flex items-center gap-3 relative z-10">
                                        <motion.div
                                            animate={{ y: [0, -5, 0], rotate: [0, 5, -3, 0] }}
                                            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                                            style={{
                                                width: 44, height: 44,
                                                borderRadius: '50%',
                                                background: 'radial-gradient(circle at 35% 30%, #c4b5fd 0%, #7c3aed 45%, #1e0050 80%, rgba(0,0,0,0.9) 100%)',
                                                boxShadow: '0 0 20px rgba(124,58,237,0.5), inset -3px -3px 8px rgba(0,0,0,0.5)',
                                                border: '1px solid rgba(167,139,250,0.25)',
                                                position: 'relative',
                                                overflow: 'hidden',
                                                flexShrink: 0,
                                            }}
                                        >
                                            {/* specular */}
                                            <div style={{ position: 'absolute', width: '38%', height: '25%', top: '12%', left: '16%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.7) 0%, transparent)', borderRadius: '50%', filter: 'blur(1px)' }} />
                                        </motion.div>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(167,139,250,0.7)" strokeWidth="2.5" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
                                    </div>
                                </motion.button>
                            </SpotlightCard>

                            {/* Perspective + Weekly in one panel */}
                            <SpotlightCard glowColor="rgba(124,58,237,0.15)">
                                {/* AI Perspective */}
                                {(() => {
                                    const allSessions = getAllSessions();
                                    const uniqueDays = new Set(allSessions.map(s => s.date)).size;
                                    const isReady = uniqueDays >= 3;
                                    const todaySession = allSessions.find(s => s.date === new Date().toISOString().split('T')[0]);
                                    const alreadyRequested = todaySession?.perspectiveRequested;
                                    const remaining = Math.max(0, 3 - uniqueDays);
                                    const buttonText = alreadyRequested
                                        ? t.common.perspectiveSaved
                                        : isReady
                                            ? t.common.requestPerspective
                                            : `${remaining} ${remaining === 1 ? t.common.dayLeft : t.common.daysLeft}`;

                                    return (
                                        <div className="px-5 pt-5 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                                            <p className="text-[9px] font-bold tracking-[0.22em] uppercase mb-3" style={{ color: 'var(--text-tertiary)' }}>
                                                {t.dayDetail.aiPerspectiveLabel}
                                            </p>
                                            <motion.button
                                                onClick={isReady && !alreadyRequested ? handleRequestPerspective : undefined}
                                                disabled={!isReady || !!alreadyRequested}
                                                whileTap={isReady && !alreadyRequested ? { scale: 0.97 } : {}}
                                                className="w-full py-3.5 rounded-2xl font-semibold text-sm transition-all duration-300 relative overflow-hidden"
                                                style={{
                                                    background: alreadyRequested ? 'rgba(52,211,153,0.12)' : isReady ? 'linear-gradient(135deg, #7c3aed, #9333ea)' : 'rgba(255,255,255,0.04)',
                                                    color: alreadyRequested ? '#4ade80' : isReady ? '#fff' : 'var(--text-muted)',
                                                    border: alreadyRequested ? '1px solid rgba(52,211,153,0.25)' : isReady ? '1px solid transparent' : '1px solid rgba(255,255,255,0.07)',
                                                    boxShadow: isReady && !alreadyRequested ? '0 6px 24px rgba(124,58,237,0.35)' : 'none',
                                                    cursor: isReady && !alreadyRequested ? 'pointer' : 'default',
                                                    letterSpacing: '0.01em',
                                                }}
                                            >
                                                {isReady && !alreadyRequested && (
                                                    <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'rgba(255,255,255,0.25)' }} />
                                                )}
                                                {buttonText}
                                            </motion.button>
                                            <p className="text-center text-[10px] mt-2" style={{ color: 'var(--text-muted)' }}>
                                                {uniqueDays} {t.common.daysRecorded}
                                            </p>
                                        </div>
                                    );
                                })()}

                                {/* Weekly Report */}
                                {(() => {
                                    const last7DaysSessions = getLastSevenDays();
                                    const count = last7DaysSessions.length;
                                    const isReady = count >= 3;
                                    const savedReports = getWeeklyReports();
                                    const hasRecentReport = savedReports.some(r => (Date.now() - r.generatedAt) < (3 * 24 * 60 * 60 * 1000));
                                    const isReceived = window.hasGeneratedWeeklyReport || hasRecentReport;
                                    const buttonText = isReady ? (isReceived ? t.weeklyReport.received : t.weeklyReport.button) : `${3 - count} ${t.common.daysLeft}`;

                                    return (
                                        <div className="px-5 pt-4 pb-5">
                                            <p className="text-[9px] font-bold tracking-[0.22em] uppercase mb-3" style={{ color: 'var(--text-tertiary)' }}>
                                                {t.weeklyReport.title}
                                            </p>
                                            <motion.button
                                                onClick={isReady && !isReceived ? handleViewWeeklyReport : undefined}
                                                disabled={!isReady || isReceived}
                                                whileTap={isReady && !isReceived ? { scale: 0.97 } : {}}
                                                className="w-full py-3.5 rounded-2xl font-semibold text-sm transition-all duration-300 relative overflow-hidden"
                                                style={{
                                                    background: isReceived ? 'rgba(52,211,153,0.12)' : isReady ? 'linear-gradient(135deg, #06b6d4, #14b8a6)' : 'rgba(255,255,255,0.04)',
                                                    color: isReceived ? '#4ade80' : isReady ? '#fff' : 'var(--text-muted)',
                                                    border: isReceived ? '1px solid rgba(52,211,153,0.25)' : isReady ? '1px solid transparent' : '1px solid rgba(255,255,255,0.07)',
                                                    boxShadow: isReady && !isReceived ? '0 6px 24px rgba(6,182,212,0.3)' : 'none',
                                                    cursor: isReady && !isReceived ? 'pointer' : 'default',
                                                    letterSpacing: '0.01em',
                                                }}
                                            >
                                                {isReady && !isReceived && (
                                                    <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'rgba(255,255,255,0.25)' }} />
                                                )}
                                                {buttonText}
                                            </motion.button>
                                        </div>
                                    );
                                })()}
                            </SpotlightCard>
                        </div>

                        {/* ── Bottom Navigation Bar ── */}
                        <div className="max-w-sm mx-auto w-full px-1">
                            <motion.div
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 25 }}
                                className="grid grid-cols-5 gap-1 p-1.5 rounded-3xl"
                                style={{
                                    background: 'var(--surface-1)',
                                    backdropFilter: 'blur(24px)',
                                    border: '1px solid var(--border-glass)',
                                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 8px 32px rgba(0,0,0,0.35)',
                                }}
                            >
                                {[
                                    { icon: '◈', label: t.common.calendarButton, onClick: handleViewGarden, glow: 'rgba(124,58,237,0.35)', border: 'rgba(124,58,237,0.4)', bg: 'rgba(124,58,237,0.12)' },
                                    { icon: '📊', label: language === 'tr' ? 'Raporlar' : 'Reports', onClick: handleViewReportHistory, glow: 'rgba(6,182,212,0.25)', border: 'rgba(6,182,212,0.3)', bg: 'rgba(6,182,212,0.1)' },
                                    { icon: '✨', label: '$AURA', onClick: () => setIsTokenModalOpen(true), glow: 'rgba(234,179,8,0.35)', border: 'rgba(234,179,8,0.35)', bg: 'rgba(234,179,8,0.12)' },
                                    { icon: '✦', label: language === 'tr' ? 'Görüşler' : 'Insights', onClick: handleViewArchive, glow: 'rgba(124,58,237,0.3)', border: 'rgba(124,58,237,0.35)', bg: 'rgba(124,58,237,0.12)' },
                                    { icon: '⚙', label: t.common.settingsButton, onClick: handleOpenSettings, glow: 'rgba(148,163,184,0.2)', border: 'rgba(148,163,184,0.25)', bg: 'rgba(148,163,184,0.07)' },
                                ].map(({ icon, label, onClick, glow, bg }) => (
                                    <motion.button
                                        key={label}
                                        onClick={onClick}
                                        whileHover={{ scale: 1.06, backgroundColor: bg }}
                                        whileTap={{ scale: 0.9 }}
                                        className="flex flex-col items-center gap-1 py-3 px-1 rounded-2xl transition-colors duration-200"
                                        style={{ background: 'transparent' }}
                                    >
                                        <motion.span
                                            className="text-[18px] leading-none"
                                            whileHover={{ scale: 1.2, filter: `drop-shadow(0 0 6px ${glow})` }}
                                            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                                        >{icon}</motion.span>
                                        <span className="text-[9px] font-medium leading-tight text-center tracking-wide"
                                            style={{ color: 'var(--text-tertiary)' }}>
                                            {label}
                                        </span>
                                    </motion.button>
                                ))}
                            </motion.div>
                        </div>
                    </motion.div>
                </ViewTransition>
            )}

            {
                state === "calendar" && (
                    <ViewTransition>
                        <Calendar onSelectDay={handleSelectDay} onBack={handleBackFromCalendar} />
                    </ViewTransition>
                )
            }

            {
                state === "day-detail" && selectedSession && (
                    <ViewTransition>
                        <DayDetail
                            session={selectedSession}
                            onBack={handleBackToCalendar}
                        />
                    </ViewTransition>
                )
            }

            {
                state === "perspective-archive" && (
                    <ViewTransition>
                        <PerspectiveArchive onBack={handleBackFromArchive} onSelectDay={handleSelectDay} />
                    </ViewTransition>
                )
            }

            {
                state === "settings" && (
                    <ViewTransition>
                        <Settings onBack={handleBackFromSettings} />
                    </ViewTransition>
                )
            }

            {
                state === "weekly-report-loading" && (
                    <ViewTransition>
                        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-6">
                            <div className="relative w-24 h-24 flex items-center justify-center">
                                <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)', filter: 'blur(8px)', animation: 'breathe 3s ease-in-out infinite' }} />
                                <div className="absolute inset-0 rounded-full" style={{ border: '1.5px solid transparent', borderTopColor: 'rgba(6,182,212,0.8)', animation: 'spin 1.4s linear infinite' }} />
                                <div className="absolute inset-3 rounded-full" style={{ border: '1.5px solid transparent', borderTopColor: 'rgba(14,165,233,0.7)', animation: 'spin 1s linear infinite reverse' }} />
                                <div className="absolute inset-6 rounded-full" style={{ border: '1px solid transparent', borderTopColor: 'rgba(20,184,166,0.6)', animation: 'spin 0.7s linear infinite' }} />
                                <motion.span className="text-3xl relative z-10" animate={{ y: [0, -5, 2, -3, 0] }} transition={{ duration: 3, repeat: Infinity }}>📊</motion.span>
                            </div>
                            <div className="text-center space-y-1.5">
                                <p className="text-xs tracking-[4px] uppercase font-medium" style={{ color: 'var(--text-tertiary)' }}>
                                    {t.weeklyReport.generating}
                                </p>
                                <div className="flex gap-1 justify-center">
                                    {[0, 1, 2].map(i => (
                                        <motion.div key={i} className="w-1 h-1 rounded-full" style={{ background: 'rgba(6,182,212,0.8)' }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </ViewTransition>
                )
            }

            {
                state === "weekly-report" && weeklyReportData && (
                    <ViewTransition>
                        <div className="animate-enter">
                            <WeeklyReport
                                report={weeklyReportData}
                                onBack={handleBackFromWeeklyReport}
                            />
                        </div>
                    </ViewTransition>
                )
            }

            {
                state === "report-history" && (
                    <ViewTransition>
                        <div className="animate-enter">
                            <WeeklyReportArchive
                                onBack={handleBackFromReportHistory}
                                onSelectReport={handleSelectReport}
                            />
                        </div>
                    </ViewTransition>
                )
            }

            {
                state === "garden" && (
                    <div className="animate-enter">
                        <GardenScreen onBack={handleBackFromGarden} onGoToShop={() => setState("shop")} />
                    </div>
                )
            }

            {
                state === "shop" && (
                    <ViewTransition key="shop">
                        <div className="min-h-screen pt-12 flex flex-col items-center justify-center p-8 text-center bg-black/40 backdrop-blur-xl">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="max-w-md w-full p-12 rounded-[2.5rem] bg-white/5 border border-white/10 shadow-2xl relative overflow-hidden"
                            >
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-indigo-500 to-purple-500" />
                                <div className="text-6xl mb-8">✨</div>
                                <h2 className="text-3xl font-bold text-white mb-4">
                                    {language === 'tr' ? 'Kristal Mağazası' : 'Crystal Shop'}
                                </h2>
                                <p className="text-purple-200/60 mb-12 text-lg">
                                    {language === 'tr' 
                                        ? 'Çok yakında... Farklı kristal türleri için takipte kalın.' 
                                        : 'Coming Soon... Stay tuned for new crystal types.'}
                                </p>
                                <button
                                    onClick={() => setState("garden")}
                                    className="w-full py-4 rounded-2xl bg-white/10 text-white font-medium hover:bg-white/20 transition-all border border-white/10"
                                >
                                    {language === 'tr' ? 'Geri Dön' : 'Go Back'}
                                </button>
                            </motion.div>
                        </div>
                    </ViewTransition>
                )
            }

            {/* Global Overlays */}
            <ReminderOverlay />
            <ToastManager toasts={toasts} removeToast={removeToast} />
        </div >
    );
}

export default App;
