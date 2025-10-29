
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  Ban,
  CheckCircle,
  CreditCard,
  Gift,
  Users,
} from "lucide-react";
import { useGetAdminOverviewMember } from "@/zustand/hooks/useAdminOverview";
import { formatEuro, formatPercentage } from "@/utils/format";

type StatCard = {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  value: string | number;
  helper?: string;
};

export function AdminStats() {
  const getAdminOverviewMemberZ = useGetAdminOverviewMember();
  const results = getAdminOverviewMemberZ?.data?.result;
  const totalMember = results?.find((item) => item.name === "total_member");
  const activeSubscriptions = results?.find((item) => item.name === "active_subscriptions");
  const blockedAccounts = results?.find((item) => item.name === "blocked_accounts");
  const monthly_turnover = results?.find((item) => item.name === "monthly_turnover");
  const free_period = results?.find((item) => item.name === "free_period");
  const cancellations = results?.find((item) => item.name === "cancellations");

  const stats: StatCard[] = [
    {
      icon: Users,
      label: "Totaal leden",
      value: totalMember?.total ?? 0,
      helper: totalMember
        ? `+${totalMember?.value ?? 0} deze maand`
        : undefined,
    },
    {
      icon: CreditCard,
      label: "Actieve abonnementen",
      value: activeSubscriptions?.total ?? 0,
      helper: activeSubscriptions
        ? `${formatPercentage(activeSubscriptions?.value)} van totaal`
        : undefined,
    },
    {
      icon: Ban,
      label: "Geblokkeerde accounts",
      value: blockedAccounts?.total ?? 0,
      helper: blockedAccounts
        ? `${formatPercentage(blockedAccounts?.value)} van totaal`
        : undefined,
    },
    {
      icon: Gift,
      label: "Maandelijkse omzet",
      value: formatEuro(monthly_turnover?.total),
      helper: monthly_turnover
        ? `+${formatEuro(monthly_turnover?.value)} t.o.v. vorige maand`
        : undefined,
    },
    {
      icon: CheckCircle,
      label: "Gratis proefperiode",
      value: free_period?.total ?? 0,
      helper: free_period
        ? `${free_period?.value ?? 0} actief deze maand`
        : undefined,
    },
    {
      icon: AlertTriangle,
      label: "Opzeggingen",
      value: cancellations?.total ?? 0,
      helper: cancellations
        ? `${formatPercentage(cancellations?.value)} omzetdaling`
        : undefined,
    },
  ];

  if (getAdminOverviewMemberZ.isLoading) {
    return <div>Loading...</div>;
  }

  if (getAdminOverviewMemberZ.isError) {
    return <div>Error loading stats</div>;
  }


  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {stats?.map((stat) => (
        <Card key={stat.label}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            {stat.helper && (
              <p className="text-xs text-muted-foreground">{stat.helper}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
