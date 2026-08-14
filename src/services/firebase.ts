import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCl4voKmJ4ocAivs5UinM70s51zUOxzp2k',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'remember-me-b5ece.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'remember-me-b5ece',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'remember-me-b5ece.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '527246673417',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:527246673417:web:de95605d269c60f7871ad8',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-P0C3FQ7FVJ',
};

export function isFirebaseConfigured(): boolean {
  return (
    Boolean(firebaseConfig.apiKey) &&
    firebaseConfig.apiKey !== 'your-firebase-api-key' &&
    Boolean(firebaseConfig.projectId) &&
    firebaseConfig.projectId !== 'your-firebase-project-id'
  );
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured()) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.addScope('openid');
    googleProvider.addScope('profile');
    googleProvider.addScope('email');
  } catch (error) {
    console.error('Firebase initialization error:', error);
  }
}

export { app, auth, db, googleProvider };
