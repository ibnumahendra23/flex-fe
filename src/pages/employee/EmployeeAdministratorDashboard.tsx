import { AdminHeader } from "@/components/admin/AdminHeader";
import { Layout } from "@/components/layout/Layout";

const EmployeeAdministratorDashboard = () => {
    return (
        <Layout>
            <AdminHeader
                title="Employee Administrator Dashboard"
                description="Overzicht van alle belangrijke statistieken en gegevens."
            />
        </Layout>
    );
};

export default EmployeeAdministratorDashboard;
