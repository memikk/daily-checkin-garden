import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

console.log('Testing Gemini API connection...');
console.log('API Key:', process.env.GEMINI_API_KEY ? 'Found' : 'NOT FOUND');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

async function testGemini() {
    try {
        console.log('\nSending test prompt to Gemini...');

        const result = await model.generateContent('Say "Hello" in a calm, warm tone. Max 10 words.');
        const response = await result.response;
        const text = response.text();

        console.log('\n✅ SUCCESS! Gemini responded:');
        console.log(text);
        console.log('\nAPI key is working correctly.');

    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.error('\nFull error:', error);

        if (error.message.includes('API_KEY_INVALID')) {
            console.error('\n⚠️  API key is invalid. Please check your key at:');
            console.error('   https://aistudio.google.com/app/apikey');
        }
    }
}

testGemini();
