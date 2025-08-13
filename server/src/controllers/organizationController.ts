import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { createError, asyncAuthHandler } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';
import { AuthenticatedRequest } from '../types/auth';

const prisma = new PrismaClient();

const createOrganization = asyncAuthHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { name, slug, domain, logoUrl } = req.body;

  if (!name || !slug) {
    throw createError('Name and slug are required', 400);
  }

  const existingOrg = await prisma.organization.findFirst({
    where: {
      OR: [
        { slug },
        ...(domain ? [{ domain }] : []),
      ],
    },
  });

  if (existingOrg) {
    throw createError('Organization with this slug or domain already exists', 409);
  }

  const organization = await prisma.organization.create({
    data: {
      name,
      slug,
      domain,
      logoUrl,
      memberships: {
        create: {
          userId: req.user.id,
          role: 'OWNER',
          status: 'ACTIVE',
        },
      },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      domain: true,
      logoUrl: true,
      createdAt: true,
      memberships: {
        where: { userId: req.user.id },
        select: {
          id: true,
          role: true,
          status: true,
        },
      },
    },
  });

  res.status(201).json({
    success: true,
    data: organization,
    message: 'Organization created successfully',
  });
});

const getUserOrganizations = asyncAuthHandler(async (req: AuthenticatedRequest, res: Response) => {
  const organizations = await prisma.organization.findMany({
    where: {
      memberships: {
        some: {
          userId: req.user.id,
          status: 'ACTIVE',
        },
      },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      domain: true,
      logoUrl: true,
      createdAt: true,
      memberships: {
        where: { userId: req.user.id },
        select: {
          id: true,
          role: true,
          status: true,
          title: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  res.json({
    success: true,
    data: organizations,
  });
});

const getOrganization = asyncAuthHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.membership) {
    throw createError('Access denied', 403);
  }

  const { organizationId } = req.params;

  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: {
      id: true,
      name: true,
      slug: true,
      domain: true,
      logoUrl: true,
      createdAt: true,
      memberships: {
        where: { status: 'ACTIVE' },
        select: {
          id: true,
          role: true,
          title: true,
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
        },
      },
    },
  });

  if (!organization) {
    throw createError('Organization not found', 404);
  }

  res.json({
    success: true,
    data: organization,
  });
});

export const organizationController = {
  createOrganization,
  getUserOrganizations,
  getOrganization,
};