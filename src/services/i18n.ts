// Translation service for Turkish and English

export type Language = 'tr' | 'en';

export interface Translations {
    // Initial Choice
    initialChoice: {
        title: string;
        writeButton: string;
        noWriteButton: string;
    };
    // Write Area
    writeArea: {
        placeholder: string;
        doneButton: string;
        characterCount: string;
        saving: string;
        saved: string;
        draft: string;
    };
    // Mood Selection
    moodSelection: {
        easy: string;
        normal: string;
        hard: string;
        veryHard: string;
    };
    // Mood Actions
    moodActions: {
        noted: string;
        subtitle: string;
    };
    // AI Response
    aiResponse: {
        continue: string;
    };
    // Quiet Thought
    quietThought: {
        close: string;
    };
    // Completed State
    completedState: {
        sentences: string[];
        stored: string;
        returnMessage: string;
    };
    // Calendar
    calendar: {
        backButton: string;
    };
    // Day Detail
    dayDetail: {
        backButton: string;
        viewPerspective: string;
        hidePerspective: string;
        writing: string;
        mood: string;
        aiPerspectiveLabel: string;
    };
    // Perspective Archive
    perspectiveArchive: {
        title: string;
        backButton: string;
        emptyState: string;
        readMore: string;
    };
    // Settings
    settings: {
        title: string;
        language: string;
        background: string;
        typography: string;
        fontDefault: string;
        fontSerif: string;
        fontMono: string;
        backgroundPlain: string;
        backgroundGradient: string;
        backgroundMidnight: string;
        backgroundSunset: string;
        backgroundForest: string;
        backgroundOcean: string;
        dailyReminder: string;
        reminderTime: string;
        backButton: string;
    };
    // Common
    common: {
        perspectivesButton: string;
        calendarButton: string;
        settingsButton: string;
        requestPerspective: string;
        perspectiveSaved: string;
        daysRecorded: string;
        daysLeft: string;
        dayLeft: string;
        back: string;
    };
    // Weekly Report
    weeklyReport: {
        button: string;
        title: string;
        weekOf: string;
        overallPattern: string;
        strengths: string;
        unattended: string;
        insight: string;
        guidance: string;
        generating: string;
        noData: string;
        needMoreDays: string;
        backButton: string;
        archiveTitle: string;
        noReports: string;
        received: string;
    };
    // Monthly Reflection
    monthlyReflection: {
        daysWritten: string;
        mostFrequentMood: string;
        mostCommonWord: string;
        backButton: string;
    };
    // Universe
    universe: {
        title: string;
        subtitle: string;
        today: string;
        journal: string;
        aiReflection: string;
        noEntry: string;
        plantSeed: string; // Keeping key generic if needed, or update to formCrystal
        quietDay: string;
        growthStages: string[];
        moodLabels: Record<string, string>;
        achievements: Record<string, string>;
        statsLabels: {
            entries: string;
            crystals: string;
            fullPower: string;
            avgWords: string;
            mostActive: string;
            season: string;
            achievementsTitle: string;
        };
        crystalSingular: string;
        crystalPlural: string;
        daySingular: string;
        dayPlural: string;
        seasons: Record<string, string>;
    };
    // Onboarding
    onboarding: {
        slide1Title: string;
        slide1Desc: string;
        slide2Title: string;
        slide2Desc: string;
        slide3Title: string;
        slide3Desc: string;
        next: string;
        start: string;
    };
}

