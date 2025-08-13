import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { createError, asyncHandler, asyncAuthHandler } from '../middleware/errorHandler';
import { AuthResponse, LoginRequest, RegisterRequest } from '@slack-mini/shared/src/types';
import { generateToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../types/auth';

const prisma = new PrismaClient();


const register = asyncHandler(async (req: Request, res: Response) => {
  const { email, username, displayName, password }: RegisterRequest = req.body;

  // Check if user already exists
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { username }],
    },
  });

  if (existingUser) {
    throw createError('User with this email or username already exists', 409);
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      username,
      displayName,
      githubId: `temp_${Date.now()}`, // Temporary ID for non-GitHub users
    },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      avatarUrl: true,
    },
  });

  // Generate token
  const token = generateToken({ userId: user.id, email: user.email, username: user.username });
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const response: AuthResponse = {
    user: {
      ...user,
      avatarUrl: user.avatarUrl || undefined,
    },
    token,
    expiresAt: expiresAt.toISOString(),
  };

  res.status(201).json({
    success: true,
    data: response,
    message: 'User registered successfully',
  });
});

const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password }: LoginRequest = req.body;

  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      githubId: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    throw createError('Invalid credentials', 401);
  }

  // For GitHub OAuth users, password login is not supported
  if (user.githubId && !user.githubId.startsWith('temp_')) {
    throw createError('Please use GitHub login for this account', 401);
  }
  
  throw createError('Password login not implemented - use GitHub OAuth', 501);
});

const me = asyncAuthHandler(async (req: AuthenticatedRequest, res: Response) => {
  // Get user with organizations
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      memberships: {
        where: { status: 'ACTIVE' },
        select: {
          id: true,
          role: true,
          title: true,
          organization: {
            select: {
              id: true,
              name: true,
              slug: true,
              logoUrl: true,
            },
          },
        },
      },
    },
  });

  res.json({
    success: true,
    data: user,
  });
});

const githubCallback = asyncAuthHandler(async (req: AuthenticatedRequest, res: Response) => {
  // Generate token
  const token = generateToken({ 
    userId: req.user.id, 
    email: req.user.email, 
    username: req.user.username 
  });
  
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const response: AuthResponse = {
    user: {
      id: req.user.id,
      email: req.user.email,
      username: req.user.username,
      displayName: req.user.displayName || req.user.username,
      avatarUrl: req.user.avatarUrl || undefined,
    },
    token,
    expiresAt: expiresAt.toISOString(),
  };

  // Redirect to frontend with token
  const frontendUrl = process.env.CORS_ORIGIN || 'http://localhost:3000';
  res.redirect(`${frontendUrl}?token=${token}`);
});

const refresh = asyncHandler(async (req: Request, res: Response) => {
  // For now, just return an error - implement refresh token logic later
  throw createError('Refresh token not implemented', 501);
});

export const authController = {
  register,
  login,
  me,
  refresh,
  githubCallback,
};