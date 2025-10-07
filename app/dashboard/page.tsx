'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getCurrentUser } from '@/lib/api';
import { BackendUser, UserRole } from '@/lib/types';

/**
 * Dashboard router - redirects to role-specific dashboard
 */
export default function DashboardPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [error, setError] = useState('');
    const [isRedirecting, setIsRedirecting] = useState(false);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user && !isRedirecting) {
            setIsRedirecting(true);
            loadUserAndRedirect();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    // Timeout fallback - if stuck for more than 10 seconds, redirect to role selection
    useEffect(() => {
        if (user && !isRedirecting) {
            return;
        }

        const timeout = setTimeout(() => {
            if (isRedirecting) {
                console.error('Dashboard redirect timeout - forcing redirect to role selection');
                setError('Taking longer than expected. Redirecting...');
                router.push('/select-role');
            }
        }, 10000);

        return () => clearTimeout(timeout);
    }, [user, isRedirecting, router]);

    const loadUserAndRedirect = async () => {
        try {
            console.log('Loading user data...');
            const response = await getCurrentUser();
            console.log('User data response:', response.success);

            if (response.success && response.data) {
                const backendUser = response.data as BackendUser;
                console.log('Backend user role:', backendUser.role);

                // If user hasn't selected a role yet, redirect to role selection
                if (!backendUser.role) {
                    console.log('No role found, redirecting to role selection');
                    router.push('/select-role');
                    return;
                }

                // Redirect to role-specific dashboard
                const roleRoutes: Record<UserRole, string> = {
                    [UserRole.ADMIN]: '/dashboard/admin',
                    [UserRole.AREA_COORDINATOR]: '/dashboard/area-coordinator',
                    [UserRole.CARE_COORDINATOR]: '/dashboard/care-coordinator',
                    [UserRole.CARE_PROVIDER]: '/dashboard/care-provider',
                    [UserRole.CARE_COMPANY_OWNER]: '/dashboard/company-owner',
                };

                const targetRoute = roleRoutes[backendUser.role];
                if (targetRoute) {
                    console.log('Redirecting to:', targetRoute);
                    router.push(targetRoute);
                } else {
                    console.error('Unknown role, redirecting to role selection');
                    router.push('/select-role');
                }
            } else {
                console.log('User not in backend, redirecting to role selection');
                router.push('/select-role');
            }
        } catch (err) {
            console.error('Error loading user:', err);
            setError('Failed to load user data. Redirecting...');
            // Wait a moment before redirect to show error
            setTimeout(() => {
                router.push('/select-role');
            }, 1500);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">
                    {error || 'Loading your dashboard...'}
                </p>
                {error && (
                    <p className="mt-2 text-sm text-red-600">
                        If this persists, please try refreshing the page
                    </p>
                )}
            </div>
        </div>
    );
}
