import { Participant, Receipt, ReceiptItem } from '@/types';

/** Participantes do recibo ligados ao user (por userId ou id legado = userId). */
export function findUserParticipants(receipt: Receipt, userId: string): Participant[] {
  if (!userId) return [];
  return receipt.participants.filter((p) => p.id === userId || p.userId === userId);
}

export function resolveMyParticipantId(receipt: Receipt, userId: string): string | null {
  return findUserParticipants(receipt, userId)[0]?.id ?? null;
}

export function isItemOwnedByUser(item: ReceiptItem, receipt: Receipt, userId: string): boolean {
  const ids = new Set(findUserParticipants(receipt, userId).map((p) => p.id));
  return ids.has(item.participantId);
}

export function isReceiptCreator(receipt: Receipt, userId: string): boolean {
  if (!userId) return false;
  if (receipt.creatorId === userId) return true;
  // Legado: creatorId às vezes era o participant.id
  return receipt.participants.some(
    (p) => p.id === receipt.creatorId && (p.userId === userId || p.id === userId),
  );
}
