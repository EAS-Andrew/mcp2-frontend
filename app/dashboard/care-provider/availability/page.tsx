'use client';

export default function AvailabilityPage() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Availability</h2>
                <p className="text-gray-600 mt-1">Manage when you&apos;re available for care assignments</p>
            </div>

            {/* Availability Editor */}
            <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
                    <h3 className="text-lg font-semibold text-gray-900">Weekly Availability</h3>
                </div>
                <div className="p-12 text-center">
                    <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="mt-4 text-lg font-medium text-gray-900">Availability Manager Coming Soon</h3>
                    <p className="mt-2 text-sm text-gray-600">
                        Set your available hours for each day of the week
                    </p>
                </div>
            </div>
        </div>
    );
}

