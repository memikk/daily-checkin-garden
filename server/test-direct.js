import https from 'https';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

console.log('Testing Gemini API key with direct HTTP request...\n');
console.log('API Key:', API_KEY ? `${API_KEY.substring(0, 20)}...` : 'NOT FOUND');

// Try the v1beta API endpoint with gemini-1.5-flash
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

const data = JSON.stringify({
    contents: [{
        parts: [{
            text: 'Say hello in 3 words'
        }]
    }]
});

const options = {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

console.log('\nSending request to:', url.replace(API_KEY, 'API_KEY'));
console.log('');

const req = https.request(url, options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Headers:`, JSON.stringify(res.headers, null, 2));

    let body = '';
    res.on('data', (chunk) => {
        body += chunk;
    });

    res.on('end', () => {
        console.log('\nResponse body:');
        try {
            const json = JSON.parse(body);
            console.log(JSON.stringify(json, null, 2));

            if (json.candidates && json.candidates[0]) {
                console.log('\n✅ SUCCESS! API key works!');
                console.log('Response:', json.candidates[0].content.parts[0].text);
            }
        } catch (e) {
            console.log(body);
        }
    });
});

req.on('error', (error) => {
    console.error('❌ Error:', error);
});

req.write(data);
req.end();
