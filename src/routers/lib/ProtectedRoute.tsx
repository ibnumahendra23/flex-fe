// import Loader from '@/components/ui/loader';
// import NotFound from '@/pages/NotFound';
import { useStoreHydrated } from '@/hooks/useStoreHydrated';
import { useAuthStore } from '@/zustand/stores/authStore';
import { AccCode } from '@/zustand/types/authT';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

export function ProtectedRoute({ allow }: { allow?: AccCode[] }) {
    const hydrated = useStoreHydrated();
    const { isAuthenticated, acc } = useAuthStore();
    const loc = useLocation();

    if (!hydrated) return <div>Hydrated</div>; // Dutch placeholder

    if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: loc }} />;

    if (allow && !acc) return <div>Bezig met laden...</div>;
    if (allow && acc && !allow.includes(acc)) return <Navigate to="/403" replace />;

    return <Outlet />;
}