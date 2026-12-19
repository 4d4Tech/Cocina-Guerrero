import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from './firebaseConfig';

export async function ensureUserProfile(firebaseUser, extra = {}) {
  if (!firebaseUser) return null;
  const userRef = doc(db, 'users', firebaseUser.uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() };
    }

    const newProfile = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      displayName: extra.displayName || firebaseUser.displayName || 'Valued Guest',
      phone: extra.phone || '',
      role: 'customer',
      savedAddresses: [],
      createdAt: serverTimestamp(),
    };

    await setDoc(userRef, newProfile);
    return { id: firebaseUser.uid, ...newProfile };
  } catch (err) {
    // Graceful fallback if Firestore rules/database are not yet deployed in Firebase console
    console.warn('Could not sync user profile with Firestore:', err.message);
    return {
      id: firebaseUser.uid,
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      displayName: extra.displayName || firebaseUser.displayName || 'Valued Guest',
      phone: extra.phone || '',
      role: 'customer',
      savedAddresses: [],
    };
  }
}

export async function signUpWithEmail({ displayName, email, password, phone }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(credential.user, { displayName });
  }
  const profile = await ensureUserProfile(credential.user, { displayName, phone });
  return { user: credential.user, profile };
}

export async function signInWithEmail(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const profile = await ensureUserProfile(credential.user);
  return { user: credential.user, profile };
}

export async function signInWithGoogle() {
  const credential = await signInWithPopup(auth, googleProvider);
  const profile = await ensureUserProfile(credential.user);
  return { user: credential.user, profile };
}

export async function logOutUser() {
  await signOut(auth);
}

export async function updateUserProfileData(uid, updates) {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    displayName: updates.displayName,
    phone: updates.phone || '',
    savedAddresses: updates.savedAddresses || [],
    updatedAt: serverTimestamp(),
  });
}
