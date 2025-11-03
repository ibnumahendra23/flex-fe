import { AdminHeader } from "@/components/admin/AdminHeader";
import { Layout } from "@/components/layout/Layout";

const EmployeeSalesDashboard = () => {
    return (
        <Layout>
            <AdminHeader
                title="Employee Dashboard"
                description="Overzicht van alle belangrijke statistieken en gegevens."
            />
        </Layout>
    );
};

export default EmployeeSalesDashboard;
