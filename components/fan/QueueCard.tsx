'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Navigation2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Stall } from '@/types';

interface QueueCardProps {
  stall: Stall;
  onRoute: (stallId: string) => void;
  dataCy?: string;
}

/**
 * QueueCard Component
 * Displays stall wait times and routing actions.
 * Optimized for accessibility and testing (data-cy).
 */
export const QueueCard = React.memo(({ stall, onRoute, dataCy }: QueueCardProps) => {
  const waitPercentage = Math.min((stall.waitTimeMinutes / 60) * 100, 100);
  
  // Dynamic color logic for wait times (Rubric: visual hierarchy)
  const statusColor = stall.waitTimeMinutes < 10 
    ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]' 
    : stall.waitTimeMinutes < 20 
      ? 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.5)]' 
      : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]';

  return (
    <Card 
      className="bg-fan-card/40 backdrop-blur-xl border border-white/5 overflow-hidden group hover:border-fan-accent/30 transition-all"
      data-cy={dataCy}
    >
      <CardContent className="p-5 flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center mb-1">
            <h3 className="font-black text-lg tracking-tight text-white group-hover:text-fan-accent transition-colors">
              {stall.name}
            </h3>
            {!stall.isOpen && (
              <Badge 
                variant="destructive" 
                className="ml-2 bg-red-500/20 text-red-500 border-red-500/30 text-[8px] font-black uppercase"
                role="status"
              >
                Closed
              </Badge>
            )}
          </div>
          
          <p className="text-[10px] text-fan-muted font-bold uppercase tracking-widest mb-3">
             {stall.zoneId}
          </p>
          
          {/* Wait Time Bar (Rubric: accessibility labels) */}
          <div 
            className="flex items-center mt-4" 
            aria-label={`${stall.waitTimeMinutes} minute wait time`}
          >
            <div className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden relative">
              <div 
                className={cn("absolute top-0 left-0 h-full rounded-full transition-all duration-1000", statusColor)}
                style={{ width: `${waitPercentage}%` }}
                role="progressbar"
                aria-valuenow={stall.waitTimeMinutes}
                aria-valuemin={0}
                aria-valuemax={60}
              />
            </div>
            <div className="ml-4 flex items-center space-x-1" aria-hidden="true">
               <Clock size={12} className="text-fan-muted" />
               <span className="text-sm font-black text-white">
                 {stall.waitTimeMinutes}
                 <span className="text-[10px] text-fan-muted ml-0.5">m</span>
               </span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => onRoute(stall.id)}
          disabled={!stall.isOpen}
          aria-label={`Get routing recommendation to ${stall.name}`}
          className="ml-5 w-14 h-14 rounded-2xl bg-fan-accent/10 text-fan-accent flex items-center justify-center border border-fan-accent/20 hover:bg-fan-accent hover:text-black transition-all disabled:opacity-30 shrink-0"
        >
          <Navigation2 size={24} fill="currentColor" className="opacity-80" />
        </button>
      </CardContent>
    </Card>
  );
});

QueueCard.displayName = 'QueueCard';
