import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import webpush from 'web-push';
import cron from 'node-cron';
import { generatePerspective, generateWeeklyReportAI } from './gemini.js';
import db, { initDB } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Database
initDB();

// Middleware
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like file:// or mobile apps)
        if (!origin) return callback(null, true);

        const allowedOrigins = [
            'http://localhost:5173',
            'http://localhost:5174',
            'http://localhost:5175',
            'http://localhost:4173',
            'https://auracale.xyz',
            'https://www.auracale.xyz',
            'https://auracale-app.onrender.com'
        ];

        // Add dynamically configured frontend URL (e.g., from Vercel/Netlify)
        if (process.env.FRONTEND_URL) {
            allowedOrigins.push(process.env.FRONTEND_URL);
        }

        if (allowedOrigins.includes(origin) || origin.startsWith('file://') || origin.startsWith('capacitor://') || origin.startsWith('ionic://') || origin.endsWith('vercel.app') || origin.endsWith('onrender.com')) {
            return callback(null, true);
        }

        // Catch-all for Capacitor/mobile which sometimes uses random localhost ports
        if (origin.startsWith('http://localhost:')) {
            return callback(null, true);
        }

        callback(new Error('Not allowed by CORS: ' + origin));
    },
    credentials: true
}));
app.use(express.json());

// Configure Web Push
const cleanKey = (key) => key ? key.replace(/[\s"']/g, '') : null;
const vapidPublicKey = cleanKey(process.env.VAPID_PUBLIC_KEY);
const vapidPrivateKey = cleanKey(process.env.VAPID_PRIVATE_KEY);

if (vapidPublicKey && vapidPrivateKey) {
    try {
        webpush.setVapidDetails(
            'mailto:support@auracale.xyz',
            vapidPublicKey,
            vapidPrivateKey
        );
        console.log('📬 Web Push VAPID keys configured');
    } catch (err) {
        console.error('🔥 VAPID Config Error:', err.message);
    }
} else {
    console.warn('⚠️ Web Push VAPID keys missing! Push notifications will not work.');
}

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Night app backend running' });
});

/**
 * In-memory active users tracker (Privacy-first: no IDs, just timestamps of last clear)
 * Key: IP or simple hash (kept only in memory)
 * Value: timestamp
 */
const activeUsers = new Map();
const ACTIVE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

// Clean up stale users periodically
setInterval(() => {
    const now = Date.now();
    for (const [key, lastSeen] of activeUsers.entries()) {
        if (now - lastSeen > ACTIVE_TIMEOUT_MS) {
            activeUsers.delete(key);
        }
    }
}, 60 * 1000); // Check every minute

/**
 * GET /api/community/pulse
 * Registers a heartbeat and returns the current active user count.
 */
app.get('/api/community/pulse', (req, res) => {
    try {
        // Use ip as a totally anonymous heartbeat distinct identifier
        // For privacy, we don't log or store it to db, just keep it in memory for 5 mins
        const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';

        activeUsers.set(ip, Date.now());

        // Base starting point to make app not feel dead if it just rebooted, 
        // gradually we can remove the "+ 12" if traffic is consistently high.
        // But for now, returning actual mapped size + a small baseline ensures it never says "1"
        const count = activeUsers.size;

        res.json({ count: count > 3 ? count : count + 12 });
    } catch (error) {
        res.json({ count: 12 }); // Safe fallback
    }
});

/**
 * GET /api/garden
 * Retrieve entries for the current month
 */
app.get('/api/garden', (req, res) => {
    try {
        const { start, end } = req.query; // YYYY-MM-DD

        // Ensure 'is_sacrificed' column exists
        try {
            db.exec('ALTER TABLE entries ADD COLUMN is_sacrificed INTEGER DEFAULT 0');
        } catch (e) {
            // Ignore if column already exists
        }

        let query = 'SELECT * FROM entries WHERE is_sacrificed = 0';
        const params = [];

        if (start && end) {
            query += ' AND date BETWEEN ? AND ?';
            params.push(start, end);
        }

        const entries = db.prepare(query).all(...params);
        res.json(entries);
    } catch (error) {
        console.error('Error fetching garden data:', error);
        res.status(500).json({ error: 'Failed to fetch garden data' });
    }
});

/**
 * DELETE /api/garden
 * Clear all garden entries (full data reset)
 */
