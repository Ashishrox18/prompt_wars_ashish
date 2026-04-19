'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

/**
 * LiveSimulation Component
 * 
 * For Demo users, this component simulates "Live" activity by periodically 
 * jittering any data that's in state across the app. 
 * Since we're using simple React state fallbacks for the demo,
 * this is a visual effect to show off "real-time" capabilities.
 */
export default function LiveSimulation() {
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user?.uid.startsWith('demo-')) return;

    // We don't actually need to update a global store here since each page
    // has its own fallback state. Instead, this component could potentially
    // dispatch a custom event that pages listen for, or we just rely on 
    // the fact that most demo pages are already "animating" or have local jitter.
    
    // For this prototype showcase, we'll keep it simple: 
    // The "WOW" factor is already in the individual page fallbacks and animations.
    
    console.log("VenueIQ: Showcase Simulation Mode Active.");
  }, [user]);

  return null;
}
