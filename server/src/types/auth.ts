import { User } from '@prisma/client';
import { Request } from 'express';

export interface GitHubProfile {
  id: string;
  username: string;
  displayName: string;
  emails?: Array<{ value: string; primary?: boolean; verified?: boolean }>;
  photos?: Array<{ value: string }>;
}

export interface GitHubUser extends Omit<User, 'createdAt' | 'updatedAt'> {
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateOrganizationRequest {
  name: string;
  slug: string;
  domain?: string;
  logoUrl?: string;
}

export interface OrganizationResponse {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  logoUrl?: string;
  createdAt: Date;
  memberships?: Array<{
    id: string;
    role: string;
    status: string;
    title?: string;
  }>;
}

export interface UserWithMemberships {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  memberships: Array<{
    id: string;
    role: string;
    title?: string;
    organization: {
      id: string;
      name: string;
      slug: string;
      logoUrl?: string;
    };
  }>;
}

export interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    username: string;
    displayName?: string;
    avatarUrl?: string | null;
    isActive?: boolean;
  };
  membership?: {
    id: string;
    role: string;
    organizationId: string;
    status?: string;
  };
}