app.delete('/api/garden', (req, res) => {
    try {
        db.exec('DELETE FROM entries');
        console.log('🗑️ All garden entries deleted');
        res.json({ success: true, message: 'All garden data cleared' });
    } catch (error) {
        console.error('Error clearing garden data:', error);
        res.status(500).json({ error: 'Failed to clear garden data' });
    }
});

/**
 * POST /api/check-in
 * Save journal entry and trigger AI analysis
 */
app.post('/api/check-in', async (req, res) => {
    try {
        const { date, content, mood, language, weather } = req.body;

        if (!date) {
            return res.status(400).json({ error: 'Date is required' });
        }

        console.log(`📝 Processing check-in for ${date}`);

        // 1. Analyze Entry with AI
        // (Even if content is empty, we analyze mood to get plant suggestions)
        let aiResult = {
            sentiment_score: 5,
            mood_category: mood || 'neutral',
            growth_factor: 0.2, // Default shallow
            reflection_text: 'A quiet day.',
            plant_type_suggestion: 'fern'
        };

        try {
            if (content || mood) {
                const { analyzeEntry } = await import('./gemini.js');
                aiResult = await analyzeEntry(content, mood, language || 'en');
            }
        } catch (aiError) {
            console.error('⚠️ AI Analysis failed, using defaults:', aiError);
        }

        // 2. Map Plant Type to ID
        // (In a real app, we might search the DB for a specific plant variant)
        // 2. Strict Mood -> Plant Mapping
        // 1: Sunflower (Happy), 2: Lavender (Calm), 3: Bamboo (Focused)
        // 4: Fern (Tired), 5: Cactus (Confused), 6: Iris (Melancholic), 7: Bonsai (Productive)

        let plantId = 1;
        const moodMap = {
            // New Frontend Moods
            'exhausted': 5,  // Cactus (Resilient)
            'anxious': 5,    // Cactus (Defensive/Protecting) or maybe 3 (Bamboo/Focus)? Let's use 5 for now.
            'reluctant': 4,  // Fern (Quiet/Introspective)
            'calm': 2,       // Lavender (Calm)
            'okay': 2,       // Lavender (Calm)
            'good': 1,       // Sunflower (Bright)
            'energetic': 6,  // Iris (Creative/Vibrant)

            // Legacy/AI Moods
            'happy': 1,
            'calm': 2,
            'focused': 3,
            'tired': 4,
            'confused': 5,
            'melancholic': 6,
            'productive': 7
        };

        // Prioritize AI mood category, fallback to manual mood
        const detectedMood = (mood || aiResult.mood_category || 'calm').toLowerCase();
        plantId = moodMap[detectedMood] || 2; // Default to Lavender/Calm if unknown

        // 3. Calculate Streak & Growth Stage
        // Check yesterday's entry
        const yesterday = new Date(date);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        const prevEntry = db.prepare('SELECT * FROM entries WHERE date = ?').get(yesterdayStr);

        // Calculate Streak (naive implementation: check last 7 days for now, or just increment if yesterday exists)
        // For a robust system, we'd need a separate streaks table, but let's do a quick lookback
        let streak = 0;
        if (prevEntry) {
            // If simple, just assume +1, but better to query count of consecutive days
            // Let's keep it simple: Growth Stage boost if streak > 2
            streak = 1; // At least yesterday existed
            // Check day before yesterday
            const dayBefore = new Date(yesterday);
            dayBefore.setDate(dayBefore.getDate() - 1);
            const dayBeforeStr = dayBefore.toISOString().split('T')[0];
            if (db.prepare('SELECT id FROM entries WHERE date = ?').get(dayBeforeStr)) streak = 2;
            // Check 3 days ago
            const day3 = new Date(dayBefore);
            day3.setDate(day3.getDate() - 1);
            const day3Str = day3.toISOString().split('T')[0];
            if (db.prepare('SELECT id FROM entries WHERE date = ?').get(day3Str)) streak = 3;
        }

        // Base stage on content depth (Growth Factor 0.1 - 1.0)
        let growthStage = 1; // Seed
        if (aiResult.growth_factor > 0.3) growthStage = 2; // Sprout
        if (aiResult.growth_factor > 0.6) growthStage = 3; // Young

        // Bonus Stage for Streak (Consistency Reward)
        if (streak >= 3 && growthStage < 4) {
            growthStage += 1;
            console.log(`✨ STREAK BONUS APPLIED: +1 Stage (Streak: ${streak})`);
        }

        // Cap at 4 (Mature)
        if (growthStage > 4) growthStage = 4;


        // 4. Save to DB
        // Add weather column dynamically if it doesn't exist (SQLite ALTER TABLE fallback)
        try {
            db.exec('ALTER TABLE entries ADD COLUMN weather TEXT');
        } catch (e) {
            // Ignore if column already exists
        }

        const stmt = db.prepare(`
            INSERT INTO entries (date, content, mood, weather, plant_id, growth_stage, ai_reflection)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(date) DO UPDATE SET
            content = excluded.content,
            mood = excluded.mood,
            weather = excluded.weather,
            plant_id = excluded.plant_id,
            growth_stage = excluded.growth_stage,
            ai_reflection = excluded.ai_reflection
        `);

        const info = stmt.run(
            date,
            content || '',
            aiResult.mood_category,
            weather || 'sunny', // Mock default weather if missing
            plantId,
            growthStage,
            aiResult.reflection_text
        );

        console.log('✅ Entry saved successfully', { id: info.lastInsertRowid, plantId, growthStage, weather: weather || 'sunny' });

        res.json({
            success: true,
            id: info.lastInsertRowid,
            message: 'Entry saved',
            data: {
                plantId,
                growthStage,
                reflection: aiResult.reflection_text,
                mood: aiResult.mood_category
            }
        });

    } catch (error) {
        console.error('Error saving check-in:', error);
        res.status(500).json({ error: 'Failed to save check-in' });
    }
});

