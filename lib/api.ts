import { auth } from '@/lib/firebase';

interface ApiResponse {
  success: boolean;
  data?: unknown;
  error?: string;
  message?: string;
}

async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse> {
  try {
    const token = await auth.currentUser?.getIdToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || `Request failed with status ${response.status}`,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unknown error occurred',
    };
  }
}

/**
 * Get current user from backend
 */
export async function getCurrentUser() {
  return apiRequest('/users/me');
}

export async function updateCurrentUser(data: {
  displayName?: string;
  photoURL?: string;
}): Promise<ApiResponse> {
  return apiRequest('/users/me', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

/**
 * Upload user profile picture to Bunny CDN
 */
export async function uploadProfilePicture(file: File): Promise<ApiResponse> {
  try {
    const token = await auth.currentUser?.getIdToken();
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name);
    formData.append('fileSize', file.size.toString());
    formData.append('mimeType', file.type);

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/profile/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Upload failed',
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error: 'Network error during upload',
    };
  }
}

/**
 * Get available roles for registration
 */
export async function getAvailableRoles(): Promise<ApiResponse> {
  return apiRequest('/auth/roles');
}

/**
 * Complete user registration (select role)
 */
export async function completeRegistration(data: { role: string; displayName?: string }) {
  return apiRequest('/auth/complete-registration', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Get pending approvals (Admin/Area Coordinator)
 */
export async function getPendingApprovals() {
  return apiRequest('/approvals/pending');
}

/**
 * Approve user (Admin/Area Coordinator)
 */
export async function approveUser(userId: string, notes?: string) {
  return apiRequest(`/approvals/${userId}/approve`, {
    method: 'POST',
    body: JSON.stringify({ notes }),
  });
}

/**
 * Reject user (Admin/Area Coordinator)
 */
export async function rejectUser(userId: string, notes: string) {
  return apiRequest(`/approvals/${userId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ notes }),
  });
}

/**
 * Get pending risk assessments (Area Coordinator)
 */
export async function getPendingRiskAssessments() {
  return apiRequest('/approvals/risk-assessments/pending');
}

/**
 * Complete risk assessment (Area Coordinator)
 */
export async function completeRiskAssessment(careRecipientId: string, notes?: string) {
  return apiRequest(`/approvals/risk-assessments/${careRecipientId}/complete`, {
    method: 'POST',
    body: JSON.stringify({ notes }),
  });
}

/**
 * Create area coordinator (Admin)
 */
export async function createAreaCoordinator(data: { email: string; displayName?: string }) {
  return apiRequest('/admin/area-coordinators', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Get area coordinators (Admin)
 */
export async function getAreaCoordinators() {
  return apiRequest('/admin/area-coordinators');
}

/**
 * Get company details and staff (Company Owner)
 */
export async function getCompanyDetails() {
  return apiRequest('/company/details');
}

/**
 * Update company details (Company Owner)
 */
export async function updateCompany(data: {
  name?: string;
  description?: string;
  logoUrl?: string;
  registrationNumber?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
}) {
  return apiRequest('/company/update', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

/**
 * Invite staff member to company (Company Owner)
 */
export async function inviteStaff(data: { email: string; message?: string }) {
  return apiRequest('/company/staff/invite', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Remove staff member (Company Owner)
 */
export async function removeStaff(staffId: string) {
  return apiRequest(`/company/staff/${staffId}`, {
    method: 'DELETE',
  });
}

/**
 * Accept company invite (Care Provider)
 */
export async function acceptCompanyInvite(inviteId: string) {
  return apiRequest('/company/invites/accept', {
    method: 'POST',
    body: JSON.stringify({ inviteId }),
  });
}

/**
 * Get my company invites (Care Provider)
 */
export async function getMyCompanyInvites() {
  return apiRequest('/company/invites');
}

/**
 * Leave company (Care Provider)
 */
export async function leaveCompany() {
  return apiRequest('/company/leave', {
    method: 'POST',
  });
}

/**
 * Request document upload URL
 */
export async function requestDocumentUploadUrl(data: {
  type: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}) {
  return apiRequest('/documents/upload-url', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Get my documents
 */
export async function getMyDocuments() {
  return apiRequest('/documents/my');
}

/**
 * Get document download URL
 */
export async function getDocumentUrl(documentId: string) {
  return apiRequest(`/documents/${documentId}/url`);
}

/**
 * Delete document
 */
export async function deleteDocument(documentId: string) {
  return apiRequest(`/documents/${documentId}`, {
    method: 'DELETE',
  });
}

/**
 * Check document requirements
 */
export async function checkDocumentRequirements() {
  return apiRequest('/documents/requirements');
}

/**
 * Approve document (Admin/Area Coordinator)
 */
export async function approveDocument(documentId: string, notes?: string) {
  return apiRequest(`/documents/${documentId}/approve`, {
    method: 'POST',
    body: JSON.stringify({ notes }),
  });
}

/**
 * Reject document (Admin/Area Coordinator)
 */
export async function rejectDocument(documentId: string, notes: string) {
  return apiRequest(`/documents/${documentId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ notes }),
  });
}

