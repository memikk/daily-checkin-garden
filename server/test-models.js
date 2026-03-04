import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

console.log('Listing available Gemini models...\n');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        // Try different model names
        const modelNames = [
            'gemini-pro',
            'gemini-1.5-pro',
            'gemini-1.5-flash',
            'gemini-1.5-flash-latest',
            'gemini-1.5-pro-latest'
        ];

        for (const modelName of modelNames) {
            try {
                console.log(`Testing: ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent('Say hello in 3 words');
                const response = await result.response;
                const text = response.text();
                console.log(`✅ ${modelName} WORKS!`);
                console.log(`   Response: ${text}\n`);
                break; // Stop after first working model
            } catch (error) {
                console.log(`❌ ${modelName} failed: ${error.message}\n`);
            }
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

listModels();
