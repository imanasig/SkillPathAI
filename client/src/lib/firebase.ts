import { initializeApp } from "firebase/app";
import { getAuth, signInWithRedirect, GoogleAuthProvider, signOut, onAuthStateChanged, getRedirectResult, Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if we're in demo mode
const isDemoMode = firebaseConfig.apiKey === 'demo-api-key-replace-with-actual';

// Debug logging for Firebase config
console.log("Firebase Config:", {
  isDemoMode,
  apiKey: firebaseConfig.apiKey ? "✅ Set" : "❌ Missing",
  authDomain: firebaseConfig.authDomain ? "✅ Set" : "❌ Missing", 
  projectId: firebaseConfig.projectId ? "✅ Set" : "❌ Missing",
  storageBucket: firebaseConfig.storageBucket ? "✅ Set" : "❌ Missing",
  messagingSenderId: firebaseConfig.messagingSenderId ? "✅ Set" : "❌ Missing",
  appId: firebaseConfig.appId ? "✅ Set" : "❌ Missing",
});

let app: any;
let auth: Auth | any;

if (isDemoMode) {
  console.warn("🟡 Running in demo mode - Firebase authentication disabled");
  // Create a mock auth object for demo mode
  auth = {
    currentUser: null,
    onAuthStateChanged: (callback: any) => {
      // Simulate no user logged in
      callback(null);
      return () => {}; // unsubscribe function
    }
  };
} else {
  try {
    // Validate required config
    if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.appId) {
      throw new Error("Firebase configuration is incomplete. Please check your environment variables.");
    }

    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    console.log("✅ Firebase initialized successfully");
  } catch (error) {
    console.error("❌ Firebase initialization failed:", error);
    // Create a mock auth object as fallback
    auth = {
      currentUser: null,
      onAuthStateChanged: (callback: any) => {
        callback(null);
        return () => {};
      }
    };
  }
}

export { auth };

const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');

export const signInWithGoogle = () => {
  if (isDemoMode) {
    console.log("🟡 Demo mode: Sign-in with Google disabled");
    alert("Demo mode: Authentication is disabled. In a real app, this would sign you in with Google.");
    return Promise.resolve();
  }
  return signInWithRedirect(auth, googleProvider);
};

export const handleAuthRedirect = () => {
  if (isDemoMode) {
    return Promise.resolve(null);
  }
  return getRedirectResult(auth);
};

export const signOutUser = () => {
  if (isDemoMode) {
    console.log("🟡 Demo mode: Sign-out disabled");
    return Promise.resolve();
  }
  return signOut(auth);
};

export const onAuthStateChange = (callback: (user: any) => void) => {
  if (isDemoMode) {
    // In demo mode, always call back with no user
    callback(null);
    return () => {}; // return unsubscribe function
  }
  return onAuthStateChanged(auth, callback);
};

export { GoogleAuthProvider };
