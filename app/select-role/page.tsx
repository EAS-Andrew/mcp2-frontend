'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getAvailableRoles, completeRegistration, getCurrentUser, getMyCompanyInvites, getMyCareRecipientInvites } from '@/lib/api';
import Image from 'next/image';

interface RoleOption {
    value: string;
    label: string;
    description: string;
    requiresApproval: boolean;
    requiresRiskAssessment: boolean;
}

interface CompanyInvite {
    id: string;
    companyId: string;
    email: string;
    message: string | null;
    company: {
        id: string;
        name: string;
        logoUrl: string | null;
    };
}

interface CareRecipientInvite {
    id: string;
    email: string;
    message: string | null;
    relationship: string | null;
    careRecipient: {
        id: string;
        firstName: string;
        lastName: string;
    };
}

export default function SelectRolePage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [roles, setRoles] = useState<RoleOption[]>([]);
    const [selectedRole, setSelectedRole] = useState<string>('');
    const [displayName, setDisplayName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [companyInvites, setCompanyInvites] = useState<CompanyInvite[]>([]);
    const [careRecipientInvites, setCareRecipientInvites] = useState<CareRecipientInvite[]>([]);

    // Define callbacks before useEffect
    const checkIfAlreadyRegistered = useCallback(async () => {
        try {
            const response = await getCurrentUser();
            const userData = response.data as { role?: string } | undefined;
            if (response.success && userData?.role) {
                // User already has a role, redirect to dashboard
                router.push('/dashboard');
            }
        } catch {
            // User not in backend yet, continue with role selection
        }
    }, [router]);

    const loadRoles = useCallback(async () => {
        try {
            const response = await getAvailableRoles();
            if (response.success && Array.isArray(response.data)) {
                setRoles(response.data);
            }
        } catch {
            setError('Failed to load roles');
        }
    }, []);

    const loadCompanyInvites = useCallback(async () => {
        try {
            const response = await getMyCompanyInvites();
            if (response.success && Array.isArray(response.data)) {
                setCompanyInvites(response.data);
                // Auto-select CARE_PROVIDER if they have company invites
                if (response.data.length > 0) {
                    setSelectedRole('CARE_PROVIDER');
                }
            }
        } catch {
            // Silently fail - invites are optional
        }
    }, []);

    const loadCareRecipientInvites = useCallback(async () => {
        try {
            const response = await getMyCareRecipientInvites();
            if (response.success && Array.isArray(response.data)) {
                setCareRecipientInvites(response.data);
                // Auto-select CARE_COORDINATOR if they have care recipient invites
                if (response.data.length > 0 && !selectedRole) {
                    setSelectedRole('CARE_COORDINATOR');
                }
            }
        } catch {
            // Silently fail - invites are optional
        }
    }, [selectedRole]);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user) {
            setDisplayName(user.displayName || '');
            checkIfAlreadyRegistered();
            loadRoles();
            loadCompanyInvites();
            loadCareRecipientInvites();
        }
    }, [user, checkIfAlreadyRegistered, loadRoles, loadCompanyInvites, loadCareRecipientInvites]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRole) {
            setError('Please select a role');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await completeRegistration({
                role: selectedRole,
                displayName: displayName || undefined,
            });

            if (response.success) {
                router.push('/dashboard');
            } else {
                setError(response.error || 'Failed to complete registration');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to complete registration');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-lg border border-gray-300 p-8">
                    <div className="text-center mb-8">
                        <h1 className="text-2xl font-bold text-gray-900">Complete Your Registration</h1>
                        <p className="text-sm text-gray-600 mt-1">Select your role to get started</p>
                    </div>

                    {/* Company Invites */}
                    {companyInvites.length > 0 && (
                        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6">
                            <div className="flex items-start gap-3">
                                {/* Company Logo */}
                                {companyInvites[0].company.logoUrl ? (
                                    <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-white border border-gray-200 flex-shrink-0">
                                        <Image
                                            src={companyInvites[0].company.logoUrl}
                                            alt={`${companyInvites[0].company.name} logo`}
                                            fill
                                            className="object-contain p-1.5"
                                        />
                                    </div>
                                ) : (
                                    <div className="h-12 w-12 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center flex-shrink-0">
                                        <span className="text-lg font-bold text-indigo-700">
                                            {companyInvites[0].company.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}

                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-900">
                                        {companyInvites[0].company.name} invited you!
                                    </p>
                                    <p className="text-sm text-gray-700 mt-1">
                                        Select &quot;Care Provider&quot; to accept your company invitation and join as staff.
                                    </p>
                                    {companyInvites[0].message && (
                                        <p className="text-sm text-gray-600 mt-2 italic">
                                            &quot;{companyInvites[0].message}&quot;
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Care Recipient Invites */}
                    {careRecipientInvites.length > 0 && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                            <div className="flex items-start gap-3">
                                <div className="h-12 w-12 rounded-lg bg-green-100 border border-green-200 flex items-center justify-center flex-shrink-0">
                                    <svg className="h-6 w-6 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-900">
                                        You&apos;ve been invited to co-manage care recipients!
                                    </p>
                                    <p className="text-sm text-gray-700 mt-1">
                                        Select &quot;Care Coordinator&quot; to help manage care for {careRecipientInvites[0].careRecipient.firstName} {careRecipientInvites[0].careRecipient.lastName}
                                        {careRecipientInvites.length > 1 && ` and ${careRecipientInvites.length - 1} other${careRecipientInvites.length > 2 ? 's' : ''}`}.
                                    </p>
                                    {careRecipientInvites[0].relationship && (
                                        <p className="text-sm text-gray-600 mt-2">
                                            Relationship: {careRecipientInvites[0].relationship}
                                        </p>
                                    )}
                                    {careRecipientInvites[0].message && (
                                        <p className="text-sm text-gray-600 mt-2 italic">
                                            &quot;{careRecipientInvites[0].message}&quot;
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="displayName" className="block text-sm font-medium text-gray-900 mb-1">
                                Display Name (Optional)
                            </label>
                            <input
                                id="displayName"
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="John Doe"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-3">
                                I am a...
                            </label>
                            <div className="space-y-3">
                                {roles.map((role) => {
                                    const hasInviteForThisRole = companyInvites.length > 0 && role.value === 'CARE_PROVIDER';
                                    return (
                                        <label
                                            key={role.value}
                                            className={`block border-2 rounded-lg p-4 cursor-pointer ${selectedRole === role.value
                                                ? 'border-indigo-600 bg-indigo-50'
                                                : hasInviteForThisRole
                                                    ? 'border-indigo-300 bg-indigo-50 hover:border-indigo-400'
                                                    : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                        >
                                            <div className="flex items-start">
                                                <input
                                                    type="radio"
                                                    name="role"
                                                    value={role.value}
                                                    checked={selectedRole === role.value}
                                                    onChange={(e) => setSelectedRole(e.target.value)}
                                                    className="mt-1 h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <div className="ml-3 flex-1">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-medium text-gray-900">{role.label}</span>
                                                        {hasInviteForThisRole && (
                                                            <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-medium">
                                                                ✉️ Invited
                                                            </span>
                                                        )}
                                                        {role.requiresApproval && (
                                                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                                                                Approval Required
                                                            </span>
                                                        )}
                                                        {role.requiresRiskAssessment && (
                                                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                                                                Assessment Required
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                                                </div>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !selectedRole}
                            className="w-full bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Completing registration...' : 'Complete Registration'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

