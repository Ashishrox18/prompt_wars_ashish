'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar as CalIcon, Plus, MapPin, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event } from '@/types';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/authStore';

export default function AdminEventsPage() {
  const { user } = useAuthStore();
  const [events, setEvents] = useState<Event[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    venue: '',
    sport: 'cricket',
    capacity: 33000
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'events'), (snap) => {
       setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Event)));
    });
    return () => unsub();
  }, []);

  const handleCreate = async () => {
    if (!formData.name || !formData.venue) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/create-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          adminId: user?.uid
        })
      });
      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setFormData({ name: '', venue: '', sport: 'cricket', capacity: 33000 });
        // Redirect to Ops Panel for the newly created event
        router.push(`/admin/events/${data.eventId}/ops`);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div className="p-8 pb-12 w-full max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black mb-1">Events Management</h2>
          <p className="text-admin-muted text-sm">Create, configure, and monitor ongoing events.</p>
        </div>
        <Button className="bg-admin-accent text-white hover:bg-orange-600" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} className="mr-2" /> Create Event
        </Button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <Card className="w-full max-w-md bg-admin-card border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
             <CardHeader className="border-b border-white/5">
                <CardTitle className="text-xl">Launch New Event</CardTitle>
             </CardHeader>
             <CardContent className="p-6 space-y-4">
                <div className="space-y-1.5">
                   <label className="text-xs uppercase font-bold text-admin-muted">Match Name</label>
                   <Input 
                      placeholder="e.g. MI vs CSK — IPL 2025" 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="bg-black/20 border-white/10"
                   />
                </div>
                <div className="space-y-1.5">
                   <label className="text-xs uppercase font-bold text-admin-muted">Venue</label>
                   <Input 
                      placeholder="e.g. Wankhede Stadium" 
                      value={formData.venue} 
                      onChange={e => setFormData({...formData, venue: e.target.value})}
                      className="bg-black/20 border-white/10"
                   />
                </div>
                <div className="flex gap-4">
                   <div className="flex-1 space-y-1.5">
                      <label className="text-xs uppercase font-bold text-admin-muted">Sport</label>
                      <select 
                         className="w-full bg-black/20 border border-white/10 rounded-md h-10 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-admin-accent"
                         value={formData.sport}
                         onChange={e => setFormData({...formData, sport: e.target.value})}
                      >
                         <option value="cricket">Cricket</option>
                         <option value="football">Football</option>
                         <option value="soccer">Soccer</option>
                      </select>
                   </div>
                   <div className="flex-1 space-y-1.5">
                      <label className="text-xs uppercase font-bold text-admin-muted">Capacity</label>
                      <Input 
                         type="number" 
                         value={formData.capacity} 
                         onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})}
                         className="bg-black/20 border-white/10"
                      />
                   </div>
                </div>

                <div className="pt-4 flex space-x-3">
                   <Button variant="outline" className="flex-1 border-white/10 hover:bg-white/5" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                   <Button className="flex-1 bg-admin-accent hover:bg-orange-600" onClick={handleCreate} disabled={loading}>
                      {loading ? "Seeding Hub..." : "Launch Hub"}
                   </Button>
                </div>
                <p className="text-[10px] text-center text-admin-muted mt-2 uppercase tracking-tighter">Event will auto-seed with venue Layout v4.2</p>
             </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {events.map((e) => (
          <Card key={e.id} className="bg-admin-card border-white/5 hover:border-white/20 transition-colors group">
            <CardContent className="p-6 flex items-center justify-between">
              
              <div className="flex items-start space-x-4 flex-1">
                <div className="bg-white/5 p-4 rounded-xl">
                   <CalIcon size={32} className="text-admin-muted group-hover:text-admin-accent transition-colors" />
                </div>
                <div>
                  <div className="flex items-center space-x-3 mb-1">
                    <h3 className="text-xl font-bold">{e.name}</h3>
                    <Badge variant="outline" className={
                      e.status === 'live' ? 'border-green-500 text-green-400 bg-green-500/10' :
                      e.status === 'upcoming' ? 'border-blue-500 text-blue-400 bg-blue-500/10' :
                      'border-white/20 text-admin-muted'
                    }>
                       {e.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex space-x-4 text-sm text-admin-muted">
                    <span className="flex items-center"><MapPin size={14} className="mr-1" /> {e.venue}</span>
                    <span className="flex items-center"><Users size={14} className="mr-1" /> {e.totalCapacity.toLocaleString()} Capacity</span>
                    <span className="flex items-center capitalize">• {e.sport}</span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                 <Button variant="outline" onClick={() => router.push(`/admin/events/${e.id}/ops`)}>Ops Panel</Button>
                 <Button variant="outline" onClick={() => router.push(`/admin/events/${e.id}/analytics`)}>Analytics</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
