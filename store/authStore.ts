import { create } from 'zustand';
import { User } from '@/types';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';

type Role = 'admin' | 'fan';

interface AuthState {
  user: User | null;
  loading: boolean;
  clearAuth: () => Promise<void>;
  initialize: () => void;
  setDemoUser: (role: Role) => void;
  setUser: (user: User) => void;
  setPoints: (points: number) => void;
}

const isDemoUid = (uid: string) => uid.startsWith('demo-');

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,

  setUser: (user: User) => set({ user }),

  setPoints: (points: number) => {
    const current = get().user;
    if (current) set({ user: { ...current, points } });
  },

  setDemoUser: (role: Role) => {
    const demoUser: User = {
      uid: role === 'admin' ? 'demo-admin-id' : 'demo-fan-id',
      role,
      displayName: role === 'admin' ? 'Demo Admin' : 'Demo Fan',
      email: role === 'admin' ? 'admin@demo.com' : 'fan@demo.com',
      points: 450,
      createdAt: Date.now(),
      ticketId: role === 'fan' ? 'TKT-DEMO-123' : undefined,
      seatSection: role === 'fan' ? 'North Stand' : undefined,
    };
    set({ user: demoUser, loading: false });
  },

  clearAuth: async () => {
    // Only call Firebase signOut if it's not a demo session
    const current = get().user;
    if (current && !isDemoUid(current.uid)) {
      await firebaseSignOut(auth);
    }
    set({ user: null, loading: false });
  },

  initialize: () => {
    if (typeof window === 'undefined') return;

    let unsubscribeDoc: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubscribeDoc) unsubscribeDoc();

      if (firebaseUser) {
        // Real Firebase user — listen to their Firestore doc
        unsubscribeDoc = onSnapshot(
          doc(db, 'users', firebaseUser.uid),
          (snap) => {
            if (snap.exists()) {
              set({ user: { ...(snap.data() as User), uid: firebaseUser.uid }, loading: false });
            } else {
              set({ user: null, loading: false });
            }
          },
          (err) => {
            console.error('Auth snapshot error:', err);
            set({ user: null, loading: false });
          }
        );
      } else {
        // No Firebase session — check if demo user is already set in store
        const current = get().user;
        if (!current || !isDemoUid(current.uid)) {
          set({ user: null, loading: false });
        }
      }
    }, (err) => {
      // Firebase auth itself failed (offline, config error) — don't block demo mode
      console.error('Firebase Auth error:', err);
      const current = get().user;
      if (!current) set({ loading: false });
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  },
}));
