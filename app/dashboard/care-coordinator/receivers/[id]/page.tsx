'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    getCareRecipientById,
    updateCareRecipient,
    deleteCareRecipient,
    inviteCareRecipientCoordinator,
    getCareRecipientInvites,
    getCarePlansByRecipient,
    createCarePlan
} from '@/lib/api';
import FormModal from '@/components/FormModal';
import Link from 'next/link';

interface Coordinator {
    id: string;
    coordinator: {
        id: string;
        displayName: string | null;
        email: string;
    };
    createdAt: string;
}

interface RiskAssessment {
    id: string;
    completed: boolean;
    conductedAt: string | null;
    conductedBy: string | null;
    notes: string | null;
}

interface Invite {
    id: string;
    email: string;
    message: string | null;
    relationship: string | null;
    expiresAt: string;
    createdAt: string;
}

interface Location {
    id: string;
    address: string;
    postcode: string;
    city: string;
    country: string;
}

interface CarePlan {
    id: string;
    title: string;
    status: string;
    version: number;
    isActive: boolean;
    createdAt: string;
    activatedAt?: string;
    tasks: CarePlanTask[];
}

interface CarePlanTask {
    id: string;
    title: string;
    description?: string;
    frequency?: string;
    duration?: string;
    isActive: boolean;
    createdAt: string;
}

interface CareRecipient {
    id: string;
    firstName: string;
    lastName: string;
    location: Location | null;
    createdAt: string;
    coordinators: Coordinator[];
    riskAssessments: RiskAssessment[];
}