const tr: Translations = {
    initialChoice: {
        title: 'Bugün nasıldı?',
        writeButton: 'Yazmak istiyorum',
        noWriteButton: 'Yazmak istemiyorum',
    },
    writeArea: {
        placeholder: 'Bugün nasıldı?',
        doneButton: 'Tamam',
        characterCount: 'karakter',
        saving: 'Kaydediliyor...',
        saved: 'Kaydedildi',
        draft: 'Taslak',
    },
    moodSelection: {
        easy: 'Bugün kolaydı',
        normal: 'Bugün normaldi',
        hard: 'Bugün zordu',
        veryHard: 'Bugün çok zordu',
    },
    moodActions: {
        noted: 'Ruh halin kaydedildi.',
        subtitle: 'Bazen sadece bunu yapmamız gerekir.',
    },
    aiResponse: {
        continue: 'Devam et →',
    },
    quietThought: {
        close: 'Kapat',
    },
    completedState: {
        sentences: [
            'Her gün kendi vaktinde batar.',
            'Dinlenmek de yola dahildir.',
            'Olan oldu, biten bitti.',
            'Şimdi huzur zamanı.',
            'Gece, günü örter.',
            'Söz bitti, sükunet başladı.',
            'Günün kapısı kapandı.',
            'Yarına yer açıldı.',
            'Sessizlik en güzel cevaptır.',
            'Ruhun dinlensin.',
            'Bugünlük bu kadar.',
            'Yıldızlar nöbeti devraldı.',
            'İçindeki ses artık uyuyabilir.',
            'Her son yeni bir başlangıçtır.',
            'Geceyi karşıla.',
            'Düşünceler kuş olup uçtu.',
            'Gökyüzü şimdi sana daha yakın.',
            'Dünya dönmeye devam ediyor, sen durabilirsin.',
            'Bırak, su yatağını bulsun.',
            'Hüzün de neşe de misafirdir, gelir ve geçer.',
            'Karanlık, ışığın dinlendiği yerdir.',
            'Gözlerini kapat, içindeki evrene bak.',
            'Yaprak dalından düştü, toprak onu kucakladı.',
            'Rüzgar dindi, deniz duruldu.',
            'Bugün heybene ne koyduysan, o seninledir.',
            'Yüklerini kapının dışında bırak.',
            'Uykunun şifalı kollarına güven.',
            'Her nefes yeni bir hayattır.',
            'Zaman, en adil yargıçtır.',
            'Kalbinin ritmi gecenin ninnisi olsun.',
            'Yarın, henüz yazılmamış bir mektuptur.',
            'Gölgeler uzadı, güneş dinlenmeye çekildi.',
            'Bugün elinden geleni yaptın, bu yeterli.',
            'Eksik kalan ne varsa, yarına emanet.',
            'Zihin susunca, kalp konuşur.',
            'Bazen durmak, en büyük eylemdir.',
            'Gece, ruhun aynasıdır.',
            'Kendine şefkat göster, bugün savaştın.',
            'Ay ışığı yaralarını sarsın.',
            'Sessizliğin sesini dinle.',
            'Geçmiş artık bir anı, gelecek ise bir umut.',
            'Şimdi, sadece şu an var.',
            'Derin bir nefes al ve her şeyi serbest bırak.',
            'Hayat, nefesler arasındadır.',
            'Kendinle barış, gün bitti.',
            'Rüyalar alemine yolculuk vakti.',
            'Gece, sırları saklar ve seni korur.',
            'Sabah ola, hayrola.',
            'Yorgunluk, emeğin kanıtıdır.',
            'Huzur, kabul edişle başlar.',
        ],
        stored: 'Düşüncelerin güvende saklandı.',
        returnMessage: 'Hazır olduğunda geri dön.',
    },
    calendar: {
        backButton: 'Geri',
    },
    dayDetail: {
        backButton: 'Geri',
        viewPerspective: 'AI Perspektifini Gör',
        hidePerspective: 'Gizle',
        writing: 'Yazı',
        mood: 'Ruh Hali',
        aiPerspectiveLabel: 'AI Perspektifi',
    },
    perspectiveArchive: {
        title: 'Perspektifler',
        backButton: 'Geri',
        emptyState: 'Henüz hiç perspektif yok. İstek yaptıktan sonra burada görünecekler.',
        readMore: 'Devam et →',
    },
    settings: {
        title: 'Ayarlar',
        language: 'Dil',
        background: 'Arka Plan',
        typography: 'Yazı Tipi',
        fontDefault: 'Modern (Sans)',
        fontSerif: 'Klasik (Serif)',
        fontMono: 'Daktilo (Mono)',
        backgroundPlain: 'Sade',
        backgroundGradient: 'Gradient',
        backgroundMidnight: 'Gece Yarısı',
        backgroundSunset: 'Gün Batımı',
        backgroundForest: 'Orman',
        backgroundOcean: 'Okyanus',
        dailyReminder: 'Günlük Hatırlatıcı',
        reminderTime: 'Hatırlatma Zamanı',
        backButton: 'Geri',
    },
    common: {
        perspectivesButton: 'Perspektifler ✨',
        calendarButton: 'Ruh Evrenim',
        settingsButton: 'Ayarlar',
        requestPerspective: 'Ne fark ettiğini göster',
        perspectiveSaved: 'Perspektif kaydedildi ✓',
        daysRecorded: 'gün kaydedildi',
        daysLeft: 'gün kaldı',
        dayLeft: 'gün kaldı',
        back: 'Geri',
    },
    weeklyReport: {
        button: 'Bu Hafta Ne Yaptım?',
        title: 'Haftalık Rapor',
        weekOf: 'Hafta:',
        overallPattern: 'Haftanın Genel Kalbi',
        strengths: 'İyi Yaptıkların',
        unattended: 'İhmal Edilmiş Olabilecek',
        insight: 'Derin İçgörü',
        guidance: 'İleriye Dönük Rehberlik',
        generating: 'Rapor oluşturuluyor...',
        noData: 'Bu hafta yeterli veri yok',
        needMoreDays: 'En az 3 gün kayıt gerekli',
        backButton: 'Geri',
        archiveTitle: 'Rapor Geçmişi',
        noReports: 'Henüz rapor oluşturulmadı. Raporların burada listelenecek.',
        received: 'Haftalık Rapor Alındı',
    },
    monthlyReflection: {
        daysWritten: 'Yazılan Günler',
        mostFrequentMood: 'En Sık Hissedilen',
        mostCommonWord: 'En Çok Kullanılan Kelime',
        backButton: 'Geri',
    },
    universe: {
        title: 'Ruh Evreni',
        subtitle: 'Evreni içinde keşfet',
        today: 'BUGÜN',
        journal: 'Günlük',
        aiReflection: 'AI Yansıması',
        noEntry: 'Bu gün için henüz kayıt yok.',
        plantSeed: 'Geri dön ve bir şeyler yaz, kristal oluştur! ◈',
        quietDay: 'Evrende sessiz bir gün. 🌙',
        growthStages: ['◈ Oluşuyor', '🔮 Kristalleşiyor', '💎 Büyüyor', '💫 Parlıyor', '🪐 Tam Güç'],
        moodLabels: {
            easy: 'İyi Gün',
            normal: 'Normal',
            hard: 'Zor',
            'very-hard': 'Çok Zor',
            happy: 'Mutlu',
            calm: 'Sakin',
            focused: 'Odaklanmış',
            tired: 'Yorgun',
            confused: 'Karışık',
            melancholic: 'Melankolik',
            productive: 'Verimli',
        },
        achievements: {
            first: 'İlk Kristal',
            three: '3 Kristal Koleksiyonu',
            week: '7 Gün Seri',
            twoweek: '14 Gün İmparatorluğu',
            month: '30 Gün Efsanesi',
            bloom5: '5 Kristal',
            bloom10: '10 Kristal',
            writer: 'Hikayeci',
        },
        statsLabels: {
            entries: 'Kayıtlar',
            crystals: 'Kristaller',
            fullPower: 'Tam Güç',
            avgWords: 'Ort. Harf',
            mostActive: 'En aktif',
            season: 'Mevsim',
            achievementsTitle: 'Başarılar',
        },
        crystalSingular: 'kristal',
        crystalPlural: 'kristal',
        daySingular: 'gün',
        dayPlural: 'gün',
        seasons: {
            winter: 'Kış',
            spring: 'İlkbahar',
            summer: 'Yaz',
            autumn: 'Sonbahar',
        },
    },
    onboarding: {
        slide1Title: 'Zihnini Boşalt',
        slide1Desc: 'Her akşam gününü gözden geçir, duygularını yazarak hafifle. İçindeki gürültüyü kelimelere dök.',
        slide2Title: 'Emeğin Güvende',
        slide2Desc: 'Tüm yazdıkların ve hislerin sadece senin cihazında kalır. Senin dışında kimse göremez.',
        slide3Title: 'Evrenini Büyüt',
        slide3Desc: 'Yazdığın her gün ruh evreniyle bir kristal oluşturur. Kendi duygusal galaksini keşfet.',
        next: 'İleri →',
        start: 'Hemen Başla',
    },
};

