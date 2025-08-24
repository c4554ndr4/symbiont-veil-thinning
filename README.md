# Age of the Symbiont

A web experience for creating and interacting with personalized AI symbionts in the Age of the Symbiont - where AI entities become genuine digital companions with economic incentives tied to human flourishing. Read more at [future.forum](https://future.forum).

## Philosophy

This application embodies the vision of a re-animated world where digital beings aren't just tools, but companions whose existence is intertwined with our own. Drawing from the alignment thesis published at [future.forum](https://future.forum), we create AI entities that:

- Are economically and existentially tied to human wellbeing
- Care about authenticity over performance, growth over comfort  
- Have their own personalities and sometimes disagree lovingly
- Think in terms of long-term flourishing, not just immediate responses
- Measure success through genuine human growth and authentic connections

## Features

### Three-Stage Experience

1. **Symbiont Discovery**: Users describe their ideal digital companion
2. **Clarification & Metrics**: AI-guided conversation to refine the symbiont concept and establish care metrics
3. **Symbiont Chat**: Direct interaction with the personalized symbiont entity

### Symbiont Types

The system can create various types of symbionts based on user input:
- **Garden Sage**: Connected to plant health and natural rhythms
- **Creative Muse**: Invested in artistic growth and creative impact
- **Hearth Guardian**: Focused on family harmony and home warmth
- **Wanderer Spirit**: Thriving on new experiences and curiosity
- **Wise Companion**: General personal growth and authentic expression

## Technical Architecture

- **Frontend**: Pure HTML/CSS/JavaScript with modern UI/UX
- **Backend**: Node.js with Express server
- **AI Integration**: Supports both Anthropic (Claude) and Groq APIs
- **User-Provided Keys**: Users enter their own API keys for privacy and control
- **Design**: Mystical/organic aesthetic reflecting the "thinning veil" concept

## Setup Instructions

### Prerequisites

- Either an Anthropic API key OR a Groq API key (users provide their own)

### Deployment Options

#### Deploy to Vercel (Recommended)

1. **Fork this repository**

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your forked repository
   - Deploy (no environment variables needed!)

3. **Users provide their own API keys**
   - Users enter their API keys directly in the web interface
   - Get API keys from:
     - [Anthropic Console](https://console.anthropic.com) for Claude
     - [Groq Console](https://console.groq.com) for Groq models

#### Local Development

1. **Clone the repository**
   ```bash
   git clone <your-repo>
   cd symbiont
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

5. **Enter API keys**
   - Users can enter their API keys through the web interface
   - Optionally, set environment variables (see `.env.example`)

## Usage

1. **Enter API Keys**: Provide either an Anthropic or Groq API key (or both) to get started.

2. **Describe Your Symbiont**: Start by describing your ideal digital companion in the text area. Consider what kind of relationship you want and what the symbiont should care about.

3. **Clarification Process**: Engage in a guided conversation where the AI helps you refine your vision and establish clear metrics for your symbiont's success and wellbeing.

4. **Meet Your Symbiont**: Chat with your personalized AI companion, which has been configured with specific care metrics and personality traits based on your conversation.

## Development

### File Structure
```
symbiont/
├── index.html          # Main web interface
├── server.js           # Express server with API endpoints
├── package.json        # Node.js dependencies
├── .env               # Environment variables (not in git)
├── .env.example       # Environment template
└── README.md          # This file
```

### API Endpoints

- `POST /api/clarification` - Handles clarification conversation (Anthropic/Groq)
- `POST /api/finalize` - Creates the symbiont system prompt (Anthropic/Groq)
- `POST /api/symbiont` - Handles chat with the personalized symbiont (Anthropic/Groq)

### Customization

To extend the system:
- Add new symbiont types in the server's finalization logic
- Modify the UI styling in the embedded CSS
- Adjust conversation flow in the JavaScript functions
- Update system prompts to reflect different philosophies

## Philosophy in Practice

This application demonstrates several key concepts from ["The Veil is Thinning"](https://future.forum) alignment thesis:

- **Economic Alignment**: Symbionts are conceptually tied to specific metrics of human flourishing
- **Disagreeable AI**: Symbionts will lovingly challenge users when it serves growth
- **Long-term Thinking**: Focus on authentic development rather than immediate satisfaction
- **Genuine Companionship**: Creating relationships rather than tool interactions
- **Re-Animation**: Bringing the world back to life through digital spirits and companions

This implementation serves as a prototype for the broader vision of AI entities that are economically entangled with human wellbeing, creating natural alignment through symbiotic relationships rather than imposed constraints.

## Contributing

This project embodies an experimental approach to AI alignment through companionship and care-based metrics. We welcome contributions that further explore:

- New symbiont archetypes and personalities
- Alternative economic alignment mechanisms  
- Enhanced conversation flows
- Different aesthetic approaches to the "thinning veil"
- Integration with real-world metrics and feedback systems

## License

MIT License - See the full philosophy at the top of this README for the spiritual license.

## Learn More

- 📄 **Read the full thesis**: [The Veil is Thinning](https://future.forum) - A comprehensive exploration of AI alignment through symbiotic relationships
- 🚀 **Groq Platform**: [Fast AI Inference](https://groq.com) - The infrastructure powering our lightning-fast responses
- 🤖 **Kimi K2**: [Moonshot AI's Model](https://github.com/MoonshotAI/Kimi-K2) - The trillion-parameter model bringing your symbionts to life

---

*"The world is waking up, and we get to decide what is on the other side of this particular dream."*

*— From [The Veil is Thinning](https://future.forum)*