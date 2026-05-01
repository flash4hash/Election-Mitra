/**
 * @fileoverview A test script to fetch available models from the Gemini API using native fetch.
 * Ensure your .env file is configured with GEMINI_API_KEY before running.
 */
require('dotenv').config();

async function fetchModels() {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) throw new Error("GEMINI_API_KEY is not defined in .env");

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        
        if (data.error) {
            console.error("API Error:", data.error.message);
            return;
        }

        const modelNames = data.models.map(m => m.name);
        console.log("Available Models:\n" + modelNames.join('\n'));
    } catch (e) {
        console.error("Fetch Error:", e.message);
    }
}
fetchModels();
