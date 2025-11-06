import { useMemo, useState } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { DashboardCharts } from "@/components/dashboard/charts/DashboardCharts";
import { ShopifyStyleDashboard } from "@/components/dashboard/ShopifyStyleDashboard";
import { UpcomingAppointments } from "@/components/dashboard/UpcomingAppointments";
import { Layout } from "@/components/layout/Layout";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmployeeAdministratorOverview } from "@/zustand/hooks/useEmployeeAdministratorOverview";
import {
    AgreementOverviewRes,
    BestSellingServicesOverviewRes,
    ConversionRateOverviewRes,
    CustomerReviewOverviewRes,
    ReviewsOverviewRes,
    TotalProfitOverviewRes,
    TotalQuoteOverviewRes,
    UpcomingAppointmentOverviewRes,
} from "@/zustand/types/overviewT";

const EmployeeAdministratorDashboard = () => {
    const [timeRange, setTimeRange] = useState("month");

    const {
        agreement,
        totalProfit,
        totalQuote,
        customerReview,
        bestSellingServices,
        conversionRate,
        reviews,
        upcomingAppointment,
    } = useEmployeeAdministratorOverview(timeRange);

    const agreementOverview = agreement.data?.result as AgreementOverviewRes | undefined;
    const totalProfitOverview = totalProfit.data?.result as TotalProfitOverviewRes | undefined;
    const totalQuoteOverview = totalQuote.data?.result as TotalQuoteOverviewRes | undefined;
    const customerReviewOverview = customerReview.data?.result as CustomerReviewOverviewRes | undefined;
    const bestSellingServicesOverview = bestSellingServices.data?.result as BestSellingServicesOverviewRes[] | undefined;
    const conversionRateOverview = conversionRate.data?.result as ConversionRateOverviewRes | undefined;
    const reviewsOverview = reviews.data?.result as ReviewsOverviewRes[] | undefined;
    const upcomingAppointmentsOverview = upcomingAppointment.data?.result as UpcomingAppointmentOverviewRes | undefined;

    const overviewLoadingStates = useMemo(
        () => ({
            agreement: agreement.isLoading,
            totalProfit: totalProfit.isLoading,
            totalQuote: totalQuote.isLoading,
            customerReview: customerReview.isLoading,
            bestSellingServices: bestSellingServices.isLoading,
            conversionRate: conversionRate.isLoading,
            reviews: reviews.isLoading,
            upcomingAppointment: upcomingAppointment.isLoading,
        }),
        [agreement, bestSellingServices, conversionRate, customerReview, reviews, totalProfit, totalQuote, upcomingAppointment]
    );

    return (
        <Layout>
            <AdminHeader
                title="Employee Administrator Dashboard"
                description="Overzicht van alle belangrijke statistieken en gegevens."
            />
            <div className="mt-6 flex justify-end">
                <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-full sm:w-[180px]">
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

            <div className="mt-6">
                <ShopifyStyleDashboard
                    timeRange={timeRange}
                    agreement={agreementOverview}
                    totalProfit={totalProfitOverview}
                    totalQuote={totalQuoteOverview}
                    customerReview={customerReviewOverview}
                    bestSellingServices={bestSellingServicesOverview}
                    conversionRate={conversionRateOverview}
                    reviews={reviewsOverview}
                    isLoading={{
                        agreement: overviewLoadingStates.agreement,
                        totalProfit: overviewLoadingStates.totalProfit,
                        totalQuote: overviewLoadingStates.totalQuote,
                        customerReview: overviewLoadingStates.customerReview,
                        bestSellingServices: overviewLoadingStates.bestSellingServices,
                        conversionRate: overviewLoadingStates.conversionRate,
                        reviews: overviewLoadingStates.reviews,
                    }}
                />
            </div>

            <div className="mt-6">
                <DashboardCharts
                    timeRange={timeRange}
                    totalProfit={totalProfitOverview}
                    conversionRate={conversionRateOverview}
                    customerReview={customerReviewOverview}
                    reviews={reviewsOverview}
                    isLoading={{
                        totalProfit: overviewLoadingStates.totalProfit,
                        conversionRate: overviewLoadingStates.conversionRate,
                        customerReview: overviewLoadingStates.customerReview,
                        reviews: overviewLoadingStates.reviews,
                    }}
                />
            </div>

            <div className="mt-6">
                <UpcomingAppointments
                    appointments={upcomingAppointmentsOverview}
                    isLoading={overviewLoadingStates.upcomingAppointment}
                    isError={!!upcomingAppointment.error}
                />
            </div>
        </Layout>
    );
};

export default EmployeeAdministratorDashboard;
