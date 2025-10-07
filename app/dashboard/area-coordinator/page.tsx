'use client';

import { useState, useEffect } from 'react';
import { useBackendUser } from '@/hooks/useBackendUser';
import { getPendingApprovals, getPendingRiskAssessments } from '@/lib/api';
import Link from 'next/link';

export default function AreaCoordinatorDashboard() {
    const { backendUser } = useBackendUser();
    const [pendingApprovals, setPendingApprovals] = useState(0);
    const [pendingAssessments, setPendingAssessments] = useState(0);

    useEffect(() => {
        if (backendUser) {
            loadStats();
        }
    }, [backendUser]);

    const loadStats = async () => {
        try {
            const [approvalsRes, assessmentsRes] = await Promise.all([
                getPendingApprovals(),
                getPendingRiskAssessments(),
            ]);

            if (approvalsRes.success && Array.isArray(approvalsRes.data)) {
                setPendingApprovals(approvalsRes.data.length);
            }
            if (assessmentsRes.success && Array.isArray(assessmentsRes.data)) {
                setPendingAssessments(assessmentsRes.data.length);
            }
        } catch {
            // Silently fail for stats
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Area Coordinator Dashboard</h2>
                <p className="text-gray-600 mt-1">Overview of your area</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link href="/dashboard/area-coordinator/approvals" className="bg-white border border-gray-300 rounded-lg p-6 hover:border-indigo-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm font-medium text-gray-600">Pending Approvals</div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">{pendingApprovals}</div>
                            <p className="text-xs text-gray-500 mt-1">Care providers awaiting approval</p>
                        </div>
                        <svg className="h-12 w-12 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                </Link>

                <Link href="/dashboard/area-coordinator/assessments" className="bg-white border border-gray-300 rounded-lg p-6 hover:border-indigo-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm font-medium text-gray-600">Pending Assessments</div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">{pendingAssessments}</div>
                            <p className="text-xs text-gray-500 mt-1">Care recipients needing assessment</p>
                        </div>
                        <svg className="h-12 w-12 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                </Link>
            </div>

            {/* Quick Actions */}
            <div className="bg-white border border-gray-300 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Link
                        href="/dashboard/area-coordinator/approvals"
                        className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left font-medium text-gray-900"
                    >
                        Review Provider Approvals →
                    </Link>
                    <Link
                        href="/dashboard/area-coordinator/assessments"
                        className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-left font-medium text-gray-900"
                    >
                        Conduct Risk Assessments →
                    </Link>
                </div>
            </div>
        </div>
    );
}
