
import React from "react";
import { MapPin, FileText, History, Info, Home, EllipsisVerticalIcon, TrashIcon, PencilIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadNoteRes, LeadRes } from "@/zustand/types/leadT";
import { formatAddressToString, formatIsoToDate } from "@/utils/format";
import { Textarea } from "../ui/textarea";
import { useForm, useFormContext } from "react-hook-form";
import { AppointmentNoteReq, AppointmentNoteRes } from "@/zustand/types/appointmentT";
import MapsEmbed from "../ui/maps-embed";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";

interface LeadInfoCardProps {
  lead: LeadRes;
  historyEntries?: {
    type: string;
    description: string;
    date: string;
  }[];
  notes?: AppointmentNoteRes[];
  isRescheduled?: boolean;
  rescheduleReason?: string;
  showMapButton?: boolean;
  description?: string;
  wozValue?: number;
  handleEditNote: (note: AppointmentNoteRes) => void;
  handleDeleteNote: (note: AppointmentNoteRes) => void;
  handleMoreNote: () => void;
  refNote: React.RefObject<HTMLDivElement>;
  hasMoreNote: boolean;
}

export const LeadInfoCard: React.FC<LeadInfoCardProps> = ({
  lead,
  historyEntries = [],
  notes = [],
  isRescheduled = false,
  rescheduleReason,
  showMapButton = false,
  description,
  wozValue,
  handleEditNote,
  handleDeleteNote,
  handleMoreNote,
  refNote,
  hasMoreNote
}) => {

  const {
    register,
    formState: { errors },
  } = useFormContext<AppointmentNoteReq>();

  return (
    <div className="bg-[#F9FAFC] rounded-2xl border border-[#F1F1F1] shadow-sm overflow-hidden w-full animate-fade-in">
      <div className="p-1 sm:p-5 flex flex-col gap-2">
        <div className="grid grid-cols-1">
          <div className="bg-white rounded-xl p-4 shadow-sm flex-1 flex flex-col">
            <div className="flex items-center flex-col sm:flex-row gap-2 justify-between items-start">
              <div className="w-full sm:w-fit space-y-0">
                <h3 className="text-xs uppercase text-[#6B7280] font-medium">Klant</h3>
                <p className="text-lg font-semibold text-[#1A1F2C]">{lead.name}</p>
                <div className="flex items-center gap-1 text-[#1A1F2C]">
                  <MapPin className="hidden sm:block w-3 h-3 text-[#6B7280]" />
                  <span className="text-[11px]">{formatAddressToString(lead.address)}</span>
                </div>
              </div>

              {wozValue && (
                <div className="w-full sm:w-fit flex justify-between sm:flex-col gap-2 bg-[#F0F9FF] px-3 py-1.5 rounded-lg">
                  <span className="text-sm text-[#0369A1] font-medium">WOZ WARDE</span>
                  <p className="text-sm text-[#0369A1] font-bold">€{wozValue.toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#F1F1F1]">
            <MapsEmbed address={lead.address} height="100%" />
          </div>

          {/* <div className="bg-white rounded-xl p-4 shadow-sm border border-[#F1F1F1]">
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-[#1EAEDB]/10 rounded-full p-1.5">
                <History className="w-4 h-4 text-[#1EAEDB]" />
              </div>
              <h4 className="font-semibold text-[#23262F]">Geschiedenis</h4>
            </div>
            <div className="max-h-48 overflow-y-auto pr-1 space-y-2">
              {isRescheduled && rescheduleReason && (
                <div className="bg-[#0EA5E9]/10 p-2 rounded text-sm border-l-2 border-[#0EA5E9]">
                  <span className="font-medium text-[#0EA5E9]">Afspraak verzet:</span>
                  <p className="text-[#1A1F2C] mt-1">{rescheduleReason}</p>
                  <span className="text-xs text-gray-500 block mt-1">
                    {historyEntries.length > 0 ? historyEntries[0].date : ""}
                  </span>
                </div>
              )}
              {historyEntries.length > 0 ? historyEntries.map((entry, i) => (
                <div key={i} className="bg-[#F9F8FF] p-2 rounded text-sm text-[#403E43] border-l-2 border-[#1EAEDB]">
                  <span className="font-medium text-[#1A1F2C]">{entry.type}:</span>
                  <p className="text-[#403E43] mt-0.5">{entry.description}</p>
                  <span className="text-xs text-gray-500 block mt-0.5">{entry.date}</span>
                </div>
              )) : !isRescheduled ? (
                <p className="text-gray-400 text-sm italic">Geen geschiedenis beschikbaar</p>
              ) : null}
            </div>
          </div> */}
        </div>


        {/* Notes, History & Map Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm flex flex-[2] flex-col gap-2">
            <Textarea
              id="notes"
              placeholder="Interne notities voor deze offerte"
              rows={6}
              rules={{
                register,
                name: "note",
                options: {
                  required: "Notities zijn verplicht",
                },
                errors,
              }}
            />

            <Button type="submit" variant="default" size="sm">
              Opslaan
            </Button>
          </div>

          <TooltipProvider>
            <div
              ref={refNote}
              className="bg-white rounded-xl p-4 shadow-sm border border-[#F1F1F1] 
              max-h-[214px] overflow-y-auto space-y-2">
              {notes.length > 0 ? (
                notes.map((data) => (
                  <div
                    key={data.id}
                    className="bg-[#F9F8FF] p-2 rounded text-sm text-[#403E43] border-l-2 space-y-5 border-[#7E69AB]"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <p className="truncate max-w-[calc(100%-3rem)]">{data.note}</p>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">{data.note}</p>
                        </TooltipContent>
                      </Tooltip>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <EllipsisVerticalIcon className="min-w-4 h-4 w-4 text-gray-500" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {/* TODO: If can edit */}
                          {/* <DropdownMenuItem
                            onClick={() => handleEditNote(data)}
                          >
                            <PencilIcon className="h-4 w-4 mr-2" />
                            <span className="text-sm">Bewerken</span>
                          </DropdownMenuItem> */}
                          <DropdownMenuItem
                            onClick={() => handleDeleteNote(data)}
                          >
                            <TrashIcon className="h-4 w-4 mr-2" />
                            <span className="text-sm">Verwijderen</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {data.created_by && (
                      <div className="flex justify-between items-center text-gray-500">
                        <span className="truncate max-w-[60%] text-[11px]">{data.created_by.name}</span>
                        <span className="text-[11px]">{formatIsoToDate(data.created_at)}</span>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-sm italic">
                  Geen notities beschikbaar
                </p>
              )}

              {/* Show more */}
              {hasMoreNote && (
                <div className="flex justify-center mt-2">
                  <Button type="button" onClick={handleMoreNote} variant="link" size="sm" className="">
                    Meer notities laden
                  </Button>
                </div>
              )}
            </div>
          </TooltipProvider>
        </div>
      </div>
    </div >
  );
};
