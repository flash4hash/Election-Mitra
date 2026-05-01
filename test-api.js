/**
 * @fileoverview A standalone test script to verify the Google Generative AI SDK connection.
 * It simulates a generation request using the election expert system prompt.
 */
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGeminiSDK() {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error("Error: GEMINI_API_KEY is not defined in the .env file.");
            return;
        }

        const generativeAIService = new GoogleGenerativeAI(apiKey);
        
        const generativeModel = generativeAIService.getGenerativeModel({ 
            model: 'gemini-flash-latest',
            systemInstruction: 'You are an Indian Election expert. Output a personalized, strict 3-step action plan in HTML format.'
        });

        const testPrompt = "Just turned 18";

        console.log(`Sending test prompt: "${testPrompt}"...`);
        console.log("Generating content...\n");
        
        const generationResult = await generativeModel.generateContent(testPrompt);
        const aiResponse = await generationResult.response;
        
        console.log("=== API RESPONSE ===");
        console.log(aiResponse.text());
        console.log("====================");
    } catch (error) {
        console.error("API SDK ERROR:", error);
    }
}

testGeminiSDK();
