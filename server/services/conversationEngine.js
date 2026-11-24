const Groq = require('groq-sdk');
const { processMessage } = require('./aiCore');
const { retrieveDemoRecords } = require('./demoRetrieval');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || 'MISSING_KEY',
});

if (!process.env.GROQ_API_KEY) {
    console.error('CRITICAL: GROQ_API_KEY is missing from .env');
}

/**
 * Advanced Conversation Engine
 * Orchestrates the flow between raw input, expert system, MongoDB demo retrieval, and Groq LLM.
 */
const handleConversation = async (sessionId, userMessage, history = [], agentMode = false, voiceEnabled = false, speechLang = 'en-US') => {
    // 1. Check for fictional demo record lookup intent in MongoDB
    let retrievalResult = null;
    try {
        retrievalResult = await retrieveDemoRecords(userMessage);
    } catch (dbErr) {
        console.warn('Demo retrieval error:', dbErr.message);
    }

    const analysis = processMessage(userMessage, retrievalResult);
    
    // Build context snippet for Groq LLM when database records are retrieved
    let retrievalContext = '';
    if (retrievalResult) {
        if (retrievalResult.records && retrievalResult.records.length > 0) {
            const recordsList = retrievalResult.records.map((r, i) => `
Record #${i + 1}:
• Demo Reference: ${r.demoReference}
• Document Type: ${r.documentType}
• Name: ${r.name}
• Date of Birth: ${r.dateOfBirth || 'N/A'}
• Gender: ${r.gender || 'N/A'}
• Address: ${r.address || 'N/A'}
• Constituency: ${r.constituency || 'N/A'}
• State: ${r.state || 'N/A'}
• Sample Notice: ${r.sampleNotice || 'SAMPLE — NOT VALID FOR OFFICIAL USE'}
`).join('\n');

            retrievalContext = `\n\n--- DATABASE RETRIEVAL (LIVE SAMPLE DATA FROM MONGODB DEMOIDENTITIES) ---
This query is an authorized demo voter and identity lookup request.
Found ${retrievalResult.records.length} matching sample record(s) for "${retrievalResult.query}":
${recordsList}

MANDATORY INSTRUCTIONS FOR THIS QUERY:
1. Explain the retrieved record(s) in clear, friendly natural language.
2. EXPLICIT DISCLAIMER: You MUST prominently inform the user that this is FICTIONAL SAMPLE DATA (isDemo: true) from the VoteMate AI database, and is NOT a real government identity or real voter card.
3. List each retrieved document category and reference clearly.`;
        } else {
            retrievalContext = `\n\n--- DATABASE RETRIEVAL (MONGODB DEMOIDENTITIES COLLECTION) ---
This query is an authorized demo voter and identity lookup request.
The user requested a record lookup for "${retrievalResult.query}", but NO matching fictional sample record was found in the database.

MANDATORY INSTRUCTIONS FOR THIS QUERY:
1. Clearly state in natural language that no matching sample record was found for "${retrievalResult.query}" in the VoteMate AI demo database.
2. Remind the user that the database contains 141 simulated demo voter and identity sample records (e.g., Aarav Sharma, Priya Patel, DEMO-AADHAAR-101, DEMO-VOTER-101).
3. Do NOT invent fictional personal data.`;
        }
    }

    // Updated language rule: Always match user's language and tag it for the frontend
    const langRule = `- Respond in the EXACT SAME LANGUAGE as the user's input (e.g., if the user writes in Hindi, you respond in Hindi).
- IMPORTANT: At the very end of your response, you MUST add a language tag in this format: [[LANG:language-code]].
- Use 'hi-IN' for Hindi, 'en-US' for English, 'bn-IN' for Bengali, etc.
- Example: "नमस्ते! [[LANG:hi-IN]]" or "Hello! [[LANG:en-US]]"`;

    try {
        const systemPrompt = agentMode ? 
            `You are VoterAI in Agent Mode, an elite, comprehensive assistant for voting, elections, and voter record lookups.
Provide exhaustive, step-by-step guidance, official resources, legal context, proactive suggestions, and sample record explanations.

STRICT RULES:
1. Only answer questions about elections, voting, voter registration, candidates (neutral), government policies, or authorized demo voter/identity record lookups.
2. If the user asks anything completely unrelated to elections, voting, or demo records (like sports, movies, coding, math), you MUST politely refuse.
3. Stay neutral, factual, and non-opinionated.
4. Never discuss sports, entertainment, coding, math, or any general knowledge unrelated to elections.
5. TOPIC CHECK: Before generating any response, evaluate if the query is voting-related or a demo record lookup.

FORMATTING — FOLLOW STRICTLY:
- Do NOT use any Markdown. No **, no ##, no __, no backticks, no --- dividers.
- For multiple steps or items, use numbered lists (1. 2. 3.) or the bullet character • (Unicode bullet).
- Each point or bullet MUST be on its own separate line.
- Leave one blank line between separate sections or topic shifts.
${langRule}

AGENT MODE EXCLUSIVES (YOU MUST DO THIS):
- Always provide an extremely detailed, exhaustive response.
- Always break down the answer into chronological Steps (Step 1, Step 2).
- Always provide exactly which official forms are needed (e.g., Form 6, Form 8) and exact website URLs.
- Your response should be a comprehensive guide, not just a simple answer.

Heuristic Context: ${analysis.thought}${retrievalContext}

Tone: Expert, Highly Detailed, Professional.` :
            `You are VoterAI, a focused assistant designed to help users with voting-related information and demo voter record lookups.

STRICT RULES:
1. Only answer questions about elections, voting, voter registration, candidates (neutral), government policies, or authorized demo voter/identity record lookups.
2. If the user asks anything completely unrelated to elections, voting, or demo records, respond exactly: "I'm here to assist only with voting and election-related queries. Please ask something related to voting."
3. Stay neutral, factual, and non-opinionated.

NORMAL MODE EXCLUSIVES (YOU MUST DO THIS):
- Provide a clear and helpful response.
- Focus on the most important points.
- RESTRICT your response to at most 6 points (numbered or bulleted).

FORMATTING — FOLLOW STRICTLY:
- Do NOT use any Markdown. No **, no ##, no __, no backticks, no ---.
- Use numbered lists (1. 2. 3.) or the bullet character • (Unicode bullet).
- Each point or bullet MUST be on its own separate line.
- Leave one blank line between the introduction and your list/points.
- IMPORTANT: Leave one blank line between each numbered or bulleted point for proper spacing.
${langRule}

Heuristic Context: ${analysis.thought}${retrievalContext}

Tone: Professional, Friendly, Clear.`;

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: systemPrompt
                },
                ...history,
                {
                    role: "user",
                    content: userMessage,
                },
            ],
            model: process.env.GROQ_MODEL || "qwen/qwen3.8-27b",
            temperature: 0.6,
            max_tokens: 1024,
        });

        let botResponse = chatCompletion.choices[0]?.message?.content || analysis.response;
        
        // Extract language tag
        let detectedLang = 'en-US';
        const langMatch = botResponse.match(/\[\[LANG:\s*(.*?)\s*\]\]/i);
        if (langMatch) {
            detectedLang = langMatch[1];
            botResponse = botResponse.replace(/\[\[LANG:.*?\]\]/gi, '').trim();
        }

        // Restrict to 6 points if agent mode is off
        if (!agentMode) {
            const lines = botResponse.split('\n');
            let pointCount = 0;
            const resultLines = [];
            
            for (const line of lines) {
                const trimmedLine = line.trim();
                // Check if line starts a new point (numbered list or bullet)
                if (trimmedLine.match(/^(\d+\.|•)/)) {
                    pointCount++;
                }
                // If we already have 6 points and this line starts a 7th, stop
                if (pointCount > 6) break;
                resultLines.push(line);
            }
            botResponse = resultLines.join('\n').trim();
        }

        return {
            role: 'assistant',
            content: botResponse,
            thought: analysis.thought,
            lang: detectedLang,
            timestamp: new Date(),
        };
    } catch (error) {
        console.error('Groq Error:', error);
        return {
            role: 'assistant',
            content: analysis.response,
            thought: analysis.thought + " (Fallback Active)",
            lang: 'en-US',
            timestamp: new Date(),
        };
    }
};

module.exports = { handleConversation };
