import React, { useMemo } from "react";
import { SalesMetrics } from "./sections/SalesMetrics";
import { QuoteMetrics } from "./sections/QuoteMetrics";
import { ConversionMetrics } from "./sections/ConversionMetrics";
import { ProductMetrics } from "./sections/ProductMetrics";
import { ReviewsMetrics } from "./sections/ReviewsMetrics";
import { WorkAgreementMetrics } from "./sections/WorkAgreementMetrics";
import { RecentReviews } from "./sections/RecentReviews";
import {
  AgreementOverviewRes,
  BestSellingServicesOverviewRes,
  ConversionRateOverviewRes,
  CustomerReviewOverviewRes,
  ReviewsOverviewRes,
  TotalProfitOverviewRes,
  TotalQuoteOverviewRes,
} from "@/zustand/types/overviewT";

type LoadingState = Partial<{
  agreement: boolean;
  totalProfit: boolean;
  totalQuote: boolean;
  customerReview: boolean;
  bestSellingServices: boolean;
  conversionRate: boolean;
  reviews: boolean;
}>;

interface ShopifyStyleDashboardProps {
  timeRange: string;
  agreement?: AgreementOverviewRes;
  totalProfit?: TotalProfitOverviewRes;
  totalQuote?: TotalQuoteOverviewRes;
  customerReview?: CustomerReviewOverviewRes;
  bestSellingServices?: BestSellingServicesOverviewRes[];
  conversionRate?: ConversionRateOverviewRes;
  reviews?: ReviewsOverviewRes[];
  isLoading?: LoadingState;
}

export const ShopifyStyleDashboard: React.FC<ShopifyStyleDashboardProps> = ({
  timeRange: _timeRange,
  agreement,
  totalProfit,
  totalQuote,
  customerReview,
  bestSellingServices,
  conversionRate,
  reviews,
  isLoading,
}) => {
  const loading = {
    agreement: false,
    totalProfit: false,
    totalQuote: false,
    customerReview: false,
    bestSellingServices: false,
    conversionRate: false,
    reviews: false,
    ...isLoading,
  };

  const totalReviewsCount = useMemo(
    () =>
      reviews?.reduce(
        (acc, item) => acc + (item.reviews ? item.reviews.length : 0),
        0
      ),
    [reviews]
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <div className="grid grid-cols-1 gap-4">
        <SalesMetrics
          totalTurnover={totalProfit?.total_turnover}
          dailyTurnover={totalProfit?.turnover_this_month}
          isLoading={loading.totalProfit}
        />
        <QuoteMetrics data={totalQuote} isLoading={loading.totalQuote} />
        <ConversionMetrics data={conversionRate} isLoading={loading.conversionRate} />
      </div>

      <div className="grid grid-cols-1 gap-4">
        <WorkAgreementMetrics overview={agreement} isLoading={loading.agreement} />
        <ProductMetrics
          items={bestSellingServices}
          isLoading={loading.bestSellingServices}
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        <ReviewsMetrics
          overview={customerReview}
          totalReviewsCount={totalReviewsCount}
          isLoading={loading.customerReview}
        />
        <RecentReviews reviews={reviews} isLoading={loading.reviews} />
      </div>
    </div>
  );
};
