'use client';

import { useBackendUser } from '@/hooks/useBackendUser';
import StatusBanner from '@/components/StatusBanner';
import DocumentUpload from '@/components/DocumentUpload';
import { ApprovalStatus } from '@/lib/types';
import { useState, useEffect, useCallback } from 'react';
import { getCompanyDetails, inviteStaff, removeStaff } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface CompanyStaff {
    id: string;
    email: string;
    displayName: string | null;
    approvalStatus: string | null;
    lastLoginAt: string | null;
}

interface CompanyInvite {
    id: string;
    email: string;
    status: string;
    createdAt: string;
    expiresAt: string;
}

interface Company {
    id: string;
    name: string;
    description: string | null;
    logoUrl: string | null;
}

export default function CompanyOwnerDashboard() {
    const router = useRouter();
    const { backendUser, loading } = useBackendUser();
    const [company, setCompany] = useState<Company | null>(null);
    const [staff, setStaff] = useState<CompanyStaff[]>([]);
    const [invites, setInvites] = useState<CompanyInvite[]>([]);
    const [loadingData, setLoadingData] = useState(false);
    const [showInviteForm, setShowInviteForm] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteMessage, setInviteMessage] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const loadCompanyData = useCallback(async () => {
        setLoadingData(true);
        try {
            const response = await getCompanyDetails();
            if (response.success && response.data) {
                const data = response.data as { company: Company; staff: CompanyStaff[]; invites: CompanyInvite[] };
                setCompany(data.company);
                setStaff(data.staff);
                setInvites(data.invites);
            }
        } catch {
            setError('Failed to load company data');
        } finally {
            setLoadingData(false);
        }
    }, []);

    useEffect(() => {
        if (backendUser && backendUser.approvalStatus === ApprovalStatus.APPROVED) {
            loadCompanyData();
        }
    }, [backendUser, loadCompanyData]);

    const handleInviteStaff = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await inviteStaff({
                email: inviteEmail,
                message: inviteMessage || undefined,
            });

            if (response.success) {
                setSuccess('Invite sent successfully!');
                setInviteEmail('');
                setInviteMessage('');
                setShowInviteForm(false);
                await loadCompanyData();
            } else {
                setError(response.error || 'Failed to send invite');
            }
        } catch {
            setError('Failed to send invite');
        }
    };

    const handleRemoveStaff = async (staffId: string) => {
        if (!confirm('Are you sure you want to remove this staff member?')) return;

        setError('');
        setSuccess('');

        try {
            const response = await removeStaff(staffId);
            if (response.success) {
                setSuccess('Staff member removed successfully');
                await loadCompanyData();
            } else {
                setError(response.error || 'Failed to remove staff member');
            }
        } catch {
            setError('Failed to remove staff member');
        }
    };

    if (loading || !backendUser) {
        return null;
    }

    const isApproved = backendUser.approvalStatus === ApprovalStatus.APPROVED;

    // Redirect to verification if not approved
    if (!isApproved) {
        router.push('/dashboard/company-owner/verification');
        return null;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Company Owner Dashboard</h2>
                <p className="text-gray-600 mt-1">Manage your care company and staff</p>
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

            {isApproved ? (
                <>
                    {loadingData ? (
                        <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                        </div>
                    ) : company ? (
                        <>
                            {/* Company Info */}
                            <div className="bg-white border border-gray-300 rounded-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-900">{company.name}</h3>
                                {company.description && (
                                    <p className="text-sm text-gray-600 mt-1">{company.description}</p>
                                )}
                            </div>

                            {/* Staff Section */}
                            <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                                <div className="px-6 py-4 bg-gray-50 border-b border-gray-300 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        Staff Members ({staff.length})
                                    </h3>
                                    <button
                                        onClick={() => setShowInviteForm(!showInviteForm)}
                                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm font-medium"
                                    >
                                        {showInviteForm ? 'Cancel' : '+ Invite Staff'}
                                    </button>
                                </div>

                                <div className="p-6">
                                    {showInviteForm && (
                                        <form onSubmit={handleInviteStaff} className="mb-6 bg-gray-50 border border-gray-200 p-4 rounded-lg">
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                                        Email Address
                                                    </label>
                                                    <input
                                                        type="email"
                                                        value={inviteEmail}
                                                        onChange={(e) => setInviteEmail(e.target.value)}
                                                        required
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                        placeholder="staff@example.com"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                                        Message (Optional)
                                                    </label>
                                                    <textarea
                                                        value={inviteMessage}
                                                        onChange={(e) => setInviteMessage(e.target.value)}
                                                        rows={3}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                        placeholder="Welcome to our team..."
                                                    />
                                                </div>
                                                <button
                                                    type="submit"
                                                    className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 font-medium"
                                                >
                                                    Send Invite
                                                </button>
                                            </div>
                                        </form>
                                    )}

                                    {/* Active Staff */}
                                    {staff.length > 0 ? (
                                        <div className="space-y-3">
                                            {staff.map((member) => (
                                                <div
                                                    key={member.id}
                                                    className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                                            <span className="text-indigo-700 font-semibold">
                                                                {((member.displayName || member.email || 'U')[0] || 'U').toUpperCase()}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">
                                                                {member.displayName || member.email}
                                                            </p>
                                                            <p className="text-sm text-gray-600">{member.email}</p>
                                                            {member.lastLoginAt && (
                                                                <p className="text-xs text-gray-500 mt-1">
                                                                    Last login: {new Date(member.lastLoginAt).toLocaleDateString()}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemoveStaff(member.id)}
                                                        className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-12">
                                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                            </svg>
                                            <p className="mt-2 text-sm text-gray-600">No staff members yet</p>
                                            <p className="text-xs text-gray-500 mt-1">Invite your first team member above</p>
                                        </div>
                                    )}

                                    {/* Pending Invites */}
                                    {invites.length > 0 && (
                                        <div className="mt-6 pt-6 border-t border-gray-200">
                                            <h4 className="text-sm font-medium text-gray-900 mb-3">
                                                Pending Invites ({invites.length})
                                            </h4>
                                            <div className="space-y-2">
                                                {invites.map((invite) => (
                                                    <div
                                                        key={invite.id}
                                                        className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg"
                                                    >
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-900">{invite.email}</p>
                                                            <p className="text-xs text-gray-600">
                                                                Expires: {new Date(invite.expiresAt).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                                                            Pending
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="bg-white border border-gray-300 rounded-lg p-12 text-center">
                            <p className="text-gray-600">Company information not found</p>
                        </div>
                    )}
                </>
            ) : (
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
                                    Upon approval, a company profile will be automatically created for you, and you&apos;ll
                                    be able to invite and manage staff members.
                                </p>
                                <div className="mt-4">
                                    <p className="text-sm font-medium text-gray-900 mb-2">What happens next?</p>
                                    <ul className="space-y-1 text-sm text-gray-700 list-disc list-inside">
                                        <li>Upload all required documents</li>
                                        <li>Our team reviews your application</li>
                                        <li>Your company profile is created automatically</li>
                                        <li>You can start inviting and managing staff</li>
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
