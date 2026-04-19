import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        // Replace escaped newlines with actual newlines in private key
        privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
      databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}-default-rtdb.firebaseio.com`, // Adjust if using custom RTDB url
    });
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

let db: any;
let auth: any;
let rtdb: any;
let messaging: any;

try {
  db = admin.firestore();
  auth = admin.auth();
  rtdb = admin.database();
  messaging = admin.messaging();
} catch (e) {
  console.warn("Firebase Admin services partially initialized - some features may require fallback.");
}

export { db, auth, rtdb, messaging };
