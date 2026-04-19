'use client';

import { useAuthStore } from '@/store/authStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogOut, Train, Bus, Car, BellRing } from 'lucide-react';
import { useState } from 'react';

export default function ExitPlannerPage() {
  const { user } = useAuthStore();
  const [notified, setNotified] = useState(false);

  return (
    <div className="p-4 pt-8 space-y-6">
      <h1 className="text-2xl font-bold flex items-center">
        <LogOut className="mr-2 text-fan-accent" /> Exit Planner
      </h1>

      <Card className="bg-gradient-to-br from-[#1a2b4c] to-[#0c1445] border border-blue-500/20">
        <CardContent className="p-5 text-center">
          <p className="text-sm text-blue-200 mb-1">Your Assigned Exit</p>
          <h2 className="text-4xl font-black mb-2 text-white">Gate 4</h2>
          <p className="text-xs text-fan-muted bg-white/5 inline-block px-3 py-1 rounded-full">Current Queue: <span className="text-yellow-400 font-bold">120 pax</span></p>
        </CardContent>
      </Card>

      <div className="bg-fan-card border border-[#00e676]/30 p-4 rounded-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#00e676]/10 rounded-full blur-2xl" />
        <h3 className="text-[#00e676] font-bold text-sm uppercase tracking-wider mb-2">VenueIQ Exit Strategy</h3>
        <p className="text-white text-lg font-medium leading-tight mb-4">
          Leave at the <span className="font-bold underline decoration-[#00e676] decoration-2 underline-offset-4">88th minute</span> via Gate 4 to avoid the post-match rush.
        </p>
        
        <Button 
          variant="outline" 
          className={`w-full border-[#00e676]/50 bg-[#00e676]/10 transition-colors ${notified ? 'opacity-50' : 'hover:bg-[#00e676]/20'}`}
          onClick={() => setNotified(true)}
          disabled={notified}
        >
          <BellRing size={16} className="mr-2" />
          {notified ? 'Notification Scheduled' : 'Notify me 5 mins before'}
        </Button>
      </div>

      <div>
        <h3 className="font-semibold mb-3">Live Transport Status</h3>
        <div className="space-y-3">
          <TransportOption 
            icon={Train} 
            name="Metro Station" 
            time="2 min walk" 
            queue="15 min wait" 
            status="High Traffic"
          />
          <TransportOption 
            icon={Bus} 
            name="Shuttle Buses" 
            time="Gate 2" 
            queue="On Time" 
            color="text-[#00e676]" 
            isAiChoice={true} 
            status="Recommended"
          />
          <TransportOption 
            icon={Car} 
            name="Cab Rank" 
            time="Gate 5" 
            queue="22 min wait" 
            color="text-red-400" 
            status="High Surge"
          />
        </div>
      </div>
    </div>
  );
}

function TransportOption({ icon: Icon, name, time, queue, color = "text-white", isAiChoice, status }: any) {
  return (
    <div className={`flex bg-fan-card/50 border p-4 rounded-xl items-center justify-between transition-all ${isAiChoice ? 'border-[#00e676]/40 bg-[#00e676]/5 ring-1 ring-[#00e676]/20' : 'border-white/5'}`}>
      <div className="flex items-center">
        <div className={`p-2 rounded-lg mr-3 ${isAiChoice ? 'bg-[#00e676]/20' : 'bg-white/10'}`}>
          <Icon size={20} className={isAiChoice ? 'text-[#00e676]' : 'text-fan-muted'} />
        </div>
        <div>
          <div className="flex items-center">
            <h4 className="font-semibold text-sm">{name}</h4>
            {isAiChoice && <span className="ml-2 bg-[#00e676] text-black text-[8px] font-black px-1 rounded-sm uppercase tracking-tighter">AI Choice</span>}
          </div>
          <p className="text-xs text-fan-muted">{time} • <span className={color}>{status}</span></p>
        </div>
      </div>
      <div className={`text-sm font-semibold ${color}`}>
        {queue}
      </div>
    </div>
  )
}
