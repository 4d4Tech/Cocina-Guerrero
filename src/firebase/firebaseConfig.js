import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBUrlbqpSfARa3L0RQa_gzsCs_Wvw9rtkM',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'cocinaguerrero-4e950.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'cocinaguerrero-4e950',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'cocinaguerrero-4e950.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1080500916436',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1080500916436:web:e77e5567651cf26061eb41',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-K1XWS2K9CJ',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

export let analytics = null;
if (typeof window !== 'undefined') {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      analytics = null;
    });
}
