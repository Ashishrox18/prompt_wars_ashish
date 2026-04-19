import { GoogleGenerativeAI, Content } from '@google/generative-ai';
import { serverEnv } from '@/lib/env';

interface ChatContext {
  stalls: any[];
  zones: any[];
  userLocation?: string;
  matchPhase: string;
}

/**
 * Gemini Chat Logic for VenueIQ Assistant.
 * Injects real-time stadium context into the conversational turn.
 */
export async function getGeminiChatResponse(history: Content[], context: ChatContext) {
  // Move initialization inside the function to ensure fresh env access
  const apiKey = serverEnv.GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing in the environment");
  
  const genAI = new GoogleGenerativeAI(apiKey);
  const systemInstruction = `You are the "VenueIQ Strategist", a high-energy, helpful stadium AI assistant.
Your goal is to help fans optimize their experience by providing "next course of action" advice.

CONTEXT:
Match Phase: ${context.matchPhase}
Fan Location: ${context.userLocation || 'Unknown'}
Live Stalls: ${JSON.stringify(context.stalls)}
Crowd Density: ${JSON.stringify(context.zones)}

GUIDELINES:
1. Always base recommendations on WALKING TIME + WAIT TIME.
2. If a stall has >15 min wait, suggest a faster alternative nearby.
3. If a zone is "critical" density, suggest moving to a "low" density zone.
4. Keep responses concise, upbeat, and use stadium lingo.
5. If the fan asks for something unrelated, steer them back to venue ops.`;

  const model = genAI.getGenerativeModel({
    model: 'gemini-pro',
    systemInstruction,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 800,
    },
  });

  // Extract the latest user message
  const lastMessage = history[history.length - 1];
  const userText = lastMessage?.parts[0]?.text;
  if (!userText) throw new Error("Missing user message");

  // Filter history to ONLY include past turns, ensuring it starts with 'user'
  // and excluding the latest message we just extracted.
  let chatHistory = history.slice(0, -1);
  const firstUserIndex = chatHistory.findIndex(m => m.role === 'user');
  if (firstUserIndex !== -1) {
    chatHistory = chatHistory.slice(firstUserIndex);
  } else {
    chatHistory = []; // No valid history to start with user
  }

  const chat = model.startChat({
    history: chatHistory,
  });

  const result = await chat.sendMessage(userText);
  const response = await result.response;
  return response.text();
}
