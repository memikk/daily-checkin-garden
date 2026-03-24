
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || path.join(__dirname, 'garden.db');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Initialize tables
export function initDB() {
    console.log('🌱 Initializing Garden Database...');

    // 1. Entries (Journaling & Mood)
    db.exec(`
        CREATE TABLE IF NOT EXISTS entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT UNIQUE NOT NULL, -- YYYY-MM-DD
            content TEXT,
            mood TEXT, -- 'easy', 'normal', 'hard', 'very-hard'
            weather TEXT, -- 'sunny', 'rainy', 'cloudy', 'snowy', etc.
            ai_reflection TEXT,
            plant_id INTEGER,
            growth_stage INTEGER DEFAULT 1, -- 1=seed, 2=sprout, 3=young, 4=mature
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // 2. Plants (Definition of available plants)
    db.exec(`
        CREATE TABLE IF NOT EXISTS plants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            type TEXT NOT NULL, -- 'flower', 'tree', 'succulent'
            mood_category TEXT, -- 'happy', 'calm', 'focused', 'tired', 'melancholic'
            image_url TEXT NOT NULL,
            is_unlocked BOOLEAN DEFAULT 1
        )
    `);

    // 3. Weekly Reports
    db.exec(`
        CREATE TABLE IF NOT EXISTS weekly_reports (
            id TEXT PRIMARY KEY, -- 'YYYY-Wxx'
            week_start TEXT NOT NULL,
            week_end TEXT NOT NULL,
            summary TEXT,
            total_entries INTEGER,
            dominant_mood TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // 4. Whispers (Anonymous Community Empathy Network)
    db.exec(`
        CREATE TABLE IF NOT EXISTS whispers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            mood TEXT NOT NULL,
            language TEXT, -- 'tr' or 'en'
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // 5. Push Subscriptions (For Daily Reminders)
    db.exec(`
        CREATE TABLE IF NOT EXISTS subscriptions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            endpoint TEXT UNIQUE NOT NULL,
            p256dh TEXT NOT NULL,
            auth TEXT NOT NULL,
            reminder_time TEXT DEFAULT '20:00',
            timezone_offset INTEGER DEFAULT 0,
            language TEXT DEFAULT 'en',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.pragma('wal_autocheckpoint = 1000');
    console.log('⚡ WAL autocheckpoint set to 1000');

    // Migration: Add language column if it doesn't exist
    try {
        db.exec("ALTER TABLE subscriptions ADD COLUMN language TEXT DEFAULT 'en'");
        console.log('✅ Added language column to subscriptions table');
    } catch (e) {
        // Column already exists
    }

    // Migration: Add is_sacrificed column to entries
    try {
        db.exec("ALTER TABLE entries ADD COLUMN is_sacrificed BOOLEAN DEFAULT 0");
        console.log('✅ Added is_sacrificed column to entries table');
    } catch (e) {
        // Column already exists
    }

    // Seed Plants if empty
    const count = db.prepare('SELECT count(*) as count FROM plants').get();
    if (count.count === 0) {
        console.log('🌼 Seeding plant data...');
        const seedPlants = [
            // Happy -> Sunflower
            { name: 'Sunflower', type: 'flower', mood_category: 'happy', image_url: 'https://images.unsplash.com/photo-1470509037663-253afd7f0f51?q=80&w=600&auto=format&fit=crop' },
            // Calm -> Lavender
            { name: 'Lavender', type: 'flower', mood_category: 'calm', image_url: 'https://images.unsplash.com/photo-1468327768560-75b778cbb551?q=80&w=600&auto=format&fit=crop' },
            // Focused -> Bamboo
            { name: 'Bamboo', type: 'tree', mood_category: 'focused', image_url: 'https://images.unsplash.com/photo-1533241242337-7df9f7831718?q=80&w=600&auto=format&fit=crop' },
            // Tired -> Moss/Fern
            { name: 'Fern', type: 'plant', mood_category: 'tired', image_url: 'https://images.unsplash.com/photo-1525455243954-5264875f5617?q=80&w=600&auto=format&fit=crop' },
            // Confused -> Cactus
            { name: 'Cactus', type: 'succulent', mood_category: 'confused', image_url: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?q=80&w=600&auto=format&fit=crop' },
            // Melancholic -> Purple Flower (e.g., Iris or similar)
            { name: 'Iris', type: 'flower', mood_category: 'melancholic', image_url: 'https://images.unsplash.com/photo-1563245372-f21724e3a899?q=80&w=600&auto=format&fit=crop' },
            // Productive -> Bonsai
            { name: 'Bonsai', type: 'tree', mood_category: 'productive', image_url: 'https://images.unsplash.com/photo-1579450841234-4933a878d921?q=80&w=600&auto=format&fit=crop' }
        ];

        const insert = db.prepare('INSERT INTO plants (name, type, mood_category, image_url) VALUES (@name, @type, @mood_category, @image_url)');
        const insertMany = db.transaction((plants) => {
            for (const plant of plants) insert.run(plant);
        });
        insertMany(seedPlants);
        console.log('✅ Plants seeded!');
    }

    console.log('✅ Database ready.');
}

// Export DB instance for queries
export default db;
