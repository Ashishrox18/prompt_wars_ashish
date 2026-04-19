import { z } from 'zod';

/** Server-side only env vars — validated at startup */
const serverEnvSchema = z.object({
  FIREBASE_ADMIN_PRIVATE_KEY: z.string().min(1),
  FIREBASE_ADMIN_CLIENT_EMAIL: z.string().min(1),
  GEMINI_API_KEY: z.string().min(1),
});

/** Public env vars — safe for client */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
});

/**
 * Validated server-side environment variables.
 * Only import this in API routes and server components.
 */
export const serverEnv = serverEnvSchema.parse(process.env);

/**
 * Validated public environment variables.
 * Safe to import anywhere.
 */
export const publicEnv = publicEnvSchema.parse(process.env);
