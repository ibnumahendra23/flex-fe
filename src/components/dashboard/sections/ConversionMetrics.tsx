import React from "react";
import { StatsCardWithTable } from "../stats/StatsCardWithTable";
import { ConversionRateOverviewRes, FunnelConversion } from "@/zustand/types/overviewT";

interface ConversionMetricsProps {
  data?: ConversionRateOverviewRes;
  isLoading?: boolean;
}

const formatPercentage = (value?: number) =>
  typeof value === "number" ? `${value.toFixed(1)}%` : "-";

export const ConversionMetrics: React.FC<ConversionMetricsProps> = ({
  data,
  isLoading,
}) => {
  const conversionRate = data?.conversion_rate;
  const changeValue = conversionRate ? Math.abs(conversionRate.growth ?? 0) : 0;
  const isNegative = !!conversionRate && (conversionRate.growth ?? 0) < 0;

  if (isLoading) {
    return (
      <StatsCardWithTable
        title="Conversie percentage"
        value="-"
        change={0}
        subTitle="LEAD NAAR KLANT CONVERSIE"
        table={[
          {
            label: "Gegevens laden...",
            value: "",
          },
        ]}
      />
    );
  }

  const stages = (data?.items ?? data?.funnel ?? []) as FunnelConversion[];

  const tableData =
    stages.length > 0
      ? stages.map((stage) => ({
          label: stage.label,
          value: formatPercentage(stage.percentage),
          subLabel: `${stage.leads} leads`,
          change: stage.growth ?? 0,
        }))
      : [
          {
            label: "Geen conversiedata beschikbaar",
            value: "-",
          },
        ];

  return (
    <StatsCardWithTable
      title="Conversie percentage"
      value={formatPercentage(conversionRate?.value)}
      change={Number.isFinite(changeValue) ? changeValue : 0}
      subTitle="LEAD NAAR KLANT CONVERSIE"
      table={tableData}
      tooltip="Verhouding van leads tot vervolgstappen binnen de funnel"
    />
  );
};
