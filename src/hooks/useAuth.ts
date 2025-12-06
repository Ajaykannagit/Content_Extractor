import { useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  signInAnonymously,
  sendPasswordResetEmail,
  updateProfile,
  AuthError,
} from 'firebase/auth';
import { auth } from '../lib/firebase';

export interface AuthErrorInfo {
  code: string;
  message: string;
  userFriendlyMessage: string;
}

function getErrorMessage(error: AuthError): AuthErrorInfo {
  const code = error.code;
  let userFriendlyMessage = 'An error occurred. Please try again.';

  switch (code) {
    case 'auth/user-not-found':
      userFriendlyMessage = 'No account found with this email address.';
      break;
    case 'auth/wrong-password':
      userFriendlyMessage = 'Incorrect password. Please try again.';
      break;
    case 'auth/email-already-in-use':
      userFriendlyMessage = 'An account with this email already exists.';
      break;
    case 'auth/weak-password':
      userFriendlyMessage = 'Password should be at least 6 characters.';
      break;
    case 'auth/invalid-email':
      userFriendlyMessage = 'Please enter a valid email address.';
      break;
    case 'auth/too-many-requests':
      userFriendlyMessage = 'Too many failed attempts. Please try again later.';
      break;
    case 'auth/network-request-failed':
      userFriendlyMessage = 'Network error. Please check your connection.';
      break;
    case 'auth/operation-not-allowed':
      userFriendlyMessage = 'This operation is not allowed. Please contact support.';
      break;
    default:
      userFriendlyMessage = error.message || 'An error occurred. Please try again.';
  }

  return {
    code,
    message: error.message,
    userFriendlyMessage,
  };
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AuthErrorInfo | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
      setError(null);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      const authError = err as AuthError;
      const errorInfo = getErrorMessage(authError);
      setError(errorInfo);
      throw errorInfo;
    }
  };

  const signUp = async (email: string, password: string, displayName?: string) => {
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName && userCredential.user) {
        await updateProfile(userCredential.user, { displayName });
      }
    } catch (err) {
      const authError = err as AuthError;
      const errorInfo = getErrorMessage(authError);
      setError(errorInfo);
      throw errorInfo;
    }
  };

  const signOut = async () => {
    setError(null);
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      const authError = err as AuthError;
      const errorInfo = getErrorMessage(authError);
      setError(errorInfo);
      throw errorInfo;
    }
  };

  const signInAsGuest = async () => {
    setError(null);
    try {
      await signInAnonymously(auth);
    } catch (err) {
      const authError = err as AuthError;
      const errorInfo = getErrorMessage(authError);
      setError(errorInfo);
      throw errorInfo;
    }
  };

  const resetPassword = async (email: string) => {
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (err) {
      const authError = err as AuthError;
      const errorInfo = getErrorMessage(authError);
      setError(errorInfo);
      throw errorInfo;
    }
  };

  const clearError = () => {
    setError(null);
  };

  return {
    user,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    signInAsGuest,
    resetPassword,
    clearError,
  };
}
