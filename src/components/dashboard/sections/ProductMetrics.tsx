import React, { useMemo } from "react";
import { StatsCardWithTable } from "../stats/StatsCardWithTable";
import { BestSellingServicesOverviewRes } from "@/zustand/types/overviewT";

interface ProductMetricsProps {
  items?: BestSellingServicesOverviewRes[];
  isLoading?: boolean;
}

const statusLabel = (item: BestSellingServicesOverviewRes) =>
  item.product_name && item.product_name.trim().length > 0
    ? item.product_name
    : `Product ${item.product_id}`;

const computeChangePercent = (current: number, previous: number) => {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }

  return ((current - previous) / previous) * 100;
};

export const ProductMetrics: React.FC<ProductMetricsProps> = ({ items, isLoading }) => {
  if (isLoading) {
    return (
      <StatsCardWithTable
        title="Meest verkochte diensten"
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

  const sortedItems = useMemo(
    () =>
      (items ?? [])
        .slice()
        .sort((a, b) => b.total_sold - a.total_sold)
        .slice(0, 5),
    [items]
  );

  const totalSold = sortedItems.reduce((acc, item) => acc + item.total_sold, 0);

  const tableData =
    sortedItems.length > 0
      ? sortedItems.map((item) => ({
          label: statusLabel(item),
          value: item.total_sold.toString(),
          subLabel:
            item.previous_sold > 0
              ? `Vorige periode: ${item.previous_sold}`
              : "Geen data vorige periode",
          change: computeChangePercent(item.total_sold, item.previous_sold),
        }))
      : [
          {
            label: "Nog geen verkoopgegevens beschikbaar",
            value: "-",
          },
        ];

  return (
    <StatsCardWithTable
      title="Meest verkochte diensten"
      value={totalSold.toString()}
      change={0}
      subTitle="TOP SERVICES · GESELECTEERDE PERIODE"
      table={tableData}
    />
  );
};
