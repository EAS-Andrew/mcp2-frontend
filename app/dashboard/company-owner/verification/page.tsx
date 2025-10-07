'use client';

import { useBackendUser } from '@/hooks/useBackendUser';
import StatusBanner from '@/components/StatusBanner';
import DocumentUpload from '@/components/DocumentUpload';

export default function CompanyVerificationPage() {
    const { backendUser } = useBackendUser();

    if (!backendUser) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Company Verification</h2>
                <p className="text-gray-600 mt-1">Verify your company to manage staff</p>
            </div>

            <StatusBanner user={backendUser} />

            {/* Document Upload */}
            <div className="bg-white rounded-lg border border-gray-300 p-6">
                <DocumentUpload />
            </div>

            {/* Info Box */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
                <div className="flex items-start gap-3">
                    <svg className="h-6 w-6 text-indigo-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Company Approval Process</h3>
                        <ul className="mt-3 space-y-2 text-sm text-gray-700">
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">1.</span>
                                <span>Upload required business documents and insurance</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">2.</span>
                                <span>Admin reviews your company registration (1-2 business days)</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">3.</span>
                                <span>Your company profile is automatically created upon approval</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">4.</span>
                                <span>Invite and manage care provider staff</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}



