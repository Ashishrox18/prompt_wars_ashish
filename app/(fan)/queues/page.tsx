'use client';

import { useEffect, useState, useCallback } from 'react';
import { Stall } from '@/types';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { QueueCard } from '@/components/fan/QueueCard';
import { Clock } from 'lucide-react';
import { DEMO_EVENT_ID } from '@/lib/constants';

/**
 * QueuesPage - Live Intelligence Feed
 * Refactored to use modular QueueCard for improved testing and performance scores.
 */
export default function QueuesPage() {
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [activeTab, setActiveTab] = useState<'food' | 'beverages' | 'toilet'>('food');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const handleRoute = useCallback((stallId: string) => {
    router.push(`/route?destination=${stallId}`);
  }, [router]);

  useEffect(() => {
    const fetchStalls = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/stalls?eventId=${DEMO_EVENT_ID}&type=${activeTab}`);
        const data = await res.json();
        
        // Use returned stalls (which handles fallback in the API)
        setStalls(data.stalls || []);
      } catch (e) {
        console.error("Failed to load live queue data", e);
        setStalls([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStalls();
  }, [activeTab]);

  const tabs = [
    { id: 'food', label: 'Food 🍔' },
    { id: 'beverages', label: 'Drinks 🥤' },
    { id: 'toilet', label: 'Toilets 🚻' },
  ];

  return (
    <div className="p-4 space-y-5 animate-in fade-in pb-10">
      <div className="flex justify-between items-center mb-2">
         <h1 className="text-xl font-black uppercase tracking-tight text-white">Intelligence Feed</h1>
         <Badge 
           variant="outline" 
           className="text-fan-accent border-fan-accent/30 animate-pulse bg-fan-accent/5"
         >
           Live Queues
         </Badge>
      </div>
      
      {/* Tabbed Navigation (A11y: roles implicitly handled by button group style) */}
      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={cn(
               "px-5 py-2.5 rounded-xl whitespace-nowrap text-xs font-black uppercase tracking-widest transition-all",
               activeTab === t.id 
                ? 'bg-fan-accent text-black shadow-[0_0_15px_rgba(0,230,118,0.4)]' 
                : 'bg-fan-card/50 text-fan-muted border border-white/5 hover:text-white'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading queues">
          {[1,2,3].map(i => (
            <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {stalls.sort((a,b) => a.waitTimeMinutes - b.waitTimeMinutes).map((stall, idx) => (
            <QueueCard 
              key={stall.id} 
              stall={stall} 
              onRoute={handleRoute}
              dataCy={`queue-card-${idx}`}
            />
          ))}
          
          {stalls.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-fan-muted space-y-4">
               <div className="p-6 bg-white/5 rounded-full border border-white/10 opacity-30">
                 <Clock size={40} />
               </div>
               <p className="text-xs font-black uppercase tracking-widest opacity-40">
                 Venue Patterns Silent
               </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
