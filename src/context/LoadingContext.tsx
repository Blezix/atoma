'use client';

import { createContext, useContext, type ReactNode } from 'react';

export const LoadingContext = createContext<boolean | undefined>(undefined);

export function useLoading(): boolean | undefined {
  return useContext(LoadingContext);
}

export type LoadingProviderProps = {
  loading: boolean;
  children: ReactNode;
};

export function LoadingProvider({ loading, children }: LoadingProviderProps) {
  return <LoadingContext.Provider value={loading}>{children}</LoadingContext.Provider>;
}
