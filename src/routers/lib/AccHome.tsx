import { useStoreHydrated } from '@/hooks/useStoreHydrated';
import { useAuthStore } from '@/zustand/stores/authStore';
import { LoginPath } from '@/zustand/types/authT';
import { Navigate } from 'react-router-dom';


export default function AccHome() {
    const hydrated = useStoreHydrated();
    const { acc, isAuthenticated } = useAuthStore();

    if (!hydrated) return <div>Hydrated 2</div>;
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (!acc) return <div>Bezig met laden...1</div>;

    return <Navigate to={LoginPath[acc]} replace />;
}