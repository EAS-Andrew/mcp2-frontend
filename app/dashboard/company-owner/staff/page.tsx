'use client';

import { useState, useEffect, useCallback } from 'react';
import { useBackendUser } from '@/hooks/useBackendUser';
import { getCompanyDetails, inviteStaff, removeStaff } from '@/lib/api';
import FormModal from '@/components/FormModal';

interface CompanyStaff {
  id: string;
  email: string;
  displayName: string | null;
  approvalStatus: string | null;
  lastLoginAt: string | null;
}

interface CompanyInvite {
  id: string;
  email: string;
  status: string;
  createdAt: string;
  expiresAt: string;
}

export default function StaffPage() {
  const { backendUser } = useBackendUser();
  const [staff, setStaff] = useState<CompanyStaff[]>([]);
  const [invites, setInvites] = useState<CompanyInvite[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCompanyData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getCompanyDetails();
      if (response.success && response.data) {
        const data = response.data as { staff: CompanyStaff[]; invites: CompanyInvite[] };
        setStaff(data.staff);
        setInvites(data.invites);
      }
    } catch {
      setError('Failed to load staff data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (backendUser) {
      loadCompanyData();
    }
  }, [backendUser, loadCompanyData]);

  const handleInviteStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await inviteStaff({
        email: inviteEmail,
        message: inviteMessage || undefined,
      });

      if (response.success) {
        setSuccess('Invite sent successfully!');
        setInviteEmail('');
        setInviteMessage('');
        setShowInviteForm(false);
        await loadCompanyData();
      } else {
        setError(response.error || 'Failed to send invite');
      }
    } catch {
      setError('Failed to send invite');
    }
  };

  const handleRemoveStaff = async (staffId: string) => {
    if (!confirm('Are you sure you want to remove this staff member?')) return;

    setError('');
    setSuccess('');

    try {
      const response = await removeStaff(staffId);
      if (response.success) {
        setSuccess('Staff member removed successfully');
        await loadCompanyData();
      } else {
        setError(response.error || 'Failed to remove staff member');
      }
    } catch {
      setError('Failed to remove staff member');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Staff Management</h2>
          <p className="text-gray-600 mt-1">Invite and manage your care provider team</p>
        </div>
        <button
          onClick={() => setShowInviteForm(true)}
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 font-medium"
        >
          + Invite Staff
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

      {/* Invite Modal */}
      <FormModal
        isOpen={showInviteForm}
        onClose={() => {
          setShowInviteForm(false);
          setInviteEmail('');
          setInviteMessage('');
        }}
        title="Invite New Staff Member"
        onSubmit={handleInviteStaff}
        submitLabel="Send Invitation"
      >
        <div>
          <label htmlFor="inviteEmail" className="block text-sm font-medium text-gray-900 mb-1">
            Email Address
          </label>
          <input
            id="inviteEmail"
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="staff@example.com"
          />
        </div>
        <div>
          <label htmlFor="inviteMessage" className="block text-sm font-medium text-gray-900 mb-1">
            Message (Optional)
          </label>
          <textarea
            id="inviteMessage"
            value={inviteMessage}
            onChange={(e) => setInviteMessage(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Welcome to our team..."
          />
        </div>
      </FormModal>

      {/* Active Staff */}
      <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
          <h3 className="text-lg font-semibold text-gray-900">
            Active Staff ({staff.length})
          </h3>
        </div>
        <div>
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-3 text-sm text-gray-600">Loading...</p>
            </div>
          ) : staff.length === 0 ? (
            <div className="p-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <p className="mt-2 text-sm text-gray-600">No staff members yet</p>
              <button
                onClick={() => setShowInviteForm(true)}
                className="mt-4 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Invite your first team member
              </button>
            </div>
          ) : (
            staff.map((member) => (
              <div
                key={member.id}
                className="p-6 border-b border-gray-200 last:border-b-0 hover:bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                      <span className="text-indigo-700 font-semibold">
                        {((member.displayName || member.email || 'U')[0] || 'U').toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {member.displayName || member.email}
                      </p>
                      <p className="text-sm text-gray-600">{member.email}</p>
                      {member.lastLoginAt && (
                        <p className="text-xs text-gray-500 mt-1">
                          Last login: {new Date(member.lastLoginAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveStaff(member.id)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pending Invites */}
      {invites.length > 0 && (
        <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
            <h3 className="text-lg font-semibold text-gray-900">
              Pending Invites ({invites.length})
            </h3>
          </div>
          <div className="divide-y divide-gray-200">
            {invites.map((invite) => (
              <div key={invite.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{invite.email}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Sent {new Date(invite.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Expires: {new Date(invite.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Pending
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
