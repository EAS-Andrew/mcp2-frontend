'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg border border-gray-300 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Care Platform</h1>
          <p className="text-sm text-gray-600 mt-1">Professional care management system</p>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-xs font-medium text-gray-900 mb-1">Logged in as:</p>
              <p className="font-medium text-gray-900">{user.email}</p>
              {user.displayName && (
                <p className="text-sm text-gray-600">{user.displayName}</p>
              )}
            </div>

            <Link
              href="/dashboard"
              className="block w-full text-center bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 font-medium"
            >
              Go to Dashboard
            </Link>

            <button
              onClick={handleSignOut}
              className="block w-full text-center bg-gray-100 text-gray-700 py-2.5 rounded-lg hover:bg-gray-200 font-medium"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-center text-gray-600 mb-6">
              Welcome! Please sign in or create an account.
            </p>

            <Link
              href="/login"
              className="block w-full text-center bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 font-medium"
            >
              Sign In
            </Link>

            <Link
              href="/register"
              className="block w-full text-center bg-gray-100 text-gray-700 py-2.5 rounded-lg hover:bg-gray-200 font-medium"
            >
              Create Account
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
