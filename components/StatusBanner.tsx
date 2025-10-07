import { BackendUser, ApprovalStatus, UserRole, ROLES_REQUIRING_APPROVAL } from '@/lib/types';

interface StatusBannerProps {
    user: BackendUser;
}

export default function StatusBanner({ user }: StatusBannerProps) {
    // Approval status banner (for roles requiring approval)
    if (ROLES_REQUIRING_APPROVAL.includes(user.role)) {
        if (user.approvalStatus === ApprovalStatus.PENDING) {
            return (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <div className="flex gap-3">
                        <svg className="h-5 w-5 text-yellow-600 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <div>
                            <p className="text-sm font-medium text-gray-900">Account Pending Approval</p>
                            <p className="text-sm text-gray-700 mt-1">
                                Your account is awaiting approval from an {user.role === UserRole.CARE_COMPANY_OWNER ? 'administrator' : 'administrator or area coordinator'}. You will receive an email when your account is approved.
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        if (user.approvalStatus === ApprovalStatus.REJECTED) {
            return (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <div className="flex gap-3">
                        <svg className="h-5 w-5 text-red-600 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <div>
                            <p className="text-sm font-medium text-gray-900">Account Rejected</p>
                            {user.approvalNotes && (
                                <p className="text-sm text-gray-700 mt-1">Reason: {user.approvalNotes}</p>
                            )}
                        </div>
                    </div>
                </div>
            );
        }
    }

    // Risk assessment banner (for Care Coordinators)
    if (user.role === UserRole.CARE_COORDINATOR && !user.riskAssessmentCompleted) {
        return (
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6">
                <div className="flex gap-3">
                    <svg className="h-5 w-5 text-indigo-600 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <div>
                        <p className="text-sm font-medium text-gray-900">Risk Assessment Required</p>
                        <p className="text-sm text-gray-700 mt-1">
                            Before you can schedule care, you need to complete a risk assessment with an area coordinator. Please contact support to arrange this.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return null;
}

