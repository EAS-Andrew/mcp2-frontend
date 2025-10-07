// Backend user types
export enum UserRole {
  ADMIN = 'ADMIN',
  AREA_COORDINATOR = 'AREA_COORDINATOR',
  CARE_COORDINATOR = 'CARE_COORDINATOR',
  CARE_PROVIDER = 'CARE_PROVIDER',
  CARE_COMPANY_OWNER = 'CARE_COMPANY_OWNER',
}

export enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface BackendUser {
  id: string;
  firebaseUid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  emailVerified: boolean;
  disabled: boolean;

  // Approval workflow
  approvalStatus: ApprovalStatus | null;
  approvalNotes: string | null;
  approvedBy: string | null;
  approvedAt: string | null;

  // Risk assessment
  riskAssessmentCompleted: boolean;
  riskAssessmentDate: string | null;
  riskAssessmentBy: string | null;

  // Company
  companyId: string | null;

  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Administrator',
  [UserRole.AREA_COORDINATOR]: 'Area Coordinator',
  [UserRole.CARE_COORDINATOR]: 'Care Coordinator',
  [UserRole.CARE_PROVIDER]: 'Care Provider',
  [UserRole.CARE_COMPANY_OWNER]: 'Care Company Owner',
};

export const ROLES_REQUIRING_APPROVAL = [
  UserRole.CARE_PROVIDER,
  UserRole.CARE_COMPANY_OWNER,
];

