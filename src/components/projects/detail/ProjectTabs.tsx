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
  projectOverview: ProjectOverviewRes;
}

export const ProjectTabs: React.FC<ProjectTabsProps> = ({
  projectOverview,
}) => {
  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 lg:grid-cols-9 w-full">
        <TabsTrigger value="overview">Overzicht</TabsTrigger>
        <TabsTrigger value="leads">Leads</TabsTrigger>
        <TabsTrigger value="appointments">Afspraken</TabsTrigger>
        <TabsTrigger value="expenses">Kosten</TabsTrigger>
        <TabsTrigger value="personnel">Personeel</TabsTrigger>
        <TabsTrigger value="documents">Documenten</TabsTrigger>
        <TabsTrigger value="photos">Foto's</TabsTrigger>
        <TabsTrigger value="sales">Verkoop</TabsTrigger>
        <TabsTrigger value="profit">Winstberekening</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-4">
        <ProjectOverview
          projectOverview={projectOverview}
        />
      </TabsContent>

      <TabsContent value="leads" className="space-y-4">
        <ProjectLeadsTab />
      </TabsContent>

      <TabsContent value="appointments" className="space-y-4">
        <ProjectAppointmentsTab />
      </TabsContent>

      <TabsContent value="expenses" className="space-y-4">
        <ProjectExpensesTab />
      </TabsContent>

      <TabsContent value="personnel" className="space-y-4">
        <ProjectPersonnelTab />
      </TabsContent>

      <TabsContent value="documents" className="space-y-4">
        <ProjectDocumentsTab />
      </TabsContent>

      <TabsContent value="photos" className="space-y-4">
        <ProjectPhotosTab />
      </TabsContent>

      <TabsContent value="sales" className="space-y-4">
        <ProjectSalesTab />
      </TabsContent>

      <TabsContent value="profit" className="space-y-4">
        <ProjectProfitTab />
      </TabsContent>
    </Tabs>
  );
};
