'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useBackendUser } from '@/hooks/useBackendUser';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import CompanyInfo from '@/components/CompanyInfo';

export default function CareProviderLayout({ children }: { children: React.ReactNode }) {
    const { signOut } = useAuth();
    const { backendUser, loading } = useBackendUser();
    const router = useRouter();
    const pathname = usePathname();
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    const handleSignOut = async () => {
        await signOut();
        router.push('/');
    };

    const isApproved = backendUser?.approvalStatus === 'APPROVED';
    const isIndependent = !backendUser?.companyId;

    if (loading || !backendUser) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    // Build navigation items conditionally
    const baseApprovedItems = [
        { href: '/dashboard/care-provider', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
        ...(isIndependent ? [{ href: '/dashboard/care-provider/service-areas', label: 'Service Areas', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z' }] : []),
        { href: '/dashboard/care-provider/schedule', label: 'My Schedule', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
        { href: '/dashboard/care-provider/availability', label: 'Availability', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
        { href: '/dashboard/care-provider/earnings', label: 'Earnings', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    ];

    const navItems = isApproved ? baseApprovedItems : [
        { href: '/dashboard/care-provider/verification', label: 'Verification', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', disabled: false },
        { href: '/dashboard/care-provider', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', disabled: true },
        { href: '/dashboard/care-provider/schedule', label: 'My Schedule', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', disabled: true },
        { href: '/dashboard/care-provider/availability', label: 'Availability', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', disabled: true },
        { href: '/dashboard/care-provider/earnings', label: 'Earnings', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', disabled: true },
    ];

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

                {/* Company Info (if company staff) */}
                {backendUser?.company && (
                    <CompanyInfo company={backendUser.company} showInSidebar />
                )}

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const isDisabled = item.disabled === true;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium text-sm ${isDisabled
                                    ? 'text-gray-400 cursor-not-allowed opacity-50'
                                    : isActive
                                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                        : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                                onClick={(e) => isDisabled && e.preventDefault()}
                            >
                                <svg className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                                </svg>
                                {item.label}
                            </Link>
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
                                href="/dashboard/care-provider/profile"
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
                <div className="max-w-7xl mx-auto px-8 py-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
