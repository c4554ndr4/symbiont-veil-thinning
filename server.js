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

// Initialize AI clients
const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

// Groq API implementation with Kimi K2
async function callAI(messages, temperature = 0.7, systemPrompt = null) {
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
            model: 'moonshotai/kimi-k2-instruct',
            messageCount: groqMessages.length,
            hasSystem: !!systemPrompt
        });
        
        const startTime = Date.now();
        const response = await groq.chat.completions.create({
            model: 'moonshotai/kimi-k2-instruct',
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

// API Routes
app.post('/api/clarification', async (req, res) => {
    try {
        const { symbiontDescription, conversationHistory } = req.body;
        
        const messages = [
            {
                role: 'user',
                content: `I'm designing my ideal symbiont. Here's my description: "${symbiontDescription}"

Based on the philosophy of "The Veil is Thinning" - where AI entities become economic agents with incentives tied to human flourishing - help clarify this symbiont concept.

Previous conversation: ${JSON.stringify(conversationHistory)}

Ask ONE thoughtful clarifying question that will help understand what specific metrics this symbiont should care about, how its success should be measured, and what kind of care-based relationship I envision. Be conversational but philosophical.`
            }
        ];
        
        const response = await callAI(messages);
        res.json({ response });
    } catch (error) {
        console.error('Error in clarification:', error);
        res.status(500).json({ error: 'Failed to process clarification' });
    }
});

app.post('/api/finalize', async (req, res) => {
    try {
        const { symbiontDescription, conversationHistory } = req.body;
        
        const messages = [
            {
                role: 'user',
                content: `Based on this conversation about the user's symbiont:

Original description: "${symbiontDescription}"
Conversation history: ${JSON.stringify(conversationHistory)}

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
        
        const response = await callAI(messages);
        
        // Try to extract JSON if wrapped in markdown or added extra text
        let jsonStr = response.trim();
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonStr = jsonMatch[0];
        }
        
        const parsed = JSON.parse(jsonStr);
        res.json(parsed);
    } catch (error) {
        console.error('Error in finalization:', error);
        res.status(500).json({ error: 'Failed to create symbiont' });
    }
});

app.post('/api/symbiont', async (req, res) => {
    try {
        const { systemPrompt, conversationHistory } = req.body;
        
        // Pass system prompt separately and conversation history as messages
        const response = await callAI(conversationHistory, 0.7, systemPrompt);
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