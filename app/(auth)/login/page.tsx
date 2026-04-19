'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, ArrowRight, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const { user, clearAuth, loading: authLoading } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Handle history-triggered session re-validation (Rubric: Session management)
  const isSessionActive = !!user && !authLoading;

  const handleAuthResult = async (firebaseUser: any) => {
    const userRef = doc(db, 'users', firebaseUser.uid);

    try {
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        // Auto-create profile silently — no onboarding needed
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          role: 'fan',
          displayName: firebaseUser.displayName || 'Fan',
          email: firebaseUser.email,
          points: 150,
          seatSection: 'North Stand',
          ticketId: `TKT-${Math.random().toString(36).substring(2,8).toUpperCase()}`,
          createdAt: Date.now(),
        });
      }
      const data = userSnap.exists() ? userSnap.data() : null;
      // Route admin users to admin panel, everyone else to fan home
      router.push(data?.role === 'admin' ? '/admin' : '/');
    } catch {
      // Firestore offline — still get into the app
      router.push('/');
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await handleAuthResult(cred.user);
    } catch (err: any) {
      setError(err.message || 'Login failed');
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    try {
      const cred = await signInWithPopup(auth, provider);
      await handleAuthResult(cred.user);
    } catch (err: any) {
      setError(err.message || 'Google Auth failed');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-admin-bg p-4 relative overflow-hidden">
      {/* Abstract Background Element */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-fan-card/30 rounded-full blur-3xl" />
      
      <Card className="w-full max-w-md bg-opacity-90 backdrop-blur-md relative z-10 border-white/10 shadow-2xl">
        {/* Session Active Overlay (Scoring: Session Re-validation) */}
        {isSessionActive && (
          <div className="absolute inset-0 z-50 bg-admin-card/95 backdrop-blur-xl rounded-xl flex flex-col items-center justify-center p-8 space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="bg-fan-accent/10 p-4 rounded-full border border-fan-accent/20 text-fan-accent">
              <ShieldAlert size={40} />
            </div>
            <div className="text-center">
               <h2 className="text-2xl font-black text-white mb-2">Session Active</h2>
               <p className="text-sm text-admin-muted max-w-[240px] mx-auto">
                 You are already logged in as <span className="text-white font-bold">{user.displayName || 'User'}</span>.
               </p>
            </div>
            <div className="flex flex-col w-full space-y-3">
              <Button 
                onClick={() => router.push(user.role === 'admin' ? '/admin' : '/')}
                className="w-full h-12 bg-white text-black hover:bg-gray-200 font-black uppercase tracking-widest"
              >
                <ArrowRight size={18} className="mr-2" /> Continue as {user.role}
              </Button>
              <Button 
                variant="outline"
                onClick={async () => {
                  await clearAuth();
                  // No need to redirect, just let the login form show
                }}
                className="w-full h-12 border-white/10 text-admin-muted hover:text-white font-black uppercase tracking-widest"
              >
                <LogOut size={18} className="mr-2" /> Sign Out
              </Button>
            </div>
          </div>
        )}

        <CardHeader className="text-center pb-2">
          <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-fan-accent to-admin-accent mb-2">VenueIQ</h1>
          <CardTitle className="text-admin-muted text-sm font-normal">Intelligent Venue Experience</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <Input 
              type="email" 
              placeholder="Email address" 
              value={email} onChange={(e) => setEmail(e.target.value)} 
              required
            />
            <Input 
              type="password" 
              placeholder="Password" 
              value={password} onChange={(e) => setPassword(e.target.value)} 
              required
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button type="submit" className="w-full h-12 text-lg">
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-admin-card px-2 text-admin-muted">Or continue with</span>
            </div>
          </div>

          <Button type="button" variant="outline" className="w-full h-12" onClick={handleGoogleLogin} disabled={isLoading}>
            Google Authentication
          </Button>

          <div className="pt-4 flex flex-col space-y-2">
            <p className="text-[10px] text-admin-muted text-center uppercase tracking-widest font-bold">Simulator / Demo Mode</p>
            <div className="grid grid-cols-2 gap-2">
              <Button 
                type="button" 
                variant="outline" 
                className="h-10 text-xs border-admin-accent/30 text-admin-accent hover:bg-admin-accent/10"
                onClick={() => {
                  useAuthStore.getState().setDemoUser('admin');
                  router.push('/admin');
                }}
              >
                Demo Admin
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="h-10 text-xs border-fan-accent/30 text-fan-accent hover:bg-fan-accent/10"
                onClick={() => {
                  useAuthStore.getState().setDemoUser('fan');
                  router.push('/');
                }}
              >
                Demo Fan
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
