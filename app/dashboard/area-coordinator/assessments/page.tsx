'use client';

import { useState, useEffect } from 'react';
import { getPendingRiskAssessments, completeRiskAssessment } from '@/lib/api';

interface Coordinator {
    email: string;
    displayName: string | null;
}

interface PendingRecipient {
    id: string;
    firstName: string;
    lastName: string;
    createdAt: string;
    coordinators: Coordinator[];
}

export default function AssessmentsPage() {
    const [pendingAssessments, setPendingAssessments] = useState<PendingRecipient[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [processingId, setProcessingId] = useState<string | null>(null);

    useEffect(() => {
        loadAssessments();
    }, []);

    const loadAssessments = async () => {
        try {
            setLoading(true);
            const response = await getPendingRiskAssessments();
            if (response.success && Array.isArray(response.data)) {
                setPendingAssessments(response.data);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load assessments');
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async (careRecipientId: string) => {
        setProcessingId(careRecipientId);
        setError('');
        setSuccess('');

        try {
            const response = await completeRiskAssessment(careRecipientId);
            if (response.success) {
                setSuccess('Risk assessment completed successfully');
                setPendingAssessments(pendingAssessments.filter(r => r.id !== careRecipientId));
            } else {
                setError(response.error || 'Failed to complete assessment');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to complete assessment');
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Risk Assessments</h2>
                <p className="text-gray-600 mt-1">Conduct risk assessments for care recipients</p>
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

            {/* Pending Assessments */}
            <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
                    <h3 className="text-lg font-semibold text-gray-900">
                        Pending Assessments
                        {pendingAssessments.length > 0 && (
                            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                {pendingAssessments.length}
                            </span>
                        )}
                    </h3>
                </div>

                <div>
                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto"></div>
                            <p className="mt-3 text-sm text-gray-600">Loading...</p>
                        </div>
                    ) : pendingAssessments.length === 0 ? (
                        <div className="p-12 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">All caught up!</h3>
                            <p className="mt-1 text-sm text-gray-500">No pending risk assessments.</p>
                        </div>
                    ) : (
                        pendingAssessments.map((recipient) => (
                            <div key={recipient.id} className="p-6 border-b border-gray-200 last:border-b-0 hover:bg-gray-50">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                            <span className="text-indigo-700 font-semibold">
                                                {(recipient.firstName[0] || 'C').toUpperCase()}
                                            </span>
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-gray-900">
                                                {recipient.firstName} {recipient.lastName}
                                            </h4>
                                            {recipient.coordinators.length > 0 && (
                                                <p className="text-sm text-gray-600">
                                                    Managed by: {recipient.coordinators.map(c => c.displayName || c.email).join(', ')}
                                                </p>
                                            )}
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 mt-1">
                                                Care Recipient
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleComplete(recipient.id)}
                                        disabled={processingId === recipient.id}
                                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium text-sm disabled:opacity-50"
                                    >
                                        {processingId === recipient.id ? 'Processing...' : 'Mark Complete'}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
