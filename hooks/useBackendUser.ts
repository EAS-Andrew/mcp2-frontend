import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getCurrentUser } from '@/lib/api';
import { BackendUser } from '@/lib/types';

/**
 * Hook to fetch and manage backend user data
 * Redirects to role selection if user doesn't exist in backend
 */
export function useBackendUser() {
  const { user: firebaseUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [backendUser, setBackendUser] = useState<BackendUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !firebaseUser) {
      router.push('/login');
    }
  }, [firebaseUser, authLoading, router]);

  useEffect(() => {
    if (firebaseUser) {
      loadBackendUser();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser]);

  const loadBackendUser = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getCurrentUser();

      if (response.success && response.data) {
        setBackendUser(response.data as BackendUser);
      } else {
        // User not in backend, redirect to role selection
        router.push('/select-role');
      }
    } catch (err) {
      // User not in backend, redirect to role selection
      const errorMessage = err instanceof Error ? err.message : '';
      if (errorMessage?.includes('401') || errorMessage?.includes('not found')) {
        router.push('/select-role');
      } else {
        setError(errorMessage || 'Failed to load user data');
      }
    } finally {
      setLoading(false);
    }
  };

  const refetch = async () => {
    await loadBackendUser();
  };

  return {
    backendUser,
    loading,
    error,
    refetch,
    firebaseUser,
  };
}

