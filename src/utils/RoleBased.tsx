import CompanyLayout from "@/layouts/CompanyLayout";
import EmployeeAdministratorLayout from "@/layouts/EmployeeAdministratorLayout";
import EmployeeSalesLayout from "@/layouts/EmployeeSalesLayout";
import EmployeeAdministratorDashboard from "@/pages/employee/EmployeeAdministratorDashboard";
import EmployeeSalesDashboard from "@/pages/employee/EmployeeSalesDashboard";
import Index from "@/pages/Index";
import { useAuthStore } from "@/zustand/stores/authStore";

export const RoleBasedAppLayout = () => {
    const { acc } = useAuthStore();

    if (acc === '4') return <EmployeeAdministratorLayout />;
    if (acc === '5') return <EmployeeSalesLayout />;

    return <CompanyLayout />;
};

export const RoleBasedDashboard = () => {
    const { acc } = useAuthStore();

    if (acc === '4') return <EmployeeAdministratorDashboard />;
    if (acc === '5') return <EmployeeSalesDashboard />;

    return <Index />;
};