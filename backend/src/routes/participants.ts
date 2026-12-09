import type { FastifyPluginAsync } from 'fastify';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../lib/auth.js';

export const participantsRoutes: FastifyPluginAsync = async (app) => {
  app.get<{ Params: { id: string } }>('/:id/user-id', { preHandler: authenticate }, async (request, reply) => {
    const participant = await prisma.participant.findUnique({
      where: { id: request.params.id },
      select: { userId: true },
    });
    if (!participant?.userId) {
      return reply.status(404).send({ error: 'Not Found', message: 'Participante não encontrado' });
    }
    return { user_id: participant.userId };
  });
};
