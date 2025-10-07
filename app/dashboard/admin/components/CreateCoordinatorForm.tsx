'use client';

import { useState } from 'react';
import { createAreaCoordinator } from '@/lib/api';

interface CreateCoordinatorFormProps {
    onSuccess: () => void;
    onCancel: () => void;
}

export default function CreateCoordinatorForm({ onSuccess, onCancel }: CreateCoordinatorFormProps) {
    const [email, setEmail] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email.trim()) {
            setError('Email is required');
            return;
        }

        setCreating(true);
        try {
            const response = await createAreaCoordinator({
                email,
                displayName: displayName || undefined,
            });

            if (response.success) {
                setEmail('');
                setDisplayName('');
                onSuccess();
            } else {
                setError(response.error || 'Failed to create coordinator');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create coordinator');
        } finally {
            setCreating(false);
        }
    };

    return (
        <div className="bg-white border border-gray-300 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Area Coordinator</h3>

            {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                        Email Address
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="coordinator@example.com"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                        Display Name (Optional)
                    </label>
                    <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="John Doe"
                    />
                </div>
                <div className="flex gap-2">
                    <button
                        type="submit"
                        disabled={creating}
                        className="flex-1 bg-indigo-600 text-white py-2 rounded font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {creating ? 'Creating...' : 'Create Coordinator'}
                    </button>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 bg-gray-100 text-gray-700 py-2 rounded hover:bg-gray-200"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}

