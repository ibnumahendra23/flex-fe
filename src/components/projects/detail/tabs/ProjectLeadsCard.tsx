
import React, { useMemo } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";
import { ProjectLeadRes, ProjectOverviewRes } from "@/zustand/types/projectT";
import { useGetProjectLeads } from "@/zustand/hooks/useProject";
import { defaultParams } from "@/zustand/types/apiT";
import { Skeleton } from "@/components/ui/skeleton";

interface ProjectLeadsCardProps {
  projectOverview: ProjectOverviewRes;
  projectId: string;
}

export const ProjectLeadsCard: React.FC<ProjectLeadsCardProps> = ({ projectOverview, projectId }) => {
  const leadsQuery = useGetProjectLeads(projectId, {
    ...defaultParams,
    per_page: 5,
  });

  const leads = useMemo<(ProjectLeadRes & { address?: unknown })[]>(() => {
    if (leadsQuery.data?.result?.data?.length) {
      return leadsQuery.data.result.data as ProjectLeadRes[];
    }
    return (projectOverview.project_leads as (ProjectLeadRes & { address?: unknown })[]) ?? [];
  }, [leadsQuery.data?.result?.data, projectOverview.project_leads]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <div className="flex gap-2 items-center">
            <Users className="h-5 w-5" />
            Gekoppelde Leads
          </div>
        </CardTitle>
        <CardDescription>Laatste gekoppelde leads bij dit project</CardDescription>
      </CardHeader>
      <CardContent>
        {leadsQuery.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full" />
            ))}
          </div>
        ) : leads.length > 0 ? (
          <div className="space-y-2">
            <div className="text-sm mb-2 font-semibold">
              {leads.length} gekoppeld{leads.length === 1 ? "" : "e"} lead{leads.length === 1 ? "" : "s"}
            </div>
            <ul className="space-y-1">
              {leads.map((lead) => (
                <li key={lead.id} className="text-sm flex flex-col gap-2 px-2 py-1 rounded hover:bg-muted">
                  <span className="font-medium">{lead.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {lead.email ? `${lead.email}${lead.phone ? " • " : ""}` : ""}
                    {lead.phone ?? ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-muted-foreground text-sm">Geen gekoppelde leads</div>
        )}
      </CardContent>
    </Card>
  );
};
