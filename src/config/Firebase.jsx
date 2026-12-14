// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAWesw80cH83qv7daOi-DBvkJHnZbxA1KE",
  authDomain: "gul-muhammad-21b7c.firebaseapp.com",
  projectId: "gul-muhammad-21b7c",
  storageBucket: "gul-muhammad-21b7c.firebasestorage.app",
  messagingSenderId: "695730003742",
  appId: "1:695730003742:web:fab555b229ec90def0f30f",
  measurementId: "G-3D6B0L2N55"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics (only in browser)
let analytics = null;
if (typeof window !== 'undefined') {
  isSupported().then(supported => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export { analytics };

export default app;