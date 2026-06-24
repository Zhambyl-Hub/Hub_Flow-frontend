export type SystemRole = 'USER' | 'MENTOR' | 'ADMIN' | 'JURY';
export type CohortStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
export type CohortFormat = 'ONLINE' | 'OFFLINE' | 'HYBRID';
export type InviteStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';
export type TeamRole = 'LEAD' | 'MEMBER';
export type CohortMemberRole = 'PARTICIPANT' | 'MENTOR';
export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface StoredUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  systemRole?: SystemRole;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  systemRole: SystemRole;
  createdAt: string;
}

export interface Cohort {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
  format: CohortFormat;
  status: CohortStatus;
  registrationOpen: boolean;
  createdAt: string;
}

export interface CohortMember {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: CohortMemberRole;
  joinedAt: string;
}

export interface Team {
  id: string;
  name: string;
  ideaDescription?: string;
  problem?: string;
  targetSegment?: string;
  solution?: string;
  stage?: string;
  repoUrl?: string;
  landingUrl?: string;
  pitchUrl?: string;
  createdAt: string;
}

export interface TeamMember {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: TeamRole;
}

export interface TeamInvite {
  id: string;
  teamId: string;
  teamName: string;
  invitedUserId: string;
  invitedUserFirstName: string;
  invitedUserLastName: string;
  status: InviteStatus;
  createdAt: string;
}

export interface CohortApplication {
  id: string;
  cohortId: string;
  cohortTitle: string;
  teamId: string;
  teamName: string;
  status: ApplicationStatus;
  appliedAt: string;
  reviewedAt?: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  metadata?: Record<string, string>;
  isRead: boolean;
  sentAt: string;
  readAt?: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface UserAdminResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}
