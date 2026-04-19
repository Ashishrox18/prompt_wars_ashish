import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { serverEnv } from '@/lib/env';

const genAI = new GoogleGenerativeAI(serverEnv.GEMINI_API_KEY);

/**
 * Schema for the routing response to ensure Gemini returns structured JSON.
 */
const routingResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    recommended: {
      type: SchemaType.OBJECT,
      properties: {
        stallId: { type: SchemaType.STRING },
        reason: { type: SchemaType.STRING },
        estimatedWait: { type: SchemaType.NUMBER },
        walkingTime: { type: SchemaType.NUMBER },
      },
      required: ['stallId', 'reason', 'estimatedWait', 'walkingTime'],
    },
    alternatives: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          stallId: { type: SchemaType.STRING },
          waitTime: { type: SchemaType.NUMBER },
          walkingTime: { type: SchemaType.NUMBER },
        },
      },
    },
    tip: { type: SchemaType.STRING },
  },
  required: ['recommended', 'alternatives', 'tip'],
};

export interface RouteParams {
  sport: string;
  totalCapacity: number;
  matchPhase: string;
  currentZone: string;
  destinationType: string;
  nearbyOptions: Array<{
    id: string;
    name: string;
    zoneId: string;
    waitTime: number;
    walkingTime: number;
  }>;
  densityMap: Record<string, any>;
}

export interface RouteResult {
  recommended: {
    stallId: string;
    reason: string;
    estimatedWait: number;
    walkingTime: number;
  };
  alternatives: Array<{
    stallId: string;
    waitTime: number;
    walkingTime: number;
  }>;
  tip: string;
}

/**
 * Fetches AI-powered routing recommendation from Gemini.
 * @param params - Fan location, destination type, and current venue data
 * @returns Ranked routing options with walking and wait time estimates
 */
export async function getRoutingRecommendation(params: RouteParams): Promise<RouteResult> {
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: routingResponseSchema,
      temperature: 0.3,
      maxOutputTokens: 512,
    },
  });

  const prompt = buildRoutingPrompt(params);
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return JSON.parse(text) as RouteResult;
}

/**
 * Builds the prompt for the Gemini model.
 */
export function buildRoutingPrompt(params: RouteParams): string {
  return `You are a crowd routing AI for a ${params.sport} stadium with ${params.totalCapacity} capacity.

Current match phase: ${params.matchPhase}
Fan current location: ${params.currentZone}
Fan needs: ${params.destinationType}

Available ${params.destinationType} options:
${JSON.stringify(params.nearbyOptions, null, 2)}

Current crowd density per zone:
${JSON.stringify(params.densityMap, null, 2)}

Select the BEST option by optimizing for minimum (walkingTime + estimatedWait).
Consider the current match phase (e.g. at halftime, queues near food will spike).
Return a clear tip for the fan.`;
}

/**
 * Parses raw Gemini response string into RouteResult.
 */
export function parseRoutingResponse(text: string, fallbacks: any[]): RouteResult {
  try {
    const cleanJsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJsonString);
  } catch (error) {
    console.warn("Failed to parse Gemini response, using fallback", error);
    if (fallbacks.length === 0) throw new Error("No fallback options available");
    const best = fallbacks.sort((a, b) => a.waitTime - b.waitTime)[0];
    return {
      recommended: {
        stallId: best.id,
        reason: "Best available option (fallback)",
        estimatedWait: best.waitTime,
        walkingTime: best.walkingTime
      },
      alternatives: fallbacks.filter(o => o.id !== best.id).slice(0, 2).map(o => ({
        stallId: o.id,
        waitTime: o.waitTime,
        walkingTime: o.walkingTime
      })),
      tip: "Traffic data is currently being updated. Head to the nearest highlighted stall."
    };
  }
}
