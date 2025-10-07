'use client';

import { useState } from 'react';
import { UserRole, ROLE_LABELS } from '@/lib/types';
import { approveDocument, rejectDocument, getDocumentUrl } from '@/lib/api';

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

interface PendingUserCardProps {
    user: PendingUser;
    onApprove: (userId: string) => void;
    onReject: (userId: string, notes: string) => void;
    processing: boolean;
    onRefresh: () => void;
}

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
    IDENTITY: 'Identity Document',
    DBS_CHECK: 'DBS Check',
    QUALIFICATION: 'Qualification',
    BUSINESS_REGISTRATION: 'Business Registration',
    INSURANCE: 'Insurance',
    ADDRESS_PROOF: 'Address Proof',
};

export default function PendingUserCard({
    user,
    onApprove,
    onReject,
    processing,
    onRefresh
}: PendingUserCardProps) {
    const [showRejectForm, setShowRejectForm] = useState(false);
    const [rejectionNotes, setRejectionNotes] = useState('');
    const [expandedDocs, setExpandedDocs] = useState(false);
    const [processingDocId, setProcessingDocId] = useState<string | null>(null);
    const [docRejectNotes, setDocRejectNotes] = useState<{ [key: string]: string }>({});
    const [error, setError] = useState('');

    const allDocsApproved = user.documents?.length && user.documents.length > 0
        && user.documents.every(doc => doc.status === 'APPROVED');
    const hasDocuments = user.documents && user.documents.length > 0;
    const canApproveUser = hasDocuments && allDocsApproved;

    const handleRejectClick = () => {
        if (!rejectionNotes.trim()) {
            setError('Please provide a reason for rejection');
            return;
        }
        onReject(user.id, rejectionNotes);
        setShowRejectForm(false);
        setRejectionNotes('');
    };

    const handleViewDocument = async (documentId: string) => {
        try {
            const response = await getDocumentUrl(documentId);
            if (response.success && response.data) {
                const data = response.data as { url: string };
                window.open(data.url, '_blank');
            }
        } catch {
            setError('Failed to open document');
        }
    };

    const handleApproveDocument = async (documentId: string) => {
        setProcessingDocId(documentId);
        setError('');
        try {
            const response = await approveDocument(documentId);
            if (response.success) {
                await onRefresh();
            } else {
                setError('Failed to approve document');
            }
        } catch {
            setError('Failed to approve document');
        } finally {
            setProcessingDocId(null);
        }
    };

    const handleRejectDocument = async (documentId: string) => {
        const notes = docRejectNotes[documentId];
        if (!notes?.trim()) {
            setError('Rejection notes required');
            return;
        }

        setProcessingDocId(documentId);
        setError('');
        try {
            const response = await rejectDocument(documentId, notes);
            if (response.success) {
                setDocRejectNotes({ ...docRejectNotes, [documentId]: '' });
                await onRefresh();
            } else {
                setError('Failed to reject document');
            }
        } catch {
            setError('Failed to reject document');
        } finally {
            setProcessingDocId(null);
        }
    };

    return (
        <div className="border-b border-gray-200 p-6 hover:bg-gray-50">
            {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
                    {error}
                </div>
            )}

            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center">
                        <span className="text-indigo-700 font-semibold text-lg">
                            {((user.displayName || user.email || 'U')[0] || 'U').toUpperCase()}
                        </span>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-900">
                            {user.displayName || user.email || 'Unknown User'}
                        </h4>
                        <p className="text-sm text-gray-600">{user.email || 'No email'}</p>
                        <div className="flex items-center gap-3 mt-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                {ROLE_LABELS[user.role]}
                            </span>
                            <span className="text-xs text-gray-500">
                                {new Date(user.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                    {showRejectForm ? (
                        <div className="flex flex-col gap-2 min-w-[250px]">
                            <textarea
                                placeholder="Reason for rejection..."
                                value={rejectionNotes}
                                onChange={(e) => setRejectionNotes(e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded text-sm"
                                rows={2}
                            />
                            <div className="flex gap-2">
                                <button
                                    onClick={handleRejectClick}
                                    disabled={processing}
                                    className="flex-1 bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 disabled:opacity-50"
                                >
                                    Confirm
                                </button>
                                <button
                                    onClick={() => {
                                        setShowRejectForm(false);
                                        setRejectionNotes('');
                                    }}
                                    className="px-3 py-2 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <button
                                onClick={() => onApprove(user.id)}
                                disabled={processing || !canApproveUser}
                                className={`px-4 py-2 rounded text-sm font-medium ${canApproveUser
                                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    } disabled:opacity-50`}
                                title={!canApproveUser ? 'All documents must be approved first' : ''}
                            >
                                {processing ? 'Processing...' : 'Approve'}
                            </button>
                            <button
                                onClick={() => setShowRejectForm(true)}
                                disabled={processing}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 disabled:opacity-50"
                            >
                                Reject
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Document Status Summary */}
            {hasDocuments && (
                <div className="mb-3">
                    <button
                        onClick={() => setExpandedDocs(!expandedDocs)}
                        className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                    >
                        <svg
                            className={`h-4 w-4 transition-transform ${expandedDocs ? 'rotate-90' : ''}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        Documents ({user.documents!.length})
                        {allDocsApproved && <span className="text-green-600">✓</span>}
                    </button>
                </div>
            )}

            {/* Documents List */}
            {expandedDocs && hasDocuments && (
                <div className="space-y-3 pl-6">
                    {user.documents!.map((doc) => (
                        <div key={doc.id} className="bg-white border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <h5 className="font-medium text-gray-900">
                                            {DOCUMENT_TYPE_LABELS[doc.type] || doc.type}
                                        </h5>
                                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${doc.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                            doc.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                                                'bg-gray-100 text-gray-700'
                                            }`}>
                                            {doc.status.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1">{doc.fileName}</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {new Date(doc.uploadedAt).toLocaleDateString()}
                                    </p>
                                    {doc.reviewNotes && (
                                        <p className="text-sm text-gray-700 mt-2 italic">Note: {doc.reviewNotes}</p>
                                    )}
                                </div>
                            </div>

                            {/* Document Actions */}
                            {doc.status === 'PENDING_REVIEW' && (
                                <div className="mt-3 space-y-2">
                                    <button
                                        onClick={() => handleViewDocument(doc.id)}
                                        className="w-full px-3 py-2 bg-indigo-600 text-white rounded text-sm font-medium hover:bg-indigo-700"
                                    >
                                        View Document
                                    </button>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => handleApproveDocument(doc.id)}
                                            disabled={processingDocId === doc.id}
                                            className="px-3 py-2 bg-gray-900 text-white rounded text-sm hover:bg-gray-800 disabled:opacity-50"
                                        >
                                            {processingDocId === doc.id ? 'Processing...' : 'Approve'}
                                        </button>
                                        <button
                                            onClick={() => handleRejectDocument(doc.id)}
                                            disabled={processingDocId === doc.id}
                                            className="px-3 py-2 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 disabled:opacity-50"
                                        >
                                            Reject
                                        </button>
                                    </div>
                                    <textarea
                                        placeholder="Rejection notes (required)"
                                        value={docRejectNotes[doc.id] || ''}
                                        onChange={(e) => setDocRejectNotes({ ...docRejectNotes, [doc.id]: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                                        rows={2}
                                    />
                                </div>
                            )}

                            {doc.status === 'APPROVED' && (
                                <div className="mt-3 flex items-center gap-2 text-sm text-green-700">
                                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    Approved
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

