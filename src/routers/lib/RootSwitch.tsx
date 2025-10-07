// routes/RootSwitch.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useStoreHydrated } from '@/hooks/useStoreHydrated'; // kalau kamu pakai middleware persist
import CompanyLayout from '@/layouts/CompanyLayout';

export default function RootSwitch() {
    const hydrated = useStoreHydrated?.() ?? true; // if you have the hook; otherwise remove this line
    const { isAuthenticated, acc } = useAuthStore();

    // Optional: smooth UX during rehydration
    if (!hydrated) return <div>Bezig met laden...</div>; // Dutch placeholder

    // Must be logged in to be here (ProtectedRoute parent), just in case:
    if (!isAuthenticated) return <Navigate to="/login" replace />;

    // Company main stays at "/"
    if (acc === '2') {
        return (
            <CompanyLayout>
                <Outlet />
            </CompanyLayout>
        );
    }

    // Company needs setup
    if (acc === '3') return <Navigate to="/company/setup" replace />;

    // Admin
    if (acc === '1') return <Navigate to="/admin" replace />;

    // Employees
    if (acc === '4') return <Navigate to="/employee/administrator" replace />;
    if (acc === '5') return <Navigate to="/employee/sales" replace />;

    // Fallback (no acc yet, or unexpected)
    return <div>Bezig met laden...</div>;
}