
import React, { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { ProjectOverviewRes, ProjectSummaryRes } from "@/zustand/types/projectT";
import ProjectStatusBadge from "../ProjectStatusBadge";
import { AddressJSX } from "@/components/ui/address";
import { Badge } from "@/components/ui/badge";

interface ProjectHeaderProps {
  onAddTask?: () => void;
  projectOverview: ProjectOverviewRes;
  projectSummary: ProjectSummaryRes;
}

export const ProjectHeader: React.FC<ProjectHeaderProps> = ({ projectOverview, projectSummary }) => {
  const metrics = useMemo(() => {
    const revenue = projectSummary.revenue ?? projectSummary.income ?? 0;
    const costs = projectSummary.costs ?? 0;
    const profit = projectSummary.profit ?? revenue - costs;

    return {
      revenue,
      costs,
      profit,
    };
  }, [projectSummary]);

  return (
    <Card className="border-none bg-gradient-to-br from-background to-muted shadow-sm">
      <CardContent className="space-y-6 p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">{projectOverview.name}</h1>
              <ProjectStatusBadge status={projectOverview.status} />
            </div>
            {projectOverview.address && (
              <div className="text-sm text-muted-foreground">
                <AddressJSX address={projectOverview.address} />
              </div>
            )}
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              {projectOverview.start_date && (
                <Badge variant="outline">
                  Start: {formatIsoToDate(projectOverview.start_date)}
                </Badge>
              )}
              {projectOverview.end_date && (
                <Badge variant="outline">
                  Eind: {formatIsoToDate(projectOverview.end_date)}
                </Badge>
              )}
              <Badge variant="outline">Project ID: {projectOverview.id}</Badge>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border bg-white/70 p-4 shadow-sm">
            <p className="text-sm font-medium text-muted-foreground">Budget</p>
            <p className="mt-1 text-2xl font-semibold">{formatEuro(projectSummary.budget)}</p>
          </div>
          <div className="rounded-lg border bg-white/70 p-4 shadow-sm">
            <p className="text-sm font-medium text-muted-foreground">Inkomsten</p>
            <p className="mt-1 text-2xl font-semibold">{formatEuro(metrics.revenue)}</p>
          </div>
          <div className="rounded-lg border bg-white/70 p-4 shadow-sm">
            <p className="text-sm font-medium text-muted-foreground">Kosten</p>
            <p className="mt-1 text-2xl font-semibold">{formatEuro(metrics.costs)}</p>
          </div>
          <div className="rounded-lg border bg-white/70 p-4 shadow-sm">
            <p className="text-sm font-medium text-muted-foreground">Winst</p>
            <p className={`mt-1 text-2xl font-semibold ${metrics.profit >= 0 ? "text-green-600" : "text-red-500"}`}>
              {formatEuro(metrics.profit)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
