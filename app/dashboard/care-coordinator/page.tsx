'use client';

import { useBackendUser } from '@/hooks/useBackendUser';

export default function CareCoordinatorDashboard() {
    const { backendUser, loading } = useBackendUser();

    if (loading || !backendUser) {
        return null;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Care Coordinator Dashboard</h2>
                <p className="text-gray-600 mt-1">Manage care receivers and schedule care</p>
            </div>

            {/* Main content */}
            <>
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <div className="text-sm font-medium text-gray-600">Care Receivers</div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">0</div>
                        <p className="text-xs text-gray-500 mt-1">Active care recipients</p>
                    </div>
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <div className="text-sm font-medium text-gray-600">This Week</div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">0</div>
                        <p className="text-xs text-gray-500 mt-1">Scheduled sessions</p>
                    </div>
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <div className="text-sm font-medium text-gray-600">Providers</div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">0</div>
                        <p className="text-xs text-gray-500 mt-1">Available in your area</p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                        <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
                            <h3 className="text-lg font-semibold text-gray-900">Care Receivers</h3>
                        </div>
                        <div className="p-12 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                            <p className="mt-2 text-sm text-gray-600">No care receivers yet</p>
                            <button className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium text-sm">
                                + Add Care Receiver
                            </button>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                        <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
                            <h3 className="text-lg font-semibold text-gray-900">Upcoming Sessions</h3>
                        </div>
                        <div className="p-12 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="mt-2 text-sm text-gray-600">No scheduled sessions</p>
                            <button className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium text-sm">
                                Schedule Care
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white border border-gray-300 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <button className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left font-medium text-gray-900">
                            Browse Providers
                        </button>
                        <button className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left font-medium text-gray-900">
                            View Calendar
                        </button>
                        <button className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left font-medium text-gray-900">
                            Care Reports
                        </button>
                        <button className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left font-medium text-gray-900">
                            Settings
                        </button>
                    </div>
                </div>
            </>
        </div>
    );
}
