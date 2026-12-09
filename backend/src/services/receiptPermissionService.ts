import { prisma } from '../lib/prisma.js';

export interface ReceiptPermission {
  hasAccess: boolean;
  isCreator: boolean;
  isParticipant: boolean;
}

// Criador ou participante (via participants.user_id) tem acesso
export async function checkReceiptAccess(receiptId: string, userId: string): Promise<ReceiptPermission> {
  const receipt = await prisma.receipt.findUnique({
    where: { id: receiptId },
    select: { creatorId: true },
  });

  if (!receipt) {
    return { hasAccess: false, isCreator: false, isParticipant: false };
  }

  if (receipt.creatorId === userId) {
    return { hasAccess: true, isCreator: true, isParticipant: false };
  }

  const link = await prisma.receiptParticipant.findFirst({
    where: { receiptId, participant: { userId } },
    select: { id: true },
  });

  const isParticipant = link !== null;
  return { hasAccess: isParticipant, isCreator: false, isParticipant };
}
