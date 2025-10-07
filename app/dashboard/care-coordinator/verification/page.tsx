'use client';

import { useBackendUser } from '@/hooks/useBackendUser';
import StatusBanner from '@/components/StatusBanner';

export default function CoordinatorVerificationPage() {
    const { backendUser } = useBackendUser();

    if (!backendUser) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Risk Assessment Required</h2>
                <p className="text-gray-600 mt-1">Complete assessment to access scheduling features</p>
            </div>

            <StatusBanner user={backendUser} />

            {/* Info Box */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
                <div className="flex items-start gap-3">
                    <svg className="h-6 w-6 text-indigo-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Risk Assessment Process</h3>
                        <p className="mt-2 text-sm text-gray-700">
                            As a Care Coordinator, you need to complete a risk assessment with an Area Coordinator
                            before you can schedule care sessions. This ensures compliance with care standards and regulations.
                        </p>
                        <ul className="mt-4 space-y-2 text-sm text-gray-700">
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">1.</span>
                                <span>Contact an Area Coordinator to arrange your assessment</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">2.</span>
                                <span>Complete the assessment (typically 30-60 minutes)</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-600 font-bold">3.</span>
                                <span>Once approved, full access to care coordination features</span>
                            </li>
                        </ul>
                        <div className="mt-6">
                            <a
                                href="mailto:support@careplatform.com"
                                className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 font-medium text-sm"
                            >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                Contact Support
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}



