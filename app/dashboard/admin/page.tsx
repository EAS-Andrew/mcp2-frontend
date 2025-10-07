'use client';

import { useState, useEffect } from 'react';
import { useBackendUser } from '@/hooks/useBackendUser';
import { getPendingApprovals, getAreaCoordinators } from '@/lib/api';
import Link from 'next/link';

export default function AdminDashboard() {
    const { backendUser } = useBackendUser();
    const [pendingCount, setPendingCount] = useState(0);
    const [coordinatorCount, setCoordinatorCount] = useState(0);
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (backendUser) {
            loadStats();
        }
    }, [backendUser]);

    const loadStats = async () => {
        try {
            const [approvalsRes, coordinatorsRes] = await Promise.all([
                getPendingApprovals(),
                getAreaCoordinators(),
            ]);

            if (approvalsRes.success && Array.isArray(approvalsRes.data)) {
                setPendingCount(approvalsRes.data.length);
            }
            if (coordinatorsRes.success && Array.isArray(coordinatorsRes.data)) {
                setCoordinatorCount(coordinatorsRes.data.length);
            }
        } catch {
            // Silently fail for stats
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Admin Dashboard</h2>
                <p className="text-gray-600 mt-1">Platform overview and statistics</p>
            </div>

            {/* Messages */}
            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    {success}
                    <button onClick={() => setSuccess('')} className="ml-4 underline">Dismiss</button>
                </div>
            )}



            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link href="/dashboard/admin/approvals" className="bg-white border border-gray-300 rounded-lg p-6 hover:border-indigo-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm font-medium text-gray-600">Pending Approvals</div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">{pendingCount}</div>
                            <p className="text-xs text-gray-500 mt-1">User applications awaiting review</p>
                        </div>
                        <svg className="h-12 w-12 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                </Link>

                <Link href="/dashboard/admin/coordinators" className="bg-white border border-gray-300 rounded-lg p-6 hover:border-indigo-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm font-medium text-gray-600">Area Coordinators</div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">{coordinatorCount}</div>
                            <p className="text-xs text-gray-500 mt-1">Active coordinators</p>
                        </div>
                        <svg className="h-12 w-12 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                    </div>
                </Link>

                <div className="bg-white border border-gray-300 rounded-lg p-6">
                    <div className="text-sm font-medium text-gray-600">Total Users</div>
                    <div className="mt-2 text-3xl font-bold text-gray-900">—</div>
                    <p className="text-xs text-gray-500 mt-1">All platform users</p>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white border border-gray-300 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Link
                        href="/dashboard/admin/approvals"
                        className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left font-medium text-gray-900"
                    >
                        Review Pending Approvals →
                    </Link>
                    <Link
                        href="/dashboard/admin/coordinators"
                        className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left font-medium text-gray-900"
                    >
                        Manage Coordinators →
                    </Link>
                    <Link
                        href="/dashboard/admin/settings"
                        className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left font-medium text-gray-900"
                    >
                        Platform Settings →
                    </Link>
                </div>
            </div>
        </div>
    );
}
