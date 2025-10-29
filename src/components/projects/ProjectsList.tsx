
import React, { useState } from "react";
import { ProjectsHeader } from "./ProjectsHeader";
import { Layout } from "../layout/Layout";

import { ProjectsTable } from "./ProjectsTable";
import { ProjectsKPIs } from "./ProjectsKPIs";
import { ProjectWizard } from "./wizard/ProjectWizard";
import { useDeleteProject, useGetProjectListSummary, useGetProjects } from "@/zustand/hooks/useProject";
import { ParamGlobal } from "@/zustand/types/apiT";
import { ProjectRes } from "@/zustand/types/projectT";
import { useNavigate } from "react-router-dom";



export const ProjectsList: React.FC = () => {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<"table" | "card">("table");
  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });
  const [modal, setModal] = useState({
    create: false,
  })

  const getProjectsZ = useGetProjects(params);
  const getProjectListSummaryZ = useGetProjectListSummary();
  const deleteProjectZ = useDeleteProject();

  const projects = getProjectsZ.data?.result.data ?? [];
  const projectSummary = getProjectListSummaryZ.data?.result ?? null;

  const handleCreate = () => {
    setModal({ ...modal, create: true });
  }

  const handleEdit = (data: ProjectRes) => {
    navigate(`/projects/edit/${data.id}`);
  }

  const handleShow = (data: ProjectRes) => {
    navigate(`/projects/${data.id}`);
  }

  const handleDelete = async (ids: ProjectRes[]) => {
    const projectIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    await deleteProjectZ.mutateAsync({
      ids: projectIds,
      force: false
    });
  };

  const handleViewChange = (view: "table" | "card") => {
    setCurrentView(view);
  };

  return (
    <Layout>
      <ProjectsHeader
        onCreateClick={handleCreate}
        currentView={currentView}
        onViewChange={handleViewChange}
      />

      <ProjectsKPIs
        projects={projects}
        summary={projectSummary}
        isLoading={getProjectListSummaryZ.isLoading}
      />

      {/* <ProjectsFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      /> */}

      <ProjectsTable
        params={params}
        setParams={setParams}
        onEdit={handleEdit}
        onShow={handleShow}
        onDelete={handleDelete}
        getProjectsZ={getProjectsZ}
      />


      {/* {currentView === "table" ? (
        ) : (
          <ProjectsCardView projects={paginatedProjects} />
      )} */}

      {/* <ProjectsPagination
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        totalItems={filteredProjects.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
      /> */}

      <ProjectWizard
        isOpen={modal.create}
        onOpenChange={(open) => setModal({ ...modal, create: open })}
      />
    </Layout>
  );
};
