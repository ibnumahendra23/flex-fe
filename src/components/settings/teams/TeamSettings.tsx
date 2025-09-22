import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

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
  useRemoveMemberMyTeam
} from "@/zustand/hooks/useSetting";

import { TeamCompanyUserRes, TeamReq, TeamRes, TeamTypeEnum } from "@/zustand/types/teamT";
import { ParamGlobal } from "@/zustand/types/apiT";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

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

  const [params, setParams] = useState<ParamGlobal>({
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
  const addMemberMyTeamZ = useAddMemberMyTeam()
  const removeMemberMyTeamZ = useRemoveMemberMyTeam();

  const teams = getMyTeamsZ.data?.result.data ?? [];
  const salesTeams = teams.filter(team => team.type === TeamTypeEnum.SALES);
  const executiveTeams = teams.filter(team => team.type === TeamTypeEnum.EXECUTIVE);
  const teamTypes = [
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
    }
  ];

  const handleCreateTeam = () => {
    setTeamId(null);
    setModal((prev) => ({ ...prev, team: true }));
  };

  const handleStoreTeam = async (data: TeamReq) => {
    try {
      await createMyTeamZ.mutateAsync(data);
      await getMyTeamsZ.refetch();
      setModal((prev) => ({ ...prev, team: false }));
    } catch (err) {
      console.error("Failed to create team:", err);
    }
  };

  const handleShowTeam = (id: string) => {
    setTeamId(id);
    setCollapseId(id);
  };

  const handleEditTeam = (data: TeamRes) => {
    setTeamId(data.id);
    setModal((prev) => ({ ...prev, team: true }));
    // Set form data for editing if needed
  };

  const handleUpdateTeam = async (id: string, data: TeamReq) => {
    try {
      await updateMyTeamZ.mutateAsync({ id: id, formData: data });
      await getMyTeamsZ.refetch();
      setModal((prev) => ({ ...prev, team: false }));
    } catch (err) {
      console.error("Failed to update team:", err);
    }
  }


  const handleDeleteTeam = async (data: TeamRes) => {
    setTeamId(data.id);
    setModal((prev) => ({ ...prev, deleteTeam: true }));
  };

  const handleDestroyTeam = async (id: string) => {
    try {
      await deleteMyTeamZ.mutateAsync(id);
      await getMyTeamsZ.refetch();
      setTeamId(null);
      setModal((prev) => ({ ...prev, deleteTeam: false }));
    } catch (err) {
      console.error("Failed to destroy team:", err);
    }
  };


  //-- Add member handling
  const handleCreateMember = (team: TeamRes) => {
    setTeamId(team.id);
    setModal((prev) => ({ ...prev, member: true }));
  };

  const handleStoreMember = (data: {
    company_user_id: string | { value: string; label: string };
  }) => {
    const newData = {
      company_team_id: teamId ?? "",
      company_user_id: typeof data.company_user_id === "string" ? data.company_user_id : data.company_user_id.value
    };

    try {
      addMemberMyTeamZ.mutateAsync({ formData: newData });
      setModal((prev) => ({ ...prev, member: false }));
      getMyTeamZ.refetch();
    } catch (err) {
      console.error("Failed to add member to team:", err);
    }
  }

  const handleDeleteMember = (member: TeamCompanyUserRes) => {
    setMemberId(member.id);
    setModal((prev) => ({ ...prev, deleteMember: true }));
  };


  const handleDestroyMember = async (id: string) => {
    try {
      await removeMemberMyTeamZ.mutateAsync(id);
      await getMyTeamZ.refetch();
      setMemberId(null);
      setModal((prev) => ({ ...prev, deleteMember: false }));
    } catch (err) {
      console.error("Failed to remove member from team:", err);
    }
  };


  return (
    <Card>
      <div className="flex flex-row items-center justify-between">
        <CardHeader>
          <CardTitle>Teams beheren</CardTitle>
          <CardDescription>
            Voeg nieuwe teams toe of bewerk bestaande teams.
          </CardDescription>
        </CardHeader>
        <div className="p-6">
          <Button onClick={handleCreateTeam}>
            <span className="flex flex-row items-center gap-2">
              <PlusIcon className="h-4 w-4" />
              Voeg team toe
            </span>
          </Button>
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
                handleDeleteTeam={handleDeleteTeam}
                handleEditTeam={handleEditTeam}
                handleDeleteMember={handleDeleteMember}
                teams={teamType.teams}
                employees={getMyTeamZ?.data?.result.company_users ?? []}
              />
            ))}
          </div>
        )}

        <AddTeamDialog
          open={modal.team}
          onOpenChange={(open) => {
            if (!open) {
              setTeamId(null);
              setModal((prev) => ({ ...prev, team: false }));
            }
          }}
          onStore={handleStoreTeam}
          onUpdate={handleUpdateTeam}
          teamId={teamId ?? ""}
          team={getMyTeamsZ.data?.result.data.find(team => team.id === teamId) ?? null}
        />

        <ConfirmDialog
          open={!!modal.deleteTeam}
          onCancel={() => setModal((prev) => ({ ...prev, deleteTeam: false }))}
          onConfirm={() => {
            if (teamId) handleDestroyTeam(teamId);
          }}
          title="Confirm Deletion"
          description="Weet je zeker dat je dit team wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."
        />

        <ConfirmDialog
          open={!!modal.deleteMember}
          onCancel={() => setModal((prev) => ({ ...prev, deleteMember: false }))}
          onConfirm={() => {
            if (memberId) handleDestroyMember(memberId);
          }}
          title="Bevestig Verwijdering"
          description="Weet je zeker dat je deze teamlid wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."
        />

        <AddTeamMemberDialog
          open={modal.member}
          onOpenChange={(open) => {
            if (!open) {
              setTeamId(null);
              setModal((prev) => ({ ...prev, member: false }));
            }
          }}
          onSubmit={handleStoreMember}
        />
      </CardContent>
    </Card>
  );
};