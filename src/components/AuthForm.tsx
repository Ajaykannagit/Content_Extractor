import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

interface AuthFormProps {
  mode?: 'signin' | 'signup';
  onSuccess?: () => void;
  onSignIn?: (email: string, password: string) => Promise<void> | void;
  onSignUp?: (email: string, password: string) => Promise<void> | void;
}

export function AuthForm({ mode = 'signin', onSuccess, onSignIn, onSignUp }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, signUp, signInAsGuest } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (mode === 'signin') {
        await (onSignIn ? onSignIn(email, password) : signIn(email, password));
      } else {
        await (onSignUp ? onSignUp(email, password) : signUp(email, password));
      }
      onSuccess?.();
    } catch (error) {
      console.error('Authentication error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          required
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          required
        />
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
      >
        {isLoading ? 'Processing...' : mode === 'signin' ? 'Sign In' : 'Sign Up'}
      </button>
      <div className="text-center">
        <button
          type="button"
          onClick={() => signInAsGuest()}
          className="mt-2 text-sm text-indigo-600 hover:text-indigo-700"
        >
          Continue as guest
        </button>
      </div>
    </form>
  );
}
