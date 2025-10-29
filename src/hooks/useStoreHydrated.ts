// hooks/useStoreHydrated.ts
// Comment: Reactively know when the store has rehydrated.
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/zustand/stores/authStore';

export function useStoreHydrated() {
    const [hydrated, setHydrated] = useState(useAuthStore.persist?.hasHydrated?.() ?? false);

    useEffect(() => {
        const fn = () => setHydrated(true);
        useAuthStore.persist?.onFinishHydration?.(fn);
        return () => {
            // no unsubscribe API in older persist; safe to ignore
        };
    }, []);

    return hydrated;
}