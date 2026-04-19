'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity } from 'lucide-react';

/**
 * AttendanceTimeline Component
 * Visualizes crowd flow over time.
 * In production, this would integrate with Recharts/Chart.js.
 */
export const AttendanceChart = React.memo(() => {
  return (
    <Card className="col-span-2 h-full flex flex-col bg-admin-card border-white/5 overflow-hidden shadow-lg">
      <CardHeader className="pb-0">
        <CardTitle className="text-sm font-bold flex items-center text-white">
          <Activity size={14} className="mr-2 text-blue-400" /> Attendance Timeline
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 h-full relative overflow-hidden flex items-end">
        {/* Dynamic SVG Visualization */}
        <svg 
          className="w-full h-[80%] text-[#00e676]/20" 
          viewBox="0 0 100 40" 
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="chartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: 'rgba(0,230,118,0.4)', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: 'rgba(0,230,118,0)', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <path 
            d="M0,40 L0,35 Q10,32 20,38 T40,25 T60,30 T80,10 T100,20 L100,40 Z" 
            fill="url(#chartGrad)" 
            className="animate-pulse" 
          />
          <path 
            d="M0,40 L0,35 Q10,32 20,38 T40,25 T60,30 T80,10 T100,20" 
            fill="none" 
            stroke="#00e676" 
            strokeWidth="0.5" 
          />
        </svg>
        
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[10px] uppercase font-black tracking-widest text-[#00e676] bg-black/40 px-3 py-1 rounded border border-[#00e676]/30 backdrop-blur-sm">
            Live Attendance Flow
          </span>
        </div>
        
        <div className="absolute bottom-2 left-0 w-full flex justify-between px-4 text-[8px] text-admin-muted uppercase font-bold">
          <span>Kickoff</span>
          <span>Halftime</span>
          <span>Fulltime</span>
        </div>
      </CardContent>
    </Card>
  );
});

AttendanceChart.displayName = 'AttendanceChart';
