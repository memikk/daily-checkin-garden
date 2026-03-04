import { useState, useEffect } from "react";
import { WriteArea } from "./components/WriteArea";
import { AIResponse } from "./components/AIResponse";
import { MoodSelection } from "./components/MoodSelection";
import { MoodActions } from "./components/MoodActions";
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
import {
    generateAIResponse,
    generateWeeklyReport,
    type AIResponseData,
    type WeeklyReportData
} from "./services/ai";
import {
    isTodayCompleted,
    saveMoodSession,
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
import { type Language } from "./services/i18n";

type AppState = "language-select" | "initial" | "writing" | "mood-select" | "mood-actions" | "response" | "loading" | "completed" | "calendar" | "day-detail" | "perspective-archive" | "settings" | "weekly-report" | "weekly-report-loading" | "report-history" | "garden";
type Mood = 'easy' | 'normal' | 'hard' | 'very-hard';

declare global {
    interface Window {
        hasGeneratedWeeklyReport?: boolean;
    }
}

function App() {
    const { t, language, setLanguage } = useLanguage();
    const { backgroundStyle } = useBackground();
    const [state, setState] = useState<AppState>("initial");
    const [previousState, setPreviousState] = useState<AppState>("writing");
    const [aiResponse, setAiResponse] = useState<AIResponseData | null>(null);
    const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
    const [moodResponseText, setMoodResponseText] = useState<string>("");
    const [selectedSession, setSelectedSession] = useState<Session | null>(null);
    const [weeklyReportData, setWeeklyReportData] = useState<WeeklyReportData | null>(null);
    const [loading, setLoading] = useState(true);

    // Apply background style to body
    useEffect(() => {
        // Remove all background classes
        document.body.classList.remove('bg-gradient', 'bg-midnight', 'bg-sunset', 'bg-forest', 'bg-ocean');

        // Add selected background class if not plain
        if (backgroundStyle !== 'plain') {
            document.body.classList.add(`bg-${backgroundStyle}`);
        }
    }, [backgroundStyle]);

    // Check language preference and today's completion on mount
    useEffect(() => {
        if (!hasLanguagePreference()) {
            setState("language-select");
        } else if (isTodayCompleted()) {
            setState("completed");
        } else {
            // Direct to writing/mood selection (new flow)
            setState("writing");
        }
        setLoading(false);
    }, []);

    // Expose test data creator to console
    useEffect(() => {
        (window as any).createTestData = () => {
            const getDaysAgo = (days: number) => {
                const date = new Date();
                date.setDate(date.getDate() - days);
                return date.toISOString().split('T')[0];
            };

            const getTodayString = () => new Date().toISOString().split('T')[0];

            const testSessions: Session[] = [
                {
                    date: getDaysAgo(5),
                    completed: true,
                    hasWriting: true,
                    writingText: 'Bugün biraz daha rahat bir gündü. Sabah erken kalktım ve spor yaptım, bu beni çok iyi hissettirdi. Öğleden sonra arkadaşlarımla kahve içtik ve uzun zamandır görmediğim insanlarla sohbet ettim. Bazen hayatın küçük anlarının ne kadar değerli olduğunu unutuyoruz. Bugün bunu hatırladım.',
                    timestamp: Date.now() - (5 * 24 * 60 * 60 * 1000)
                },
                {
                    date: getDaysAgo(4),
                    completed: true,
                    hasWriting: true,
                    writingText: 'Bugün çok stresli bir gündü. İşte büyük bir proje teslim etmem gerekiyordu ve son dakikaya kadar çalıştım. Her şey yolunda gitti ama süreç gerçekten yorucuydu. Akşam eve geldiğimde kafamı dinlemek için müzik dinledim. Bazen kendime zaman ayırmayı unutuyorum, bu konuda daha dikkatli olmalıyım.',
                    timestamp: Date.now() - (4 * 24 * 60 * 60 * 1000)
                },
                {
                    date: getDaysAgo(3),
                    completed: true,
                    hasMood: true,
                    mood: 'hard',
                    timestamp: Date.now() - (3 * 24 * 60 * 60 * 1000)
                },
                {
                    date: getDaysAgo(2),
                    completed: true,
                    hasWriting: true,
                    writingText: 'Bugün kendimi çok mutlu hissettim. Sabah güneşli bir havayla uyandım ve bütün gün enerjim yüksekti. Ailemle birlikte dışarı çıktık, yemek yedik ve uzun bir yürüyüş yaptık. Bu tür günler bana hayatın ne kadar güzel olabileceğini hatırlatıyor. Keşke her gün böyle olsa.',
                    timestamp: Date.now() - (2 * 24 * 60 * 60 * 1000)
                },
                {
                    date: getDaysAgo(1),
                    completed: true,
                    hasWriting: true,
                    writingText: 'Bugün biraz karışık duygular içindeyim. Sabah işe giderken trafik çok kötüydü ve geç kaldım. Ama öğleden sonra güzel bir haber aldım ve moralim düzeldi. Hayat bazen böyle, bir anda her şey değişebiliyor. Akşam eve geldiğimde kendime bir çay yaptım ve kitap okudum. Huzurlu bir akşam geçirdim.',
                    timestamp: Date.now() - (1 * 24 * 60 * 60 * 1000)
                },
                {
                    date: getTodayString(),
                    completed: true,
                    hasWriting: true,
                    writingText: 'Bugün kendime bir söz verdim: Daha fazla anın tadını çıkaracağım. Geçmişe takılıp kalmak veya gelecek için endişelenmek yerine, şu anın güzelliğini görmeye çalışacağım. Bu farkındalık bana huzur veriyor.',
                    timestamp: Date.now()
                }
            ];

            console.log('💾 Saving new test data...');
            localStorage.setItem('night-app-sessions', JSON.stringify(testSessions));
            // Also clear any existing weekly report to force regeneration
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith('weekly-report-')) {
                    localStorage.removeItem(key);
                }
            });
            console.log('✅ Test data created! 6 days of detailed entries.');
            console.log('🔄 Reloading page...');
            window.location.reload();
        };
    }, []);

    const handleViewReportHistory = () => {
        setState("report-history");
    };

    const handleBackFromReportHistory = () => {
        if (isTodayCompleted()) {
            setState("completed");
        } else {
            setState("writing");
        }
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

    const handleMoodSelect = (mood: Mood) => {
        setSelectedMood(mood);
        saveMoodSession(mood);

        // Show mood action feedback
        setState("mood-actions");
    };

    const handleCloseFromMoodActions = () => {
        setState("completed");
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
        setState("completed");
    };

    const handleViewArchive = () => {
        setState("perspective-archive");
    };

    const handleBackFromArchive = () => {
        setState("completed");
    };

    const handleLanguageSelect = (lang: Language) => {
        setLanguage(lang);
        if (isTodayCompleted()) {
            setState("completed");
        } else {
            setState("writing");
        }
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
            console.error('❌ Failed to generate weekly report:', error);
            alert('Failed to generate report. Please try again.');
            setState("completed");
        }
    };

    const handleBackFromWeeklyReport = () => {
        setState("completed");
    };

    const handleViewGarden = () => {
        setState("garden");
    };

    const handleBackFromGarden = () => {
        setState("completed");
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
            console.error('❌ Gemini API failed - going back to completed');
            setState("completed");
        }
    };


    if (loading) {
        return null;
    }

    return (
        <div className="app-container">
            {state === "language-select" && (
                <ViewTransition>
                    <LanguageSelector onSelectLanguage={handleLanguageSelect} />
                </ViewTransition>
            )}

            {/* InitialChoice removed - direct flow to WriteArea */}

            {state === "writing" && (
                <ViewTransition>
                    <WriteArea
                        onSubmit={handleCheckInSubmit}
                    />
                </ViewTransition>
            )}

            {state === "mood-select" && (
                <ViewTransition>
                    <MoodSelection
                        onMoodSelected={handleMoodSelect}
                        onBack={() => setState("initial")}
                    />
                </ViewTransition>
            )}

            {state === "mood-actions" && selectedMood && (
                <ViewTransition>
                    <MoodActions
                        mood={selectedMood}
                        onClose={handleCloseFromMoodActions}
                    />
                </ViewTransition>
            )}

            {state === "loading" && (
                <ViewTransition>
                    <div className="flex flex-col items-center justify-center py-24 gap-5">
                        <div className="relative w-20 h-20 flex items-center justify-center">
                            {/* Outer orbit */}
                            <div className="absolute inset-0 rounded-full"
                                style={{
                                    border: '2px solid transparent',
                                    borderTopColor: 'rgba(20,184,166,0.7)',
                                    borderRightColor: 'rgba(20,184,166,0.2)',
                                    animation: 'spin 1.2s linear infinite',
                                }}
                            />
                            {/* Inner orbit */}
                            <div className="absolute inset-3 rounded-full"
                                style={{
                                    border: '1.5px solid transparent',
                                    borderTopColor: 'rgba(134,239,172,0.6)',
                                    animation: 'spin 0.8s linear infinite reverse',
                                }}
                            />
                            <span className="text-3xl relative z-10" style={{ animation: 'float-orb 2s ease-in-out infinite' }}>🌱</span>
                        </div>
                        <p className="text-theme-tertiary font-light text-xs tracking-[3px] uppercase opacity-50">
                            {language === 'tr' ? 'Düşünüyorum…' : 'Thinking…'}
                        </p>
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
                    <div className="flex flex-col justify-center min-h-[85vh] space-y-8">
                        <CompletedState />

                        {/* ── Action Cards ── */}
                        <div className="max-w-sm mx-auto w-full px-5 space-y-5">

                            {/* Garden Feature Card */}
                            <button
                                onClick={handleViewGarden}
                                className="w-full relative overflow-hidden rounded-3xl transition-all duration-300 hover:scale-[1.015] active:scale-[0.98] group"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(34,197,94,0.18) 0%, rgba(20,184,166,0.14) 55%, rgba(14,165,233,0.12) 100%)',
                                    border: '1.5px solid rgba(34,197,94,0.32)',
                                    backdropFilter: 'blur(16px)',
                                    boxShadow: '0 8px 32px rgba(20,184,166,0.18), 0 2px 8px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.55)',
                                }}
                            >
                                <div className="relative px-5 py-4 flex items-center justify-between">
                                    {/* Subtle gradient sweep on hover */}
                                    <div
                                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 rounded-3xl"
                                        style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%)' }}
                                    />
                                    <div className="text-left relative z-10">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span
                                                className="font-semibold text-[15px]"
                                                style={{
                                                    fontFamily: 'var(--font-display)',
                                                    color: 'var(--text-primary)',
                                                    fontStyle: 'italic',
                                                }}
                                            >
                                                {t.garden.title}
                                            </span>
                                        </div>
                                        <p className="text-xs font-light" style={{ color: 'var(--text-secondary)', opacity: 0.8 }}>{t.garden.subtitle}</p>
                                    </div>
                                    <div className="flex items-center gap-2 relative z-10">
                                        <span className="text-3xl" style={{ animation: 'float-orb 4s ease-in-out infinite' }}>🌻</span>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" opacity="0.6">
                                            <path d="M9 18l6-6-6-6" />
                                        </svg>
                                    </div>
                                </div>
                            </button>

                            {/* Perspective + Weekly in one panel */}
                            <div className="rounded-3xl overflow-hidden"
                                style={{
                                    background: 'var(--glass-bg)',
                                    backdropFilter: 'blur(16px)',
                                    border: '1px solid var(--glass-border)',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                                }}
                            >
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
                                        <div className="px-5 pt-5 pb-4 border-b" style={{ borderColor: 'var(--glass-border)' }}>
                                            <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: 'var(--text-tertiary)', opacity: 0.6 }}>
                                                {t.dayDetail.aiPerspectiveLabel}
                                            </p>
                                            <button
                                                onClick={isReady && !alreadyRequested ? handleRequestPerspective : undefined}
                                                disabled={!isReady || !!alreadyRequested}
                                                className="w-full py-3.5 rounded-2xl font-medium text-sm transition-all duration-300 active:scale-[0.97]"
                                                style={{
                                                    background: alreadyRequested
                                                        ? 'rgba(34,197,94,0.15)'
                                                        : isReady
                                                            ? 'linear-gradient(135deg, #7c3aed, #a855f7)'
                                                            : 'var(--btn-bg)',
                                                    color: alreadyRequested
                                                        ? '#4ade80'
                                                        : isReady
                                                            ? '#fff'
                                                            : 'var(--text-tertiary)',
                                                    border: alreadyRequested ? '1px solid rgba(34,197,94,0.2)' : '1px solid transparent',
                                                    boxShadow: isReady && !alreadyRequested ? '0 6px 20px rgba(124,58,237,0.25)' : 'none',
                                                    cursor: isReady && !alreadyRequested ? 'pointer' : 'default',
                                                }}
                                            >
                                                {buttonText}
                                            </button>
                                            <p className="text-center text-xs mt-2" style={{ color: 'var(--text-tertiary)', opacity: 0.5 }}>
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
                                    const buttonText = isReady
                                        ? (isReceived ? t.weeklyReport.received : t.weeklyReport.button)
                                        : `${3 - count} ${t.common.daysLeft}`;

                                    return (
                                        <div className="px-5 pt-4 pb-5">
                                            <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: 'var(--text-tertiary)', opacity: 0.6 }}>
                                                {t.weeklyReport.title}
                                            </p>
                                            <button
                                                onClick={isReady && !isReceived ? handleViewWeeklyReport : undefined}
                                                disabled={!isReady || isReceived}
                                                className="w-full py-3.5 rounded-2xl font-medium text-sm transition-all duration-300 active:scale-[0.97]"
                                                style={{
                                                    background: isReceived
                                                        ? 'rgba(34,197,94,0.15)'
                                                        : isReady
                                                            ? 'linear-gradient(135deg, #0ea5e9, #14b8a6)'
                                                            : 'var(--btn-bg)',
                                                    color: isReceived
                                                        ? '#4ade80'
                                                        : isReady
                                                            ? '#fff'
                                                            : 'var(--text-tertiary)',
                                                    border: isReceived ? '1px solid rgba(34,197,94,0.2)' : '1px solid transparent',
                                                    boxShadow: isReady && !isReceived ? '0 6px 20px rgba(14,165,233,0.22)' : 'none',
                                                    cursor: isReady && !isReceived ? 'pointer' : 'default',
                                                }}
                                            >
                                                {buttonText}
                                            </button>
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>

                        {/* ── Bottom Navigation Bar ── */}
                        <div className="max-w-sm mx-auto w-full px-5">
                            <div
                                className="grid grid-cols-4 gap-1.5 p-2 rounded-3xl"
                                style={{
                                    background: 'var(--glass-bg)',
                                    backdropFilter: 'blur(20px) saturate(1.3)',
                                    border: '1px solid var(--glass-border)',
                                    boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 var(--glass-highlight)',
                                }}
                            >
                                {[
                                    { icon: '🌿', label: t.common.calendarButton, onClick: handleViewGarden, accent: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.22)', textColor: '#15803d' },
                                    { icon: '📋', label: language === 'tr' ? 'Raporlar' : 'Reports', onClick: handleViewReportHistory, accent: 'rgba(14,165,233,0.1)', border: 'rgba(14,165,233,0.2)', textColor: '#0369a1' },
                                    { icon: '✨', label: language === 'tr' ? 'Perspektif' : 'Insights', onClick: handleViewArchive, accent: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.2)', textColor: '#6d28d9' },
                                    { icon: '⚙️', label: t.common.settingsButton, onClick: handleOpenSettings, accent: 'rgba(107,114,128,0.08)', border: 'rgba(107,114,128,0.18)', textColor: '#374151' },
                                ].map(({ icon, label, onClick, accent, border }) => (
                                    <button
                                        key={label}
                                        onClick={onClick}
                                        className="flex flex-col items-center gap-1 py-2.5 px-1 rounded-2xl transition-all duration-200 active:scale-90 hover:scale-105 group"
                                        style={{
                                            background: 'transparent',
                                        }}
                                        onMouseEnter={(e) => {
                                            (e.currentTarget as HTMLButtonElement).style.background = accent;
                                            (e.currentTarget as HTMLButtonElement).style.border = `1px solid ${border}`;
                                        }}
                                        onMouseLeave={(e) => {
                                            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                                            (e.currentTarget as HTMLButtonElement).style.border = '1px solid transparent';
                                        }}
                                    >
                                        <span className="text-[20px] leading-none group-hover:scale-110 transition-transform duration-200">{icon}</span>
                                        <span
                                            className="text-[9px] font-medium leading-tight text-center mt-0.5"
                                            style={{ color: 'var(--text-tertiary)', opacity: 0.65 }}
                                        >
                                            {label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </ViewTransition>
            )}

            {state === "calendar" && (
                <ViewTransition>
                    <Calendar onSelectDay={handleSelectDay} onBack={handleBackFromCalendar} />
                </ViewTransition>
            )}

            {state === "day-detail" && selectedSession && (
                <ViewTransition>
                    <DayDetail
                        session={selectedSession}
                        onBack={handleBackToCalendar}
                    />
                </ViewTransition>
            )}

            {state === "perspective-archive" && (
                <ViewTransition>
                    <PerspectiveArchive onBack={handleBackFromArchive} onSelectDay={handleSelectDay} />
                </ViewTransition>
            )}

            {state === "settings" && (
                <ViewTransition>
                    <Settings onBack={handleBackFromSettings} />
                </ViewTransition>
            )}

            {state === "weekly-report-loading" && (
                <ViewTransition>
                    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-5 animate-enter">
                        <div className="relative w-20 h-20 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full"
                                style={{
                                    border: '2px solid transparent',
                                    borderTopColor: 'rgba(14,165,233,0.7)',
                                    borderRightColor: 'rgba(14,165,233,0.15)',
                                    animation: 'spin 1.2s linear infinite',
                                }}
                            />
                            <div className="absolute inset-3 rounded-full"
                                style={{
                                    border: '1.5px solid transparent',
                                    borderTopColor: 'rgba(20,184,166,0.5)',
                                    animation: 'spin 0.8s linear infinite reverse',
                                }}
                            />
                            <span className="text-3xl relative z-10" style={{ animation: 'float-orb 2s ease-in-out infinite' }}>📋</span>
                        </div>
                        <p className="text-theme-tertiary font-light text-xs tracking-[3px] uppercase opacity-50">
                            {t.weeklyReport.generating}
                        </p>
                    </div>
                </ViewTransition>
            )}

            {state === "weekly-report" && weeklyReportData && (
                <ViewTransition>
                    <div className="animate-enter">
                        <WeeklyReport
                            report={weeklyReportData}
                            onBack={handleBackFromWeeklyReport}
                        />
                    </div>
                </ViewTransition>
            )}

            {state === "report-history" && (
                <ViewTransition>
                    <div className="animate-enter">
                        <WeeklyReportArchive
                            onBack={handleBackFromReportHistory}
                            onSelectReport={handleSelectReport}
                        />
                    </div>
                </ViewTransition>
            )}

            {state === "garden" && (
                <GardenScreen onBack={handleBackFromGarden} />
            )}
        </div>
    );
}

export default App;
