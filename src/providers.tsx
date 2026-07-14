import React, { useEffect } from 'react';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/store/authStore';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  useEffect(() => {
    useAuthStore.getState().loadAuthFromStorage();
  }, []);

  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
