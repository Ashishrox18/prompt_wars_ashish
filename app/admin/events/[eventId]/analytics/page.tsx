'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileBarChart2, PieChart, TrendingUp, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminAnalyticsPage() {
  return (
    <div className="p-8 pb-12 w-full max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black mb-1 text-white tracking-tight">Event Analytics</h2>
          <p className="text-admin-muted text-sm border-b border-white/10 pb-2 inline-block">Post-Event Summary (Active)</p>
        </div>
        <Button variant="outline" className="text-admin-muted border-white/20 hover:text-white">
          <Filter size={16} className="mr-2" /> Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Placeholder metric cards based on requirements */}
        <Card className="bg-admin-card border-white/10 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-5"><TrendingUp size={100} /></div>
           <CardHeader className="pb-2 relative z-10"><CardTitle className="text-sm text-admin-muted uppercase tracking-wider">AI Routes Served</CardTitle></CardHeader>
           <CardContent className="relative z-10 flex justify-between items-end">
             <div>
               <p className="text-4xl font-black text-[#00e676]">1,284</p>
               <p className="text-xs text-admin-muted mt-1">+14% vs avg match.</p>
             </div>
             <div className="text-right">
               <p className="text-xl font-bold text-white">120 hrs</p>
               <p className="text-[10px] text-admin-muted uppercase italic">Wait Time Saved</p>
             </div>
           </CardContent>
        </Card>

        <Card className="bg-admin-card border-white/10 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-5"><PieChart size={100} /></div>
           <CardHeader className="pb-2 relative z-10"><CardTitle className="text-sm text-admin-muted uppercase tracking-wider">Points Funnel</CardTitle></CardHeader>
           <CardContent className="relative z-10">
             <div className="flex justify-between items-end">
               <div>
                  <p className="text-xs text-admin-muted">Issued</p>
                  <p className="text-2xl font-black text-blue-400">45.2k</p>
               </div>
               <div className="h-8 w-px bg-white/10 mx-2" />
               <div className="text-right">
                  <p className="text-xs text-admin-muted">Redeemed</p>
                  <p className="text-2xl font-black text-orange-400">12.8k</p>
               </div>
             </div>
             <p className="text-xs text-admin-muted mt-3">28% redemption rate for F&B vouchers.</p>
           </CardContent>
        </Card>

        <Card className="bg-admin-card border-white/10 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-5"><FileBarChart2 size={100} /></div>
           <CardHeader className="pb-2 relative z-10"><CardTitle className="text-sm text-admin-muted uppercase tracking-wider">Queue Mitigation Effect</CardTitle></CardHeader>
           <CardContent className="relative z-10">
             <p className="text-4xl font-black text-blue-400">-22% <span className="text-base text-admin-muted font-normal text-white">Peak Wait</span></p>
             <p className="text-xs text-admin-muted mt-1">Direct result of proactive smart re-routing.</p>
           </CardContent>
        </Card>

      </div>

      <div className="grid grid-cols-2 gap-6 h-[300px]">
        <Card className="bg-admin-card border-white/10 flex flex-col">
          <CardHeader><CardTitle className="text-sm">Avg Wait by Stall Type</CardTitle></CardHeader>
          <CardContent className="flex-1 flex items-end justify-around pb-6 px-4">
            {/* Mock bar chart with specific showcase data */}
            {[ 
              {label:'Burgers', val:60, color: 'bg-orange-500/50', border: 'border-orange-400/50'}, 
              {label:'Tacos', val:40, color: 'bg-yellow-500/50', border: 'border-yellow-400/50'}, 
              {label:'Pizza', val:85, color: 'bg-red-500/50', border: 'border-red-400/50'}, 
              {label:'Drinks', val:25, color: 'bg-blue-500/50', border: 'border-blue-400/50'} 
            ].map(b => (
              <div key={b.label} className="w-12 flex flex-col items-center">
                <div className={`w-full ${b.color} rounded-sm border-t border-x ${b.border} hover:opacity-80 transition-opacity relative group`} style={{ height: `${b.val}%` }}>
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-mono whitespace-nowrap bg-black px-1 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">{b.val}m avg</span>
                </div>
                <span className="text-[9px] uppercase mt-2 text-admin-muted font-bold">{b.label}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-admin-card border-white/10 flex flex-col relative overflow-hidden">
          <CardHeader><CardTitle className="text-sm">Peak Crowd Load by Section</CardTitle></CardHeader>
          <CardContent className="flex-1 flex items-center justify-center relative overflow-hidden pb-4">
              <svg className="w-full h-full text-[#00e676]/10 absolute inset-0" viewBox="0 0 100 50" preserveAspectRatio="none">
                 <path d="M0,50 L0,40 Q15,10 30,35 Q45,5 60,30 Q85,45 100,20 L100,50 Z" fill="currentColor" className="animate-pulse" />
                 <path d="M0,45 Q20,10 40,40 T80,10 T100,30" fill="none" stroke="#00e676" strokeWidth="1" className="opacity-30" />
              </svg>
              <div className="z-10 grid grid-cols-2 gap-4 w-full px-6">
                 <div className="bg-black/40 backdrop-blur-md p-3 rounded-lg border border-white/10">
                    <p className="text-[10px] text-admin-muted uppercase font-bold">Max Load</p>
                    <p className="text-lg font-black text-white">98.2%</p>
                    <p className="text-[8px] text-red-400">South Stand (19:42)</p>
                 </div>
                 <div className="bg-black/40 backdrop-blur-md p-3 rounded-lg border border-white/10">
                    <p className="text-[10px] text-admin-muted uppercase font-bold">Avg Load</p>
                    <p className="text-lg font-black text-white">64.5%</p>
                    <p className="text-[8px] text-[#00e676]">Optimized via AI</p>
                 </div>
              </div>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
