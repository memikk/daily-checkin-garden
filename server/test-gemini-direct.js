import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

console.log('🧪 Testing Gemini API directly...\n');
console.log('API Key:', process.env.GEMINI_API_KEY ? `${process.env.GEMINI_API_KEY.substring(0, 10)}...` : 'NOT FOUND');
console.log('API Key length:', process.env.GEMINI_API_KEY?.length || 0);
console.log('');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 150,
    }
});

async function testGemini() {
    try {
        console.log('🚀 Sending test request to Gemini...');

        const result = await model.generateContent([
            { text: 'You are a test. Reply with exactly: "Gemini is working"' }
        ]);

        console.log('✅ Response received!');
        const response = await result.response;
        const text = response.text();

        console.log('📝 Response text:', text);
        console.log('\n✅ SUCCESS: Gemini API is working!\n');

    } catch (error) {
        console.error('❌ GEMINI FAILED');
        console.error('Error type:', error.constructor.name);
        console.error('Error message:', error.message);
        console.error('Error status:', error.status);
        console.error('Error statusText:', error.statusText);
        console.error('\nFull error:', error);
        console.error('\n❌ FAILURE: Gemini API is NOT working\n');
        process.exit(1);
    }
}

testGemini();
