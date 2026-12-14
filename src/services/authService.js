import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/Firebase';

// Admin email (only this email can access admin)
const ADMIN_EMAIL = 'admin@gulmuhammad.pk';

export const authService = {
  // Sign up new user
  async signUp(email, password, name) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update profile with name
    await updateProfile(user, { displayName: name });

    // Create user document in Firestore
    const userData = {
      uid: user.uid,
      email: user.email,
      name,
      role: user.email === ADMIN_EMAIL ? 'admin' : 'customer',
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', user.uid), userData);

    return {
      uid: user.uid,
      email: user.email,
      name,
      role: userData.role,
    };
  },

  // Sign in user
  async signIn(email, password) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (userDoc.exists()) {
      return { uid: user.uid, ...userDoc.data() };
    }

    // If no Firestore doc, create one
    const userData = {
      uid: user.uid,
      email: user.email,
      name: user.displayName || '',
      role: user.email === ADMIN_EMAIL ? 'admin' : 'customer',
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', user.uid), userData);
    return userData;
  },

  // Sign out
  async signOut() {
    await signOut(auth);
  },

  // Send password reset email
  async sendPasswordReset(email) {
    await sendPasswordResetEmail(auth, email);
  },

  // Get current user with role
  async getCurrentUser() {
    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        unsubscribe();
        if (user) {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            resolve({ uid: user.uid, ...userDoc.data() });
          } else {
            const userData = {
              uid: user.uid,
              email: user.email,
              name: user.displayName || '',
              role: user.email === ADMIN_EMAIL ? 'admin' : 'customer',
              createdAt: serverTimestamp(),
            };
            await setDoc(doc(db, 'users', user.uid), userData);
            resolve(userData);
          }
        } else {
          resolve(null);
        }
      });
    });
  },

  // Listen to auth state changes
  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          callback({ uid: user.uid, ...userDoc.data() });
        } else {
          const userData = {
            uid: user.uid,
            email: user.email,
            name: user.displayName || '',
            role: user.email === ADMIN_EMAIL ? 'admin' : 'customer',
            createdAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'users', user.uid), userData);
          callback(userData);
        }
      } else {
        callback(null);
      }
    });
  },

  // Check if user is admin
  isAdmin(user) {
    return user?.role === 'admin' || user?.email === ADMIN_EMAIL;
  },
};

export default authService;