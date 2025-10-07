'use client';

import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import {
    requestDocumentUploadUrl,
    getMyDocuments,
    deleteDocument,
    getDocumentUrl,
    checkDocumentRequirements,
} from '@/lib/api';

interface Document {
    id: string;
    type: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    status: string;
    uploadedAt: string;
    reviewNotes?: string;
}

interface DocumentRequirements {
    hasRequired: boolean;
    missing: string[];
    pending: string[];
}

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
    IDENTITY: 'Identity Document',
    DBS_CHECK: 'DBS Background Check',
    QUALIFICATION: 'Qualification Certificate',
    BUSINESS_REGISTRATION: 'Business Registration',
    INSURANCE: 'Insurance Certificate',
    ADDRESS_PROOF: 'Proof of Address',
};

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: string }> = {
    PENDING_REVIEW: { bg: 'bg-gray-100', text: 'text-gray-700', icon: '⏱️' },
    APPROVED: { bg: 'bg-green-100', text: 'text-green-800', icon: '✓' },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: '✗' },
};

export default function DocumentUpload() {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [requirements, setRequirements] = useState<DocumentRequirements | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadingType, setUploadingType] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadDocuments();
        loadRequirements();
    }, []);

    const loadDocuments = async () => {
        try {
            const response = await getMyDocuments();
            if (response.success && Array.isArray(response.data)) {
                setDocuments(response.data);
            }
        } catch (err) {
            console.error('Failed to load documents:', err);
        }
    };

    const loadRequirements = async () => {
        try {
            const response = await checkDocumentRequirements();
            if (response.success) {
                setRequirements(response.data);
            }
        } catch (err) {
            console.error('Failed to load requirements:', err);
        }
    };

    const handleFileSelect = async (documentType: string, file: File) => {
        setError('');
        setSuccess('');
        setUploading(true);
        setUploadingType(documentType);

        try {
            // Step 1: Request upload URL
            const urlResponse = await requestDocumentUploadUrl({
                type: documentType,
                fileName: file.name,
                fileSize: file.size,
                mimeType: file.type,
            });

            if (!urlResponse.success) {
                throw new Error(urlResponse.message || 'Failed to get upload URL');
            }

            const { uploadUrl, fileName: returnedFileName, fileSize: returnedFileSize, mimeType: returnedMimeType, documentType: returnedDocType } = urlResponse.data;

            // Step 2: Upload file to our backend (which uploads to Bunny CDN)
            const formData = new FormData();
            formData.append('file', file);
            formData.append('fileName', returnedFileName);
            formData.append('fileSize', returnedFileSize.toString());
            formData.append('mimeType', returnedMimeType);
            formData.append('documentType', returnedDocType);

            // Get the auth token from Firebase
            const token = await auth.currentUser?.getIdToken();
            if (!token) {
                throw new Error('Not authenticated');
            }

            // Ensure we use the current origin for the upload URL
            const fullUploadUrl = uploadUrl.startsWith('http') ? uploadUrl : `${window.location.origin}${uploadUrl}`;

            const uploadResponse = await fetch(fullUploadUrl, {
                method: 'POST',
                body: formData,
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!uploadResponse.ok) {
                const errorData = await uploadResponse.json().catch(() => ({}));
                throw new Error(errorData.message || 'Failed to upload file');
            }

            setSuccess('Document uploaded successfully!');
            await loadDocuments();
            await loadRequirements();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to upload document');
        } finally {
            setUploading(false);
            setUploadingType(null);
        }
    };

    const handleDelete = async (documentId: string) => {
        if (!confirm('Are you sure you want to delete this document?')) {
            return;
        }

        try {
            await deleteDocument(documentId);
            setSuccess('Document deleted');
            await loadDocuments();
            await loadRequirements();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete document');
        }
    };

    const handleView = async (documentId: string) => {
        try {
            const response = await getDocumentUrl(documentId);
            if (response.success) {
                window.open(response.data.url, '_blank');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to get document URL');
        }
    };

    const getDocumentForType = (type: string) => {
        return documents.find((doc) => doc.type === type);
    };

    const getRequiredTypes = () => {
        if (!requirements) return [];
        return [...requirements.missing, ...requirements.pending].filter((type) =>
            Object.keys(DOCUMENT_TYPE_LABELS).includes(type)
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h3 className="text-lg font-semibold text-gray-900">Required Documents</h3>
                <p className="text-sm text-gray-600 mt-1">
                    Upload the following documents for verification. All documents must be approved before your account can be activated.
                </p>
            </div>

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

            {/* Status Banner */}
            {requirements && !requirements.hasRequired && requirements.missing.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 px-4 py-3 rounded-lg">
                    <p className="text-sm font-medium text-gray-900">
                        {requirements.missing.length} document{requirements.missing.length !== 1 ? 's' : ''} required
                    </p>
                </div>
            )}

            {requirements && requirements.hasRequired && (
                <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                    <p className="text-sm text-green-700 font-medium">✓ All required documents submitted and approved</p>
                </div>
            )}

            {/* Required Documents */}
            <div className="space-y-4">
                {getRequiredTypes().map((type) => {
                    const doc = getDocumentForType(type);
                    const isUploading = uploading && uploadingType === type;
                    const statusConfig = doc ? STATUS_CONFIG[doc.status] : null;

                    return (
                        <div key={type} className="bg-white border border-gray-300 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-medium text-gray-900">{DOCUMENT_TYPE_LABELS[type]}</h4>
                                        {statusConfig && (
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                                                {statusConfig.icon} {doc.status.replace(/_/g, ' ')}
                                            </span>
                                        )}
                                    </div>

                                    {doc ? (
                                        <div className="mt-3 space-y-2">
                                            <p className="text-sm text-gray-600">
                                                <span className="font-medium">{doc.fileName}</span>
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                                            </p>
                                            {doc.reviewNotes && (
                                                <p className="text-sm text-gray-700 mt-2 p-2 bg-gray-50 rounded border border-gray-200">
                                                    <span className="font-medium">Note:</span> {doc.reviewNotes}
                                                </p>
                                            )}

                                            {/* Document Actions */}
                                            <div className="flex gap-2 mt-3">
                                                <button
                                                    onClick={() => handleView(doc.id)}
                                                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
                                                >
                                                    View
                                                </button>
                                                {doc.status === 'REJECTED' && (
                                                    <>
                                                        <label className="px-3 py-1.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-sm font-medium cursor-pointer">
                                                            Re-upload
                                                            <input
                                                                type="file"
                                                                className="hidden"
                                                                accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                                                                onChange={(e) => {
                                                                    const file = e.target.files?.[0];
                                                                    if (file) handleFileSelect(type, file);
                                                                }}
                                                                disabled={isUploading}
                                                            />
                                                        </label>
                                                        <button
                                                            onClick={() => handleDelete(doc.id)}
                                                            className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                                                        >
                                                            Delete
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-3">
                                            <label
                                                className={`inline-block px-4 py-2 rounded-lg cursor-pointer font-medium text-sm ${isUploading
                                                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                    }`}
                                            >
                                                {isUploading ? 'Uploading...' : 'Upload Document'}
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) handleFileSelect(type, file);
                                                    }}
                                                    disabled={isUploading}
                                                />
                                            </label>
                                            <p className="text-xs text-gray-500 mt-2">
                                                Accepted: PDF, JPG, PNG, WEBP, DOC, DOCX (Max 10MB)
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Additional Documents (if any) */}
            {documents.length > getRequiredTypes().length && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Documents</h3>
                    <div className="space-y-3">
                        {documents
                            .filter((doc) => !getRequiredTypes().includes(doc.type))
                            .map((doc) => {
                                const statusConfig = STATUS_CONFIG[doc.status];
                                return (
                                    <div key={doc.id} className="bg-white border border-gray-300 rounded-lg p-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-medium text-gray-900">{DOCUMENT_TYPE_LABELS[doc.type] || doc.type}</h4>
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                                                        {statusConfig.icon} {doc.status.replace(/_/g, ' ')}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 mt-1">{doc.fileName}</p>
                                                <p className="text-xs text-gray-500">
                                                    Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleView(doc.id)}
                                                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
                                                >
                                                    View
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(doc.id)}
                                                    className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                </div>
            )}
        </div>
    );
}
