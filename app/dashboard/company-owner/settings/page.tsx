'use client';

import { useState, useEffect, useCallback } from 'react';
import { useBackendUser } from '@/hooks/useBackendUser';
import { getCompanyDetails } from '@/lib/api';
import Image from 'next/image';

interface Company {
    id: string;
    name: string;
    description: string | null;
    logoUrl: string | null;
    registrationNumber: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    website: string | null;
}

export default function CompanySettingsPage() {
    const { backendUser, refetch } = useBackendUser();
    const [company, setCompany] = useState<Company | null>(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        registrationNumber: '',
        phone: '',
        email: '',
        website: '',
        address: '',
    });

    const loadCompanyData = useCallback(async () => {
        setLoading(true);
        try {
            const response = await getCompanyDetails();
            if (response.success && response.data) {
                const data = response.data as { company: Company };
                setCompany(data.company);
                // Initialize form data with company data
                setFormData({
                    name: data.company.name || '',
                    description: data.company.description || '',
                    registrationNumber: data.company.registrationNumber || '',
                    phone: data.company.phone || '',
                    email: data.company.email || '',
                    website: data.company.website || '',
                    address: data.company.address || '',
                });
            }
        } catch {
            setError('Failed to load company data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (backendUser) {
            loadCompanyData();
        }
    }, [backendUser, loadCompanyData]);

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
            setError('Please upload a JPG, PNG, or WEBP image');
            return;
        }

        // Validate file size (2MB max for logo)
        if (file.size > 2 * 1024 * 1024) {
            setError('Logo must be less than 2MB');
            return;
        }

        setUploading(true);
        setError('');
        setSuccess('');

        try {
            const { uploadCompanyLogo } = await import('@/lib/api');
            const response = await uploadCompanyLogo(file);

            if (response.success) {
                setSuccess('Logo uploaded successfully!');
                await loadCompanyData();
                await refetch(); // Refresh user data to show new logo in sidebar
            } else {
                setError(response.error || 'Failed to upload logo');
            }
        } catch {
            setError('Failed to upload logo');
        } finally {
            setUploading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const { updateCompany } = await import('@/lib/api');
            const response = await updateCompany({
                name: formData.name,
                description: formData.description || undefined,
                registrationNumber: formData.registrationNumber || undefined,
                phone: formData.phone || undefined,
                email: formData.email || undefined,
                website: formData.website || undefined,
                address: formData.address || undefined,
            });

            if (response.success) {
                setSuccess('Company information updated successfully!');
                await loadCompanyData();
                await refetch(); // Refresh user data to show updated company info
            } else {
                setError(response.error || 'Failed to update company information');
            }
        } catch {
            setError('Failed to update company information');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-3 text-sm text-gray-600">Loading...</p>
            </div>
        );
    }

    if (!company) {
        return (
            <div className="p-12 text-center">
                <p className="text-gray-600">Company not found</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Company Settings</h2>
                <p className="text-gray-600 mt-1">Manage your company profile and information</p>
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

            {/* Company Logo */}
            <div className="bg-white border border-gray-300 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Logo</h3>
                <div className="flex items-center gap-6">
                    {company.logoUrl ? (
                        <div className="h-24 w-24 rounded-lg border-2 border-gray-200 overflow-hidden flex-shrink-0 relative">
                            <Image src={company.logoUrl} alt={company.name} fill className="object-cover" />
                        </div>
                    ) : (
                        <div className="h-24 w-24 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center">
                            <span className="text-3xl text-gray-400">{company.name.charAt(0).toUpperCase()}</span>
                        </div>
                    )}
                    <div className="flex-1">
                        <p className="text-sm text-gray-700 mb-3">
                            Upload a logo for your company. This will be displayed across the platform.
                        </p>
                        <label className={`inline-block px-4 py-2 rounded-lg font-medium ${uploading
                            ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                            }`}>
                            {uploading ? 'Uploading...' : company.logoUrl ? 'Change Logo' : 'Upload Logo'}
                            <input
                                type="file"
                                className="hidden"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                onChange={handleLogoUpload}
                                disabled={uploading}
                            />
                        </label>
                        <p className="text-xs text-gray-500 mt-2">JPG, PNG, or WEBP. Max 2MB.</p>
                    </div>
                </div>
            </div>

            {/* Company Information */}
            <form onSubmit={handleSubmit}>
                <div className="bg-white border border-gray-300 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Information</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-1">
                                Company Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-1">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="Brief description of your company..."
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    Registration Number
                                </label>
                                <input
                                    type="text"
                                    name="registrationNumber"
                                    value={formData.registrationNumber}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-1">
                                Website
                            </label>
                            <input
                                type="url"
                                name="website"
                                value={formData.website}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="https://..."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-1">
                                Address
                            </label>
                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleInputChange}
                                rows={2}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end mt-6">
                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}
