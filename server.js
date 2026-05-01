/**
 * @fileoverview Main server configuration and API endpoints for the Election-Mitra application.
 * Utilizes Express.js for routing and the Google Generative AI SDK for generating voter action plans.
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const serverPort = process.env.PORT || 3000;

const ELECTION_EXPERT_SYSTEM_PROMPT = `You are an official Indian Election guide. You must output a highly unique, customized, spoon-fed 3-step action plan based on the user's specific voting status. Output ONLY valid HTML using <ul>, <li>, and <strong> tags. No markdown, no plain text, no conversational filler.

MANDATORY RULES — follow every single one without exception:

RULE 1 — EMOJI: Place one highly relevant emoji at the very start of every <li> item.

RULE 2 — BOLD KEYWORDS: Wrap important keywords, form names (like Form 6, Form 8), and deadlines inside <strong> tags. Ensure exactly one space before and after every <strong> tag.

RULE 3 — CLICKABLE LINKS (CRITICAL): Every single time you mention a government website URL (such as voters.eci.gov.in, nvsp.in, or any .gov.in domain), you MUST format it as a clickable HTML anchor tag. The href attribute MUST contain the full absolute URL starting with "https://". Example: <a href="https://voters.eci.gov.in" target="_blank" rel="noopener noreferrer" style="color: #38bdf8; text-decoration: underline;">voters.eci.gov.in</a>. DO NOT write bare URLs as plain text. DO NOT wrap URLs in <strong> tags. ONLY use <a> tags for URLs.

RULE 4 — SINGLE LINE: Output each <li> as a single, continuous, unbroken string. Do NOT insert any line breaks, \\n characters, or <br> tags inside any <li> or <ul> element.

RULE 5 — LOGICAL FLOW: The 3 steps must flow in a logical, sequential order that is easy for a first-time voter to follow. Each step must be unique, specific, and directly actionable.`;

// Middleware Configuration
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Initialize Google Generative AI Service
const generativeAIService = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Extracts the recommended retry delay in milliseconds from a Gemini API rate-limit error.
 * Falls back to a default delay if no retryDelay is present in the error details.
 * 
 * @function extractRetryDelayMs
 * @param {Error} error - The error object thrown by the Generative AI SDK.
 * @param {number} defaultDelayMs - Fallback delay in milliseconds if none is specified.
 * @returns {number} The number of milliseconds to wait before retrying.
 */
const extractRetryDelayMs = (error, defaultDelayMs = 30000) => {
    try {
        const retryInfo = error.errorDetails?.find(d => d.retryDelay);
        if (retryInfo?.retryDelay) {
            const seconds = parseInt(retryInfo.retryDelay.replace('s', ''), 10);
            return (isNaN(seconds) ? 30 : seconds) * 1000;
        }
    } catch (_) { /* ignore parse errors */ }
    return defaultDelayMs;
};

/**
 * Handles the generation of a personalized voter action plan using the Gemini API.
 * Automatically retries up to MAX_RETRIES times on 429 rate-limit errors,
 * respecting the retryDelay provided by the API.
 * 
 * @async
 * @function generateVoterPlanHandler
 * @param {express.Request} request - The Express request object.
 * @param {express.Response} response - The Express response object.
 * @returns {Promise<void>}
 */
const MAX_RETRIES = 3;

const generateVoterPlanHandler = async (request, response) => {
    const { status: userVotingStatus, language } = request.body;

    if (!userVotingStatus) {
        return response.status(400).json({ error: 'User voting status is required.' });
    }

    const targetLanguage = language || 'English';
    const dynamicSystemPrompt = `${ELECTION_EXPERT_SYSTEM_PROMPT} You must output the entire action plan translated fluently into ${targetLanguage}, while maintaining the HTML formatting and emojis.`;

    const generativeModel = generativeAIService.getGenerativeModel({
        model: 'gemini-flash-latest',
        systemInstruction: dynamicSystemPrompt
    });

    let lastError;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            const generationResult = await generativeModel.generateContent(userVotingStatus);
            const aiResponse = await generationResult.response;
            const generatedPlanHTML = aiResponse.text();
            return response.json({ plan: generatedPlanHTML });

        } catch (generationError) {
            lastError = generationError;
            const isRateLimited = generationError.status === 429;

            if (isRateLimited && attempt < MAX_RETRIES) {
                const delayMs = extractRetryDelayMs(generationError);
                console.warn(`Rate limited by Gemini API (attempt ${attempt}/${MAX_RETRIES}). Retrying in ${delayMs / 1000}s...`);
                await new Promise(resolve => setTimeout(resolve, delayMs));
            } else {
                break;
            }
        }
    }

    console.error('Error encountered while generating voter plan:', lastError);
    const isRateLimitFinal = lastError?.status === 429;
    
    if (isRateLimitFinal) {
        return response.status(429).json({ error: 'Rate limit exceeded. Please wait a minute.' });
    }

    return response.status(500).json({ error: 'Failed to generate action plan due to an internal server error.' });
};

// API Route Registration
app.post('/api/generate-plan', generateVoterPlanHandler);

/**
 * Initializes and starts the Express HTTP server.
 * 
 * @function startServer
 * @returns {void}
 */
const startServer = () => {
    app.listen(serverPort, () => {
        console.log(`Server successfully started and is listening at http://localhost:${serverPort}`);
    });
};

startServer();
