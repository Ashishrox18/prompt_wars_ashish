import { GoogleGenerativeAI } from '@google/generative-ai';
import { serverEnv } from '@/lib/env';

const genAI = new GoogleGenerativeAI(serverEnv.GEMINI_API_KEY);

interface PredictionParams {
  sport: string;
  newPhase: string;
  totalCapacity: number;
}

interface PredictionResult {
  tip: string;
  surgeWarning?: string;
}

/**
 * Predicts crowd patterns and generates a proactive tip when the match phase changes.
 * @param params - Contextual data about the event and the new phase.
 * @returns A concise, user-friendly fan tip.
 */
export async function predictPhaseTip(params: PredictionParams): Promise<PredictionResult> {
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-1.5-flash',
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 100,
    }
  });

  const prompt = `You are a helpful stadium announcer AI. 
The match phase for this ${params.sport} event (Capacity: ${params.totalCapacity}) just changed to "${params.newPhase}".

Based on this change, give fans ONE SHORT (under 80 characters) actionable tip about:
1. Finding food stalls with shorter queues
2. Finding the best gate for exit
3. Restroom availability

Match Phase context:
- kickoff: fans are seated, queues are low.
- halftime: 300% surge in food and restroom demand.
- fulltime: huge surge in exit gates.

Return only the tip text.`;

  try {
    const result = await model.generateContent(prompt);
    const tip = result.response.text().trim();
    return { tip };
  } catch (error) {
    console.error("Gemini Prediction Error:", error);
    return { 
      tip: `Match is now in ${params.newPhase}. Check the Map for live crowd density!` 
    };
  }
}
