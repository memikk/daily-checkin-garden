/**
 * Test Script: Create 3 days of sample data
 * 
 * Usage:
 * 1. Open browser console (F12)
 * 2. Copy and paste this entire script
 * 3. Press Enter
 * 4. Refresh the page
 * 5. You should see the perspective button
 */

// Clear existing data (optional - comment out if you want to keep existing data)
// localStorage.removeItem('night-app-sessions');

// Get existing sessions or create empty array
const existingSessions = JSON.parse(localStorage.getItem('night-app-sessions') || '[]');

// Create 3 days of test data
const testSessions = [
    {
        date: '2026-02-06', // 3 days ago
        completed: true,
        hasMood: true,
        mood: 'hard',
        timestamp: Date.now() - (3 * 24 * 60 * 60 * 1000)
    },
    {
        date: '2026-02-07', // 2 days ago
        completed: true,
        hasWriting: true,
        writingText: 'Bugün çok yorgundum. İşler yoğundu ama hallettim.',
        timestamp: Date.now() - (2 * 24 * 60 * 60 * 1000)
    },
    {
        date: '2026-02-08', // Yesterday
        completed: true,
        hasMood: true,
        mood: 'very-hard',
        timestamp: Date.now() - (1 * 24 * 60 * 60 * 1000)
    }
];

// Merge with existing sessions (avoid duplicates)
const allSessions = [...existingSessions];
testSessions.forEach(testSession => {
    const exists = allSessions.some(s => s.date === testSession.date);
    if (!exists) {
        allSessions.push(testSession);
    }
});

// Save to localStorage
localStorage.setItem('night-app-sessions', JSON.stringify(allSessions));

console.log('✅ Test data created!');
console.log(`📊 Total sessions: ${allSessions.length}`);
console.log(`📅 Unique days: ${new Set(allSessions.map(s => s.date)).size}`);
console.log('🔄 Refresh the page to see the perspective button');
console.log('\nSessions:', allSessions);
