import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";
import { useParams } from "react-router-dom";
import { useDebounce } from "use-debounce";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import {
  useCreateProjectLead,
  useDeleteProjectLeads,
  useGetProjectLeads,
} from "@/zustand/hooks/useProject";
import { ProjectLeadReq, ProjectLeadRes } from "@/zustand/types/projectT";
import { FormProvider, useForm } from "react-hook-form";
import { ProjectLeadsDialog } from "./ProjectLeadsDialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Badge } from "@/components/ui/badge";

const defaultLeadValues: ProjectLeadReq = {
  leads: [],
};

export const ProjectLeadsTab: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const projectId = id || "";

  const [params, setParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 8 });
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 300);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const leadsQuery = useGetProjectLeads(projectId, params);
  const createLeadMutation = useCreateProjectLead(projectId);
  const deleteLeadMutation = useDeleteProjectLeads(projectId);

  const leads = (leadsQuery.data?.result?.data ?? []) as ProjectLeadRes[];
  const meta = leadsQuery.data?.result?.meta;

  const methods = useForm<ProjectLeadReq>({ defaultValues: defaultLeadValues });

  useEffect(() => {
    setParams((prev) => ({ ...prev, search: debouncedSearch, page: 1 }));
  }, [debouncedSearch]);

  const handleStore = (data: ProjectLeadReq) => {
    createLeadMutation.mutate(
      {
        leads: data.leads.map((lead) => (typeof lead === "string" ? lead : lead.value)),
      },
      {
        onSuccess: () => {
          methods.reset(defaultLeadValues);
          setIsDialogOpen(false);
        },
      }
    );
  };

  const handleDeleteLead = (leadId: string) => {
    setLeadToDelete(leadId);
    setConfirmDelete(true);
  };

  const handleConfirmDelete = async () => {
    if (!leadToDelete) return;
    await deleteLeadMutation.mutateAsync({ leadIds: [leadToDelete] });
    setConfirmDelete(false);
    setLeadToDelete(null);
  };

  const handleChangePage = (direction: "next" | "prev") => {
    setParams((prev) => ({
      ...prev,
      page: direction === "next" ? (prev.page ?? 1) + 1 : Math.max((prev.page ?? 1) - 1, 1),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Gekoppelde Leads</h2>
          <p className="text-sm text-muted-foreground">
            Beheer welke leads aan dit project gekoppeld zijn
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>Leads koppelen</Button>
      </div>

      <Input
        placeholder="Zoek gekoppelde leads..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="max-w-sm"
      />

      {leadsQuery.isLoading ? (
        <Card>
          <CardContent className="p-6 text-muted-foreground">Leads worden geladen...</CardContent>
        </Card>
      ) : leads.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            Er zijn nog geen leads gekoppeld aan dit project.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {leads.map((lead) => (
            <Card key={lead.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base">{lead.name}</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteLead(lead.id)}
                  disabled={deleteLeadMutation.isPending && leadToDelete === lead.id}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {lead.email && (
                  <div>
                    <span className="text-muted-foreground">E-mail:</span> {lead.email}
                  </div>
                )}
                {lead.phone && (
                  <div>
                    <span className="text-muted-foreground">Telefoon:</span> {lead.phone}
                  </div>
                )}
                {lead.created_at && (
                  <Badge variant="outline" className="mt-2">
                    Aangemaakt op {lead.created_at.split("T")[0]}
                  </Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {meta && leads.length > 0 && (
        <div className="flex justify-between pt-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleChangePage("prev")}
            disabled={meta.current_page <= 1}
          >
            Vorige
          </Button>
          <div className="text-sm text-muted-foreground">
            Pagina {meta.current_page} van {meta.last_page}
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleChangePage("next")}
            disabled={meta.current_page >= meta.last_page}
          >
            Volgende
          </Button>
        </div>
      )}

      <FormProvider {...methods}>
        <ProjectLeadsDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          handleStore={methods.handleSubmit(handleStore)}
        />
      </FormProvider>

      <ConfirmDialog
        open={confirmDelete}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleConfirmDelete}
        title="Lead ontkoppelen"
        description="Weet je zeker dat je deze lead wilt ontkoppelen? Deze actie kan niet ongedaan worden gemaakt."
        loading={deleteLeadMutation.isPending}
      />
    </div>
  );
};
