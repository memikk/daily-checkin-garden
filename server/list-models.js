import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

console.log('📋 Listing available Gemini models...\n');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        console.log('🚀 Fetching model list from Gemini API...');

        // List all available models
        const models = await genAI.listModels();

        console.log('\n✅ Available models:\n');

        for await (const model of models) {
            console.log(`📦 ${model.name}`);
            console.log(`   Display Name: ${model.displayName}`);
            console.log(`   Description: ${model.description}`);
            console.log(`   Supported methods: ${model.supportedGenerationMethods?.join(', ')}`);
            console.log('');
        }

    } catch (error) {
        console.error('❌ Failed to list models');
        console.error('Error:', error.message);
        console.error('Status:', error.status);
        console.error('\nFull error:', error);
        process.exit(1);
    }
}

listModels();
