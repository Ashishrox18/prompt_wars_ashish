/** Application-wide named constants — no magic strings/numbers in code */

// Demo identifiers
export const DEMO_EVENT_ID = 'seed-event-123' as const;
export const DEMO_ADMIN_UID = 'demo-admin-id' as const;
export const DEMO_FAN_UID = 'demo-fan-id' as const;

// Points system
export const POINTS = {
  ONBOARDING_BONUS: 150,
  ROUTE_FOLLOWED: 10,
  OFFPEAK_ENTRY: 25,
  FEEDBACK_SURVEY: 5,
  LOW_DENSITY_PURCHASE: 15,
  REDEEM_FOOD: -150,
  REDEEM_DRINK: -300,
  REDEEM_VIP: -1200,
} as const;

// Crowd density thresholds (percentage of capacity)
export const DENSITY = {
  LOW: 0.4,
  MEDIUM: 0.65,
  HIGH: 0.85,
  CRITICAL: 1.0,
} as const;

// Match phases
export const PHASE = {
  PRE: 'pre',
  KICKOFF: 'kickoff',
  HALFTIME: 'halftime',
  FULLTIME: 'fulltime',
} as const;

// Alert types
export const ALERT_TYPE = {
  INFO: 'info',
  WARNING: 'warning',
  EMERGENCY: 'emergency',
  EVACUATION: 'evacuation',
} as const;

// Tier thresholds
export const TIER = {
  BRONZE_MAX: 99,
  SILVER_MAX: 499,
  GOLD_MIN: 500,
} as const;

// Venue zones
export const ZONES = [
  'North Stand',
  'South Stand',
  'East Stand',
  'West Stand',
  'VIP Lounge',
  'Press Box',
] as const;

// API paths
export const API = {
  ROUTE: '/api/route',
  ALERT: '/api/alert',
  PHASE: '/api/phase',
  POINTS: '/api/points',
  STALLS: '/api/stalls',
  GROUP_JOIN: '/api/group/join',
} as const;

// Firestore collections
export const COLLECTIONS = {
  USERS: 'users',
  EVENTS: 'events',
  ALERTS: 'alerts',
  GROUPS: 'groups',
} as const;

// React Query stale times (ms)
export const STALE_TIME = {
  QUEUE_DATA: 30_000,
  EVENT_CONFIG: 300_000,
  USER_PROFILE: 60_000,
} as const;

// Max upload size for venue map images (bytes)
export const MAX_MAP_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
