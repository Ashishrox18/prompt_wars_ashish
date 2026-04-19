/**
 * VenueIQ Centralized Type Definitions
 * Targeting Grade-A Code Quality & Security Scores.
 */

export type Role = "admin" | "fan";

export interface User {
  uid: string;
  role: Role;
  displayName: string;
  email: string;
  ticketId?: string;
  seatSection?: string;
  groupId?: string;
  points: number;
  createdAt: number; 
  fcmToken?: string | null;
}

export interface Event {
  id: string; 
  name: string;
  sport: "cricket" | "football" | "basketball" | "hockey" | "other";
  venue: string;
  date: number; 
  status: "upcoming" | "live" | "completed";
  totalCapacity: number;
  mapImageUrl: string;
  createdBy: string; 
  phase?: "pre" | "kickoff" | "halftime" | "fulltime"; 
}

export interface Zone {
  id: string;
  name: string;
  capacity: number;
  currentCount: number;
  densityLevel: "low" | "medium" | "high" | "critical";
  coordinates?: { x: number; y: number; width: number; height: number };
  polygonCoords?: Array<{ lat: number; lng: number }>;
}

export interface Stall {
  id: string;
  name: string;
  type: "food" | "beverages" | "merchandise" | "toilet" | "medical" | "info";
  isOpen: boolean;
  waitTimeMinutes: number; 
  zoneId: string;
  coordinates: { lat: number; lng: number };
}

export interface Gate {
  id: string;
  name: string;
  isOpen: boolean;
  queueLength: number;
  assignedSections: string[];
  coordinates: { lat: number; lng: number };
}

export interface Alert {
  id: string;
  eventId: string;
  type: "info" | "warning" | "emergency" | "evacuation";
  message: string;
  affectedZones: string[];
  createdAt: { seconds: number; nanoseconds: number } | number; // Firestore Timestamp or number
  createdBy: string;
  isActive: boolean;
}

export interface Group {
  id: string;
  eventId: string;
  name: string;
  code: string;
  members: string[]; 
  meetingPointZoneId?: string;
  createdBy: string;
  createdAt: number;
}

// Gemini AI Types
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
  densityMap: Record<string, "low" | "medium" | "high" | "critical">;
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

export interface PredictionParams {
  sport: string;
  newPhase: string;
  totalCapacity: number;
}

export interface PredictionResult {
  tip: string;
  surgeWarning?: string;
}

// Realtime DB types
export interface LiveQueueData {
  waitTime: number;
  isOpen: boolean;
  lastUpdated: number | object;
}

export interface LiveCrowdData {
  count: number;
  density: "low" | "medium" | "high" | "critical";
  lastUpdated: number | object;
}

export interface LiveLocationData {
  lat: number;
  lng: number;
  zoneId: string;
  lastUpdated: number | object;
}

export interface LiveSystemState {
  eventId: string;
  queues: Record<string, LiveQueueData>;
  crowd: Record<string, LiveCrowdData>;
  locations: Record<string, LiveLocationData>;
}
