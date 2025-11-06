
import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, PencilIcon, TrashIcon, UserPlus, XIcon } from "lucide-react";
// import { CompanyTeam } from "@/types/company";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@radix-ui/react-accordion";
// import { useSelector } from "react-redux";
// import { RootState } from "@/store";
import { TeamCompanyUserRes, TeamRes } from "@/zustand/types/teamT";

interface TeamTypeSectionProps {
  title: string;
  description: string;
  collapseId: string;
  handleCreateMember: (data: TeamRes) => void;
  handleShowTeam: (id: string) => void;
  handleEditTeam: (data: TeamRes) => void;
  handleDeleteTeam: (data: TeamRes) => void;
  handleDeleteMember: (data: TeamCompanyUserRes) => void;
  teams?: TeamRes[];
  employees?: TeamCompanyUserRes[];
  canCreate?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  canManageMembers?: boolean;
}

export const TeamTypeSection: React.FC<TeamTypeSectionProps> = ({
  title,
  description,
  collapseId,
  handleCreateMember,
  handleShowTeam,
  handleEditTeam,
  handleDeleteTeam,
  handleDeleteMember,
  teams = [],
  employees = [],
  canCreate = false,
  canUpdate = false,
  canDelete = false,
  canManageMembers = false,
}) => {

  // const settingTeamShowRedux = useSelector((state: RootState) => state.setting.team.show);

  return (
    <div className="flex flex-col gap-2 bg-gray-50 rounded-lg shadow-sm">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-gray-500">({description})</p>
      </div>
      {teams.length > 0 ? (
        <Accordion type="single" collapsible className="w-full rounded-lg border bg-white shadow-sm"
          value={collapseId}
          onValueChange={(value) => handleShowTeam(value)}
        >
          {teams.map((team) => (
            <AccordionItem
              value={team.id}
              key={team.id}
              className="border-b last:border-b-0 transition hover:shadow-md"
            >
              <AccordionTrigger asChild>
                <div className="flex justify-between w-full gap-2 items-center px-4 py-3 font-semibold text-gray-800 cursor-pointer transition-all">
                  <div className="flex justify-between w-full items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-md" style={{ backgroundColor: team.color }} />
                      <div className="flex flex-col">
                        <p className="text-left">{team.name}</p>
                        <p className="text-left text-[12px]">{team.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {canManageMembers && (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCreateMember(team);
                          }}
                          className="text-foreground"
                        >
                          <UserPlus className="h-4 w-4" />
                        </Button>
                      )}

                      {canUpdate && (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditTeam(team);
                          }}
                          className="text-foreground"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </Button>
                      )}

                      {canDelete && (
                        <Button
                          variant="link"
                          className="text-foreground hover:text-red-500"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTeam(team);
                          }}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
                </div>
              </AccordionTrigger>
              <AccordionContent className="overflow-hidden px-6 py-4 bg-gray-50 text-sm text-gray-700 transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <div className="flex flex-col gap-2">
                  <span className="font-medium">Teamleden:</span>
                  {employees.length > 0 ? (
                    <ul className="list-disc pl-5">
                      {employees.map((member: TeamCompanyUserRes) => (
                        <li key={member.id} className="text-gray-600">
                          {member.name} ({member.email}){" "}
                          {canManageMembers && (
                            <XIcon
                              className="inline h-4 w-4 cursor-pointer text-red-500"
                              onClick={() => handleDeleteMember(member)}
                            />
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500">Geen teamleden gevonden.</p>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      ) : (
        <div className="text-gray-500 text-[14px]">
          Geen teams beschikbaar. Maak een team aan om leden toe te voegen.
        </div>
      )}
    </div>
  );
};
