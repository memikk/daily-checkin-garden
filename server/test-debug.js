// Native fetch is available in Node.js 18+

async function testBackend() {
    const payload = {
        entries: [
            {
                date: '2026-02-08',
                completed: true,
                hasMood: true,
                mood: 'hard',
                timestamp: 1770515308797
            }
        ]
    };

    console.log('Sending payload:', JSON.stringify(payload, null, 2));

    try {
        const response = await fetch('http://localhost:3001/api/ai/report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        console.log('Status:', response.status);
        const text = await response.text();
        console.log('Response:', text);
    } catch (error) {
        console.error('Error:', error);
    }
}

testBackend();
