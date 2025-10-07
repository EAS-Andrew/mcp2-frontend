'use client';

import { useState, useEffect } from 'react';
import { getAreaCoordinators } from '@/lib/api';
import CreateCoordinatorForm from '../components/CreateCoordinatorForm';

interface Coordinator {
    id: string;
    email: string;
    displayName: string | null;
    createdAt: string;
    lastLoginAt: string | null;
}

export default function CoordinatorsPage() {
    const [coordinators, setCoordinators] = useState<Coordinator[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadCoordinators();
    }, []);

    const loadCoordinators = async () => {
        try {
            setLoading(true);
            const response = await getAreaCoordinators();
            if (response.success && Array.isArray(response.data)) {
                setCoordinators(response.data);
            }
        } catch (err) {
            console.error('Failed to load coordinators:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCoordinatorCreated = () => {
        setSuccess('Area Coordinator created successfully!');
        setShowCreateForm(false);
        loadCoordinators();
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Area Coordinators</h2>
                    <p className="text-gray-600 mt-1">Manage area coordinators</p>
                </div>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium"
                >
                    {showCreateForm ? 'Cancel' : '+ New Coordinator'}
                </button>
            </div>

            {/* Messages */}
            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    {success}
                    <button onClick={() => setSuccess('')} className="ml-4 underline">Dismiss</button>
                </div>
            )}

            {/* Create Form */}
            {showCreateForm && (
                <CreateCoordinatorForm
                    onSuccess={handleCoordinatorCreated}
                    onCancel={() => setShowCreateForm(false)}
                />
            )}

            {/* Coordinators List */}
            <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
                    <h3 className="text-lg font-semibold text-gray-900">
                        Active Coordinators ({coordinators.length})
                    </h3>
                </div>

                <div>
                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto"></div>
                            <p className="mt-3 text-sm text-gray-600">Loading...</p>
                        </div>
                    ) : coordinators.length === 0 ? (
                        <div className="p-12 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                            <p className="mt-2 text-sm text-gray-600">No area coordinators yet</p>
                            <button
                                onClick={() => setShowCreateForm(true)}
                                className="mt-4 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                            >
                                Create your first coordinator
                            </button>
                        </div>
                    ) : (
                        coordinators.map((coordinator) => (
                            <div key={coordinator.id} className="p-6 border-b border-gray-200 last:border-b-0 hover:bg-gray-50">
                                <div className="flex items-center gap-3">
                                    <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center">
                                        <span className="text-indigo-700 font-semibold text-lg">
                                            {((coordinator.displayName || coordinator.email || 'U')[0] || 'U').toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-medium text-gray-900">
                                            {coordinator.displayName || coordinator.email}
                                        </h4>
                                        <p className="text-sm text-gray-600">{coordinator.email}</p>
                                        <div className="flex items-center gap-3 mt-1">
                                            <span className="text-xs text-gray-500">
                                                Created {new Date(coordinator.createdAt).toLocaleDateString()}
                                            </span>
                                            {coordinator.lastLoginAt && (
                                                <span className="text-xs text-gray-500">
                                                    Last login: {new Date(coordinator.lastLoginAt).toLocaleDateString()}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

