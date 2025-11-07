import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProjectOverview } from "./tabs/ProjectOverview";
import { ProjectPersonnelTab } from "./tabs/ProjectPersonnelTab";
import { ProjectDocumentsTab } from "./tabs/ProjectDocumentsTab";
import { ProjectOverviewRes } from "@/zustand/types/projectT";
import { ProjectPhotosTab } from "./tabs/ProjectPhotosTab";
import { ProjectProfitTab } from "./tabs/ProjectProfitTab";
import { ProjectAppointmentsTab } from "./tabs/ProjectAppointmentsTab";
import { ProjectExpensesTab } from "./tabs/ProjectExpensesTab";
import { ProjectLeadsTab } from "./tabs/ProjectLeadsTab";
import { ProjectSalesTab } from "./tabs/ProjectSalesTab";

interface ProjectTabsProps {
  projectId: string;
  projectOverview: ProjectOverviewRes;
  value: string;
  onValueChange: (nextValue: string) => void;
}

export const ProjectTabs: React.FC<ProjectTabsProps> = ({
  projectId,
  projectOverview,
  value,
  onValueChange,
}) => {
  return (
    <Tabs value={value} onValueChange={onValueChange} className="space-y-4">
      <TabsList className="flex w-full flex-wrap gap-2 overflow-x-auto border-b bg-transparent p-0">
        {[
          { value: "overview", label: "Overzicht" },
          { value: "leads", label: "Leads" },
          { value: "appointments", label: "Afspraken" },
          { value: "expenses", label: "Kosten" },
          { value: "personnel", label: "Personeel" },
          { value: "documents", label: "Documenten" },
          { value: "photos", label: "Foto's" },
          { value: "sales", label: "Verkoop" },
          { value: "profit", label: "Winstberekening" },
        ].map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="rounded-none border-b-2 border-transparent px-3 py-2 text-sm font-medium data-[state=active]:border-primary data-[state=active]:text-primary"
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="overview" className="space-y-4">
        <ProjectOverview
          projectId={projectId}
          projectOverview={projectOverview}
        />
      </TabsContent>

      <TabsContent value="leads" className="space-y-4">
        <ProjectLeadsTab projectId={projectId} />
      </TabsContent>

      <TabsContent value="appointments" className="space-y-4">
        <ProjectAppointmentsTab projectId={projectId} />
      </TabsContent>

      <TabsContent value="expenses" className="space-y-4">
        <ProjectExpensesTab projectId={projectId} />
      </TabsContent>

      <TabsContent value="personnel" className="space-y-4">
        <ProjectPersonnelTab projectId={projectId} />
      </TabsContent>

      <TabsContent value="documents" className="space-y-4">
        <ProjectDocumentsTab projectId={projectId} />
      </TabsContent>

      <TabsContent value="photos" className="space-y-4">
        <ProjectPhotosTab projectId={projectId} />
      </TabsContent>

      <TabsContent value="sales" className="space-y-4">
        <ProjectSalesTab projectId={projectId} />
      </TabsContent>

      <TabsContent value="profit" className="space-y-4">
        <ProjectProfitTab projectId={projectId} />
      </TabsContent>
    </Tabs>
  );
};
