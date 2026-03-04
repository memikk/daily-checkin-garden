
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'garden.db');
const db = new Database(dbPath);

console.log('🌱 Seeding Garden with diversity...');

// Clear existing entries for a clean slate (optional, but good for demo)
db.exec('DELETE FROM entries');

const today = new Date();
const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, '0');

// Helper to create date string
const getDate = (day) => `${year}-${month}-${String(day).padStart(2, '0')}`;

const entries = [
    { day: 1, mood: 'happy', plant_id: 1, growth_stage: 4, reflection: "Started the month with great energy!", content: "Great day." }, // Sunflower
    { day: 2, mood: 'calm', plant_id: 2, growth_stage: 4, reflection: "Peaceful quiet moments.", content: "Read a book." }, // Lavender
    { day: 3, mood: 'focused', plant_id: 3, growth_stage: 3, reflection: "Deep work session.", content: "Coded all day." }, // Bamboo
    { day: 5, mood: 'tired', plant_id: 4, growth_stage: 2, reflection: "Need to rest.", content: "Exhausted." }, // Fern
    { day: 6, mood: 'confused', plant_id: 5, growth_stage: 4, reflection: "Uncertainty is okay.", content: "Weird vibes." }, // Cactus
    { day: 8, mood: 'melancholic', plant_id: 6, growth_stage: 3, reflection: "Rainy mood.", content: "Missed her." }, // Iris
    { day: 10, mood: 'productive', plant_id: 7, growth_stage: 4, reflection: "Built something new.", content: "Project X." }, // Bonsai
    { day: 12, mood: 'happy', plant_id: 1, growth_stage: 1, reflection: "New beginnings.", content: "Optimistic." }, // Sunflower Seed
    { day: 13, mood: 'calm', plant_id: 2, growth_stage: 2, reflection: "Growing slowly.", content: "Meditation." }, // Lavender Sprout
    { day: 14, mood: 'focused', plant_id: 3, growth_stage: 4, reflection: "Reaching high.", content: "Focus." }, // Bamboo
    { day: 15, mood: 'tired', plant_id: 4, growth_stage: 4, reflection: "Rest is productive too.", content: "Nap." }, // Fern
    { day: 18, mood: 'happy', plant_id: 1, growth_stage: 3, reflection: "Sun is shining.", content: "Park walk." },
    { day: 20, mood: 'calm', plant_id: 2, growth_stage: 4, reflection: "Scent of peace.", content: "Aromatherapy." },
];

const insert = db.prepare(`
    INSERT INTO entries (date, content, mood, plant_id, growth_stage, ai_reflection)
    VALUES (@date, @content, @mood, @plant_id, @growth_stage, @reflection)
`);

const insertMany = db.transaction((data) => {
    for (const entry of data) {
        try {
            insert.run({
                date: getDate(entry.day),
                content: entry.content,
                mood: entry.mood,
                plant_id: entry.plant_id,
                growth_stage: entry.growth_stage,
                reflection: entry.reflection
            });
            console.log(`✅ Planted day ${entry.day}: Plant ID ${entry.plant_id}`);
        } catch (e) {
            console.log(`⚠️ Skipped day ${entry.day} (maybe exists?)`);
        }
    }
});

insertMany(entries);
console.log('🎉 Garden populated! Restart backend if needed, and refresh frontend.');
