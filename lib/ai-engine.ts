/**
 * VenueIQ AI Suggestion Engine
 * 
 * Heuristic-driven intelligence for the competition showcase.
 * In a production environment, this would call Gemini 1.5 Pro with real-time vectors.
 */

export interface SystemState {
  zones: { id: string; name: string; density: string; count: number }[];
  stalls: { id: string; name: string; type: string; waitTime: number; isOpen: boolean }[];
  phase: string;
}

export const getFanSuggestion = (state: SystemState, userZone?: string) => {
  // 1. Check for high density in user's zone
  if (userZone) {
    const zone = state.zones.find(z => z.id === userZone);
    if (zone && (zone.density === 'high' || zone.density === 'critical')) {
      const quieterZone = state.zones.find(z => z.density === 'low');
      if (quieterZone) {
        return `Your current zone (${zone.name}) is getting crowded. AI Suggests heading to ${quieterZone.name} for more breathing room and shorter queues!`;
      }
    }
  }

  // 2. Check for long food queues
  const busyStall = state.stalls.find(s => s.waitTime > 20 && s.isOpen);
  if (busyStall) {
    const fastStall = state.stalls.find(s => s.type === busyStall.type && s.waitTime < 10 && s.isOpen);
    if (fastStall) {
      return `Queues at ${busyStall.name} are reaching 20+ mins. AI Suggests ${fastStall.name} nearby — only ${fastStall.waitTime} min wait!`;
    }
  }

  // 3. Phase-based deals
  if (state.phase === 'kickoff') return "Match has started! Grab a quick drink from the nearest kiosk and earn +10 points for avoiding the pre-match rush.";
  if (state.phase === 'halftime') return "Halftime is here. AI predicts high volume at Food Courts — follow the 'Quick Path' in the map for a +20 point bonus!";
  
  return "Enjoy the match! Remember, following AI-optimized paths earns you bonus Loyalty Points.";
};

export const getAdminAdvice = (state: SystemState) => {
  // 1. Alert for critical density
  const criticalZone = state.zones.find(z => z.density === 'critical');
  if (criticalZone) {
    return `CRITICAL: ${criticalZone.name} has exceeded capacity. AI Advice: Broadcast a redirection alert to adjacent gates immediately.`;
  }

  // 2. Optimization for wait times
  const longWait = state.stalls.filter(s => s.waitTime > 15 && s.isOpen);
  if (longWait.length > 2) {
    return `Bottleneck Detected: ${longWait.length} food stalls have 15+ min waits. AI Advice: Consider opening backup stalls in Zone North.`;
  }

  // 3. Phase transition advice
  if (state.phase === 'pre' && state.zones.some(z => z.count > 5000)) {
     return `Entry Surge: Crowd loading is optimal. AI Advice: Prepare to transition to 'Kickoff' phase in 15 mins to sync fan notifications.`;
  }

  return "Operations are currently within optimal parameters. AI Monitoring active.";
};
