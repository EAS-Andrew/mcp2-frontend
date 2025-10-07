'use client';

import { useBackendUser } from '@/hooks/useBackendUser';
import StatusBanner from '@/components/StatusBanner';
import DocumentUpload from '@/components/DocumentUpload';
import { ApprovalStatus } from '@/lib/types';
import { useState, useEffect, useCallback } from 'react';
import { getMyCompanyInvites, acceptCompanyInvite, leaveCompany } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface CompanyInvite {
    id: string;
    companyId: string;
    email: string;
    message: string | null;
    createdAt: string;
    expiresAt: string;
    company: {
        id: string;
        name: string;
        logoUrl: string | null;
    };
}

export default function CareProviderDashboard() {
    const { backendUser, loading, refetch } = useBackendUser();
    const router = useRouter();
    const [invites, setInvites] = useState<CompanyInvite[]>([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const loadInvites = useCallback(async () => {
        if (!backendUser?.companyId) {
            try {
                const response = await getMyCompanyInvites();
                if (response.success && Array.isArray(response.data)) {
                    setInvites(response.data);
                }
            } catch {
                // Silently fail
            }
        }
    }, [backendUser]);

    // Redirect independent providers who are not approved to verification page
    useEffect(() => {
        if (backendUser) {
            const isApproved = backendUser.approvalStatus === ApprovalStatus.APPROVED;
            const isCompanyStaff = !!backendUser.companyId;

            // Only redirect independent providers who are not approved
            if (!isApproved && !isCompanyStaff) {
                router.push('/dashboard/care-provider/verification');
                return;
            }

            // Load invites for approved users without company
            if (isApproved && !isCompanyStaff) {
                loadInvites();
            }
        }
    }, [backendUser, loadInvites, router]);

    const handleAcceptInvite = async (inviteId: string) => {
        setError('');
        setSuccess('');

        try {
            const response = await acceptCompanyInvite(inviteId);
            if (response.success) {
                setSuccess('Successfully joined company! Refreshing...');
                // Wait for refetch to complete before proceeding
                await refetch();
                // Force a small delay to ensure data is fully loaded
                await new Promise(resolve => setTimeout(resolve, 300));
                // Reload the current page to show updated company staff status
                router.refresh();
            } else {
                setError(response.error || 'Failed to accept invite');
            }
        } catch {
            setError('Failed to accept invite');
        }
    };

    const handleLeaveCompany = async () => {
        if (!confirm('Are you sure you want to leave this company and become an independent provider?')) {
            return;
        }

        setError('');
        setSuccess('');

        try {
            const response = await leaveCompany();
            if (response.success) {
                setSuccess('You are now an independent provider');
                await refetch();
                await loadInvites();
            } else {
                setError(response.error || 'Failed to leave company');
            }
        } catch {
            setError('Failed to leave company');
        }
    };

    if (loading || !backendUser) {
        return null;
    }

    const isApproved = backendUser.approvalStatus === ApprovalStatus.APPROVED;
    const isCompanyStaff = !!backendUser.companyId;

    console.log('Care Provider Dashboard:', {
        isApproved,
        isCompanyStaff,
        approvalStatus: backendUser.approvalStatus,
        companyId: backendUser.companyId,
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Care Provider Dashboard</h2>
                <p className="text-gray-600 mt-1">
                    {isCompanyStaff ? 'Company Staff Member' : 'Independent Provider'}
                </p>
            </div>

            {/* Status Banner - only show for independent providers */}
            {!isCompanyStaff && <StatusBanner user={backendUser} />}

            {/* Company Staff Not Approved Yet (edge case) */}
            {!isApproved && isCompanyStaff && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                        <svg className="h-5 w-5 text-yellow-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <p className="text-sm font-medium text-gray-900">Company Staff - Pending Approval</p>
                            <p className="text-sm text-gray-700 mt-1">
                                Your company invitation is being processed. You&apos;ll be notified once approved.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Messages */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                </div>
            )}

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    {success}
                </div>
            )}

            {/* Company Status Banner - Active Staff */}
            {isApproved && isCompanyStaff && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <svg className="h-5 w-5 text-indigo-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            <div>
                                <p className="text-sm font-medium text-gray-900">Company Staff Member</p>
                                <p className="text-sm text-gray-700">You are working for a care company</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLeaveCompany}
                            className="text-sm text-gray-700 hover:text-gray-900 font-medium underline"
                        >
                            Leave Company
                        </button>
                    </div>
                </div>
            )}

            {/* Company Invites */}
            {isApproved && !isCompanyStaff && invites.length > 0 && (
                <div className="bg-white border border-gray-300 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Company Invitations ({invites.length})
                    </h3>
                    <div className="space-y-3">
                        {invites.map((invite) => (
                            <div
                                key={invite.id}
                                className="flex items-start gap-4 p-4 bg-indigo-50 border border-indigo-200 rounded-lg"
                            >
                                {/* Company Logo */}
                                <div className="flex-shrink-0">
                                    {invite.company.logoUrl ? (
                                        <div className="relative h-16 w-16 rounded-lg overflow-hidden bg-white border border-gray-200">
                                            <Image
                                                src={invite.company.logoUrl}
                                                alt={`${invite.company.name} logo`}
                                                fill
                                                className="object-contain p-2"
                                            />
                                        </div>
                                    ) : (
                                        <div className="h-16 w-16 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center">
                                            <span className="text-2xl font-bold text-indigo-700">
                                                {invite.company.name.charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Invite Details */}
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-gray-900 text-lg">{invite.company.name}</p>
                                    <p className="text-sm text-gray-600 mt-0.5">invited you to join their team</p>
                                    {invite.message && (
                                        <p className="text-sm text-gray-700 mt-2 italic">&quot;{invite.message}&quot;</p>
                                    )}
                                    <p className="text-xs text-gray-500 mt-2">
                                        Expires: {new Date(invite.expiresAt).toLocaleDateString()}
                                    </p>
                                </div>

                                {/* Action Button */}
                                <button
                                    onClick={() => handleAcceptInvite(invite.id)}
                                    className="flex-shrink-0 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 text-sm font-medium"
                                >
                                    Accept
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Main content - accessible if approved OR company staff */}
            {isApproved || isCompanyStaff ? (
                <>
                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white border border-gray-300 rounded-lg p-6">
                            <div className="text-sm font-medium text-gray-600">Today&apos;s Assignments</div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">0</div>
                            <p className="text-xs text-gray-500 mt-1">No assignments scheduled</p>
                        </div>

                        <div className="bg-white border border-gray-300 rounded-lg p-6">
                            <div className="text-sm font-medium text-gray-600">This Week</div>
                            <div className="mt-2 text-3xl font-bold text-gray-900">0</div>
                            <p className="text-xs text-gray-500 mt-1">Hours scheduled</p>
                        </div>

                        <div className="bg-white border border-gray-300 rounded-lg p-6">
                            <div className="text-sm font-medium text-gray-600">Availability</div>
                            <div className="mt-2">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Available
                                </span>
                            </div>
                            <button className="text-xs text-indigo-600 hover:text-indigo-700 mt-2 font-medium">Update</button>
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                            <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
                                <h3 className="text-lg font-semibold text-gray-900">Upcoming Assignments</h3>
                            </div>
                            <div className="p-12 text-center">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p className="mt-2 text-sm text-gray-600">No upcoming assignments</p>
                            </div>
                        </div>

                        <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                            <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
                                <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
                            </div>
                            <div className="p-6 space-y-3">
                                <button className="w-full text-left px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-900">
                                    📅 View Full Calendar
                                </button>
                                <button className="w-full text-left px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-900">
                                    ⚙️ Update Availability
                                </button>
                                <button className="w-full text-left px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-900">
                                    👤 Edit Profile
                                </button>
                                <button className="w-full text-left px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-900">
                                    📊 View Earnings
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                // Independent provider not approved - show document upload
                <div className="space-y-6">
                    {/* Document Upload Section */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <DocumentUpload />
                    </div>

                    {/* Approval Status Info */}
                    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
                        <div className="flex items-start gap-3">
                            <svg className="h-5 w-5 text-indigo-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                                <p className="text-sm font-medium text-gray-900">Approval Process</p>
                                <p className="mt-2 text-sm text-gray-700">
                                    Once you&apos;ve uploaded all required documents, our team will review your application.
                                    We typically process applications within 1-2 business days. You&apos;ll receive an email
                                    notification once your account is approved.
                                </p>
                                <div className="mt-4">
                                    <p className="text-sm font-medium text-gray-900 mb-2">What happens next?</p>
                                    <ul className="space-y-1 text-sm text-gray-700 list-disc list-inside">
                                        <li>Upload all required documents</li>
                                        <li>Our team reviews your documents</li>
                                        <li>You receive an email notification</li>
                                        <li>Once approved, you can start accepting assignments</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
