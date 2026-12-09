'use client';

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Notification, NotificationType } from '@/types';

// Intervalo do polling que substitui o Supabase Realtime (só roda com a aba visível)
const POLLING_INTERVAL_MS = 30000;

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

// Formato retornado pela API (snake_case)
interface ApiNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  receipt_id: string | null;
  related_user_id: string | null;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}

interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_more: boolean;
}

interface NotificationsContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  pagination: PaginationInfo | null;
  loadNotifications: (page?: number, unreadOnly?: boolean) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

function transformNotification(n: ApiNotification): Notification {
  return {
    id: n.id,
    userId: n.user_id,
    type: n.type,
    title: n.title,
    message: n.message,
    receiptId: n.receipt_id ?? undefined,
    relatedUserId: n.related_user_id ?? undefined,
    isRead: n.is_read,
    createdAt: n.created_at,
    updatedAt: n.updated_at,
  };
}

function transformPagination(p: ApiPagination | undefined): PaginationInfo | null {
  if (!p) return null;
  return {
    page: p.page,
    limit: p.limit,
    total: p.total,
    totalPages: p.total_pages,
    hasMore: p.has_more,
  };
}

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);

  const loadNotifications = useCallback(async (page: number = 1, unreadOnly: boolean = false) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (!token || !user?.id) {
      setNotifications([]);
      setLoading(false);
      setPagination(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const url = unreadOnly
        ? `/api/notifications?unread_only=true&page=${page}`
        : `/api/notifications?page=${page}`;

      const data = await apiRequest<{ notifications: ApiNotification[]; pagination: ApiPagination }>(url);

      setNotifications(data.notifications.map(transformNotification));
      setPagination(transformPagination(data.pagination));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notificações';
      setError(errorMessage);
      setNotifications([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await apiRequest(`/api/notifications/${notificationId}`, {
        method: 'PUT',
      });

      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      );
    } catch (err) {
      // Erro ao marcar notificação como lida
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await apiRequest('/api/notifications', {
        method: 'PUT',
        body: JSON.stringify({ mark_all_as_read: true }),
      });

      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      // Erro ao marcar todas como lidas
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      await apiRequest(`/api/notifications/${notificationId}`, {
        method: 'DELETE',
      });

      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (err) {
      // Erro ao deletar notificação
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    await loadNotifications(1, false);
  }, [loadNotifications]);

  // Carrega a primeira página ao autenticar e atualiza por polling (substitui Supabase Realtime)
  useEffect(() => {
    if (!user?.id) {
      setNotifications([]);
      setPagination(null);
      return;
    }

    loadNotifications(1, false);

    // Atualização silenciosa: não liga o estado `loading`, para não piscar a lista
    const pollNotifications = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const data = await apiRequest<{ notifications: ApiNotification[]; pagination: ApiPagination }>(
          '/api/notifications?page=1'
        );
        setNotifications(data.notifications.map(transformNotification));
        setPagination(transformPagination(data.pagination));
      } catch {
        // Falha pontual: o próximo ciclo tenta novamente
      }
    };

    const interval = setInterval(pollNotifications, POLLING_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [user?.id, loadNotifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        error,
        pagination,
        loadNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotificationsContext() {
  const context = useContext(NotificationsContext);
  if (context === undefined) {
    throw new Error('useNotificationsContext must be used within a NotificationsProvider');
  }
  return context;
}