/**
 * Upload company logo to Bunny CDN
 */
export async function uploadCompanyLogo(file: File): Promise<ApiResponse> {
  try {
    const token = await auth.currentUser?.getIdToken();
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name);
    formData.append('fileSize', file.size.toString());
    formData.append('mimeType', file.type);

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/company/logo/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Upload failed',
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed',
    };
  }
}

// ===== Care Recipient API =====

export async function getMyCareRecipients(): Promise<ApiResponse> {
  return apiRequest('/care-recipients');
}

export async function getCareRecipientById(id: string): Promise<ApiResponse> {
  return apiRequest(`/care-recipients/${id}`);
}

export async function createCareRecipient(data: {
  firstName: string;
  lastName: string;
}): Promise<ApiResponse> {
  return apiRequest('/care-recipients', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateCareRecipient(
  id: string,
  data: { firstName?: string; lastName?: string }
): Promise<ApiResponse> {
  return apiRequest(`/care-recipients/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteCareRecipient(id: string): Promise<ApiResponse> {
  return apiRequest(`/care-recipients/${id}`, {
    method: 'DELETE',
  });
}

export async function inviteCareRecipientCoordinator(
  careRecipientId: string,
  data: { email: string; message?: string; relationship?: string }
): Promise<ApiResponse> {
  return apiRequest(`/care-recipients/${careRecipientId}/invite`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getCareRecipientInvites(careRecipientId: string): Promise<ApiResponse> {
  return apiRequest(`/care-recipients/${careRecipientId}/invites`);
}

export async function getMyCareRecipientInvites(): Promise<ApiResponse> {
  return apiRequest('/care-recipients/invites/me');
}

export async function acceptCareRecipientInvite(inviteId: string): Promise<ApiResponse> {
  return apiRequest('/care-recipients/invites/accept', {
    method: 'POST',
    body: JSON.stringify({ inviteId }),
  });
}

export async function rejectCareRecipientInvite(inviteId: string): Promise<ApiResponse> {
  return apiRequest('/care-recipients/invites/reject', {
    method: 'POST',
    body: JSON.stringify({ inviteId }),
  });
}

// Provider Search API functions
export interface ProviderSearchFilters {
  query?: string;
  providerType?: 'independent' | 'company' | 'all';
  careRecipientId?: string;
  sortBy?: 'name' | 'createdAt' | 'distance';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface SearchResult {
  id: string;
  type: 'independent' | 'company';
  name: string;
  email: string | null;
  description: string | null;
  logoUrl: string | null;
  photoURL: string | null;
  createdAt: string;
  lastLoginAt?: string | null;
  approval: {
    status: string;
    reviewedAt: string | null;
  } | null;
  // Company-specific fields
  address?: string | null;
  phone?: string | null;
  website?: string | null;
  registrationNumber?: string | null;
  staffCount?: number;
  // Distance from care recipient (in miles)
  distance?: number;
}

export async function searchProviders(filters: ProviderSearchFilters): Promise<ApiResponse> {
  const params = new URLSearchParams();

  if (filters.query) params.append('query', filters.query);
  if (filters.providerType) params.append('providerType', filters.providerType);
  if (filters.careRecipientId) params.append('careRecipientId', filters.careRecipientId);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.limit) params.append('limit', filters.limit.toString());

  return apiRequest(`/providers/search?${params.toString()}`);
}

export async function getProviderById(providerId: string, type: 'independent' | 'company'): Promise<ApiResponse> {
  return apiRequest(`/providers/${providerId}?type=${type}`);
}

export async function getProviderStats(): Promise<ApiResponse> {
  return apiRequest('/providers/stats');
}

// Service Area API functions
export interface ServiceAreaData {
  id: string;
  location: {
    id: string;
    address: string;
    postcode: string;
    city: string;
    country: string;
  };
  radiusMiles: number;
  name: string | null;
  active: boolean;
  createdAt: string;
}

// Care Plan API functions
export interface CarePlanData {
  careRecipientId: string;
  title: string;
}

export interface CarePlanTaskData {
  carePlanId: string;
  title: string;
  description?: string;
  frequency?: string;
  duration?: string;
}

export interface CarePlanChangeData {
  carePlanId: string;
  changeType: string;
  description: string;
}

// Care Plan API functions
export async function createCarePlan(data: CarePlanData): Promise<ApiResponse> {
  return apiRequest('/care-plans', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getCarePlansByRecipient(recipientId: string): Promise<ApiResponse> {
  return apiRequest(`/care-plans/recipient/${recipientId}`);
}

export async function getCarePlanById(id: string): Promise<ApiResponse> {
  return apiRequest(`/care-plans/${id}`);
}

export async function updateCarePlan(id: string, data: Partial<CarePlanData>): Promise<ApiResponse> {
  return apiRequest(`/care-plans/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function activateCarePlan(id: string): Promise<ApiResponse> {
  return apiRequest(`/care-plans/${id}/activate`, {
    method: 'POST',
  });
}

export async function requestCarePlanChange(data: CarePlanChangeData): Promise<ApiResponse> {
  return apiRequest('/care-plans/changes/request', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function approveCarePlanChange(changeId: string): Promise<ApiResponse> {
  return apiRequest(`/care-plans/changes/${changeId}/approve`, {
    method: 'POST',
  });
}

export async function denyCarePlanChange(changeId: string): Promise<ApiResponse> {
  return apiRequest(`/care-plans/changes/${changeId}/deny`, {
    method: 'POST',
  });
}

export async function getPendingCarePlanChanges(): Promise<ApiResponse> {
  return apiRequest('/care-plans/changes/pending');
}

// Care Plan Task API functions
export async function createCarePlanTask(data: CarePlanTaskData): Promise<ApiResponse> {
  return apiRequest('/care-plans/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateCarePlanTask(taskId: string, data: Partial<CarePlanTaskData>): Promise<ApiResponse> {
  return apiRequest(`/care-plans/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteCarePlanTask(taskId: string): Promise<ApiResponse> {
  return apiRequest(`/care-plans/tasks/${taskId}`, {
    method: 'DELETE',
  });
}

export async function createProviderServiceArea(data: {
  location: { address: string; postcode: string; city: string; country?: string };
  radiusMiles: number;
  name?: string;
}): Promise<ApiResponse> {
  return apiRequest('/service-areas/provider', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getProviderServiceAreas(): Promise<ApiResponse> {
  return apiRequest('/service-areas/provider');
}

export async function createCompanyServiceArea(data: {
  location: { address: string; postcode: string; city: string; country?: string };
  radiusMiles: number;
  name?: string;
}): Promise<ApiResponse> {
  return apiRequest('/service-areas/company', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getCompanyServiceAreas(): Promise<ApiResponse> {
  return apiRequest('/service-areas/company');
}

export async function updateServiceArea(id: string, data: {
  location?: { address: string; postcode: string; city: string; country?: string };
  radiusMiles?: number;
  name?: string;
}): Promise<ApiResponse> {
  return apiRequest(`/service-areas/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteServiceArea(id: string): Promise<ApiResponse> {
  return apiRequest(`/service-areas/${id}`, {
    method: 'DELETE',
  });
}
