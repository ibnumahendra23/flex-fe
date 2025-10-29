// import Loader from '@/components/ui/loader';
// import NotFound from '@/pages/NotFound';
import { useStoreHydrated } from '@/hooks/useStoreHydrated';
import { useAuthStore } from '@/zustand/stores/authStore';
import { AccCode, LoginPath } from '@/zustand/types/authT';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Cookies from "js-cookie";

export function ProtectedRoute({ allow }: { allow?: AccCode[] }) {
    const hydrated = useStoreHydrated();
    const { acc } = useAuthStore();
    const token = Cookies.get(import.meta.env.VITE_TOKEN_NAME);
    const loc = useLocation();

    if (!hydrated) return <div>Hydrated</div>;

    if (!token) return <Navigate to="/login" replace state={{ from: loc }} />;

    if (allow && !acc) return <div>Bezig met laden...</div>;
    if (allow && acc && !allow.includes(acc)) {
        const fallback = LoginPath[acc] ?? '/403';
        return <Navigate to={fallback} replace state={{ from: loc }} />;
    }

    return <Outlet />;
}
