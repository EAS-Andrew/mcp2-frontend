'use client';

import { useBackendUser } from '@/hooks/useBackendUser';
import StatusBanner from '@/components/StatusBanner';
import DocumentUpload from '@/components/DocumentUpload';
import { useState, useEffect, useCallback } from 'react';
import { getMyCompanyInvites, acceptCompanyInvite } from '@/lib/api';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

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

export default function ProviderVerificationPage() {
    const { backendUser, refetch } = useBackendUser();
    const router = useRouter();
    const [invites, setInvites] = useState<CompanyInvite[]>([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const loadInvites = useCallback(async () => {
        try {
            const response = await getMyCompanyInvites();
            if (response.success && Array.isArray(response.data)) {
                setInvites(response.data);
            }
        } catch {
            // Silently fail
        }
    }, []);

    useEffect(() => {
        if (backendUser) {
            loadInvites();
        }
    }, [backendUser, loadInvites]);

    const handleAcceptInvite = async (inviteId: string) => {
        setError('');
        setSuccess('');

        try {
            const response = await acceptCompanyInvite(inviteId);
            if (response.success) {
                setSuccess('Successfully joined company! Redirecting...');
                await refetch();
                // Redirect to main dashboard
                router.push('/dashboard/care-provider');
            } else {
                setError(response.error || 'Failed to accept invite');
            }
        } catch {
            setError('Failed to accept invite');
        }
    };

    if (!backendUser) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Account Verification</h2>
                <p className="text-gray-600 mt-1">Complete your verification to access all features</p>
            </div>

            <StatusBanner user={backendUser} />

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

            {/* Company Invites - Show First */}
            {invites.length > 0 && (
                <div className="bg-white border border-gray-300 rounded-lg p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <h3 className="text-lg font-semibold text-gray-900">
                            Company Invitations ({invites.length})
                        </h3>
                    </div>
                    <p className="text-sm text-gray-700 mb-4">
                        You&apos;ve been invited to join a care company. Accept the invitation to skip individual verification.
                    </p>
                    <div className="space-y-3">
                        {invites.map((invite) => (
                            <div
                                key={invite.id}
                                className="flex items-start gap-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200"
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
                                    Accept Invitation
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Divider */}
            {invites.length > 0 && (
                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-gray-50 text-gray-600 font-medium">OR</span>
                    </div>
                </div>
            )}

            {/* Document Upload */}
            <div className="bg-white rounded-lg border border-gray-300 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Independent Provider Verification</h3>
                <p className="text-sm text-gray-700 mb-6">
                    If you prefer to work as an independent provider, complete the document upload below.
                </p>
                <DocumentUpload />
            </div>

            {/* Info Box */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
                <div className="flex items-start gap-3">
                    <svg className="h-6 w-6 text-indigo-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">What happens next?</h3>
                        <ul className="mt-3 space-y-2 text-sm text-gray-700">
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">1.</span>
                                <span>Upload all required documents</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">2.</span>
                                <span>Our team reviews your documents (typically 1-2 business days)</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">3.</span>
                                <span>You receive an email notification once approved</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">4.</span>
                                <span>Full access to schedule, availability, and earnings features</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

