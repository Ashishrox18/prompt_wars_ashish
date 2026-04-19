'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { db, messaging } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { getToken } from 'firebase/messaging';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AuthGuard from '@/components/AuthGuard';

export default function OnboardingPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  
  const [ticketId, setTicketId] = useState('');
  const [section, setSection] = useState('North Stand');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setError('');
    
    try {
      let fcmToken = null;
      if (messaging) {
        try {
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            const token = await getToken(messaging, {
              vapidKey: 'mock-vapid-key-if-real' // Provide real key in prod
            });
            fcmToken = token;
          }
        } catch (err) {
          console.warn("FCM blocked or failed", err);
        }
      }

      await updateDoc(doc(db, 'users', user.uid), {
        ticketId,
        seatSection: section,
        points: 50, // bonus for finishing
        fcmToken: fcmToken || null
      });

      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
      setLoading(false);
    }
  };

  return (
    <AuthGuard requireRole="fan">
      <div className="min-h-screen flex items-center justify-center bg-fan-bg p-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-fan-accent/20 rounded-full blur-[100px]" />
        
        <Card className="w-full max-w-md bg-opacity-90 backdrop-blur-md relative z-10 border-white/10 shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-white mb-2">Welcome to VenueIQ!</CardTitle>
            <p className="text-fan-muted text-sm">Let's set up your matchday experience.</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleComplete} className="space-y-5">
              <div>
                <label className="text-xs uppercase font-medium text-fan-muted mb-1 block">Ticket ID</label>
                <Input 
                  placeholder="e.g. TKT-98214" 
                  value={ticketId} onChange={(e) => setTicketId(e.target.value)} 
                  required
                />
              </div>

              <div>
                <label className="text-xs uppercase font-medium text-fan-muted mb-1 block">Seat Section</label>
                <select 
                  className="flex h-12 w-full rounded-md border border-white/20 bg-fan-card px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-fan-accent"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                >
                  <option>North Stand</option>
                  <option>South Stand</option>
                  <option>East Stand</option>
                  <option>West Stand</option>
                  <option>VIP Pavilion</option>
                </select>
              </div>

              {error && <p className="text-red-400 text-sm">{error}</p>}
              
              <div className="bg-fan-accent/10 p-3 rounded-lg border border-fan-accent/20 text-sm">
                <p className="text-fan-accent font-medium mb-1">Stay Connected 🔔</p>
                <p className="text-fan-muted text-xs">We'll ask for notification permissions next to keep you updated on safety alerts and queue times.</p>
              </div>

              <Button type="submit" className="w-full h-12 bg-fan-accent text-black hover:bg-green-400">
                {loading ? 'Setting up...' : 'Start Matchday Experience'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AuthGuard>
  );
}
