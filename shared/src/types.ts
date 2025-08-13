export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  logoUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Membership {
  id: string;
  userId: string;
  organizationId: string;
  role: MembershipRole;
  displayName?: string;
  title?: string;
  timezone?: string;
  status: MembershipStatus;
  joinedAt: Date;
  updatedAt: Date;
  user?: User;
  organization?: Organization;
}

export enum MembershipRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
  GUEST = 'GUEST'
}

export enum MembershipStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING = 'PENDING'
}

export interface Conversation {
  id: string;
  organizationId: string;
  name?: string;
  description?: string;
  type: ConversationType;
  isPrivate: boolean;
  isArchived: boolean;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  organization?: Organization;
  createdBy?: Membership;
  participants?: ConversationParticipant[];
  messages?: Message[];
  lastMessage?: Message;
  unreadCount?: number;
}

export enum ConversationType {
  CHANNEL = 'CHANNEL',
  DIRECT_MESSAGE = 'DIRECT_MESSAGE',
  GROUP_MESSAGE = 'GROUP_MESSAGE'
}

export interface ConversationParticipant {
  id: string;
  conversationId: string;
  membershipId: string;
  joinedAt: Date;
  lastReadAt?: Date;
  conversation?: Conversation;
  membership?: Membership;
}

export interface Message {
  id: string;
  conversationId: string;
  senderMembershipId: string;
  content: string;
  messageType: MessageType;
  threadId?: string;
  editedAt?: Date;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  conversation?: Conversation;
  sender?: Membership;
  parentMessage?: Message;
  replies?: Message[];
  reactions?: Reaction[];
}

export enum MessageType {
  TEXT = 'TEXT',
  FILE = 'FILE',
  IMAGE = 'IMAGE',
  SYSTEM = 'SYSTEM'
}

export interface Reaction {
  id: string;
  messageId: string;
  membershipId: string;
  emoji: string;
  createdAt: Date;
  message?: Message;
  membership?: Membership;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Authentication Types
export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  displayName: string;
  password: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
  expiresAt: string;
}

// WebSocket Event Types
export interface WebSocketEvent<T = any> {
  type: WebSocketEventType;
  data: T;
  conversationId?: string;
  organizationId?: string;
}

export enum WebSocketEventType {
  MESSAGE_CREATED = 'MESSAGE_CREATED',
  MESSAGE_UPDATED = 'MESSAGE_UPDATED',
  MESSAGE_DELETED = 'MESSAGE_DELETED',
  REACTION_ADDED = 'REACTION_ADDED',
  REACTION_REMOVED = 'REACTION_REMOVED',
  USER_TYPING = 'USER_TYPING',
  USER_STOPPED_TYPING = 'USER_STOPPED_TYPING',
  USER_JOINED_CONVERSATION = 'USER_JOINED_CONVERSATION',
  USER_LEFT_CONVERSATION = 'USER_LEFT_CONVERSATION'
}

// Form validation types
export interface ValidationError {
  field: string;
  message: string;
}

// Pagination types
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}