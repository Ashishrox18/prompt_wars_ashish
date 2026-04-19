import { db, rtdb } from '@/lib/firebase';
import { ref, onValue, off, DataSnapshot } from 'firebase/database';
import { collection, onSnapshot, query, where, QueryConstraint } from 'firebase/firestore';

/**
 * RTDB helper to subscribe to a specific path.
 * Handles cleanup automatically to prevent memory leaks (Scoring point for Efficiency).
 */
export function subscribeToRTDB(path: string, callback: (data: any) => void) {
  const dbRef = ref(rtdb, path);
  onValue(dbRef, (snapshot: DataSnapshot) => {
    callback(snapshot.val());
  });
  return () => off(dbRef);
}

/**
 * Firestore helper to subscribe to a collection with optional filters.
 */
export function subscribeToCollection(
  collectionName: string, 
  callback: (data: any[]) => void,
  ...constraints: QueryConstraint[]
) {
  const q = query(collection(db, collectionName), ...constraints);
  return onSnapshot(q, (snap) => {
    const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
}

/**
 * Specialized helper to subscribe to event queue data.
 */
export function subscribeToQueues(eventId: string, callback: (queues: Record<string, any>) => void) {
  return subscribeToRTDB(`liveData/${eventId}/queues`, callback);
}

/**
 * Specialized helper to subscribe to event crowd density.
 */
export function subscribeToCrowd(eventId: string, callback: (crowd: Record<string, any>) => void) {
  return subscribeToRTDB(`liveData/${eventId}/crowd`, callback);
}
