'use client';

import { useState, useEffect } from 'react';
import { useBackendUser } from '@/hooks/useBackendUser';
import PendingUserCard from '@/components/approvals/PendingUserCard';
import { getPendingApprovals, approveUser, rejectUser } from '@/lib/api';
import { UserRole } from '@/lib/types';

interface UserDocument {
    id: string;
    type: string;
    fileName: string;
    fileSize: number;
    status: string;
    uploadedAt: string;
    reviewNotes?: string | null;
}

interface PendingUser {
    id: string;
    email: string;
    displayName: string | null;
    photoURL: string | null;
    role: UserRole;
    createdAt: string;
    lastLoginAt?: string | null;
    documents?: UserDocument[];
}

export default function ApprovalsPage() {
    const { backendUser } = useBackendUser();
    const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [processingUserId, setProcessingUserId] = useState<string | null>(null);

    useEffect(() => {
        if (backendUser) {
            loadPendingApprovals();
        }
    }, [backendUser]);

    const loadPendingApprovals = async () => {
        try {
            setLoading(true);
            const response = await getPendingApprovals();

            if (response.success && Array.isArray(response.data)) {
                // Area coordinators only see CARE_PROVIDER approvals
                const filteredUsers = response.data.filter((user: PendingUser) =>
                    user.role === UserRole.CARE_PROVIDER
                );
                setPendingUsers(filteredUsers);
            } else {
                setError(response.error || 'Failed to load pending approvals');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (userId: string) => {
        setProcessingUserId(userId);
        setError('');
        setSuccess('');

        try {
            const response = await approveUser(userId);
            if (response.success) {
                setSuccess('Provider approved successfully!');
                setPendingUsers(pendingUsers.filter(u => u.id !== userId));
            } else {
                setError(response.error || 'Failed to approve user');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to approve user');
        } finally {
            setProcessingUserId(null);
        }
    };

    const handleReject = async (userId: string, notes: string) => {
        setProcessingUserId(userId);
        setError('');
        setSuccess('');

        try {
            const response = await rejectUser(userId, notes);
            if (response.success) {
                setSuccess('Provider rejected');
                setPendingUsers(pendingUsers.filter(u => u.id !== userId));
            } else {
                setError(response.error || 'Failed to reject user');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to reject user');
        } finally {
            setProcessingUserId(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Provider Approvals</h2>
                <p className="text-gray-600 mt-1">Review and approve care provider applications</p>
            </div>

            {/* Messages */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                    <button onClick={() => setError('')} className="ml-4 underline">Dismiss</button>
                </div>
            )}

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    {success}
                    <button onClick={() => setSuccess('')} className="ml-4 underline">Dismiss</button>
                </div>
            )}

            {/* Pending Approvals */}
            <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
                    <h3 className="text-lg font-semibold text-gray-900">
                        Pending Approvals
                        {pendingUsers.length > 0 && (
                            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                {pendingUsers.length}
                            </span>
                        )}
                    </h3>
                </div>

                <div>
                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto"></div>
                            <p className="mt-3 text-sm text-gray-600">Loading applications...</p>
                        </div>
                    ) : pendingUsers.length === 0 ? (
                        <div className="p-12 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">All caught up!</h3>
                            <p className="mt-1 text-sm text-gray-500">No pending provider approvals at the moment.</p>
                        </div>
                    ) : (
                        pendingUsers.map((user) => (
                            <PendingUserCard
                                key={user.id}
                                user={user}
                                onApprove={handleApprove}
                                onReject={handleReject}
                                processing={processingUserId === user.id}
                                onRefresh={loadPendingApprovals}
                            />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
