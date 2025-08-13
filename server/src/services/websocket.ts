import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface AuthenticatedSocket extends Socket {
  userId?: string;
  organizationIds?: string[];
}

export const setupWebSocket = (io: SocketIOServer) => {
  // Authentication middleware for WebSocket
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      
      // Get user and their organization memberships
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        include: {
          memberships: {
            where: { status: 'ACTIVE' },
            select: { organizationId: true },
          },
        },
      });

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user.id;
      socket.organizationIds = user.memberships.map(m => m.organizationId);
      
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.userId} connected`);

    // Join user to their organization rooms
    socket.organizationIds?.forEach(orgId => {
      socket.join(`org:${orgId}`);
    });

    // Handle joining specific conversation rooms
    socket.on('join-conversation', async (conversationId: string) => {
      try {
        // Verify user has access to this conversation
        const participant = await prisma.conversationParticipant.findFirst({
          where: {
            conversationId,
            membership: {
              userId: socket.userId,
              status: 'ACTIVE',
            },
          },
        });

        if (participant) {
          socket.join(`conversation:${conversationId}`);
          socket.emit('joined-conversation', conversationId);
        } else {
          socket.emit('error', 'Access denied to conversation');
        }
      } catch (error) {
        socket.emit('error', 'Failed to join conversation');
      }
    });

    // Handle leaving conversation rooms
    socket.on('leave-conversation', (conversationId: string) => {
      socket.leave(`conversation:${conversationId}`);
      socket.emit('left-conversation', conversationId);
    });

    // Handle typing indicators
    socket.on('typing', (data: { conversationId: string }) => {
      socket.to(`conversation:${data.conversationId}`).emit('user-typing', {
        userId: socket.userId,
        conversationId: data.conversationId,
      });
    });

    socket.on('stop-typing', (data: { conversationId: string }) => {
      socket.to(`conversation:${data.conversationId}`).emit('user-stopped-typing', {
        userId: socket.userId,
        conversationId: data.conversationId,
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`);
    });
  });

  return io;
};