import React from "react";
import { StatsCardWithTable } from "../stats/StatsCardWithTable";
import { CustomerReviewOverviewRes } from "@/zustand/types/overviewT";

interface ReviewsMetricsProps {
  overview?: CustomerReviewOverviewRes;
  totalReviewsCount?: number;
  isLoading?: boolean;
}

const formatAverage = (value?: number | null) =>
  typeof value === "number" ? `${value.toFixed(1)}★` : "-";

export const ReviewsMetrics: React.FC<ReviewsMetricsProps> = ({
  overview,
  totalReviewsCount,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <StatsCardWithTable
        title="Klantreviews"
        value="-"
        change={0}
        table={[
          {
            label: "Gegevens laden...",
            value: "",
          },
        ]}
      />
    );
  }

  const sources = overview?.sources ?? [];

  const tableData =
    sources.length > 0
      ? sources.map((source) => ({
          label: source.source ?? "Onbekende bron",
          value: formatAverage(source.average_rating),
          subLabel: `${source.total_review} review${source.total_review === 1 ? "" : "s"}`,
        }))
      : [
          {
            label: "Nog geen reviews geregistreerd",
            value: "-",
          },
        ];

  return (
    <StatsCardWithTable
      title="Klantreviews"
      value={formatAverage(overview?.average_rating)}
      change={0}
      subTitle={
        typeof totalReviewsCount === "number"
          ? `TOTAAL ${totalReviewsCount} REVIEW${totalReviewsCount === 1 ? "" : "S"}`
          : "BRONOVERZICHT"
      }
      table={tableData}
      tooltip="Gemiddelde klantbeoordeling per kanaal"
    />
  );
};
