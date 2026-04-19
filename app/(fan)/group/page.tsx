'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, getDoc, collection, setDoc } from 'firebase/firestore';
import { Group, User } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Users, Plus, MapPin } from 'lucide-react';

export default function GroupPage() {
  const { user, setUser } = useAuthStore();
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If user has a groupId, listen to it
    if (user?.groupId) {
      const unsubGroup = onSnapshot(doc(db, 'groups', user.groupId), async (snap) => {
        if (snap.exists()) {
          const g = { id: snap.id, ...snap.data() } as Group;
          setGroup(g);
          const membersData = await Promise.all(
            g.members.map(uid => getDoc(doc(db, 'users', uid)).then(d => ({ uid: d.id, ...d.data() } as User)))
          );
          setMembers(membersData);
        } else {
          setGroup(null);
          setMembers([]);
        }
      });
      return () => unsubGroup();
    } else if (user?.uid === 'demo-fan-id' && !user?.groupId) {
      // Demo fallback only if not in a real group yet
      setGroup({
        id: "DEMO99",
        name: "Weekend Warriors",
        members: ["demo-fan-id", "u2", "u3", "u4"],
        createdBy: "u2",
        createdAt: Date.now(),
        meetingPointZoneId: "East Gate",
        eventId: "seed-event-123"
      });
      setMembers([
        { uid: "demo-fan-id", displayName: "You", email: "fan@demo.com", role: "fan", seatSection: "North Stand", points: 150, createdAt: 0 },
        { uid: "u2", displayName: "Rahul Sharma", email: "rahul@test.com", role: "fan", seatSection: "South Stand", points: 80, createdAt: 0 },
        { uid: "u3", displayName: "Sneha Patel", email: "sneha@test.com", role: "fan", seatSection: "North Stand", points: 220, createdAt: 0 },
        { uid: "u4", displayName: "Amit Kumar", email: "amit@test.com", role: "fan", seatSection: "East Stand", points: 40, createdAt: 0 },
      ]);
    } else {
      setGroup(null);
      setMembers([]);
    }
  }, [user?.groupId, user?.uid]);

  const handleCreateGroup = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const newGroupId = Math.random().toString(36).substring(2, 8).toUpperCase();
      await setDoc(doc(db, 'groups', newGroupId), {
        eventId: "seed-event-123",
        name: `${user.displayName.split(' ')[0]}'s Squad`,
        members: [user.uid],
        createdBy: user.uid,
        createdAt: Date.now()
      });
      await setDoc(doc(db, 'users', user.uid), { groupId: newGroupId }, { merge: true });
      setUser({ ...user, groupId: newGroupId });
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleJoin = async () => {
    if (!joinCode || !user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/group/join', {
        method: 'POST',
        body: JSON.stringify({ userId: user.uid, groupCode: joinCode.toUpperCase() })
      });
      const data = await res.json();
      if (data.success) {
        setUser({ ...user, groupId: data.groupId });
        setJoinCode('');
      }
    } catch(e) {}
    setLoading(false);
  };

  const isDemoMode = group?.id === 'DEMO99' && !user?.groupId;

  if (!user?.groupId && !group) {
    return (
      <div className="p-4 space-y-8 animate-in fade-in py-10 pb-20">
        <div className="text-center">
          <div className="w-20 h-20 bg-blue-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.2)]">
            <Users size={40} className="text-blue-400" />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight">Group Sync</h1>
          <p className="text-fan-muted text-xs mt-3 max-w-[200px] mx-auto leading-relaxed">Intelligence-driven coordination for your squad.</p>
        </div>

        <Card className="bg-fan-card/40 backdrop-blur-xl border border-white/5 p-6 rounded-3xl relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-3xl -mr-10 -mt-10" />
          <h3 className="font-black text-[10px] uppercase tracking-widest text-blue-400 mb-4 flex items-center justify-center">
             <MapPin size={10} className="mr-1.5" /> Discovery Protocol
          </h3>
          <div className="flex space-x-2">
            <Input 
              placeholder="JOIN CODE" 
              value={joinCode} onChange={e => setJoinCode(e.target.value)} 
              className="font-black uppercase tracking-[0.3em] text-center bg-black/40 border-white/10 h-12 rounded-xl"
              maxLength={6}
            />
            <Button onClick={handleJoin} disabled={loading || joinCode.length < 5} className="bg-blue-600 hover:bg-blue-500 text-white font-black px-6 rounded-xl">JOIN</Button>
          </div>

          <div className="relative py-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/5" />
            </div>
            <div className="relative flex justify-center text-[10px] font-black uppercase">
              <span className="bg-[#0f121d] px-4 text-fan-muted italic tracking-widest">or initialize</span>
            </div>
          </div>

          <Button onClick={handleCreateGroup} disabled={loading} variant="outline" className="w-full text-blue-400 border-blue-400/30 hover:bg-blue-400/10 h-14 font-black uppercase tracking-widest rounded-xl">
            <Plus size={18} className="mr-3" />
            Create Squad Hub
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex justify-between items-end mb-2">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight leading-none mb-1 truncate max-w-[200px]">{group?.name}</h1>
          <Badge className={cn("lowercase font-black border-blue-500/20", isDemoMode ? "bg-orange-500/20 text-orange-400" : "bg-blue-600/20 text-blue-400")}>
            {isDemoMode ? 'Demo Session' : 'Operational'}
          </Badge>
        </div>
        <div className="text-right bg-white/5 rounded-2xl p-3 border border-white/10 shadow-lg">
          <p className="text-[8px] text-white/40 uppercase font-black tracking-widest mb-1">Squad Code</p>
          <p className="font-mono font-black tracking-[0.2em] text-[#00e676] text-lg">{group?.id}</p>
        </div>
      </div>

      <Card className="bg-fan-card/40 backdrop-blur-xl border border-white/5 overflow-hidden rounded-3xl">
        <div className="p-4 border-b border-white/5 bg-white/5 text-[10px] font-black uppercase tracking-widest text-fan-muted flex items-center">
           <Users size={14} className="mr-2 text-blue-400" /> Member Tracking
        </div>
        <div className="divide-y divide-white/5">
          {members.map(m => (
            <div key={m.uid} className="p-5 flex items-center justify-between group hover:bg-white/5 transition-colors">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mr-4 text-blue-400 font-black">
                   {m.displayName?.[0] || 'U'}
                </div>
                <div>
                  <p className="font-black tracking-tight">{m.displayName} {m.uid === user?.uid && <span className="text-[10px] text-fan-accent ml-1 opacity-60">(Self)</span>}</p>
                  <p className="text-[10px] text-fan-muted uppercase tracking-widest">{m.uid === group?.createdBy ? 'Squad Leader' : 'Observer'}</p>
                </div>
              </div>
              <div className="flex items-center text-[10px] font-black bg-black/40 px-3 py-2 rounded-xl border border-white/10 text-gray-400 uppercase tracking-tighter shadow-inner">
                <MapPin size={10} className="mr-1.5 text-blue-400" />
                {m.seatSection || 'Locating...'}
              </div>
            </div>
          ))}
        </div>
      </Card>
      
      {group?.meetingPointZoneId && (
        <div className="bg-blue-900/40 border border-blue-500/30 p-5 rounded-3xl flex items-center shadow-lg relative overflow-hidden group hover:bg-blue-900/50 transition-all cursor-pointer">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 blur-2xl -mr-10 -mt-10" />
          <div className="bg-blue-500 text-white rounded-xl p-3 mr-4 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
             <MapPin size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-black tracking-widest text-blue-200 opacity-60">Venue Meeting Point</p>
            <p className="font-black text-white text-xl tracking-tight">{group.meetingPointZoneId}</p>
            <p className="text-[10px] mt-1 text-blue-400 font-bold uppercase tracking-tighter">Route synced to all members</p>
          </div>
        </div>
      )}

      {isDemoMode && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
           <p className="text-[10px] font-black uppercase tracking-widest text-fan-muted">Viewing Sample Squad</p>
           <Button variant="ghost" size="sm" onClick={handleCreateGroup} className="mt-2 text-blue-400 font-black text-[10px] uppercase h-8 hover:bg-blue-400/10">Initialize Real Squad</Button>
        </div>
      )}
    </div>
  );
}
