import { buildRoutingPrompt, parseRoutingResponse, RouteParams } from './routing';

describe('Gemini Routing Logic', () => {
  const mockParams: RouteParams = {
    sport: 'cricket',
    totalCapacity: 30000,
    matchPhase: 'halftime',
    currentZone: 'North Stand',
    destinationType: 'food',
    nearbyOptions: [
      { id: 's1', name: 'Burger King', zoneId: 'North Stand', waitTime: 5, walkingTime: 2 },
      { id: 's2', name: 'Pizza Hut', zoneId: 'South Stand', waitTime: 20, walkingTime: 8 }
    ],
    densityMap: { 'North Stand': 'low', 'South Stand': 'critical' }
  };

  test('buildRoutingPrompt includes key context', () => {
    const prompt = buildRoutingPrompt(mockParams);
    expect(prompt).toContain('cricket');
    expect(prompt).toContain('halftime');
    expect(prompt).toContain('North Stand');
    expect(prompt).toContain('Burger King');
  });

  test('parseRoutingResponse handles valid JSON', () => {
    const mockResponse = JSON.stringify({
      recommended: { stallId: 's1', reason: 'Shortest wait', estimatedWait: 5, walkingTime: 2 },
      alternatives: [{ stallId: 's2', waitTime: 20, walkingTime: 8 }],
      tip: 'Head to North Stand now.'
    });

    const result = parseRoutingResponse(mockResponse, mockParams.nearbyOptions);
    expect(result.recommended.stallId).toBe('s1');
    expect(result.recommended.estimatedWait).toBe(5);
  });

  test('parseRoutingResponse handles markdown blocks', () => {
    const mockResponse = '```json\n{"recommended": {"stallId": "s1", "reason": "Fast", "estimatedWait": 5, "walkingTime": 2}, "alternatives": [], "tip": "Go!"}\n```';
    const result = parseRoutingResponse(mockResponse, mockParams.nearbyOptions);
    expect(result.recommended.stallId).toBe('s1');
  });

  test('parseRoutingResponse falls back on invalid JSON', () => {
    const invalidResponse = 'Sorry, I cannot help with that.';
    const result = parseRoutingResponse(invalidResponse, mockParams.nearbyOptions);
    
    // Should fallback to the best option (s1 has waitTime 5)
    expect(result.recommended.stallId).toBe('s1');
    expect(result.recommended.reason).toContain('fallback');
  });
});
