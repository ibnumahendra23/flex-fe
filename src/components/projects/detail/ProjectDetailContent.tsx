
import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectHeader } from "./ProjectHeader";
import { ProjectTabs } from "./ProjectTabs";
import { useGetProjectOverview, useGetProjectSummary } from "@/zustand/hooks/useProject";
import { ProjectOverviewRes, ProjectSummaryRes } from "@/zustand/types/projectT";
import NotFound from "@/pages/NotFound";
import { ProjectDetailActions } from "./ProjectDetailActions";
import { ProjectDetailSkeleton } from "./ProjectDetailSkeleton";


const defaultProjectOverview: ProjectOverviewRes = {
  id: "",
  company_id: "",
  name: "",
  description: "",
  status: "active",
  start_date: "",
  budget: 0,
  profit: 0,
  total_document_quote: 0,
  total_document_agreement: 0,
  total_document_invoice: 0,
  address: {
    street: "",
    postal_code: "",
    house_number: "",
    house_number_addition: undefined,
    city: "",
    province: "",
    created_at: "",
    updated_at: ""
  },
  project_leads: [],
  end_date: "",
  created_at: "",
  updated_at: ""
}

const defaultProjectSummary: ProjectSummaryRes = {
  budget: 0,
  revenue: 0,
  income: 0,
  costs: 0,
  profit: 0
}



export const ProjectDetailContent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = id ?? "";

  const getProjectOverviewZ = useGetProjectOverview(projectId);
  const getProjectSummaryZ = useGetProjectSummary(projectId);
  const [activeTab, setActiveTab] = useState("overview");

  const projectOverview = useMemo<ProjectOverviewRes>(() => {
    if (getProjectOverviewZ.data?.result) {
      return {
        ...defaultProjectOverview,
        ...getProjectOverviewZ.data.result,
      };
    }
    return defaultProjectOverview;
  }, [getProjectOverviewZ.data?.result]);

  const projectSummary = useMemo<ProjectSummaryRes>(() => {
    if (getProjectSummaryZ.data?.result) {
      return {
        ...defaultProjectSummary,
        ...getProjectSummaryZ.data.result,
      };
    }
    return defaultProjectSummary;
  }, [getProjectSummaryZ.data?.result]);

  if (!projectId) {
    return <NotFound />;
  }

  if (getProjectOverviewZ.isError) {
    return <NotFound />;
  }

  const isLoading = getProjectOverviewZ.isLoading || getProjectSummaryZ.isLoading;

  const handleNavigateBack = () => navigate("/projects");
  const handleOpenPortal = () => navigate(`/portal/${id ?? ""}`);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleNavigateBack}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Terug naar projecten
          </Button>
          <Button variant="outline" size="sm" onClick={handleOpenPortal}>
            <ExternalLink className="mr-2 h-4 w-4" />
            Bekijk klantportaal
          </Button>
        </div>
      </div>

      {isLoading ? (
        <ProjectDetailSkeleton />
      ) : (
        <>
          <ProjectHeader projectOverview={projectOverview} projectSummary={projectSummary} />

          {/* <ProjectDetailActions onSelectTab={setActiveTab} /> */}

          <ProjectTabs
            projectId={projectId}
            projectOverview={projectOverview}
            value={activeTab}
            onValueChange={setActiveTab}
          />
        </>
      )}
    </div>
  );
};
