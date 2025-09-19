import { useState, useEffect } from "react";
import { auth, onAuthStateChange, signInWithGoogle, signOutUser, handleAuthRedirect } from "@/lib/firebase";
import { apiRequest } from "@/lib/queryClient";
import { User } from "@shared/schema";

export interface AuthState {
  user: User | null;
  firebaseUser: any;
  loading: boolean;
  error: string | null;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    firebaseUser: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let mounted = true;

    const unsubscribe = onAuthStateChange(async (firebaseUser) => {
      if (!mounted) return;

      if (firebaseUser) {
        try {
          // Create or get user in our database
          const response = await apiRequest('POST', '/api/auth/user', {
            firebaseUid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName,
            photoUrl: firebaseUser.photoURL,
          });
          
          const user = await response.json();
          
          setState({
            user,
            firebaseUser,
            loading: false,
            error: null,
          });
        } catch (error: any) {
          setState({
            user: null,
            firebaseUser: null,
            loading: false,
            error: error.message,
          });
        }
      } else {
        setState({
          user: null,
          firebaseUser: null,
          loading: false,
          error: null,
        });
      }
    });

    // Handle redirect result on app load
    handleAuthRedirect()
      .then((result) => {
        // The onAuthStateChanged callback will handle the user state
      })
      .catch((error) => {
        if (mounted) {
          setState(prev => ({
            ...prev,
            loading: false,
            error: error.message,
          }));
        }
      });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const signIn = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      await signInWithGoogle();
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message,
      }));
    }
  };

  const signOut = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      await signOutUser();
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message,
      }));
    }
  };

  return {
    ...state,
    signIn,
    signOut,
  };
}
