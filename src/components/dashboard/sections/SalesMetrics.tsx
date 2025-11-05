import React, { useMemo } from "react";
import { StatsCardWithChart } from "../stats/StatsCardWithChart";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";
import { OverviewSeriesPoint } from "@/zustand/types/overviewT";

interface SalesMetricsProps {
  totalTurnover?: {
    value: number;
    growth: number;
  };
  dailyTurnover?: OverviewSeriesPoint[];
  isLoading?: boolean;
}

type SalesChartDatum = {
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

export const SalesMetrics: React.FC<SalesMetricsProps> = ({
  totalTurnover,
  dailyTurnover,
  isLoading,
}) => {
  const changeValue = totalTurnover ? Math.abs(totalTurnover.growth ?? 0) : 0;
  const isNegativeChange = !!totalTurnover && (totalTurnover.growth ?? 0) < 0;

  const chartData = useMemo<SalesChartDatum[]>(() => {
    if (!dailyTurnover || dailyTurnover.length === 0) return [];

    const parsedEntries = dailyTurnover.map((point) => {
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
  }, [dailyTurnover]);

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
          Nog geen omzetgegevens beschikbaar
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
            width={40}
          />
          <Tooltip
            formatter={(value: number) => [
              formatCurrency(typeof value === "number" ? value : Number(value)),
              "Omzet",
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
            stroke="#8b5cf6"
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  return (
    <StatsCardWithChart
      title="Totale omzet"
      value={formatCurrency(totalTurnover?.value)}
      change={Number.isFinite(changeValue) ? changeValue : 0}
      isNegativeChange={isNegativeChange}
      subTitle="GESELECTEERDE PERIODE"
      chart={renderChart()}
    />
  );
};
