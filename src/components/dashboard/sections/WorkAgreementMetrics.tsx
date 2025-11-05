import React, { useMemo } from "react";
import { StatsCardWithTable } from "../stats/StatsCardWithTable";
import { AgreementOverviewRes } from "@/zustand/types/overviewT";

interface WorkAgreementMetricsProps {
  overview?: AgreementOverviewRes;
  isLoading?: boolean;
}

const STATUS_LABELS: Record<string, string> = {
  signed: "Ondertekend",
  concept: "Concept",
  expired: "Verlopen",
};

export const WorkAgreementMetrics: React.FC<WorkAgreementMetricsProps> = ({
  overview,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <StatsCardWithTable
        title="Werkovereenkomsten"
        value="-"
        change={0}
        subTitle="GESELECTEERDE PERIODE"
        table={[
          {
            label: "Gegevens laden...",
            value: "",
          },
        ]}
      />
    );
  }

  const tableData = useMemo(() => {
    if (!overview?.status) {
      return [
        {
          label: "Nog geen gegevens beschikbaar",
          value: "-",
        },
      ];
    }

    return Object.entries(STATUS_LABELS).map(([key, label]) => {
      const item = overview.status[key as keyof AgreementOverviewRes["status"]];
      return {
        label,
        value: (item?.count ?? 0).toString(),
        change: item?.growth ?? 0,
      };
    });
  }, [overview?.status]);

  const total = overview?.total_agreement;
  const totalValue = total ? total.count.toString() : "-";
  const changeValue = total ? Math.abs(total.growth ?? 0) : 0;
  const isNegative = !!total && (total.growth ?? 0) < 0;

  return (
    <StatsCardWithTable
      title="Werkovereenkomsten"
      value={totalValue}
      change={Number.isFinite(changeValue) ? changeValue : 0}
      subTitle="GESELECTEERDE PERIODE"
      table={tableData}
      tooltip="Statusoverzicht van werkovereenkomsten binnen de geselecteerde periode"
    />
  );
};
