import { useMemo, useState } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Layout } from "@/components/layout/Layout";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShopifyStyleDashboard } from "@/components/dashboard/ShopifyStyleDashboard";
import { DashboardCharts } from "@/components/dashboard/charts/DashboardCharts";
import { UpcomingAppointments } from "@/components/dashboard/UpcomingAppointments";
import { useEmployeeOverview } from "@/zustand/hooks/useEmployeeOverview";
import {
    AgreementOverviewRes,
    TotalProfitOverviewRes,
    TotalQuoteOverviewRes,
    UpcomingAppointmentOverviewRes,
} from "@/zustand/types/overviewT";

const EmployeeSalesDashboard = () => {
    const [timeRange, setTimeRange] = useState("month");

    const {
        agreement,
        totalProfit,
        totalQuote,
        upcomingAppointment,
    } = useEmployeeOverview(timeRange);

    const agreementOverview = agreement.data?.result as AgreementOverviewRes | undefined;
    const totalProfitOverview = totalProfit.data?.result as TotalProfitOverviewRes | undefined;
    const totalQuoteOverview = totalQuote.data?.result as TotalQuoteOverviewRes | undefined;
    const upcomingAppointmentsOverview = upcomingAppointment.data?.result as UpcomingAppointmentOverviewRes | undefined;

    const overviewLoadingStates = useMemo(
        () => ({
            agreement: agreement.isLoading,
            totalProfit: totalProfit.isLoading,
            totalQuote: totalQuote.isLoading,
            upcomingAppointment: upcomingAppointment.isLoading,
        }),
        [agreement, totalProfit, totalQuote, upcomingAppointment]
    );

    return (
        <Layout>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <AdminHeader
                    title="Verkoop Overzicht"
                    description="Overzicht van alle belangrijke statistieken en gegevens."
                />

                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <Select value={timeRange} onValueChange={setTimeRange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecteer periode" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="day">Vandaag</SelectItem>
                            <SelectItem value="week">Deze week</SelectItem>
                            <SelectItem value="month">Deze maand</SelectItem>
                            <SelectItem value="quarter">Dit kwartaal</SelectItem>
                            <SelectItem value="year">Dit jaar</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <ShopifyStyleDashboard
                timeRange={timeRange}
                agreement={agreementOverview}
                totalProfit={totalProfitOverview}
                totalQuote={totalQuoteOverview}
                isLoading={{
                    agreement: overviewLoadingStates.agreement,
                    totalProfit: overviewLoadingStates.totalProfit,
                    totalQuote: overviewLoadingStates.totalQuote,
                }}
            />

        
            <DashboardCharts
                timeRange={timeRange}
                totalProfit={totalProfitOverview}
                isLoading={{
                    totalProfit: overviewLoadingStates.totalProfit,
                }}
            />
        
            <UpcomingAppointments
                appointments={upcomingAppointmentsOverview}
                isLoading={overviewLoadingStates.upcomingAppointment}
                isError={!!upcomingAppointment.error}
            />
        </Layout>
    );
};

export default EmployeeSalesDashboard;