/**
 * ==========================================
 * THE WHISPERING TREE (Community Empathy)
 * ==========================================
 */

/**
 * POST /api/whispers
 * Leave an anonymous message for the community
 */
app.post('/api/whispers', (req, res) => {
    try {
        const { content, mood, language } = req.body;

        if (!content || !mood) {
            return res.status(400).json({ error: 'Content and mood are required' });
        }

        const stmt = db.prepare('INSERT INTO whispers (content, mood, language) VALUES (?, ?, ?)');
        const info = stmt.run(content, mood, language || 'en');

        res.json({ success: true, id: info.lastInsertRowid });
    } catch (err) {
        console.error('Error saving whisper:', err);
        res.status(500).json({ error: 'Failed to save whisper' });
    }
});

/**
 * GET /api/whispers/random
 * Fetch a random whisper. Optionally filter by mood or language.
 */
app.get('/api/whispers/random', (req, res) => {
    try {
        const { mood, language } = req.query;

        let query = 'SELECT * FROM whispers';
        const params = [];
        const conditions = [];

        if (mood) {
            conditions.push('mood = ?');
            params.push(mood);
        }
        if (language) {
            conditions.push('language = ?');
            params.push(language);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY RANDOM() LIMIT 1';

        const whisper = db.prepare(query).get(...params);

        if (!whisper) {
            return res.status(404).json({ message: 'No whisper found matching criteria' });
        }
        res.json(whisper);
    } catch (err) {
        console.error('Error fetching random whisper:', err);
        res.status(500).json({ error: 'Failed to fetch whisper' });
    }
});

/**
 * POST /api/ai/report
 * 
 * Generate AI reflection based on past entries
 * 
 * Body:
 * {
 *   "entries": [{ date, writingText?, mood? }]
 * }
 */
app.post('/api/ai/report', async (req, res) => {
    try {
        console.log('📥 Received /api/ai/report request');
        console.log('Body:', JSON.stringify(req.body, null, 2));

        const { entries, language } = req.body;

        if (!entries || !Array.isArray(entries)) {
            console.error('❌ Invalid entries format:', entries);
            return res.status(400).json({
                error: 'Invalid request: entries array required'
            });
        }

        if (entries.length === 0) {
            console.error('❌ No entries provided');
            return res.status(400).json({
                error: 'No entries provided'
            });
        }

        console.log(`Processing ${entries.length} entries... Language: ${language || 'en'}`);

        // Generate perspective using Gemini — pass language
        const reflection = await generatePerspective(entries, language || 'en');
        console.log('✅ Perspective generated successfully');

        res.json({
            reflection,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('🔥 CRITICAL ERROR in /api/ai/report:', error);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);

        // Return HTTP 500 - NO FALLBACK TEXT
        res.status(500).json({
            error: 'Gemini API failed',
            message: error.message,
            details: 'No fallback response - Gemini must be working'
        });
    }
});

/**
 * POST /api/ai/weekly-report
 * Generate a real, personalized weekly report using Gemini
 */
app.post('/api/ai/weekly-report', async (req, res) => {
    try {
        console.log('📥 Received /api/ai/weekly-report request');

        const { entries, language } = req.body;

        if (!entries || !Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({ error: 'entries array required' });
        }

        console.log(`Generating weekly report for ${entries.length} entries. Language: ${language || 'en'}`);

        const report = await generateWeeklyReportAI(entries, language || 'en');
        console.log('✅ Weekly report generated');

        res.json({ ...report, timestamp: new Date().toISOString() });

    } catch (error) {
        console.error('🔥 CRITICAL ERROR in /api/ai/weekly-report:', error);
        res.status(500).json({
            error: 'Gemini API failed',
            message: error.message
        });
    }
});

/**
 * POST /api/subscribe
 * Register a user for Web Push Notifications
 */
app.post('/api/subscribe', (req, res) => {
    try {
        const { subscription, time, timezoneOffset, language } = req.body;

        if (!subscription || !subscription.endpoint) {
            return res.status(400).json({ error: 'Valid subscription object required' });
        }

        const endpoint = subscription.endpoint;
        const p256dh = subscription.keys.p256dh;
        const auth = subscription.keys.auth;
        const reminderTime = time || '20:00';
        const offset = timezoneOffset || 0;
        const lang = language || 'en';

        // Upsert subscription
        db.prepare(`
            INSERT INTO subscriptions (endpoint, p256dh, auth, reminder_time, timezone_offset, language) 
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(endpoint) DO UPDATE SET 
            reminder_time = excluded.reminder_time,
            timezone_offset = excluded.timezone_offset,
            language = excluded.language
        `).run(endpoint, p256dh, auth, reminderTime, offset, lang);

        console.log(`📡 New push subscription registered for time: ${reminderTime}`);
        res.status(201).json({ success: true });
    } catch (error) {
        console.error('Error saving subscription:', error);
        res.status(500).json({ error: 'Failed to save subscription' });
    }
});

/**
 * POST /api/unsubscribe
 * Remove a user's push subscription
 */
app.post('/api/unsubscribe', (req, res) => {
    try {
        const { endpoint } = req.body;
        if (!endpoint) return res.status(400).json({ error: 'Endpoint required' });

        db.prepare('DELETE FROM subscriptions WHERE endpoint = ?').run(endpoint);
        console.log('🔇 Push subscription removed');
        res.json({ success: true });
    } catch (error) {
        console.error('Error removing subscription:', error);
        res.status(500).json({ error: 'Failed to remove subscription' });
    }
});

/**
 * POST /api/ritual
 * Trigger a cosmic reflection based on recent gems
 */
app.post('/api/ritual', async (req, res) => {
    try {
        const { gemCount, recentMoods, language, selectedGemIds } = req.body;
        if (!gemCount || !recentMoods) {
            return res.status(400).json({ error: 'Missing gem data for ritual' });
        }

        // 1. Mark selected gems as sacrificed if IDs are provided
        if (selectedGemIds && Array.isArray(selectedGemIds)) {
            const placeholders = selectedGemIds.map(() => '?').join(',');
            db.prepare(`UPDATE entries SET is_sacrificed = 1 WHERE date IN (${placeholders})`).run(...selectedGemIds);
            console.log(`🌌 Sacrificed ${selectedGemIds.length} gems in ritual`);
        }

        const { generateCosmicRitual } = await import('./gemini.js');
        const reflection = await generateCosmicRitual(gemCount, recentMoods, language || 'en');
        
        res.json({ success: true, reflection });
    } catch (error) {
        console.error('Ritual API failed:', error);
        res.status(500).json({ error: 'Failed to perform cosmic ritual' });
    }
});

/**
 * GET /api/stats
 * Get cosmic ritual statistics
 */
app.get('/api/stats', (req, res) => {
    try {
        const result = db.prepare('SELECT COUNT(*) as total FROM entries WHERE is_sacrificed = 1').get();
        res.json({ success: true, totalGemsSacrificed: result.total || 0 });
    } catch (error) {
        console.error('Stats API failed:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// GET request for VAPID Public Key
app.get('/api/vapid-public-key', (req, res) => {
    res.json({ key: process.env.VAPID_PUBLIC_KEY });
});

// Background Cron Job for Push Notifications
// Runs every minute to check if any user's local time matches their reminder_time
cron.schedule('* * * * *', async () => {
    try {
        const subscriptions = db.prepare('SELECT * FROM subscriptions').all();
        if (subscriptions.length === 0) return;

        const now = new Date();
        const currentUtcTime = now.getTime();

        for (const sub of subscriptions) {
            // Reconstruct the user's local time based on their UTC offset (in minutes)
            // Note: offset from JS getTimezoneOffset() is (UTC - Local) in minutes
            const offsetMs = sub.timezone_offset * 60 * 1000;
            const userLocalTime = new Date(currentUtcTime - offsetMs);

            const hours = userLocalTime.getUTCHours().toString().padStart(2, '0');
            const minutes = userLocalTime.getUTCMinutes().toString().padStart(2, '0');
            const userCurrentTimeStr = `${hours}:${minutes}`;

            if (userCurrentTimeStr === sub.reminder_time) {
                const pushSubscription = {
                    endpoint: sub.endpoint,
                    keys: {
                        p256dh: sub.p256dh,
                        auth: sub.auth
                    }
                };

                const hour = userLocalTime.getUTCHours();
                let timeOfDay = 'evening';
                if (hour >= 5 && hour < 12) timeOfDay = 'morning';
                else if (hour >= 12 && hour < 17) timeOfDay = 'afternoon';

                const messages = {
                    en: {
                        morning: [
                            { title: 'New Day', body: 'Good morning! Ready to set your intentions for today?' },
                            { title: 'Morning Check-in', body: 'How are you feeling as you start your day?' },
                        ],
                        afternoon: [
                            { title: 'Afternoon Pause', body: 'Take a deep breath. How is your day going so far?' },
                            { title: 'Mid-day Reflection', body: 'A quick moment to check in with yourself.' },
                        ],
                        evening: [
                            { title: 'Evening Reflection', body: 'The day is winding down. How was it?' },
                            { title: 'Take a Moment', body: "It's time for your daily perspective. How are you feeling?" },
                            { title: 'Nightfall', body: 'Before applying sleep, let go of today\'s thoughts in your garden.' }
                        ]
                    },
                    tr: {
                        morning: [
                            { title: 'Yeni Bir Gün', body: 'Günaydın! Bugüne hangi hislerle başlıyorsun?' },
                            { title: 'Sabah Kontrolü', body: 'Güne başlarken kendini nasıl hissediyorsun?' },
                        ],
                        afternoon: [
                            { title: 'Kısa Bir Mola', body: 'Derin bir nefes al. Günün nasıl geçiyor?' },
                            { title: 'Gün Ortası', body: 'Kendini dinlemek için ufak bir fırsat.' },
                        ],
                        evening: [
                            { title: 'Akşam Yansıması', body: 'Gün yavaş yavaş bitiyor. Bugün nasıldı?' },
                            { title: 'Kendine Vakit Ayır', body: 'Günlük içgörü zamanı. Kendini nasıl hissediyorsun?' },
                            { title: 'Günün Sonu', body: 'Uyumadan önce günün yorgunluğunu bahçende bırak.' }
                        ]
                    }
                };

                const lang = sub.language === 'tr' ? 'tr' : 'en';
                const timeMessages = messages[lang][timeOfDay];
                const selectedMsg = timeMessages[Math.floor(Math.random() * timeMessages.length)];

                const payload = JSON.stringify({
                    title: selectedMsg.title,
                    body: selectedMsg.body,
                    url: '/'
                });

                try {
                    await webpush.sendNotification(pushSubscription, payload);
                    console.log(`✅ Sent push notification to ${sub.endpoint.substring(0, 30)}...`);
                } catch (error) {
                    if (error.statusCode === 410 || error.statusCode === 404) {
                        // Subscription expired or no longer valid, clean it up
                        db.prepare('DELETE FROM subscriptions WHERE endpoint = ?').run(sub.endpoint);
                        console.log(`🧹 Cleaned up expired subscription: ${sub.endpoint.substring(0, 30)}...`);
                    } else {
                        console.error('Push notification failed:', error);
                    }
                }
            }
        }
    } catch (error) {
        console.error('Cron job error:', error);
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🌙 Night app backend running on port ${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/health`);
    console.log(`   API endpoints:`);
    console.log(`   - GET /api/garden`);
    console.log(`   - POST /api/check-in`);
    console.log(`   - POST /api/ai/report\n`);

    // Check if Gemini API key is configured
    if (!process.env.GEMINI_API_KEY) {
        console.warn('⚠️  WARNING: GEMINI_API_KEY not found in environment variables!');
        console.warn('   The API will use mock reflections instead of real Gemini responses.');
        console.warn('   To fix: Create a .env file with GEMINI_API_KEY=your_key_here\n');
    } else {
        console.log('✅ Gemini API key found');
        console.log(`   Key length: ${process.env.GEMINI_API_KEY.length} characters\n`);
    }
});
