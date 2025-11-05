
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { LeadConversionRate } from "@/components/dashboard/LeadConversionRate";
import { useIsMobile } from "@/hooks/use-mobile";
import { TotalProfitOverviewRes, ConversionRateOverviewRes, CustomerReviewOverviewRes, ReviewsOverviewRes } from "@/zustand/types/overviewT";

interface DashboardChartsProps {
  timeRange: string;
  totalProfit?: TotalProfitOverviewRes;
  conversionRate?: ConversionRateOverviewRes;
  customerReview?: CustomerReviewOverviewRes;
  reviews?: ReviewsOverviewRes[];
  isLoading?: {
    totalProfit?: boolean;
    conversionRate?: boolean;
    customerReview?: boolean;
    reviews?: boolean;
  };
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  timeRange,
  totalProfit,
  conversionRate,
  customerReview,
  reviews,
  isLoading,
}) => {
  const isMobile = useIsMobile();
  const totalReviewsCount = reviews?.reduce(
    (acc, item) => acc + (item.reviews?.length ?? 0),
    0
  );
  const revenueDataset = totalProfit?.turnover_this_month?.map((point) => ({
    date: point.label,
    value: point.value ?? 0,
  }));
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-lg md:text-xl">Omzet overzicht</CardTitle>
            <CardDescription>Omzetontwikkeling voor de geselecteerde periode</CardDescription>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-0 sm:p-4">
          <div className="h-[250px] md:h-[300px] w-full overflow-hidden">
            <RevenueChart
              timeRange={timeRange}
              dataset={revenueDataset}
              totalTurnover={totalProfit?.total_turnover.value}
              isLoading={isLoading?.totalProfit}
            />
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">Lead conversie</CardTitle>
          <CardDescription>Van lead naar betaalde factuur</CardDescription>
        </CardHeader>
        <CardContent className="p-0 sm:p-4">
          <div className="h-[200px] md:h-[250px] w-full overflow-hidden">
            <LeadConversionRate
              timeRange={timeRange}
              conversionRate={conversionRate}
              isLoading={isLoading?.conversionRate}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">Reviews</CardTitle>
          <CardDescription>Klantbeoordelingen deze maand</CardDescription>
        </CardHeader>
        <CardContent className="p-0 sm:p-4">
          <div className="h-[200px] md:h-[250px] w-full overflow-hidden">
            {isLoading?.customerReview ? (
              <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                Gegevens laden...
              </div>
            ) : customerReview ? (
              <div className="flex h-full flex-col justify-between gap-4 p-4">
                <div>
                  <p className="text-xs uppercase text-muted-foreground">Gemiddelde beoordeling</p>
                  <p className="text-3xl font-bold">
                    {customerReview.average_rating ? customerReview.average_rating.toFixed(1) : "-"}
                  </p>
                </div>
                <div className="space-y-2">
                  {customerReview.sources?.map((source) => (
                    <div key={source.source} className="flex items-center justify-between text-sm">
                      <span>{source.source}</span>
                      <span className="font-medium">
                        {source.average_rating ? source.average_rating.toFixed(1) : "-"} · {source.total_review}
                      </span>
                    </div>
                  ))}
                  {typeof totalReviewsCount === "number" && (
                    <div className="flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
                      <span>Totaal reviews</span>
                      <span>{totalReviewsCount}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                Nog geen gegevens beschikbaar
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
