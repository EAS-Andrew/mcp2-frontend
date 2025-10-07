'use client';

import { useBackendUser } from '@/hooks/useBackendUser';

export default function ProviderSchedulePage() {
    const { backendUser } = useBackendUser();

    if (!backendUser) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">My Schedule</h2>
                <p className="text-gray-600 mt-1">View and manage your care assignments</p>
            </div>

            {/* Calendar Placeholder */}
            <div className="bg-white border border-gray-300 rounded-lg p-12 text-center">
                <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-gray-900">Calendar Coming Soon</h3>
                <p className="mt-2 text-sm text-gray-600">
                    Your care schedule and appointments will appear here
                </p>
            </div>
        </div>
    );
}

