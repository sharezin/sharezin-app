import { prisma } from '../lib/prisma.js';

export interface CreateNotificationParams {
  userId: string;
  type: string;
  title: string;
  message: string;
  receiptId?: string | null;
  relatedUserId?: string | null;
}

export async function createNotification(params: CreateNotificationParams): Promise<void> {
  await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      title: params.title,
      message: params.message,
      receiptId: params.receiptId ?? null,
      relatedUserId: params.relatedUserId ?? null,
      isRead: false,
    },
  });
}
