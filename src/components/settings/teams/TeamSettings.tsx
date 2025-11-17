import React, { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, PlusIcon } from "lucide-react";

import { AddTeamMemberDialog } from "./AddTeamMemberDialog";
import { AddTeamDialog } from "./components/AddTeamDialog";
import { TeamTypeSection } from "./components/TeamTypeSection";

import {
  useGetMyTeam,
  useGetMyTeams,
  useCreateMyTeam,
  useDeleteMyTeam,
  useUpdateMyTeam,
  useAddMemberMyTeam,
  useRemoveMemberMyTeam,
} from "@/zustand/hooks/useSetting";

import { TeamCompanyUserRes, TeamReq, TeamRes, TeamTypeEnum } from "@/zustand/types/teamT";
import { ParamGlobal } from "@/zustand/types/apiT";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCrudPermission } from "@/hooks/usePermission";

export const TeamSettings: React.FC = () => {
  const [teamId, setTeamId] = useState<string | null>(null);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [collapseId, setCollapseId] = useState<string>("");

  const [modal, setModal] = useState({
    member: false,
    team: false,
    deleteMember: false,
    deleteTeam: false,
  });

  const [params] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const getMyTeamsZ = useGetMyTeams(params);
  const getMyTeamZ = useGetMyTeam(collapseId ?? "");
  const createMyTeamZ = useCreateMyTeam();
  const updateMyTeamZ = useUpdateMyTeam();
  const deleteMyTeamZ = useDeleteMyTeam();
  const addMemberMyTeamZ = useAddMemberMyTeam();
  const removeMemberMyTeamZ = useRemoveMemberMyTeam();

  const teamPermissions = useCrudPermission("settings.team");
  const canCreateTeam = teamPermissions.create;
  const canUpdateTeam = teamPermissions.update;
  const canDeleteTeam = teamPermissions.delete;
  const canManageMembers = teamPermissions.update || teamPermissions.create;

  const teams = getMyTeamsZ.data?.result.data ?? [];
  const salesTeams = useMemo(() => teams.filter((team) => team.type === TeamTypeEnum.SALES), [teams]);
  const executiveTeams = useMemo(
    () => teams.filter((team) => team.type === TeamTypeEnum.EXECUTIVE),
    [teams]
  );

  const teamTypes = useMemo(
    () => [
      {
        id: "sales",
        name: "Sales Teams",
        description: "Beheer je sales teams en hun leden.",
        type: TeamTypeEnum.SALES,
        teams: salesTeams,
      },
      {
        id: "executive",
        name: "Executive Teams",
        description: "Beheer je executive teams en hun leden.",
        type: TeamTypeEnum.EXECUTIVE,
        teams: executiveTeams,
      },
    ],
    [salesTeams, executiveTeams]
  );

  const selectedTeamMembers = getMyTeamZ.data?.result.company_users ?? [];

  const handleOpenModal = (key: keyof typeof modal, value: boolean) => {
    setModal((prev) => ({ ...prev, [key]: value }));
  };

  const handleCreateTeam = () => {
    if (!canCreateTeam) return;
    setTeamId(null);
    handleOpenModal("team", true);
  };

  const handleStoreTeam = async (data: TeamReq) => {
    if (!canCreateTeam) return;
    try {
      await createMyTeamZ.mutateAsync(data);
      await getMyTeamsZ.refetch();
      handleOpenModal("team", false);
    } catch (err) {
      console.error("Failed to create team:", err);
    }
  };

  const handleShowTeam = (id: string) => {
    setTeamId(id);
    setCollapseId(id);
  };

  const handleEditTeam = (data: TeamRes) => {
    if (!canUpdateTeam) return;
    setTeamId(data.id);
    handleOpenModal("team", true);
  };

  const handleUpdateTeam = async (id: string, data: TeamReq) => {
    if (!canUpdateTeam) return;
    try {
      await updateMyTeamZ.mutateAsync({ id, formData: data });
      await getMyTeamsZ.refetch();
      handleOpenModal("team", false);
    } catch (err) {
      console.error("Failed to update team:", err);
    }
  };

  const handleDeleteTeam = (data: TeamRes) => {
    if (!canDeleteTeam) return;
    setTeamId(data.id);
    handleOpenModal("deleteTeam", true);
  };

  const handleDestroyTeam = async () => {
    if (!canDeleteTeam) return;
    try {
      await deleteMyTeamZ.mutateAsync(teamId ?? "");
      await getMyTeamsZ.refetch();
      setTeamId(null);
    } catch (err) {
      console.error("Failed to destroy team:", err);
    } finally {
      handleOpenModal("deleteTeam", false);
    }
  };

  const handleCreateMember = (team: TeamRes) => {
    if (!canManageMembers) return;
    setTeamId(team.id);
    handleOpenModal("member", true);
  };

  const handleStoreMember = (data: { company_user_id: string | { value: string; label: string } }) => {
    if (!canManageMembers) return;
    const newData = {
      company_team_id: teamId ?? "",
      company_user_id:
        typeof data.company_user_id === "string" ? data.company_user_id : data.company_user_id.value,
    };

    addMemberMyTeamZ
      .mutateAsync({ formData: newData })
      .then(() => getMyTeamZ.refetch())
      .then(() => handleOpenModal("member", false))
      .catch((err) => console.error("Failed to add member to team:", err));
  };

  const handleDeleteMember = (member: TeamCompanyUserRes) => {
    if (!canManageMembers) return;
    setMemberId(member.company_team_user_id);
    handleOpenModal("deleteMember", true);
  };

  const handleDestroyMember = async () => {
    if (!canManageMembers) return;
    try {
      const ids = memberId ? [memberId] : [];
      await removeMemberMyTeamZ.mutateAsync({ teamId: teamId ?? "", ids });
      await getMyTeamZ.refetch();
    } catch (err) {
      console.error("Failed to remove member from team:", err);
    } finally {
      setMemberId(null);
      handleOpenModal("deleteMember", false);
    }
  };

  const isTeamDialogReadOnly = teamId ? !canUpdateTeam : !canCreateTeam;

  return (
    <Card>
      <div className="flex flex-row items-center justify-between">
        <CardHeader>
          <CardTitle>Teams beheren</CardTitle>
          <CardDescription>Voeg nieuwe teams toe of bewerk bestaande teams.</CardDescription>
        </CardHeader>
        <div className="p-6">
          {canCreateTeam && (
            <Button onClick={handleCreateTeam}>
              <span className="flex flex-row items-center gap-2">
                <PlusCircle className="mr-2 h-4 w-4" />
                Voeg team toe
              </span>
            </Button>
          )}
        </div>
      </div>

      <CardContent>
        {getMyTeamsZ.isLoading ? (
          <div className="flex items-center justify-center h-40">
            <p>Loading teams...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {teamTypes.map((teamType) => (
              <TeamTypeSection
                key={teamType.id}
                title={teamType.name}
                description={teamType.description}
                collapseId={collapseId}
                handleCreateMember={handleCreateMember}
                handleShowTeam={handleShowTeam}
                handleEditTeam={handleEditTeam}
                handleDeleteTeam={handleDeleteTeam}
                handleDeleteMember={handleDeleteMember}
                teams={teamType.teams}
                employees={collapseId === "" ? [] : selectedTeamMembers}
                canCreate={canCreateTeam}
                canUpdate={canUpdateTeam}
                canDelete={canDeleteTeam}
                canManageMembers={canManageMembers}
              />
            ))}
          </div>
        )}
      </CardContent>

      <AddTeamDialog
        open={modal.team}
        onOpenChange={(open) => {
          if (!open) {
            setTeamId(null);
          }
          handleOpenModal("team", open);
        }}
        onStore={handleStoreTeam}
        onUpdate={handleUpdateTeam}
        teamId={teamId ?? undefined}
        team={teamId ? teams.find((team) => team.id === teamId) ?? null : null}
        readOnly={isTeamDialogReadOnly}
      />

      <AddTeamMemberDialog
        open={modal.member}
        onOpenChange={(open) => {
          if (!open) {
            setTeamId(null);
          }
          handleOpenModal("member", open);
        }}
        onSubmit={handleStoreMember}
        readOnly={!canManageMembers}
      />

      <ConfirmDialog
        open={modal.deleteTeam}
        onCancel={() => handleOpenModal("deleteTeam", false)}
        onConfirm={handleDestroyTeam}
        title="Verwijder team"
        description="Weet je zeker dat je dit team wil verwijderen?"
        isConfirm
        confirmDisabled={!canDeleteTeam}
      />

      <ConfirmDialog
        open={modal.deleteMember}
        onCancel={() => handleOpenModal("deleteMember", false)}
        onConfirm={handleDestroyMember}
        title="Verwijder medewerker"
        description="Weet je zeker dat je deze medewerker wil verwijderen uit het team?"
        isConfirm
        confirmDisabled={!canManageMembers}
      />
    </Card>
  );
};
