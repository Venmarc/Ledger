"use client";

import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import {
  persistQueryClientRestore,
  persistQueryClientSubscribe,
} from "@tanstack/react-query-persist-client";
import { useAuth } from "@clerk/nextjs";
import { Toaster } from "sonner";

const QUERY_CACHE_MAX_AGE = 1000 * 60 * 60 * 24 * 7;
const QUERY_CACHE_BUSTER = "ledger-query-cache-v1";

function QueryPersistence({ queryClient }: { queryClient: QueryClient }) {
  const { userId } = useAuth();

  const persister = React.useMemo(() => {
    if (!userId) return null;
    return createSyncStoragePersister({
      storage: window.localStorage,
      key: `ledger-query-cache-${userId}`,
      throttleTime: 1000,
    });
  }, [userId]);

  const previousUserId = React.useRef<string | null | undefined>(undefined);
  const hasSeenUser = React.useRef(false);

  React.useEffect(() => {
    if (!persister || !userId) return;

    if (hasSeenUser.current && previousUserId.current !== userId) {
      queryClient.clear();
    }
    hasSeenUser.current = true;
    previousUserId.current = userId;

    const options = {
      queryClient,
      persister,
      maxAge: QUERY_CACHE_MAX_AGE,
      buster: QUERY_CACHE_BUSTER,
    };

    void persistQueryClientRestore(options).catch(() => {});
    const unsubscribe = persistQueryClientSubscribe(options);

    return unsubscribe;
  }, [persister, queryClient, userId]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            refetchOnMount: () =>
              typeof navigator === "undefined" || navigator.onLine,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <QueryPersistence queryClient={queryClient} />
      {children}
      <Toaster position="top-right" theme="dark" closeButton />
    </QueryClientProvider>
  );
}