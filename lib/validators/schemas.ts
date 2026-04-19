import { z } from 'zod';

/** Zod schema for alert broadcast requests */
export const AlertSchema = z.object({
  eventId: z.string().min(1).max(128),
  message: z.string().min(1).max(500),
  type: z.enum(['info', 'warning', 'emergency', 'evacuation']),
  affectedZones: z.array(z.string()).min(1),
});

/** Zod schema for route recommendation requests */
export const RouteRequestSchema = z.object({
  eventId: z.string().min(1).max(128),
  currentZone: z.string().min(1).max(128),
  destinationType: z.enum(['food', 'toilet', 'merch', 'medical', 'exit', 'beverages']),
  destinationStallId: z.string().optional(),
});

/** Zod schema for phase updates */
export const PhaseSchema = z.object({
  eventId: z.string().min(1).max(128),
  phase: z.enum(['pre', 'kickoff', 'halftime', 'fulltime']),
});

/** Zod schema for points actions */
export const PointsSchema = z.object({
  userId: z.string().min(1).max(128),
  action: z.string().min(1).max(64),
});

/** Zod schema for group join */
export const GroupJoinSchema = z.object({
  userId: z.string().min(1).max(128),
  groupCode: z.string().min(4).max(8).toUpperCase(),
});

/** Zod schema for event creation */
export const EventSchema = z.object({
  name: z.string().min(1).max(200),
  sport: z.enum(['cricket', 'football', 'basketball', 'hockey', 'other']),
  venue: z.string().min(1).max(200),
  totalCapacity: z.number().int().min(1).max(200000),
  date: z.number().int().positive(),
});

export type AlertInput = z.infer<typeof AlertSchema>;
export type RouteInput = z.infer<typeof RouteRequestSchema>;
export type PhaseInput = z.infer<typeof PhaseSchema>;
export type PointsInput = z.infer<typeof PointsSchema>;
export type GroupJoinInput = z.infer<typeof GroupJoinSchema>;
export type EventInput = z.infer<typeof EventSchema>;
