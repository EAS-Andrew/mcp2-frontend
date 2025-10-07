'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useBackendUser } from '@/hooks/useBackendUser';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function CareCoordinatorLayout({ children }: { children: React.ReactNode }) {
    const { signOut } = useAuth();
    const { backendUser, loading } = useBackendUser();
    const router = useRouter();
    const pathname = usePathname();
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    const handleSignOut = async () => {
        await signOut();
        router.push('/');
    };

    if (loading || !backendUser) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const navItems = [
        { href: '/dashboard/care-coordinator', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
        { href: '/dashboard/care-coordinator/receivers', label: 'Care Receivers', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
        { href: '/dashboard/care-coordinator/schedule', label: 'Schedule', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
        { href: '/dashboard/care-coordinator/providers', label: 'Find Providers', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
    ];

    // Check if we're viewing a specific recipient detail page or care plan
    const isViewingRecipientDetail = pathname.startsWith('/dashboard/care-coordinator/receivers/') && pathname !== '/dashboard/care-coordinator/receivers';
    const isOnReceiversPage = pathname.includes('/dashboard/care-coordinator/receivers');
    const isViewingCarePlan = pathname.includes('/care-plans/');

    // Check if we're viewing a specific provider detail page
    const isViewingProviderDetail =
        (pathname.startsWith('/dashboard/care-coordinator/providers/independent/') ||
            pathname.startsWith('/dashboard/care-coordinator/providers/company/')) &&
        pathname !== '/dashboard/care-coordinator/providers';
    const isOnProvidersPage = pathname.includes('/dashboard/care-coordinator/providers');

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col sticky top-0">
                {/* Logo */}
                <div className="h-16 flex items-center px-6 border-b border-gray-200">
                    <Link href="/dashboard" className="text-lg font-bold text-gray-900">
                        Care Platform
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const isCareReceiversParent = item.href === '/dashboard/care-coordinator/receivers';
                        const isProvidersParent = item.href === '/dashboard/care-coordinator/providers';

                        return (
                            <div key={item.href}>
                                <Link
                                    href={item.href}
                                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium text-sm ${isActive ||
                                        (isCareReceiversParent && isOnReceiversPage) ||
                                        (isProvidersParent && isOnProvidersPage)
                                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                        : 'text-gray-700 hover:bg-gray-100'
                                        }`}
                                >
                                    <svg className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                                    </svg>
                                    {item.label}
                                </Link>

                                {/* Show nested detail item when viewing a specific recipient or care plan */}
                                {isCareReceiversParent && isViewingRecipientDetail && (
                                    <div className="ml-4 pl-4 border-l-2 border-indigo-200 mt-1">
                                        <div className="px-4 py-2 text-sm text-indigo-700 font-medium">
                                            {isViewingCarePlan ? 'Viewing Care Plan' : 'Viewing Details'}
                                        </div>
                                    </div>
                                )}

                                {/* Show nested detail item when viewing a specific provider */}
                                {isProvidersParent && isViewingProviderDetail && (
                                    <div className="ml-4 pl-4 border-l-2 border-indigo-200 mt-1">
                                        <div className="px-4 py-2 text-sm text-indigo-700 font-medium">
                                            Viewing Details
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                {/* User Menu at Bottom */}
                <div className="border-t border-gray-200">
                    <button
                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                        className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 text-left"
                    >
                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-indigo-700 font-semibold">
                                {((backendUser.displayName || backendUser.email || 'U')[0] || 'U').toUpperCase()}
                            </span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                                {backendUser.displayName || 'User'}
                            </p>
                            <p className="text-xs text-gray-600 truncate">{backendUser.email}</p>
                        </div>
                        <svg
                            className={`h-5 w-5 text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {/* Expanded User Menu */}
                    {userMenuOpen && (
                        <div className="px-4 pb-4 space-y-1">
                            <Link
                                href="/dashboard/care-coordinator/profile"
                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                            >
                                Profile Settings
                            </Link>
                            <button
                                onClick={handleSignOut}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                            >
                                Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                {/* Full-width layout for providers page */}
                {pathname === '/dashboard/care-coordinator/providers' ? (
                    children
                ) : (
                    <div className="max-w-7xl mx-auto px-8 py-8">
                        {children}
                    </div>
                )}
            </main>
        </div>
    );
}
