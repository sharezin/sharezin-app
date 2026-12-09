import Fastify, { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { participantsRoutes } from './participants.js';
import { prisma } from '../lib/prisma.js';

vi.mock('../lib/prisma.js', () => ({
  prisma: {
    participant: { findUnique: vi.fn() },
  },
}));

vi.mock('../lib/auth.js', () => ({
  authenticate: vi.fn(async (request: { authUser?: unknown }) => {
    request.authUser = { id: 'user-1', name: 'Ana', email: 'ana@x.com' };
  }),
}));

const db = prisma as unknown as {
  participant: { findUnique: ReturnType<typeof vi.fn> };
};

let app: FastifyInstance;

beforeEach(async () => {
  vi.clearAllMocks();
  app = Fastify();
  await app.register(participantsRoutes, { prefix: '/api/participants' });
  await app.ready();
});

afterEach(async () => {
  await app.close();
});

describe('GET /api/participants/:id/user-id', () => {
  it('retorna 404 quando o participante não existe', async () => {
    db.participant.findUnique.mockResolvedValue(null);

    const res = await app.inject({ method: 'GET', url: '/api/participants/pp-1/user-id' });

    expect(res.statusCode).toBe(404);
  });

  it('retorna 404 quando o participante não tem usuário vinculado', async () => {
    db.participant.findUnique.mockResolvedValue({ userId: null });

    const res = await app.inject({ method: 'GET', url: '/api/participants/pp-1/user-id' });

    expect(res.statusCode).toBe(404);
  });

  it('retorna o user_id em snake_case', async () => {
    db.participant.findUnique.mockResolvedValue({ userId: 'user-2' });

    const res = await app.inject({ method: 'GET', url: '/api/participants/pp-1/user-id' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ user_id: 'user-2' });
  });
});
