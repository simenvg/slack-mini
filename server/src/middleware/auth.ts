import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient, User } from '@prisma/client';
import { createError } from './errorHandler';
import { AuthenticatedRequest } from '../types/auth';

const prisma = new PrismaClient();

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw createError('Access token required', 401);
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        username: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      throw createError('User not found or inactive', 401);
    }

    (req as AuthenticatedRequest).user = user;
    next();
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return next(createError('Invalid token', 401));
    }
    if (error.name === 'TokenExpiredError') {
      return next(createError('Token expired', 401));
    }
    next(error);
  }
};

export const requireOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) {
      throw createError('Authentication required', 401);
    }

    const organizationId = req.params.organizationId || req.body.organizationId;
    if (!organizationId) {
      throw createError('Organization ID required', 400);
    }

    const membership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: authReq.user.id,
          organizationId: organizationId,
        },
      },
      select: {
        id: true,
        role: true,
        organizationId: true,
        status: true,
      },
    });

    if (!membership || membership.status !== 'ACTIVE') {
      throw createError('Access denied to this organization', 403);
    }

    authReq.membership = membership;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.membership) {
      return next(createError('Organization membership required', 403));
    }

    if (!allowedRoles.includes(authReq.membership.role)) {
      return next(createError('Insufficient permissions', 403));
    }

    next();
  };
};