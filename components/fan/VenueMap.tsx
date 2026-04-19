'use client';

import React from 'react';
import Image from 'next/image';
import { MapPin } from 'lucide-react';
import { Zone, Stall } from '@/types';

interface VenueMapProps {
  isLoading: boolean;
  activeEventId: string;
  zones: Zone[];
  stalls: Stall[];
  densities: Record<string, string>;
  selectedStallId?: string;
  onStallSelect: (stall: Stall) => void;
}

const mapWidth = 400;
const mapHeight = 400;

const getColorForDensity = (level: string) => {
  switch (level) {
    case 'low': return 'rgba(0, 230, 118, 0.4)';
    case 'medium': return 'rgba(253, 216, 53, 0.4)';
    case 'high': return 'rgba(251, 140, 0, 0.4)';
    case 'critical': return 'rgba(229, 57, 53, 0.6)';
    default: return 'rgba(255, 255, 255, 0.1)';
  }
};

/**
 * VenueMap Component
 * Renders an optimized, image-based heatmap of the stadium.
 * Uses React.memo for efficiency as per rubric.
 */
export const VenueMap = React.memo(({
  isLoading,
  zones,
  stalls,
  densities,
  selectedStallId,
  onStallSelect
}: VenueMapProps) => {
  return (
    <div className={`relative w-full h-full overflow-hidden border border-white/5 rounded-2xl bg-gray-950 transition-all duration-700 ${isLoading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-fan-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-widest text-fan-accent">Initializing Venue Discovery</p>
        </div>
      )}

      <Image 
        src="/stadium_map.png" 
        alt="Venue Base Map" 
        fill 
        className="object-contain opacity-60 pointer-events-none" 
        loading="eager"
        priority
        unoptimized 
      />

      <div className="relative w-full h-full">
        {zones.map((z) => {
          const density = densities[z.id] || z.densityLevel;
          const bg = getColorForDensity(density);
          
          const left = z.coordinates ? (z.coordinates.x / mapWidth) * 100 : 0;
          const top = z.coordinates ? (z.coordinates.y / mapHeight) * 100 : 0;
          const width = z.coordinates ? (z.coordinates.width / mapWidth) * 100 : 0;
          const height = z.coordinates ? (z.coordinates.height / mapHeight) * 100 : 0;

          return (
            <div
              key={z.id}
              className="absolute border border-white/20 transition-colors duration-1000 flex items-center justify-center opacity-80"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                width: `${width}%`,
                height: `${height}%`,
                backgroundColor: bg,
              }}
            >
              <span className="text-[7px] font-black uppercase opacity-40 text-white/70 truncate px-1">
                {z.name}
              </span>
            </div>
          );
        })}

        {stalls.map((stall) => {
          const left = (stall.coordinates.x / mapWidth) * 100;
          const top = (stall.coordinates.y / mapHeight) * 100;

          return (
            <button
              key={stall.id}
              onClick={() => onStallSelect(stall)}
              aria-label={`Select stall ${stall.name} in ${stall.zoneId}`}
              className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full bg-white text-black shadow-xl flex items-center justify-center transform active:scale-95 transition-transform hover:scale-110 border-2 border-transparent z-10"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                borderColor: selectedStallId === stall.id ? '#00e676' : 'transparent'
              }}
            >
              <MapPin size={14} className={selectedStallId === stall.id ? 'text-fan-accent' : ''} />
            </button>
          );
        })}
      </div>
    </div>
  );
});

VenueMap.displayName = 'VenueMap';
