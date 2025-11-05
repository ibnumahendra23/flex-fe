import React, { useMemo } from "react";
import { StatsCardWithChart } from "../stats/StatsCardWithChart";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";
import { TotalQuoteOverviewRes } from "@/zustand/types/overviewT";

interface QuoteMetricsProps {
  data?: TotalQuoteOverviewRes;
  isLoading?: boolean;
}

type QuoteChartDatum = {
  dayLabel: string;
  value: number;
};

const formatCurrency = (amount?: number) =>
  typeof amount === "number"
    ? new Intl.NumberFormat("nl-NL", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }).format(amount)
    : "-";

const formatPercentage = (value?: number) =>
  typeof value === "number" ? `${value.toFixed(1)}%` : "-";

export const QuoteMetrics: React.FC<QuoteMetricsProps> = ({ data, isLoading }) => {
  const chartData = useMemo<QuoteChartDatum[]>(() => {
    if (!data?.quotes_this_month || data.quotes_this_month.length === 0) return [];

    const parsedEntries = data.quotes_this_month.map((point) => {
      const parsed = parseISO(point.label);
      const isValid = !Number.isNaN(parsed.getTime());
      return {
        date: isValid ? parsed : null,
        fallbackLabel: point.label,
        value: point.value ?? 0,
      };
    });

    parsedEntries.sort((a, b) => {
      if (a.date && b.date) {
        return a.date.getTime() - b.date.getTime();
      }
      if (a.date && !b.date) return -1;
      if (!a.date && b.date) return 1;
      return a.fallbackLabel.localeCompare(b.fallbackLabel);
    });

    return parsedEntries.map((entry) => ({
      dayLabel: entry.date
        ? format(entry.date, "dd MMM", { locale: nl })
        : entry.fallbackLabel,
      value: entry.value,
    }));
  }, [data?.quotes_this_month]);

  const renderChart = () => {
    if (isLoading) {
      return (
        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
          Gegevens laden...
        </div>
      );
    }

    if (chartData.length === 0) {
      return (
        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
          Nog geen offertedata beschikbaar
        </div>
      );
    }

    return (
      <ResponsiveContainer width="99%" height="99%">
        <LineChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis
            dataKey="dayLabel"
            tick={{ fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={16}
          />
          <YAxis
            tickFormatter={(value: number) =>
              new Intl.NumberFormat("nl-NL", {
                style: "currency",
                currency: "EUR",
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(value)
            }
            tick={{ fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            width={45}
          />
          <Tooltip
            formatter={(value: number) => [
              formatCurrency(typeof value === "number" ? value : Number(value)),
              "Offerte",
            ]}
            labelFormatter={(label) => `Dag: ${label}`}
            contentStyle={{
              fontSize: "11px",
              borderRadius: "6px",
              padding: "4px 6px",
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#2563eb"
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const quotationValue = data?.quotation_value;
  const acceptanceRatio = data?.acceptance_ratio;
  const changeValue = quotationValue ? Math.abs(quotationValue.growth ?? 0) : 0;
  const isNegative = !!quotationValue && (quotationValue.growth ?? 0) < 0;

  return (
    <StatsCardWithChart
      title="Offerte waarde"
      value={formatCurrency(quotationValue?.value)}
      change={Number.isFinite(changeValue) ? changeValue : 0}
      isNegativeChange={isNegative}
      chipData={
        acceptanceRatio
          ? [
              {
                label: "Acceptatie ratio",
                value: formatPercentage(acceptanceRatio.value),
                change: acceptanceRatio.growth ?? 0,
              },
            ]
          : undefined
      }
      subTitle="OFFERTES · GESELECTEERDE PERIODE"
      chart={renderChart()}
    />
  );
};
