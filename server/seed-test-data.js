/**
 * seed-test-data.js
 * Seeds BOTH the SQLite DB (garden entries) AND generates a localStorage snippet
 * Run: node server/seed-test-data.js
 */

import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'garden.db');
const db = new Database(dbPath);

const today = new Date();

// Generate last 10 days of entries (today - 9 days to today - 1 day)
// We leave today blank so the user can do a real checkin
function getDateStr(daysAgo) {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
}

function getTimestamp(daysAgo) {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(22, 30, 0, 0);
    return d.getTime();
}

const testEntries = [
    { daysAgo: 9, mood: 'calm', plant_id: 2, growth_stage: 3, content: 'Bugün çok sakin bir gündü. Kitap okudum, müzik dinledim.', reflection: 'Sakin bir gün, toprağa benzer.' },
    { daysAgo: 8, mood: 'anxious', plant_id: 5, growth_stage: 2, content: 'Sabahtan beri endişeliyim, neden bilmiyorum.', reflection: 'Belirsizlik bazen tam da böyle hissettirir.' },
    { daysAgo: 7, mood: 'good', plant_id: 1, growth_stage: 4, content: 'Harika bir gündü! İşler iyi gitti, arkadaşlarla buluştum.', reflection: 'Güneş gibi parlayan bir gün.' },
    { daysAgo: 6, mood: 'exhausted', plant_id: 4, growth_stage: 2, content: 'Çok yorgunum. Uyumak istiyorum sadece.', reflection: 'Dinlenmek de bir tür ilerleme.' },
    { daysAgo: 5, mood: 'okay', plant_id: 2, growth_stage: 2, content: 'Normal bir gün. Ne iyi ne kötü.', reflection: 'Olağan günler de değerli.' },
    { daysAgo: 4, mood: 'energetic', plant_id: 6, growth_stage: 3, content: 'Bugün çok üretkenidim, bir sürü şey hallettim!', reflection: 'Enerjini hissetmek güzel.' },
    { daysAgo: 3, mood: 'calm', plant_id: 2, growth_stage: 3, content: 'Huzurlu bir akşam. Yıldızlara baktım.', reflection: 'Huzur kendi içinde bir cevap.' },
    { daysAgo: 2, mood: 'reluctant', plant_id: 4, growth_stage: 1, content: 'Bugün hiçbir şey yapmak istemedim ama bir şekilde geçti.', reflection: 'Yavaş günler de ilerlemedir.' },
    { daysAgo: 1, mood: 'good', plant_id: 1, growth_stage: 3, content: 'Dün iyiydi. Ailemle zaman geçirdim.', reflection: 'Bağlantı kök gibi güçlendirir.' },
];

// ── 1. Seed DB ────────────────────────────────────────────
console.log('\n🌱 Seeding SQLite garden database...\n');

const upsert = db.prepare(`
    INSERT INTO entries (date, content, mood, plant_id, growth_stage, ai_reflection)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET
        content = excluded.content,
        mood = excluded.mood,
        plant_id = excluded.plant_id,
        growth_stage = excluded.growth_stage,
        ai_reflection = excluded.ai_reflection
`);

for (const e of testEntries) {
    const date = getDateStr(e.daysAgo);
    upsert.run(date, e.content, e.mood, e.plant_id, e.growth_stage, e.reflection);
    console.log(`  ✅ ${date} | mood: ${e.mood}`);
}

console.log('\n✅ DB seeding complete!\n');

// ── 2. Generate localStorage snippet ─────────────────────
// This builds the sessions object that the frontend reads from localStorage
const sessions = {};

for (const e of testEntries) {
    const date = getDateStr(e.daysAgo);
    sessions[date] = {
        date,
        completed: true,
        hasWriting: true,
        writingText: e.content,
        hasMood: true,
        mood: e.mood,
        aiPerspective: e.reflection,
        perspectiveRequested: true,
        timestamp: getTimestamp(e.daysAgo)
    };
}

const localStorageCode = `
// Paste this into browser DevTools Console (at http://localhost:5173) to inject test data:
localStorage.setItem('checkin-sessions', JSON.stringify(${JSON.stringify(sessions, null, 2)}));
console.log('✅ Test data injected! Refresh the page.');
`;

console.log('─'.repeat(60));
console.log('📋 COPY & PASTE this into browser DevTools Console:\n');
console.log(localStorageCode);
console.log('─'.repeat(60));
console.log('\nSteps:');
console.log('  1. Open http://localhost:5173 in your browser');
console.log('  2. Press F12 → Console tab');
console.log('  3. Paste the code above and press Enter');
console.log('  4. Refresh the page');
console.log('  5. You now have 9 days of test data — perspektif ve haftalık raporu test edebilirsin!\n');
