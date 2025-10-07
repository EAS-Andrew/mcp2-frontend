'use client';

import { useEffect, useState } from 'react';
import { getMyCareRecipients, createCareRecipient, getMyCareRecipientInvites, acceptCareRecipientInvite, rejectCareRecipientInvite } from '@/lib/api';
import FormModal from '@/components/FormModal';
import { useRouter } from 'next/navigation';

interface CareRecipient {
    id: string;
    firstName: string;
    lastName: string;
    createdAt: string;
    coordinators: Array<{
        coordinator: {
            displayName: string;
            email: string;
        };
    }>;
    riskAssessments: Array<{
        completed: boolean;
        conductedAt: string | null;
    }>;
}

interface CareRecipientInvite {
    id: string;
    email: string;
    message: string | null;
    relationship: string | null;
    expiresAt: string;
    careRecipient: {
        id: string;
        firstName: string;
        lastName: string;
    };
}

export default function CareReceiversPage() {
    const router = useRouter();
    const [recipients, setRecipients] = useState<CareRecipient[]>([]);
    const [invites, setInvites] = useState<CareRecipientInvite[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingInvites, setLoadingInvites] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        address: '',
        postcode: '',
        city: '',
        country: 'UK'
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadRecipients();
        loadInvites();
    }, []);

    const loadRecipients = async () => {
        try {
            setLoading(true);
            const response = await getMyCareRecipients();
            if (response.success && Array.isArray(response.data)) {
                setRecipients(response.data);
            }
        } catch {
            setError('Failed to load care recipients');
        } finally {
            setLoading(false);
        }
    };

    const loadInvites = async () => {
        try {
            const response = await getMyCareRecipientInvites();
            if (response.success && Array.isArray(response.data)) {
                setInvites(response.data);
            }
        } catch {
            // Silently fail
        } finally {
            setLoadingInvites(false);
        }
    };

    const handleAcceptInvite = async (inviteId: string) => {
        try {
            const response = await acceptCareRecipientInvite(inviteId);
            if (response.success) {
                setSuccess('Invitation accepted! You can now co-manage this care recipient.');
                await loadInvites();
                await loadRecipients();
            } else {
                setError(response.error || 'Failed to accept invitation');
            }
        } catch {
            setError('Failed to accept invitation');
        }
    };

    const handleRejectInvite = async (inviteId: string) => {
        try {
            const response = await rejectCareRecipientInvite(inviteId);
            if (response.success) {
                await loadInvites();
            } else {
                setError(response.error || 'Failed to reject invitation');
            }
        } catch {
            setError('Failed to reject invitation');
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const createData: any = {
                firstName: formData.firstName,
                lastName: formData.lastName,
            };

            // Include location if any field is filled
            if (formData.address || formData.postcode || formData.city) {
                createData.location = {
                    address: formData.address,
                    postcode: formData.postcode,
                    city: formData.city,
                    country: formData.country,
                };
            }

            const response = await createCareRecipient(createData);
            if (response.success) {
                setSuccess('Care recipient created successfully');
                setFormData({
                    firstName: '',
                    lastName: '',
                    address: '',
                    postcode: '',
                    city: '',
                    country: 'UK'
                });
                setShowCreateModal(false);
                await loadRecipients();
            } else {
                setError(response.error || 'Failed to create care recipient');
            }
        } catch {
            setError('Failed to create care recipient');
        }
    };


    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Care Recipients</h2>
                    <p className="text-gray-600 mt-1">Manage individuals receiving care</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition"
                >
                    + Add Care Recipient
                </button>
            </div>

            {/* Messages */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-sm text-red-700">{error}</p>
                </div>
            )}

            {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-sm text-green-700">{success}</p>
                </div>
            )}

            {/* Pending Invites Banner */}
            {!loadingInvites && invites.length > 0 && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                        <svg className="h-6 w-6 text-indigo-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76" />
                        </svg>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">You have {invites.length} invitation{invites.length > 1 ? 's' : ''} to co-manage care recipients</p>
                            <div className="mt-3 space-y-3">
                                {invites.map((invite) => (
                                    <div key={invite.id} className="bg-white border border-indigo-200 rounded-lg p-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900">
                                                    {invite.careRecipient.firstName} {invite.careRecipient.lastName}
                                                </p>
                                                {invite.relationship && (
                                                    <p className="text-sm text-gray-600 mt-1">Relationship: {invite.relationship}</p>
                                                )}
                                                {invite.message && (
                                                    <p className="text-sm text-gray-700 mt-2 italic">&quot;{invite.message}&quot;</p>
                                                )}
                                                <p className="text-xs text-gray-500 mt-2">
                                                    Expires: {new Date(invite.expiresAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleAcceptInvite(invite.id)}
                                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition"
                                                >
                                                    Accept
                                                </button>
                                                <button
                                                    onClick={() => handleRejectInvite(invite.id)}
                                                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition"
                                                >
                                                    Decline
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Recipients List */}
            {recipients.length === 0 ? (
                <div className="bg-white border border-gray-300 rounded-lg p-12 text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No care recipients yet</h3>
                    <p className="mt-2 text-sm text-gray-600">
                        Get started by adding your first care recipient
                    </p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition"
                    >
                        + Add Care Recipient
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recipients.map((recipient) => {
                        const latestAssessment = recipient.riskAssessments[0];
                        const isAssessed = latestAssessment?.completed;

                        return (
                            <div
                                key={recipient.id}
                                className="bg-white border border-gray-300 rounded-lg p-6 hover:bg-gray-50 transition cursor-pointer group"
                                onClick={() => router.push(`/dashboard/care-coordinator/receivers/${recipient.id}`)}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {recipient.firstName} {recipient.lastName}
                                            </h3>
                                            <svg className="h-5 w-5 text-gray-400 group-hover:text-indigo-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>

                                        <div className="space-y-2 text-sm text-gray-600 mb-3">
                                            <div className="flex items-center gap-2">
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                                </svg>
                                                <span>{recipient.coordinators.length} coordinator{recipient.coordinators.length > 1 ? 's' : ''}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                <span>Added {new Date(recipient.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>

                                        <div>
                                            {isAssessed ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    <svg className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                    Assessed
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                    <svg className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    Pending Assessment
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create Modal */}
            <FormModal
                isOpen={showCreateModal}
                onClose={() => {
                    setShowCreateModal(false);
                    setFormData({
                        firstName: '',
                        lastName: '',
                        address: '',
                        postcode: '',
                        city: '',
                        country: 'UK'
                    });
                }}
                title="Add Care Recipient"
                onSubmit={handleCreate}
                submitLabel="Create"
                size="lg"
            >
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            First Name
                        </label>
                        <input
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            Last Name
                        </label>
                        <input
                            type="text"
                            value={formData.lastName}
                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                </div>

                <div className="border-t pt-4 mt-4">
                    <h4 className="font-medium text-gray-900 mb-3">Location (Where care is provided)</h4>
                    <div className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Address
                            </label>
                            <input
                                type="text"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="Street address"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Postcode
                                </label>
                                <input
                                    type="text"
                                    value={formData.postcode}
                                    onChange={(e) => setFormData({ ...formData, postcode: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="SW1A 1AA"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    City
                                </label>
                                <input
                                    type="text"
                                    value={formData.city}
                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="London"
                                />
                            </div>
                        </div>
                        <p className="text-xs text-gray-500">Location helps find nearby care providers (optional, but recommended)</p>
                    </div>
                </div>
            </FormModal>

        </div>
    );
}
