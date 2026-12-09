/**
 * Formata a contagem de notificações não lidas para exibição (ex: "99+").
 * A criação de notificações agora é feita pelo backend (ver backend/src/services/notificationService.ts).
 */
export function formatNotificationCount(count: number): string {
  if (count <= 0) return '';
  if (count <= 99) return count.toString();
  return '99+';
}
