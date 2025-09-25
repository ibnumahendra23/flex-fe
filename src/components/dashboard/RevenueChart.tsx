
import React, { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";
import { useIsMobile } from "@/hooks/use-mobile";
import { InvoiceRes } from "@/zustand/types/invoiceT";

type RevenuePoint = {
  date: string;
  value: number;
};

interface RevenueChartProps {
  timeRange: string;
  invoices?: InvoiceRes[];
  totalTurnover?: number;
  isLoading?: boolean;
  dataset?: RevenuePoint[];
}

export const RevenueChart: React.FC<RevenueChartProps> = ({
  timeRange,
  invoices,
  totalTurnover,
  isLoading,
  dataset,
}) => {
  const isMobile = useIsMobile();
  const data = useMemo(() => {
    if ((dataset && dataset.length === 0) || (!dataset && (!invoices || invoices.length === 0))) {
      return [];
    }

    if (dataset && dataset.length > 0) {
      const points = dataset
        .map((entry) => ({
          date: parseISO(entry.date),
          value: entry.value,
        }))
        .filter((entry) => !Number.isNaN(entry.date.getTime()))
        .sort((a, b) => a.date.getTime() - b.date.getTime());

      return points.map(({ date, value }) => ({
        month: format(date, isMobile ? "dd MMM" : "MMM", { locale: nl }),
        revenue: value,
        target: value,
      }));
    }

    const grouped = (invoices ?? []).reduce<Record<string, number>>((acc, invoice) => {
      const dateString = invoice.payment_date || invoice.created_at;
      if (!dateString) return acc;

      const parsed = parseISO(dateString);
      if (Number.isNaN(parsed.getTime())) return acc;

      const key = format(parsed, "yyyy-MM-dd");
      acc[key] = (acc[key] ?? 0) + (invoice.total_amount ?? 0);
      return acc;
    }, {});

    const entries = Object.entries(grouped)
      .map(([key, value]) => ({
        date: parseISO(key),
        value,
      }))
      .filter((entry) => !Number.isNaN(entry.date.getTime()))
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    const limitMap: Record<string, number> = {
      day: 1,
      week: 7,
      month: 31,
      quarter: 120,
      year: 365,
    };
    const limitDays = limitMap[timeRange] ?? entries.length;
    const filteredEntries = entries.filter((entry) => {
      const diff = differenceInCalendarDays(new Date(), entry.date);
      return Math.abs(diff) <= limitDays;
    });

    const averageTarget = filteredEntries.length > 0 && totalTurnover
      ? totalTurnover / filteredEntries.length
      : undefined;

    return filteredEntries.map(({ date, value }) => ({
      month: format(date, isMobile ? "dd MMM" : "MMM", { locale: nl }),
      revenue: value,
      target: averageTarget ?? value,
    }));
  }, [dataset, invoices, isMobile, timeRange, totalTurnover]);

  const formatYAxis = (value: number) => {
    return new Intl.NumberFormat("nl-NL", {
      style: "currency",
      currency: "EUR",
      notation: "compact",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatTooltip = (value: number) => {
    return new Intl.NumberFormat("nl-NL", {
      style: "currency",
      currency: "EUR",
    }).format(value);
  };

  return (
    <div className="w-full h-[300px]">
      {isLoading ? (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          Gegevens laden...
        </div>
      ) : data.length === 0 ? (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          Nog geen omzetgegevens beschikbaar
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 5,
              right: isMobile ? 5 : 20,
              left: isMobile ? 0 : 10,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f0f0f0"
              opacity={0.5}
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: isMobile ? 9 : 11 }}
              interval={isMobile ? 0 : "preserveStartEnd"}
              dy={5}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: isMobile ? 9 : 11 }}
              tickFormatter={formatYAxis}
              width={isMobile ? 35 : 50}
              tickCount={isMobile ? 3 : 5}
            />
            <Tooltip
              formatter={(value: number, name: string) => [
                formatTooltip(Number(value)),
                name === "revenue" ? "Omzet" : "Doelstelling",
              ]}
              contentStyle={{
                borderRadius: 8,
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                fontSize: isMobile ? "10px" : "11px",
                padding: isMobile ? "2px 4px" : "4px 6px",
              }}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#0c97e8"
              strokeWidth={2}
              dot={{ strokeWidth: 2, r: isMobile ? 1 : 3, fill: "white" }}
              activeDot={{ r: isMobile ? 3 : 5, fill: "#0c97e8" }}
              name="Omzet"
            />
            <Line
              type="monotone"
              dataKey="target"
              stroke="#d4d4d4"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              name="Doelstelling"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};
