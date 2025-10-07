'use client';

import { useState, useEffect } from 'react';
import {
  searchProviders,
  getMyCareRecipients,
  ProviderSearchFilters,
  SearchResult
} from '@/lib/api';
import Link from 'next/link';

interface CareRecipient {
  id: string;
  firstName: string;
  lastName: string;
  location?: {
    address: string;
    postcode: string;
    city: string;
    country: string;
  };
}

export default function ProvidersPage() {
  const [recipients, setRecipients] = useState<CareRecipient[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState<string>('');
  const [providers, setProviders] = useState<SearchResult[]>([]);
  const [filteredProviders, setFilteredProviders] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingRecipients, setLoadingRecipients] = useState(true);

  const [providerType, setProviderType] = useState<'all' | 'independent' | 'company'>('all');
  const [sortBy, setSortBy] = useState<'distance' | 'name'>('distance');

  useEffect(() => {
    loadRecipients();
  }, []);

  // Auto-search when recipient is selected
  useEffect(() => {
    if (selectedRecipient) {
      const recipient = recipients.find(r => r.id === selectedRecipient);
      if (recipient?.location) {
        handleSearch();
      } else {
        setProviders([]);
        setFilteredProviders([]);
      }
    }
  }, [selectedRecipient]);

  // Live filter when provider type changes or sort changes
  useEffect(() => {
    const filtered = providerType === 'all'
      ? providers
      : providers.filter(p => p.type === providerType);

    // Client-side resort if needed (results come pre-sorted from backend)
    setFilteredProviders(filtered);
  }, [providerType, providers]);

  // Re-search when sort changes
  useEffect(() => {
    if (selectedRecipient) {
      const recipient = recipients.find(r => r.id === selectedRecipient);
      if (recipient?.location) {
        handleSearch();
      }
    }
  }, [sortBy]);

  const loadRecipients = async () => {
    try {
      const response = await getMyCareRecipients();
      if (response.success && Array.isArray(response.data)) {
        setRecipients(response.data);

        // Auto-select first recipient
        if (response.data.length > 0) {
          setSelectedRecipient(response.data[0].id);
        }
      }
    } catch (error) {
      console.error('Error loading recipients:', error);
    } finally {
      setLoadingRecipients(false);
    }
  };

  const handleSearch = async () => {
    if (!selectedRecipient) return;

    setLoading(true);

    try {
      const filters: ProviderSearchFilters = {
        careRecipientId: selectedRecipient,
        sortBy: sortBy,
        sortOrder: 'asc',
        page: 1,
        limit: 100,
      };

      const response = await searchProviders(filters);
      if (response.success) {
        const results = response.data as SearchResult[];
        setProviders(results);
      }
    } catch (error) {
      console.error('Error searching providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectedRecipientData = recipients.find(r => r.id === selectedRecipient);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Find Providers</h1>
              <p className="text-sm text-gray-600 mt-1">Search for care providers in your area</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-4">
          {/* Care Recipient Selector */}
          <div className="flex-1">
            {loadingRecipients ? (
              <div className="w-full px-3 py-2 text-center text-gray-500 bg-gray-100 border border-gray-300 rounded-lg">
                Loading...
              </div>
            ) : recipients.length === 0 ? (
              <div className="text-sm text-gray-600 p-3 bg-gray-50 border border-gray-300 rounded-lg">
                No care recipients.{' '}
                <Link href="/dashboard/care-coordinator/receivers" className="text-indigo-600 hover:text-indigo-700 font-medium">
                  Add one first
                </Link>
              </div>
            ) : (
              <select
                value={selectedRecipient}
                onChange={(e) => setSelectedRecipient(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select care recipient...</option>
                {recipients.map((recipient) => (
                  <option key={recipient.id} value={recipient.id}>
                    {recipient.firstName} {recipient.lastName}
                    {recipient.location && ` - ${recipient.location.city}, ${recipient.location.postcode}`}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Provider Type Filter */}
          <div className="w-48">
            <select
              value={providerType}
              onChange={(e) => setProviderType(e.target.value as 'all' | 'independent' | 'company')}
              disabled={!selectedRecipient}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="all">All Providers</option>
              <option value="independent">Independent</option>
              <option value="company">Companies</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="w-40">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'distance' | 'name')}
              disabled={!selectedRecipient}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="distance">Distance</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>

        {/* Warning if no location */}
        {selectedRecipientData && !selectedRecipientData.location && (
          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex gap-3">
              <svg className="h-5 w-5 text-yellow-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-gray-900">Location Required</p>
                <p className="text-sm text-gray-700 mt-1">
                  {selectedRecipientData.firstName} {selectedRecipientData.lastName} needs a location to find nearby providers.
                  <Link href={`/dashboard/care-coordinator/receivers/${selectedRecipientData.id}`} className="text-indigo-600 hover:text-indigo-700 font-medium ml-1">
                    Add location
                  </Link>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex">
        {/* Results Column */}
        <div className="flex-1 px-6 py-6">
          {selectedRecipient ? (
            <>
              {/* Results Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {loading ? 'Searching...' : `${filteredProviders.length} providers found`}
                  </h2>
                  {selectedRecipientData?.location && (
                    <p className="text-sm text-gray-600 mt-1">
                      Near {selectedRecipientData.location.city}, {selectedRecipientData.location.postcode}
                    </p>
                  )}
                </div>
              </div>

              {/* Results */}
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                  <span className="ml-3 text-gray-600">Searching for providers...</span>
                </div>
              ) : filteredProviders.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <h3 className="mt-4 text-sm font-medium text-gray-900">No providers found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    No providers serve the {selectedRecipientData.location.city} area
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProviders.map((provider) => (
                    <Link
                      key={provider.id}
                      href={`/dashboard/care-coordinator/providers/${provider.type}/${provider.id}`}
                      className="block bg-white border border-gray-300 rounded-lg p-6 hover:bg-gray-50 transition"
                    >
                      <div className="flex items-start justify-between">
                        {/* Left Section - Logo and Basic Info */}
                        <div className="flex items-start gap-4 flex-1">
                          {/* Logo */}
                          <div className="flex-shrink-0">
                            {(provider.logoUrl || provider.photoURL) ? (
                              <img
                                src={provider.logoUrl || provider.photoURL || ''}
                                alt={provider.name}
                                className="h-12 w-12 rounded-lg object-cover border border-gray-300"
                                onError={(e) => {
                                  // Fallback to initials if image fails to load
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const parent = target.parentElement;
                                  if (parent) {
                                    parent.innerHTML = `
                                      <div class="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center">
                                        <span class="text-gray-600 font-semibold text-sm">
                                          ${provider.type === 'company'
                                        ? provider.name.charAt(0).toUpperCase()
                                        : provider.name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2)
                                      }
                                        </span>
                                      </div>
                                    `;
                                  }
                                }}
                              />
                            ) : (
                              <div className="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center">
                                <span className="text-gray-600 font-semibold text-sm">
                                  {provider.type === 'company'
                                    ? provider.name.charAt(0).toUpperCase()
                                    : provider.name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2)
                                  }
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Main Info */}
                          <div className="flex-1 min-w-0">
                            {/* Title and Company */}
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-semibold text-gray-900">
                                {provider.type === 'company' ? 'Care Company' : 'Independent Provider'}
                              </h3>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{provider.name}</p>

                            {/* Location and Distance */}
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span>{selectedRecipientData?.location?.city}, {selectedRecipientData?.location?.postcode}</span>
                              </div>
                              {provider.distance !== undefined && (
                                <div className="flex items-center gap-1">
                                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  <span>{provider.distance} miles away</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right Section - Actions */}
                        <div className="flex items-center gap-3">
                          {/* Save/Favorite Button */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              // TODO: Implement save/favorite functionality
                              console.log('Save provider:', provider.id);
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                          >
                            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                          </button>

                          {/* Details Button */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              // Navigate to details
                              window.location.href = `/dashboard/care-coordinator/providers/${provider.type}/${provider.id}`;
                            }}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="bg-white border border-gray-300 rounded-lg p-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <h3 className="mt-4 text-sm font-medium text-gray-900">Select a care recipient</h3>
              <p className="mt-1 text-sm text-gray-500">
                Choose a recipient above to find providers in their area
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}