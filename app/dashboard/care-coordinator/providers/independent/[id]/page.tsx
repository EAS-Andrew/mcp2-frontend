'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getProviderById, SearchResult } from '@/lib/api';
import Link from 'next/link';

export default function IndependentProviderDetailPage() {
    const params = useParams();
    const [provider, setProvider] = useState<SearchResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadProvider();
    }, [params.id]);

    const loadProvider = async () => {
        try {
            setLoading(true);
            const response = await getProviderById(params.id as string, 'independent');
            if (response.success) {
                setProvider(response.data as SearchResult);
            } else {
                setError(response.error || 'Failed to load provider');
            }
        } catch {
            setError('Failed to load provider');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error || !provider) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error || 'Provider not found'}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link
                        href="/dashboard/care-coordinator/providers"
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">{provider.name}</h2>
                        <p className="text-gray-600 mt-1">Independent Provider</p>
                    </div>
                </div>
                <button
                    onClick={() => {
                        // TODO: Implement booking
                        console.log('Book provider:', provider.id);
                    }}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition"
                >
                    Book Provider
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Contact Information */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                        <div className="space-y-3">
                            {provider.email && (
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Email</p>
                                    <a href={`mailto:${provider.email}`} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                                        {provider.email}
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column - Quick Info */}
                <div className="space-y-6">
                    {/* Provider Card */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <div className="flex flex-col items-center text-center">
                            {provider.photoURL ? (
                                <img
                                    src={provider.photoURL}
                                    alt={provider.name}
                                    className="h-24 w-24 rounded-full object-cover border border-gray-300"
                                />
                            ) : (
                                <div className="h-24 w-24 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center">
                                    <span className="text-gray-600 font-semibold text-3xl">
                                        {provider.name.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            )}
                            <h3 className="text-lg font-semibold text-gray-900 mt-4">{provider.name}</h3>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 bg-gray-100 text-gray-700">
                                Independent
                            </span>
                        </div>
                    </div>

                    {/* Quick Info Card */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Info</h3>
                        <div className="space-y-3 text-sm">
                            <div>
                                <p className="text-gray-600">Status</p>
                                <p className="font-medium text-gray-900 mt-1">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        Approved
                                    </span>
                                </p>
                            </div>
                            {provider.distance !== undefined && (
                                <div>
                                    <p className="text-gray-600">Distance</p>
                                    <p className="font-medium text-gray-900 mt-1">{provider.distance} miles away</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Actions Card */}
                    <div className="bg-white border border-gray-300 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
                        <div className="space-y-2">
                            <button
                                onClick={() => {
                                    // TODO: Implement booking
                                    console.log('Book provider:', provider.id);
                                }}
                                className="w-full text-left px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition"
                            >
                                Book Provider
                            </button>
                            <button className="w-full text-left px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-900 transition">
                                View Schedule
                            </button>
                            <button className="w-full text-left px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-900 transition">
                                Send Message
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

