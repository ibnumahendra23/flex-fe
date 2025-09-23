
import React, { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import type { TooltipProps } from "recharts";
import type { PieLabelRenderProps } from "recharts/types/polar/Pie";
import { useIsMobile } from "@/hooks/use-mobile";
import { ConversionRateOverviewRes } from "@/zustand/types/overviewT";

interface LeadConversionRateProps {
  timeRange: string;
  conversionRate?: ConversionRateOverviewRes;
  isLoading?: boolean;
}

const COLORS = ["#9BA5B7", "#36b0f7", "#0c97e8", "#0260a1", "#f97171"];

type ConversionPieDatum = {
  name: string;
  value: number;
  color: string;
  percentage: number;
};

export const LeadConversionRate: React.FC<LeadConversionRateProps> = ({
  timeRange,
  conversionRate,
  isLoading,
}) => {
  const isMobile = useIsMobile();
  void timeRange;
  const data = useMemo(() => {
    return (
      conversionRate?.funnel.map((step, index) => ({
        name: step.label,
        value: step.leads,
        color: COLORS[index % COLORS.length],
        percentage: step.percentage,
      })) ?? []
    ).filter((item) => item.value > 0);
  }, [conversionRate]);
  
  const RADIAN = Math.PI / 180;
  
  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }: PieLabelRenderProps) => {
    // Don't render labels on mobile or if percentage is small
    if (isMobile || percent < 0.1) return null;
    
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor="middle" 
        dominantBaseline="central"
        fontSize={10}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const tooltipFormatter: TooltipProps<number, string>["formatter"] = (
    value,
    _name,
    item
  ) => {
    const payload = item?.payload as ConversionPieDatum | undefined;
    return [`${value} leads (${payload?.percentage ?? 0}%)`, null];
  };

  return (
    isLoading ? (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Gegevens laden...
      </div>
    ) : data.length === 0 ? (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Nog geen conversiegegevens beschikbaar
      </div>
    ) : (
      <ResponsiveContainer width="99%" height="99%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomizedLabel}
            outerRadius={isMobile ? 45 : 80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={tooltipFormatter}
            contentStyle={{
              borderRadius: 6,
              border: "1px solid #e2e8f0",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              fontSize: isMobile ? "9px" : "11px",
              padding: isMobile ? "2px 4px" : "6px 8px",
            }}
          />
          <Legend
            layout={isMobile ? "horizontal" : "vertical"}
            verticalAlign="bottom"
            align={isMobile ? "center" : "right"}
            iconSize={isMobile ? 6 : 8}
            iconType="circle"
            formatter={(value) => (
              <span className={`text-${isMobile ? "xs" : "sm"}`}>{value}</span>
            )}
            wrapperStyle={{
              fontSize: isMobile ? "8px" : "10px",
              paddingTop: "6px",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    )
  );
};
