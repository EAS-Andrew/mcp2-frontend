'use client';

import { useState, useEffect } from 'react';
import { getCurrentUser, updateCurrentUser, uploadProfilePicture } from '@/lib/api';
import Modal from '@/components/Modal';

interface User {
    id: string;
    email: string;
    displayName: string;
    photoURL: string | null;
    role: string;
}

export default function ProfilePage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [formData, setFormData] = useState({
        displayName: '',
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const response = await getCurrentUser();
            if (response.success) {
                setUser(response.data);
                setFormData({
                    displayName: response.data.displayName || '',
                });
            }
        } catch (error) {
            console.error('Error loading user:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!user) return;

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const response = await updateCurrentUser(formData);
            if (response.success) {
                setUser(response.data);
                setShowEditModal(false);
                setSuccess('Profile updated successfully!');
            } else {
                setError(response.error || 'Failed to update profile');
            }
        } catch (error) {
            setError('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
            setError('Please upload a JPG, PNG, or WEBP image');
            return;
        }

        // Validate file size (2MB max)
        if (file.size > 2 * 1024 * 1024) {
            setError('Profile picture must be less than 2MB');
            return;
        }

        setUploading(true);
        setError('');
        setSuccess('');

        try {
            const response = await uploadProfilePicture(file);

            if (response.success) {
                setSuccess('Profile picture uploaded successfully!');
                await loadUser(); // Refresh user data
            } else {
                setError(response.error || 'Failed to upload profile picture');
            }
        } catch {
            setError('Failed to upload profile picture');
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                Failed to load profile
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
                <p className="text-gray-600 mt-1">Manage your account settings</p>
            </div>

            {/* Success/Error Messages */}
            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                    {success}
                </div>
            )}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Profile Card */}
            <div className="bg-white border border-gray-300 rounded-lg p-6">
                <div className="flex items-start gap-6">
                    {/* Avatar */}
                    <div className="flex-shrink-0">
                        {user.photoURL ? (
                            <img
                                src={user.photoURL}
                                alt={user.displayName}
                                className="h-24 w-24 rounded-full object-cover border border-gray-300"
                                onError={(e) => {
                                    // Fallback to initials if image fails to load
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                    const parent = target.parentElement;
                                    if (parent) {
                                        parent.innerHTML = `
                      <div class="h-24 w-24 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center">
                        <span class="text-gray-600 font-semibold text-2xl">
                          ${user.displayName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    `;
                                    }
                                }}
                            />
                        ) : (
                            <div className="h-24 w-24 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center">
                                <span className="text-gray-600 font-semibold text-2xl">
                                    {user.displayName.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-900">{user.displayName}</h3>
                        <p className="text-gray-600 mt-1">{user.email}</p>
                        <p className="text-sm text-gray-500 mt-2 capitalize">
                            {user.role.replace('_', ' ').toLowerCase()}
                        </p>
                    </div>

                    {/* Upload Button */}
                    <div className="flex flex-col gap-2">
                        <label className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition cursor-pointer text-center">
                            {uploading ? 'Uploading...' : 'Upload Photo'}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleProfilePictureUpload}
                                className="hidden"
                                disabled={uploading}
                            />
                        </label>
                        <button
                            onClick={() => setShowEditModal(true)}
                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition"
                        >
                            Edit Profile
                        </button>
                    </div>
                </div>
            </div>

            {/* Account Information */}
            <div className="bg-white border border-gray-300 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
                        <p className="text-sm text-gray-900">{user.email}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Role</label>
                        <p className="text-sm text-gray-900 capitalize">
                            {user.role.replace('_', ' ').toLowerCase()}
                        </p>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            <Modal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                title="Edit Profile"
                size="md"
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Display Name
                        </label>
                        <input
                            type="text"
                            value={formData.displayName}
                            onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Enter your display name"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            onClick={() => setShowEditModal(false)}
                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}