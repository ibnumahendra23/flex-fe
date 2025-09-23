
import { useMemo, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/header/DashboardHeader";
// import { ShopifyStyleDashboard } from "@/components/dashboard/ShopifyStyleDashboard";
import { getRecentLeads } from "@/data/mockData";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, PlusCircle } from "lucide-react";
import { UpcomingAppointments } from "@/components/dashboard/UpcomingAppointments";
import { RecentLeads } from "@/components/dashboard/RecentLeads";
import { DashboardCharts } from "@/components/dashboard/charts/DashboardCharts";
import { useIsMobile } from "@/hooks/use-mobile";
import { useOverview } from "@/zustand/hooks/useOverview";
import {
  ConversionRateOverviewRes,
  CustomerReviewOverviewRes,
  ReviewsOverviewRes,
  TotalProfitOverviewRes,
  UpcomingAppointmentOverviewRes,
} from "@/zustand/types/overviewT";

const Dashboard = () => {
  const [timeRange, setTimeRange] = useState("week");
  const [lastUpdated] = useState(new Date());
  const recentLeads = getRecentLeads();
  const isMobile = useIsMobile();
  const {
    agreement,
    totalProfit,
    totalQuote,
    customerReview,
    bestSellingServices,
    conversionRate,
    reviews,
    upcomingAppointment,
  } = useOverview();

  const totalProfitOverview = totalProfit.data?.result as
    | TotalProfitOverviewRes
    | undefined;
  const customerReviewOverview = customerReview.data?.result as
    | CustomerReviewOverviewRes
    | undefined;
  const conversionRateOverview = conversionRate.data?.result as
    | ConversionRateOverviewRes
    | undefined;
  const reviewsOverview = reviews.data?.result as
    | ReviewsOverviewRes[]
    | undefined;
  const upcomingAppointmentOverview = upcomingAppointment.data
    ?.result as UpcomingAppointmentOverviewRes | undefined;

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

  console.log(upcomingAppointmentOverview);


  return (
    <div className="container py-3 md:py-6 px-2 md:px-6 space-y-4 md:space-y-6">
      <DashboardHeader
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        lastUpdated={lastUpdated}
      />

      {/* <ShopifyStyleDashboard timeRange={timeRange} /> */}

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

      <Tabs defaultValue="appointments" className="w-full">
        <TabsList className={`grid ${isMobile ? 'w-full' : 'md:w-auto'} grid-cols-2`}>
          <TabsTrigger value="appointments" className="flex items-center gap-1 md:gap-2">
            <Calendar className="h-3 md:h-4 w-3 md:w-4" />
            <span className="whitespace-nowrap overflow-hidden text-ellipsis text-xs md:text-sm">
              {isMobile ? "Afspraken" : "Aankomende afspraken"}
            </span>
          </TabsTrigger>
          <TabsTrigger value="leads" className="flex items-center gap-1 md:gap-2">
            <PlusCircle className="h-3 md:h-4 w-3 md:w-4" />
            <span className="text-xs md:text-sm">Recente leads</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="appointments" className="mt-4">
          <UpcomingAppointments
            appointments={upcomingAppointmentOverview}
            isLoading={overviewLoadingStates.upcomingAppointment}
          // isError={!!overview.upcomingAppointment.error}
          />
        </TabsContent>
        <TabsContent value="leads" className="mt-4">
          <RecentLeads leads={recentLeads} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;
