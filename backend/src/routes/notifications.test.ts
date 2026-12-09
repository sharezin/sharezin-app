import Fastify, { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { notificationsRoutes } from './notifications.js';
import { prisma } from '../lib/prisma.js';

vi.mock('../lib/prisma.js', () => ({
  prisma: {
    notification: {
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

vi.mock('../lib/auth.js', () => ({
  authenticate: vi.fn(async (request: { authUser?: { id: string; email: string } }) => {
    request.authUser = { id: 'user-1', email: 'ana@x.com' };
  }),
}));

const db = prisma.notification as unknown as {
  findMany: ReturnType<typeof vi.fn>;
  count: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  updateMany: ReturnType<typeof vi.fn>;
  deleteMany: ReturnType<typeof vi.fn>;
};

let app: FastifyInstance;

beforeEach(async () => {
  vi.clearAllMocks();
  app = Fastify();
  await app.register(notificationsRoutes, { prefix: '/notifications' });
  await app.ready();
});

afterEach(async () => {
  await app.close();
});

describe('GET /notifications', () => {
  it('retorna notificações paginadas em snake_case', async () => {
    db.findMany.mockResolvedValue([
      {
        id: 'n-1',
        userId: 'user-1',
        type: 'item_added',
        title: 'Novo item',
        message: 'Pizza adicionada',
        receiptId: 'r-1',
        relatedUserId: null,
        isRead: false,
        createdAt: null,
        updatedAt: null,
      },
    ]);
    db.count.mockResolvedValue(1);

    const res = await app.inject({ method: 'GET', url: '/notifications?unread_only=true&page=1' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      notifications: [
        {
          id: 'n-1',
          user_id: 'user-1',
          type: 'item_added',
          title: 'Novo item',
          message: 'Pizza adicionada',
          receipt_id: 'r-1',
          related_user_id: null,
          is_read: false,
          created_at: null,
          updated_at: null,
        },
      ],
      pagination: {
        page: 1,
        limit: 25,
        total: 1,
        total_pages: 1,
        has_more: false,
      },
    });
    expect(db.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'user-1', isRead: false } }),
    );
  });
});

describe('POST /notifications', () => {
  it('cria notificação e retorna 201', async () => {
    db.create.mockResolvedValue({});

    const res = await app.inject({
      method: 'POST',
      url: '/notifications',
      payload: { user_id: 'user-2', type: 'item_added', title: 'Oi', message: 'Msg' },
    });

    expect(res.statusCode).toBe(201);
    expect(db.create).toHaveBeenCalled();
  });

  it('retorna 400 quando faltam campos obrigatórios', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/notifications',
      payload: { title: 'Oi' },
    });

    expect(res.statusCode).toBe(400);
    expect(db.create).not.toHaveBeenCalled();
  });
});

describe('PUT /notifications e /:id e DELETE /:id', () => {
  it('marca todas como lidas com mark_all_as_read', async () => {
    db.updateMany.mockResolvedValue({ count: 3 });

    const res = await app.inject({
      method: 'PUT',
      url: '/notifications',
      payload: { mark_all_as_read: true },
    });

    expect(res.statusCode).toBe(200);
    expect(db.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'user-1', isRead: false } }),
    );
  });

  it('retorna 404 ao marcar notificação inexistente como lida', async () => {
    db.updateMany.mockResolvedValue({ count: 0 });

    const res = await app.inject({ method: 'PUT', url: '/notifications/nao-existe' });

    expect(res.statusCode).toBe(404);
  });

  it('deleta notificação do usuário e retorna 200', async () => {
    db.deleteMany.mockResolvedValue({ count: 1 });

    const res = await app.inject({ method: 'DELETE', url: '/notifications/n-1' });

    expect(res.statusCode).toBe(200);
    expect(db.deleteMany).toHaveBeenCalledWith({ where: { id: 'n-1', userId: 'user-1' } });
  });
});