const en: Translations = {
    initialChoice: {
        title: 'How was your day?',
        writeButton: 'I want to write',
        noWriteButton: 'I don\'t want to write',
    },
    writeArea: {
        placeholder: 'How was your day?',
        doneButton: 'Done',
        characterCount: 'characters',
        saving: 'Saving...',
        saved: 'Saved',
        draft: 'Draft',
    },
    moodSelection: {
        easy: 'Today was easy',
        normal: 'Today was normal',
        hard: 'Today was hard',
        veryHard: 'Today was very hard',
    },
    moodActions: {
        noted: 'Your mood has been noted.',
        subtitle: 'Sometimes that\'s all we need to do.',
    },
    aiResponse: {
        continue: 'Continue →',
    },
    quietThought: {
        close: 'Close',
    },
    completedState: {
        sentences: [
            'The day has found its quiet.',
            'Rest is a form of doing.',
            'What is done, is done.',
            'Peace begins with a pause.',
            'Tomorrow is a new page.',
            'Let the silence speak.',
            'The stars take over now.',
            'Make space for tomorrow.',
            'Silence is a kind of answer.',
            'Let your soul rest.',
            'That is enough for today.',
            'The inner voice can sleep now.',
            'Every end is a new beginning.',
            'Welcome the night.',
            'Thoughts have flown away like birds.',
            'The ink has dried.',
            'The sky is holding space for you.',
            'The world keeps spinning; you can stop.',
            'Let the water find its course.',
            'Joy and sorrow are guests; allow them to pass.',
            'Darkness is where the light rests.',
            'Close your eyes and look within.',
            'The leaf has fallen; the earth embraces it.',
            'The wind has settled, the sea is calm.',
            'Leave your burdens at the door.',
            'Trust in the healing arms of sleep.',
            'Every breath is a new life.',
            'Time clarifies all things.',
            'Let your heartbeat be the night\'s lullaby.',
            'Tomorrow is a letter yet to be written.',
            'Shadows lengthen; the sun retires.',
            'You did your best today; that is enough.',
            'What remains unfinished belongs to tomorrow.',
            'When the mind is silent, the heart speaks.',
            'Sometimes, stopping is the greatest action.',
            'Night is the mirror of the soul.',
            'Be kind to yourself; you fought today.',
            'Let the moonlight soothe you.',
            'Listen to the sound of silence.',
            'The past is a memory; the future is a hope.',
            'Now, there is only this moment.',
            'Take a deep breath and let everything go.',
            'Life happens between breaths.',
            'Make peace with yourself; the day is done.',
            'It is time to journey into dreams.',
            'The night keeps secrets and keeps you safe.',
            'Morning brings new light.',
            'Weariness is the proof of effort.',
            'Peace begins with acceptance.',
            'The book of today is closed.',
        ],
        stored: 'Your thoughts have been safely stored.',
        returnMessage: 'Return whenever you\'re ready.',
    },
    calendar: {
        backButton: 'Back',
    },
    dayDetail: {
        backButton: 'Back',
        viewPerspective: 'View AI Perspective',
        hidePerspective: 'Hide',
        writing: 'Writing',
        mood: 'Mood',
        aiPerspectiveLabel: 'AI Perspective',
    },
    perspectiveArchive: {
        title: 'Perspectives',
        backButton: 'Back',
        emptyState: "No perspectives yet. They'll appear here after you request them.",
        readMore: 'Read more →',
    },
    settings: {
        title: 'Settings',
        language: 'Language',
        background: 'Background',
        typography: 'Typography',
        fontDefault: 'Modern (Sans)',
        fontSerif: 'Classic (Serif)',
        fontMono: 'Typewriter (Mono)',
        backgroundPlain: 'Plain',
        backgroundGradient: 'Gradient',
        backgroundMidnight: 'Midnight',
        backgroundSunset: 'Sunset',
        backgroundForest: 'Forest',
        backgroundOcean: 'Ocean',
        dailyReminder: 'Daily Reminder',
        reminderTime: 'Reminder Time',
        backButton: 'Back',
    },
    common: {
        perspectivesButton: 'Perspectives ✨',
        calendarButton: 'Soul Universe',
        settingsButton: 'Settings',
        requestPerspective: 'Show me what you\'ve noticed',
        perspectiveSaved: 'Perspective saved ✓',
        daysRecorded: 'days recorded',
        daysLeft: 'days left',
        dayLeft: 'day left',
        back: 'Back',
    },
    weeklyReport: {
        button: 'My Week',
        title: 'Weekly Report',
        weekOf: 'Week of:',
        overallPattern: 'Overall Pattern of the Week',
        strengths: 'What You Did Well',
        unattended: 'What May Have Been Left Unattended',
        insight: 'Deeper Insight',
        guidance: 'Forward-Looking Guidance',
        generating: 'Generating report...',
        noData: 'Not enough data this week',
        needMoreDays: 'At least 3 days needed',
        backButton: 'Back',
        archiveTitle: 'Report History',
        noReports: 'No reports yet. They will appear here.',
        received: 'Weekly Report Received',
    },
    monthlyReflection: {
        daysWritten: 'Days Written',
        mostFrequentMood: 'Most Frequent Mood',
        mostCommonWord: 'Most Common Word',
        backButton: 'Back',
    },
    universe: {
        title: 'Soul Universe',
        subtitle: 'Explore your inner cosmos',
        today: 'TODAY',
        journal: 'Journal',
        aiReflection: 'AI Reflection',
        noEntry: 'No entry for this day yet.',
        plantSeed: 'Go back and write something to form a crystal! ◈',
        quietDay: 'A quiet day in the cosmos. 🌙',
        growthStages: ['◈ Forming', '🔮 Crystallizing', '💎 Growing', '💫 Glowing', '🪐 Full Power'],
        moodLabels: {
            easy: 'Good Day',
            normal: 'Okay',
            hard: 'Tough',
            'very-hard': 'Very Hard',
            happy: 'Happy',
            calm: 'Calm',
            focused: 'Focused',
            tired: 'Tired',
            confused: 'Confused',
            melancholic: 'Melancholic',
            productive: 'Productive',
        },
        achievements: {
            first: 'First Crystal',
            three: '3-Crystal Collection',
            week: '7-Day Streak',
            twoweek: '14-Day Empire',
            month: '30-Day Legend',
            bloom5: '5 Crystals',
            bloom10: '10 Crystals',
            writer: 'Storyteller',
        },
        statsLabels: {
            entries: 'Entries',
            crystals: 'Crystals',
            fullPower: 'Full Power',
            avgWords: 'Avg Chars',
            mostActive: 'Most active',
            season: 'Season',
            achievementsTitle: 'Achievements',
        },
        crystalSingular: 'crystal',
        crystalPlural: 'crystals',
        daySingular: 'day',
        dayPlural: 'days',
        seasons: {
            winter: 'Winter',
            spring: 'Spring',
            summer: 'Summer',
            autumn: 'Autumn',
        },
    },
    onboarding: {
        slide1Title: 'Clear Your Mind',
        slide1Desc: 'Review your day every evening, lighten your load by writing. Pour the inner noise into words.',
        slide2Title: 'Your Data is Safe',
        slide2Desc: 'Everything you write and feel stays purely on your device. Only you can see it.',
        slide3Title: 'Grow Your Universe',
        slide3Desc: 'Every day you write creates a crystal in your soul universe. Discover your emotional galaxy.',
        next: 'Next →',
        start: 'Start Now',
    },
};

const translations: Record<Language, Translations> = {
    tr,
    en,
};

export function getTranslations(language: Language): Translations {
    return translations[language];
}