export default function CareRecipientDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [recipient, setRecipient] = useState<CareRecipient | null>(null);
    const [invites, setInvites] = useState<Invite[]>([]);
    const [carePlans, setCarePlans] = useState<CarePlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [showCarePlanModal, setShowCarePlanModal] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        address: '',
        postcode: '',
        city: '',
        country: 'UK'
    });
    const [inviteData, setInviteData] = useState({ email: '', message: '', relationship: '' });
    const [carePlanData, setCarePlanData] = useState({
        title: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadRecipient();
        loadInvites();
        loadCarePlans();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.id]);

    const loadRecipient = async () => {
        try {
            setLoading(true);
            const response = await getCareRecipientById(params.id as string);
            if (response.success) {
                const data = response.data as CareRecipient;
                setRecipient(data);
                setFormData({
                    firstName: data.firstName,
                    lastName: data.lastName,
                    address: data.location?.address || '',
                    postcode: data.location?.postcode || '',
                    city: data.location?.city || '',
                    country: data.location?.country || 'UK',
                });
            }
        } catch {
            setError('Failed to load care recipient');
        } finally {
            setLoading(false);
        }
    };

    const loadInvites = async () => {
        try {
            const response = await getCareRecipientInvites(params.id as string);
            if (response.success && Array.isArray(response.data)) {
                setInvites(response.data);
            }
        } catch {
            // Silently fail
        }
    };

    const loadCarePlans = async () => {
        try {
            const response = await getCarePlansByRecipient(params.id as string);
            if (response.success && Array.isArray(response.data)) {
                setCarePlans(response.data);
            }
        } catch {
            // Silently fail
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const updateData: {
                firstName: string;
                lastName: string;
                location?: {
                    address: string;
                    postcode: string;
                    city: string;
                    country: string;
                };
            } = {
                firstName: formData.firstName,
                lastName: formData.lastName,
            };

            // Include location if any field is filled
            if (formData.address || formData.postcode || formData.city) {
                updateData.location = {
                    address: formData.address,
                    postcode: formData.postcode,
                    city: formData.city,
                    country: formData.country,
                };
            }

            const response = await updateCareRecipient(params.id as string, updateData);
            if (response.success) {
                setSuccess('Care recipient updated successfully');
                setShowEditModal(false);
                await loadRecipient();
            } else {
                setError(response.error || 'Failed to update');
            }
        } catch {
            setError('Failed to update care recipient');
        }
    };

    const handleDelete = async () => {
        if (!recipient) return;
        if (!confirm(`Are you sure you want to delete ${recipient.firstName} ${recipient.lastName}? This action cannot be undone.`)) return;

        try {
            const response = await deleteCareRecipient(params.id as string);
            if (response.success) {
                router.push('/dashboard/care-coordinator/receivers');
            } else {
                setError(response.error || 'Failed to delete');
            }
        } catch {
            setError('Failed to delete care recipient');
        }
    };

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await inviteCareRecipientCoordinator(params.id as string, inviteData);
            if (response.success) {
                setSuccess('Invitation sent successfully');
                setShowInviteModal(false);
                setInviteData({ email: '', message: '', relationship: '' });
                await loadInvites();
            } else {
                setError(response.error || 'Failed to send invitation');
            }
        } catch {
            setError('Failed to send invitation');
        }
    };

    const handleCreateCarePlan = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await createCarePlan({
                careRecipientId: params.id as string,
                ...carePlanData
            });
            if (response.success) {
                setSuccess('Care plan created successfully');
                setShowCarePlanModal(false);
                setCarePlanData({
                    title: ''
                });
                await loadCarePlans();
            } else {
                setError(response.error || 'Failed to create care plan');
            }
        } catch {
            setError('Failed to create care plan');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!recipient) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600">Care recipient not found</p>
            </div>
        );
    }

    const latestAssessment = recipient.riskAssessments[0];
    const isAssessed = latestAssessment?.completed;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        href="/dashboard/care-coordinator/receivers"
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            {recipient.firstName} {recipient.lastName}
                        </h2>
                        <p className="text-gray-600 mt-1">Care Recipient Details</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowEditModal(true)}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium transition"
                    >
                        Edit Details
                    </button>
                    <button
                        onClick={handleDelete}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition"
                    >
                        Delete
                    </button>
                </div>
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Risk Assessment Status */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Assessment Status</h3>
                        {isAssessed ? (
                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900">Assessment Completed</p>
                                    <p className="text-sm text-gray-600 mt-1">
                                        Conducted on {new Date(latestAssessment.conductedAt!).toLocaleDateString()}
                                    </p>
                                    {latestAssessment.notes && (
                                        <p className="text-sm text-gray-700 mt-2 p-3 bg-gray-50 rounded-lg">
                                            {latestAssessment.notes}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">Pending Assessment</p>
                                    <p className="text-sm text-gray-600 mt-1">
                                        An area coordinator needs to conduct a risk assessment before care can be scheduled.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Care Plans */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Care Plans ({carePlans.length})
                            </h3>
                            <button
                                onClick={() => setShowCarePlanModal(true)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition"
                            >
                                + Create Care Plan
                            </button>
                        </div>

                        {carePlans.length === 0 ? (
                            <div className="text-center py-8">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <h3 className="mt-4 text-sm font-medium text-gray-900">No care plans</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Create a care plan to define the care requirements for this recipient.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {/* Active Care Plan */}
                                {carePlans.filter(plan => plan.isActive).map((plan) => (
                                    <Link
                                        key={plan.id}
                                        href={`/dashboard/care-coordinator/receivers/${recipient.id}/care-plans/${plan.id}`}
                                        className="block p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition cursor-pointer group"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h4 className="font-medium text-gray-900 group-hover:text-indigo-600 transition">{plan.title}</h4>
                                                    <span className="px-2.5 py-0.5 text-xs rounded-full bg-green-100 text-green-800">
                                                        ACTIVE
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                                                    <span>{plan.tasks.length} task{plan.tasks.length !== 1 ? 's' : ''}</span>
                                                    <span>v{plan.version}</span>
                                                </div>
                                                {plan.tasks.length > 0 && (
                                                    <div className="space-y-1">
                                                        {plan.tasks.slice(0, 3).map((task) => (
                                                            <div key={task.id} className="text-xs text-gray-600 flex items-center gap-2">
                                                                <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                                                                <span>{task.title}</span>
                                                                {task.frequency && (
                                                                    <span className="text-gray-500">({task.frequency})</span>
                                                                )}
                                                            </div>
                                                        ))}
                                                        {plan.tasks.length > 3 && (
                                                            <div className="text-xs text-gray-500">
                                                                +{plan.tasks.length - 3} more tasks
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-xs text-gray-500">
                                                    Created {new Date(plan.createdAt).toLocaleDateString()}
                                                </div>
                                                <svg className="h-5 w-5 text-gray-400 group-hover:text-indigo-600 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </Link>
                                ))}

                                {/* Draft/Archived Care Plans */}
                                {carePlans.filter(plan => !plan.isActive).length > 0 && (
                                    <div className="mt-4">
                                        <h5 className="text-sm font-medium text-gray-700 mb-2">Previous Versions</h5>
                                        <div className="space-y-2">
                                            {carePlans.filter(plan => !plan.isActive).map((plan) => (
                                                <Link
                                                    key={plan.id}
                                                    href={`/dashboard/care-coordinator/receivers/${recipient.id}/care-plans/${plan.id}`}
                                                    className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition cursor-pointer group"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <h5 className="text-sm font-medium text-gray-900 group-hover:text-indigo-600 transition">{plan.title}</h5>
                                                            <span className={`px-2.5 py-0.5 text-xs rounded-full ${plan.status === 'DRAFT'
                                                                ? 'bg-gray-100 text-gray-800'
                                                                : 'bg-gray-100 text-gray-800'
                                                                }`}>
                                                                {plan.status}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <div className="text-xs text-gray-500">
                                                                v{plan.version} • {new Date(plan.createdAt).toLocaleDateString()}
                                                            </div>
                                                            <svg className="h-4 w-4 text-gray-400 group-hover:text-indigo-600 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                            </svg>
                                                        </div>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Coordinators */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Coordinators ({recipient.coordinators.length})
                            </h3>
                            <button
                                onClick={() => setShowInviteModal(true)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition"
                            >
                                + Invite Coordinator
                            </button>
                        </div>
                        <div className="space-y-3">
                            {recipient.coordinators.map((coord) => (
                                <div key={coord.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                            <span className="text-indigo-700 font-semibold">
                                                {((coord.coordinator.displayName || coord.coordinator.email)[0] || 'U').toUpperCase()}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {coord.coordinator.displayName || 'Unknown'}
                                            </p>
                                            <p className="text-sm text-gray-600">{coord.coordinator.email}</p>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        Added {new Date(coord.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Pending Invites */}
                    {invites.length > 0 && (
                        <div className="bg-white border border-gray-300 rounded-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                Pending Invitations ({invites.length})
                            </h3>
                            <div className="space-y-3">
                                {invites.map((invite) => (
                                    <div key={invite.id} className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900">{invite.email}</p>
                                                {invite.relationship && (
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        Relationship: {invite.relationship}
                                                    </p>
                                                )}
                                                {invite.message && (
                                                    <p className="text-sm text-gray-700 mt-2 italic">
                                                        &quot;{invite.message}&quot;
                                                    </p>
                                                )}
                                                <p className="text-xs text-gray-500 mt-2">
                                                    Sent {new Date(invite.createdAt).toLocaleDateString()} •
                                                    Expires {new Date(invite.expiresAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <span className="text-xs bg-yellow-100 text-yellow-800 px-2.5 py-0.5 rounded-full font-medium">
                                                Pending
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column - Quick Info */}
                <div className="space-y-6">
                    {/* Location Card */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Location</h3>
                        {recipient.location ? (
                            <div className="space-y-2 text-sm">
                                <div className="flex items-start gap-2">
                                    <svg className="h-5 w-5 text-indigo-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <div>
                                        <p className="font-medium text-gray-900">{recipient.location.address}</p>
                                        <p className="text-gray-600">{recipient.location.city}, {recipient.location.postcode}</p>
                                        <p className="text-gray-500 text-xs mt-1">{recipient.location.country}</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-4">
                                <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <p className="text-sm text-gray-500 mt-2">No location set</p>
                                <button
                                    onClick={() => setShowEditModal(true)}
                                    className="mt-2 text-xs text-indigo-600 hover:text-indigo-800"
                                >
                                    Add location
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Quick Info Card */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Info</h3>
                        <div className="space-y-3 text-sm">
                            <div>
                                <p className="text-gray-600">Status</p>
                                <p className="font-medium text-gray-900 mt-1">
                                    {isAssessed ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            ✓ Assessed
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                            Pending Assessment
                                        </span>
                                    )}
                                </p>
                            </div>
                            <div>
                                <p className="text-gray-600">Created</p>
                                <p className="font-medium text-gray-900 mt-1">
                                    {new Date(recipient.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-gray-600">Coordinators</p>
                                <p className="font-medium text-gray-900 mt-1">
                                    {recipient.coordinators.length} {recipient.coordinators.length === 1 ? 'person' : 'people'}
                                </p>
                            </div>
                            {invites.length > 0 && (
                                <div>
                                    <p className="text-gray-600">Pending Invites</p>
                                    <p className="font-medium text-gray-900 mt-1">
                                        {invites.length}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Actions Card */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
                        <div className="space-y-2">
                            <button className="w-full text-left bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg font-medium transition flex items-center gap-3">
                                <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                View Schedule
                            </button>
                            <button className="w-full text-left bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg font-medium transition flex items-center gap-3">
                                <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                View Care Plan
                            </button>
                            <button className="w-full text-left bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg font-medium transition flex items-center gap-3">
                                <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                View Reports
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            <FormModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                title="Edit Care Recipient"
                onSubmit={handleUpdate}
                submitLabel="Update"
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
                        <p className="text-xs text-gray-500">Location is used to find nearby care providers</p>
                    </div>
                </div>
            </FormModal>

            {/* Invite Modal */}
            <FormModal
                isOpen={showInviteModal}
                onClose={() => {
                    setShowInviteModal(false);
                    setInviteData({ email: '', message: '', relationship: '' });
                }}
                title="Invite Coordinator"
                onSubmit={handleInvite}
                submitLabel="Send Invitation"
                size="lg"
            >
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                        Email Address
                    </label>
                    <input
                        type="email"
                        value={inviteData.email}
                        onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="coordinator@example.com"
                        required
                    />
                    <p className="text-xs text-gray-600 mt-1">
                        Invite an existing care coordinator or someone new to co-manage this care recipient
                    </p>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                        Relationship (Optional)
                    </label>
                    <input
                        type="text"
                        value={inviteData.relationship}
                        onChange={(e) => setInviteData({ ...inviteData, relationship: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="e.g., Family Member, Guardian, Sibling"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                        Message (Optional)
                    </label>
                    <textarea
                        value={inviteData.message}
                        onChange={(e) => setInviteData({ ...inviteData, message: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Add a personal message to the invitation..."
                    />
                </div>
            </FormModal>

            {/* Care Plan Modal */}
            <FormModal
                isOpen={showCarePlanModal}
                onClose={() => {
                    setShowCarePlanModal(false);
                    setCarePlanData({
                        title: ''
                    });
                }}
                title="Create Care Plan"
                onSubmit={handleCreateCarePlan}
                submitLabel="Create Care Plan"
                size="lg"
            >
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                        Care Plan Title *
                    </label>
                    <input
                        type="text"
                        value={carePlanData.title}
                        onChange={(e) => setCarePlanData({ ...carePlanData, title: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="e.g., Personal Care Plan"
                        required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        You can add specific tasks to this care plan after creating it.
                    </p>
                </div>
            </FormModal>
        </div>
    );
}

