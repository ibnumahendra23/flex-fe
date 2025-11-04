import { AdminHeader } from "@/components/admin/AdminHeader";
import { ConversionMetrics } from "@/components/dashboard/sections/ConversionMetrics";
import { ProductMetrics } from "@/components/dashboard/sections/ProductMetrics";
import { QuoteMetrics } from "@/components/dashboard/sections/QuoteMetrics";
import { ReviewsMetrics } from "@/components/dashboard/sections/ReviewsMetrics";
import { SalesMetrics } from "@/components/dashboard/sections/SalesMetrics";
import { WorkAgreementMetrics } from "@/components/dashboard/sections/WorkAgreementMetrics";
import { Layout } from "@/components/layout/Layout";
import { mockInvoices } from "@/data/mockInvoices";
import { mockLeads } from "@/data/mockLeads";
import { mockQuotes } from "@/data/mockQuotes";
import { calculateInvoiceMetrics, calculateQuoteMetrics } from "@/utils/dashboardCalculations";
import { formatCurrency } from "@/utils/leadStats";
import { useGetEmployeeAdministratorOverviewConversionRate, useGetEmployeeAdministratorOverviewProfit, useGetEmployeeAdministratorOverviewQuote } from "@/zustand/hooks/useEmployeeAdministratorOverview";

const EmployeeAdministratorDashboard = () => {

    // Overview Quote
    const overviewQuote = useGetEmployeeAdministratorOverviewQuote();
    const dataOverviewQuote = overviewQuote.data?.result;

    // Overview Profit
    const overviewProfit = useGetEmployeeAdministratorOverviewProfit();
    const dataOverviewProfit = overviewProfit.data?.result;

    // Overview Conversion Rate
    const overviewConversionRate = useGetEmployeeAdministratorOverviewConversionRate();
    const dataOverviewConversionRate = overviewConversionRate.data?.result;

    const { totalQuoteAmount } = calculateQuoteMetrics(mockQuotes);
    const { totalInvoiceAmount } = calculateInvoiceMetrics(mockInvoices);
    return (
        <Layout>
            <AdminHeader
                title="Employee Administrator Dashboard"
                description="Overzicht van alle belangrijke statistieken en gegevens."
            />
            {JSON.stringify(dataOverviewQuote)}
            {JSON.stringify(dataOverviewProfit)}
            {JSON.stringify(dataOverviewConversionRate)}
            {/* First column */}
            <div className="grid grid-cols-3 gap-4">
                <SalesMetrics totalAmount={totalInvoiceAmount} formatCurrency={formatCurrency} />
                <QuoteMetrics totalQuoteAmount={totalQuoteAmount} formatCurrency={formatCurrency} />
                <ConversionMetrics leads={mockLeads} quotes={mockQuotes} />
            </div>

            {/* Second column */}
            {/* <div className="grid grid-cols-1 gap-4">
                <WorkAgreementMetrics workAgreements={mockWorkAgreements} />
                <ProductMetrics products={mockProducts} />
                <ReviewsMetrics reviews={mockReviews} />
            </div> */}
        </Layout>
    );
};

export default EmployeeAdministratorDashboard;
