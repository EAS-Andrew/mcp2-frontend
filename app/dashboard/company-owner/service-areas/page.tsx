'use client';

import { useState, useEffect } from 'react';
import {
    getCompanyServiceAreas,
    createCompanyServiceArea,
    updateServiceArea,
    deleteServiceArea,
    ServiceAreaData
} from '@/lib/api';
import FormModal from '@/components/FormModal';

export default function CompanyServiceAreasPage() {
    const [serviceAreas, setServiceAreas] = useState<ServiceAreaData[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingArea, setEditingArea] = useState<ServiceAreaData | null>(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        address: '',
        postcode: '',
        city: '',
        country: 'UK',
        radiusMiles: 15,
        name: '',
    });

    useEffect(() => {
        loadServiceAreas();
    }, []);

    const loadServiceAreas = async () => {
        try {
            setLoading(true);
            const response = await getCompanyServiceAreas();
            if (response.success && Array.isArray(response.data)) {
                setServiceAreas(response.data);
            }
        } catch {
            setError('Failed to load service areas');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await createCompanyServiceArea({
                location: {
                    address: formData.address,
                    postcode: formData.postcode,
                    city: formData.city,
                    country: formData.country,
                },
                radiusMiles: formData.radiusMiles,
                name: formData.name || undefined,
            });

            if (response.success) {
                setSuccess('Service area created successfully');
                setFormData({
                    address: '',
                    postcode: '',
                    city: '',
                    country: 'UK',
                    radiusMiles: 15,
                    name: '',
                });
                setShowCreateModal(false);
                await loadServiceAreas();
            } else {
                setError(response.error || 'Failed to create service area');
            }
        } catch {
            setError('Failed to create service area');
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingArea) return;

        setError('');
        setSuccess('');

        try {
            const response = await updateServiceArea(editingArea.id, {
                location: {
                    address: formData.address,
                    postcode: formData.postcode,
                    city: formData.city,
                    country: formData.country,
                },
                radiusMiles: formData.radiusMiles,
                name: formData.name || undefined,
            });

            if (response.success) {
                setSuccess('Service area updated successfully');
                setEditingArea(null);
                await loadServiceAreas();
            } else {
                setError(response.error || 'Failed to update service area');
            }
        } catch {
            setError('Failed to update service area');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this service area?')) return;

        try {
            const response = await deleteServiceArea(id);
            if (response.success) {
                setSuccess('Service area deleted successfully');
                await loadServiceAreas();
            } else {
                setError(response.error || 'Failed to delete service area');
            }
        } catch {
            setError('Failed to delete service area');
        }
    };

    const handleEdit = (area: ServiceAreaData) => {
        setEditingArea(area);
        setFormData({
            address: area.location.address,
            postcode: area.location.postcode,
            city: area.location.city,
            country: area.location.country,
            radiusMiles: area.radiusMiles,
            name: area.name || '',
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Company Service Areas</h2>
                    <p className="text-gray-600 mt-1">Manage the regions where your company provides care services</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                >
                    + Add Service Area
                </button>
            </div>

            {/* Messages */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                    <button onClick={() => setError('')} className="ml-4 underline">Dismiss</button>
                </div>
            )}

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    {success}
                    <button onClick={() => setSuccess('')} className="ml-4 underline">Dismiss</button>
                </div>
            )}

            {/* Service Areas List */}
            <div className="bg-white border border-gray-300 rounded-lg">
                {serviceAreas.length === 0 ? (
                    <div className="p-12 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No service areas</h3>
                        <p className="mt-1 text-sm text-gray-500">Define the regions where your company operates</p>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                        >
                            + Add Service Area
                        </button>
                    </div>
                ) : (
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {serviceAreas.map((area) => (
                                <div key={area.id} className="border border-gray-300 rounded-lg p-5">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            {area.name && (
                                                <h4 className="font-semibold text-gray-900 mb-2">{area.name}</h4>
                                            )}
                                            <div className="space-y-1 text-sm">
                                                <div className="flex items-start gap-2">
                                                    <svg className="h-4 w-4 text-indigo-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    <div>
                                                        <p className="text-gray-900">{area.location.address}</p>
                                                        <p className="text-gray-600">{area.location.city}, {area.location.postcode}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <svg className="h-4 w-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                                    </svg>
                                                    <span className="text-gray-700 font-medium">{area.radiusMiles} miles radius</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 ml-4">
                                            <button
                                                onClick={() => handleEdit(area)}
                                                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                title="Edit"
                                            >
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => handleDelete(area.id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                title="Delete"
                                            >
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            <FormModal
                isOpen={showCreateModal || editingArea !== null}
                onClose={() => {
                    setShowCreateModal(false);
                    setEditingArea(null);
                    setFormData({
                        address: '',
                        postcode: '',
                        city: '',
                        country: 'UK',
                        radiusMiles: 15,
                        name: '',
                    });
                }}
                title={editingArea ? 'Edit Service Area' : 'Add Service Area'}
                onSubmit={editingArea ? handleUpdate : handleCreate}
                submitLabel={editingArea ? 'Update' : 'Create'}
                size="lg"
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            Area Name (optional)
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="e.g., Manchester Region, Birmingham Office"
                        />
                    </div>

                    <div className="border-t pt-4">
                        <h4 className="font-medium text-gray-900 mb-3">Office/Base Location</h4>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Address
                                </label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="Office address"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Postcode
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.postcode}
                                        onChange={(e) => setFormData({ ...formData, postcode: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        placeholder="SW1A 1AA"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        City
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        placeholder="London"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            Service Radius (miles)
                        </label>
                        <input
                            type="number"
                            min="0.1"
                            max="100"
                            step="0.5"
                            value={formData.radiusMiles}
                            onChange={(e) => setFormData({ ...formData, radiusMiles: parseFloat(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Coverage area from this office location
                        </p>
                    </div>
                </div>
            </FormModal>
        </div>
    );
}

