'use client';

import { createContext, useContext, useCallback, ReactNode } from 'react';
import { UserPlan } from '@/types';

interface UserPlanContextType {
  plan: UserPlan | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  canAddParticipant: (currentCount: number) => boolean;
  canCreateReceipt: (receiptsThisMonth: number) => boolean;
  canViewHistory: (historyCount: number) => boolean;
  hasFeature: (feature: keyof UserPlan['features']) => boolean;
}

const UserPlanContext = createContext<UserPlanContextType | undefined>(undefined);

/**
 * Planos e assinaturas estão temporariamente fora do backend e da UI.
 * Sem limites no cliente: o backend aplica os limites reais e responde 403 "Plan Limit"
 * com mensagem, que as telas já exibem como erro.
 */
const UNLIMITED_PLAN: UserPlan = {
  planId: '',
  planName: 'free',
  planDisplayName: 'Gratuito',
  maxParticipants: null,
  maxReceiptsPerMonth: null,
  maxHistoryReceipts: null,
  features: {},
  expiresAt: null,
};

interface UserPlanProviderProps {
  children: ReactNode;
}

export function UserPlanProvider({ children }: UserPlanProviderProps) {
  const refresh = useCallback(async () => {}, []);

  const canAddParticipant = useCallback((_currentCount: number): boolean => true, []);
  const canCreateReceipt = useCallback((_receiptsThisMonth: number): boolean => true, []);
  const canViewHistory = useCallback((_historyCount: number): boolean => true, []);
  const hasFeature = useCallback((_feature: keyof UserPlan['features']): boolean => false, []);

  return (
    <UserPlanContext.Provider
      value={{
        plan: UNLIMITED_PLAN,
        loading: false,
        error: null,
        refresh,
        canAddParticipant,
        canCreateReceipt,
        canViewHistory,
        hasFeature,
      }}
    >
      {children}
    </UserPlanContext.Provider>
  );
}

export function useUserPlan(): UserPlanContextType {
  const context = useContext(UserPlanContext);
  if (context === undefined) {
    throw new Error('useUserPlan must be used within a UserPlanProvider');
  }
  return context;
}
