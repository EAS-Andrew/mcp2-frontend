'use client';

export default function EarningsPage() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Earnings</h2>
                <p className="text-gray-600 mt-1">Track your earnings and payment history</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-gray-300 rounded-lg p-6">
                    <div className="text-sm font-medium text-gray-600">This Month</div>
                    <div className="mt-2 text-3xl font-bold text-gray-900">£0.00</div>
                    <p className="text-xs text-gray-500 mt-1">0 hours worked</p>
                </div>
                <div className="bg-white border border-gray-300 rounded-lg p-6">
                    <div className="text-sm font-medium text-gray-600">Pending</div>
                    <div className="mt-2 text-3xl font-bold text-gray-900">£0.00</div>
                    <p className="text-xs text-gray-500 mt-1">Awaiting payment</p>
                </div>
                <div className="bg-white border border-gray-300 rounded-lg p-6">
                    <div className="text-sm font-medium text-gray-600">Total Earned</div>
                    <div className="mt-2 text-3xl font-bold text-gray-900">£0.00</div>
                    <p className="text-xs text-gray-500 mt-1">All time</p>
                </div>
            </div>

            {/* Payment History */}
            <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
                    <h3 className="text-lg font-semibold text-gray-900">Payment History</h3>
                </div>
                <div className="p-12 text-center">
                    <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="mt-2 text-sm text-gray-600">No payment history yet</p>
                </div>
            </div>
        </div>
    );
}

