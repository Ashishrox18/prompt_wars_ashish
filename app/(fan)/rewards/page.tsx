'use client';

import { useAuthStore } from '@/store/authStore';
import { Card, CardContent } from '@/components/ui/card';
import { Award, Ticket, Target, X, CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function RewardsPage() {
  const { user, setPoints: setGlobalPoints } = useAuthStore();
  const [points, setPoints] = useState(user?.points || 450);
  const [redeemed, setRedeemed] = useState<string[]>([]);
  const [activeVoucher, setActiveVoucher] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.points !== undefined) {
      setPoints(user.points);
    }
  }, [user?.points]);

  const tier = points >= 500 ? 'Gold' : points >= 100 ? 'Silver' : 'Bronze';
  const progressToNext = points >= 500 ? 100 : points >= 100 ? (points - 100) / 4 : points;
  const nextTierPoints = points >= 500 ? null : points >= 100 ? 500 : 100;

  const handleRedeem = async (id: string, cost: number) => {
    if (points >= cost && !loading) {
      setLoading(true);
      try {
        const res = await fetch('/api/points', {
          method: 'POST',
          body: JSON.stringify({ userId: user?.uid, action: `redeem_voucher_${cost}` })
        });
        const data = await res.json();
        if (data.success) {
          setPoints(data.newPoints);
          setGlobalPoints(data.newPoints);
          setRedeemed(prev => [...prev, id]);
          setActiveVoucher({ id, cost });
        }
      } catch (e) {}
      setLoading(false);
    }
  }

  const getTierColor = (t: string) => {
    if (t === 'Gold') return 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10 shadow-[0_0_20px_rgba(250,204,21,0.2)]';
    if (t === 'Silver') return 'text-gray-300 border-gray-400/50 bg-gray-400/10';
    return 'text-[#cd7f32] border-[#cd7f32]/50 bg-[#cd7f32]/10';
  }

  return (
    <div className="p-4 space-y-6 animate-in fade-in pb-20">
      
      {/* Dynamic Header Badge for this page */}
      <div className="flex justify-between items-center mb-2">
         <h1 className="text-xl font-black uppercase tracking-tight flex items-center">
           <Award className="mr-2 text-fan-accent" /> Loyalty Engine
         </h1>
         <Badge variant="outline" className="font-mono text-fan-accent border-fan-accent/30">{points} PTS</Badge>
      </div>

      <Card className={`border ${getTierColor(tier)} overflow-hidden relative transition-all duration-700 rounded-3xl`}>
        <div className="absolute right-[-20px] top-[-20px] opacity-10">
          <Award size={140} />
        </div>
        <CardContent className="p-6 relative z-10">
          <p className="text-[10px] uppercase tracking-widest font-black opacity-60 mb-1">Current Balance</p>
          <div className="flex items-baseline space-x-1">
            <p className="text-5xl font-black tracking-tighter">{points}</p>
            <span className="text-xs font-bold opacity-60">pts</span>
          </div>
          
          <div className="flex justify-between items-end mt-4 mb-2">
            <span className="font-black text-lg uppercase tracking-tight">{tier} Tier</span>
            {nextTierPoints && <span className="text-[10px] font-bold opacity-60 uppercase">{points} / {nextTierPoints} to Gold</span>}
          </div>
          
          {nextTierPoints && (
            <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
              <div 
                className="h-full bg-current rounded-full transition-all duration-1000 shadow-[0_0_10px_currentColor]" 
                style={{ width: `${progressToNext}%` }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-fan-muted mb-3 italic">Available Vouchers</h3>
        
        <VoucherCard 
          id="v1" 
          title="10% Off Any Food Stall" 
          type="F&B" 
          cost={150} 
          icon={Ticket} 
          color="green" 
          points={points} 
          loading={loading}
          isRedeemed={redeemed.includes('v1')}
          onRedeem={() => handleRedeem('v1', 150)} 
        />
        
        <VoucherCard 
          id="v2" 
          title="Free Drink Upgrade" 
          type="Drinks" 
          cost={300} 
          icon={Ticket} 
          color="blue" 
          points={points} 
          loading={loading}
          isRedeemed={redeemed.includes('v2')}
          onRedeem={() => handleRedeem('v2', 300)} 
        />

        <VoucherCard 
          id="v3" 
          title="VIP Lounge Access" 
          type="Premium" 
          cost={1200} 
          icon={Award} 
          color="yellow" 
          points={points} 
          loading={loading}
          locked 
          isRedeemed={redeemed.includes('v3')}
          onRedeem={() => {}} 
        />
      </div>

      {activeVoucher && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in zoom-in">
           <div className="bg-fan-card border border-white/10 rounded-3xl p-8 w-full max-w-xs text-center relative shadow-2xl">
              <button onClick={() => setActiveVoucher(null)} className="absolute top-4 right-4 text-fan-muted"><X size={24} /></button>
              <div className="w-16 h-16 bg-[#00e676]/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#00e676]/40">
                 <CheckCircle2 size={32} className="text-[#00e676]" />
              </div>
              <h2 className="text-xl font-black mb-1 text-white">Redeemed!</h2>
              <p className="text-xs text-fan-muted mb-6">Scan at any stall to use</p>
              
              <div className="bg-white p-4 rounded-xl mb-6 aspect-square flex items-center justify-center relative overflow-hidden">
                 <div className="w-full h-full border-4 border-black border-dashed opacity-20" />
                 <span className="absolute text-[8px] font-black text-black uppercase tracking-widest font-mono text-center">STADIUM_VOUCH_{activeVoucher.id}_{Date.now().toString().slice(-4)}</span>
              </div>
              
              <Button onClick={() => setActiveVoucher(null)} className="w-full bg-[#00e676] text-black font-black uppercase tracking-widest py-6">Close</Button>
           </div>
        </div>
      )}

      <div>
        <h3 className="text-xs font-black uppercase tracking-widest text-fan-muted mb-3 flex justify-between items-center">
           Points History <Target size={14} className="text-fan-accent" />
        </h3>
        <div className="bg-fan-card/30 rounded-2xl border border-white/5 divide-y divide-white/5 overflow-hidden">
           <HistoryItem label="AI Route Suggestion" sub="Followed optimal path to Stall 4" pts="+10" time="15m ago" />
           <HistoryItem label="Off-Peak Entry Bonus" sub="Entered Gate 2 before 6:30 PM" pts="+25" time="1h ago" />
           <HistoryItem label="Onboarding Bonus" sub="Profile completion" pts="+50" time="2h ago" />
        </div>
      </div>

    </div>
  );
}

function VoucherCard({ id, title, type, cost, icon: Icon, color, points, onRedeem, locked, isRedeemed }: any) {
  const colors: any = {
    green: "bg-green-500/10 text-green-400 border-green-500/20",
    blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    yellow: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  };

  return (
    <Card className={`bg-fan-card/50 border-white/5 p-4 flex items-center mb-3 transition-opacity ${locked ? 'opacity-50' : ''}`}>
      <div className={`rounded-xl ${colors[color]} p-4 mr-4 border`}>
        <Icon size={24} />
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-sm tracking-tight">{title}</h4>
        <div className="flex items-center mt-1">
           <Badge className={`${colors[color]} text-[8px] font-black px-1.5 py-0`}>{type}</Badge>
           <p className="text-[10px] text-fan-muted ml-2 font-bold uppercase tracking-tighter">Cost: {cost} pts</p>
        </div>
      </div>
      <Button 
        size="sm" 
        onClick={onRedeem}
        disabled={points < cost || locked || isRedeemed} 
        className={cn(
          "font-black text-[10px] uppercase px-4 h-8 transition-all",
          isRedeemed ? "bg-white/10 text-white/40" : "bg-white/10 hover:bg-white/20 text-white"
        )}
      >
        {isRedeemed ? 'Redeemed' : (locked ? 'Locked' : 'Redeem')}
      </Button>
    </Card>
  );
}

function HistoryItem({ label, sub, pts, time }: any) {
  return (
    <div className="p-3 flex justify-between items-center hover:bg-white/5 transition-colors">
      <div>
        <p className="text-sm font-bold">{label}</p>
        <p className="text-[10px] text-fan-muted">{sub}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-mono font-bold text-[#00e676]">{pts}</p>
        <p className="text-[10px] text-fan-muted">{time}</p>
      </div>
    </div>
  )
}
