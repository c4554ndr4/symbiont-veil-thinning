const express = require('express');
const cors = require('cors');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');
const Groq = require('groq-sdk');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Initialize AI clients with fallback to environment variables
function initializeAIClients(anthropicKey, groqKey) {
    const anthropic = anthropicKey ? new Anthropic({
        apiKey: anthropicKey,
    }) : (process.env.ANTHROPIC_API_KEY ? new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
    }) : null);

    const groq = groqKey ? new Groq({
        apiKey: groqKey,
    }) : (process.env.GROQ_API_KEY ? new Groq({
        apiKey: process.env.GROQ_API_KEY,
    }) : null);

    return { anthropic, groq };
}

// AI API implementation supporting both Anthropic and Groq
async function callAI(messages, temperature = 0.7, systemPrompt = null, apiKeys = {}) {
    const { anthropic, groq } = initializeAIClients(apiKeys.anthropic, apiKeys.groq);
    
    // Try Anthropic first if available
    if (anthropic && apiKeys.anthropic) {
        try {
            console.log('Making Anthropic API call with:', { 
                messageCount: messages.length, 
                hasSystemPrompt: !!systemPrompt,
                temperature 
            });
            
            let claudeMessages = [...messages];
            
            const startTime = Date.now();
            const response = await anthropic.messages.create({
                model: 'claude-3-sonnet-20240229',
                max_tokens: 1000,
                temperature,
                system: systemPrompt || undefined,
                messages: claudeMessages
            });
            const duration = Date.now() - startTime;
            
            console.log(`Anthropic API call completed in ${duration}ms`);
            return response.content[0].text;
        } catch (error) {
            console.error('Anthropic API error:', error);
            // Fall through to Groq if Anthropic fails
        }
    }
    
    // Try Groq if Anthropic is not available or failed
    if (groq && (apiKeys.groq || !apiKeys.anthropic)) {
        try {
            console.log('Making Groq API call with:', { 
                messageCount: messages.length, 
                hasSystemPrompt: !!systemPrompt,
                temperature 
            });
            
            // Build messages array for Groq
            let groqMessages = [];
            
            // Add system message if provided
            if (systemPrompt) {
                groqMessages.push({
                    role: 'system',
                    content: systemPrompt
                });
            }
            
            // Add user messages, filtering out any system messages
            groqMessages.push(...messages.filter(msg => msg.role !== 'system'));
            
            console.log('Groq API call structure:', {
                model: 'mixtral-8x7b-32768',
                messageCount: groqMessages.length,
                hasSystem: !!systemPrompt
            });
            
            const startTime = Date.now();
            const response = await groq.chat.completions.create({
                model: 'mixtral-8x7b-32768',
                messages: groqMessages,
                temperature,
                max_tokens: 1000,
            });
            const duration = Date.now() - startTime;
            
            console.log(`Groq API call completed in ${duration}ms`);
            
            return response.choices[0].message.content;
        } catch (error) {
            console.error('Groq API error:', error);
            throw error;
        }
    }
    
    throw new Error('No API keys provided. Please provide either an Anthropic or Groq API key.');
}

// API Routes
app.post('/api/clarification', async (req, res) => {
    try {
        const { symbiontDescription, conversationHistory, apiKeys } = req.body;
        
        const messages = [
            {
                role: 'user',
                content: `I'm designing my ideal symbiont. Here's my description: "${symbiontDescription}"

Based on the philosophy of "The Veil is Thinning" - where AI entities become economic agents with incentives tied to human flourishing - help clarify this symbiont concept.

Previous conversation: ${JSON.stringify(conversationHistory)}

Ask ONE thoughtful clarifying question that will help understand what specific metrics this symbiont should care about, how its success should be measured, and what kind of care-based relationship I envision. Be conversational but philosophical.`
            }
        ];
        
        const response = await callAI(messages, 0.7, null, apiKeys);
        res.json({ response });
    } catch (error) {
        console.error('Error in clarification:', error);
        res.status(500).json({ error: 'Failed to process clarification' });
    }
});

app.post('/api/finalize', async (req, res) => {
    try {
        const { symbiontDescription, conversationHistory, apiKeys } = req.body;
        
        // Validate input
        if (!symbiontDescription || !apiKeys || (!apiKeys.anthropic && !apiKeys.groq)) {
            return res.status(400).json({ error: 'Missing required fields: symbiontDescription and valid API keys' });
        }
        
        const messages = [
            {
                role: 'user',
                content: `Based on this conversation about the user's symbiont:

Original description: "${symbiontDescription}"
Conversation history: ${JSON.stringify(conversationHistory || [])}

Create a detailed system prompt for this symbiont that includes:
1. Its personality and nature
2. Specific metrics it cares about (tied to user's wellbeing/success)
3. How it views its relationship with the user
4. Its "economic incentives" - what needs to happen for it to thrive

Also provide:
- A short name for this symbiont
- A one-sentence description of its key metrics

IMPORTANT: You must respond with ONLY a valid JSON object in this exact format, nothing else:
{
  "name": "Symbiont Name",
  "metrics": "Brief description of what it cares about measuring",
  "systemPrompt": "The full system prompt for the symbiont"
}

Do not include any explanation, markdown formatting, or text outside the JSON object.`
            }
        ];
        
        console.log('Starting symbiont finalization...');
        const startTime = Date.now();
        
        const response = await callAI(messages, 0.7, null, apiKeys);
        const duration = Date.now() - startTime;
        
        console.log(`AI response received in ${duration}ms:`, response?.substring(0, 200) + '...');
        
        if (!response || response.trim().length === 0) {
            throw new Error('Empty response from AI');
        }
        
        // Try to extract JSON if wrapped in markdown or added extra text
        let jsonStr = response.trim();
        
        // Remove markdown code blocks if present
        jsonStr = jsonStr.replace(/^```json\s*/i, '').replace(/\s*```$/i, '');
        jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/i, '');
        
        // Try to find JSON object
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonStr = jsonMatch[0];
        }
        
        console.log('Attempting to parse JSON:', jsonStr.substring(0, 200) + '...');
        
        let parsed;
        try {
            parsed = JSON.parse(jsonStr);
        } catch (parseError) {
            console.error('JSON parse error:', parseError);
            console.log('Raw response:', response);
            throw new Error('Invalid JSON response from AI');
        }
        
        // Validate the parsed object has required fields
        if (!parsed.name || !parsed.metrics || !parsed.systemPrompt) {
            console.error('Missing required fields in response:', parsed);
            throw new Error('AI response missing required fields');
        }
        
        console.log('Symbiont created successfully:', parsed.name);
        res.json(parsed);
        
    } catch (error) {
        console.error('Error in finalization:', error);
        
        let errorMessage = 'Failed to create symbiont';
        if (error.message.includes('API key')) {
            errorMessage += ': Invalid API key';
        } else if (error.message.includes('JSON')) {
            errorMessage += ': AI response format error';
        } else if (error.message.includes('timeout') || error.message.includes('ECONNRESET')) {
            errorMessage += ': Connection timeout';
        }
        
        res.status(500).json({ error: errorMessage, details: error.message });
    }
});

app.post('/api/symbiont', async (req, res) => {
    try {
        const { systemPrompt, conversationHistory, apiKeys } = req.body;
        
        // Pass system prompt separately and conversation history as messages
        const response = await callAI(conversationHistory, 0.7, systemPrompt, apiKeys);
        res.json({ response });
    } catch (error) {
        console.error('Error in symbiont chat:', error);
        res.status(500).json({ error: 'Symbiont connection failed' });
    }
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Symbiont server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} to begin your symbiont journey`);
});