
import React, { useMemo, useState } from "react";
import { PipelineItemModal } from "./PipelineItemModal";
import { Badge } from "@/components/ui/badge";
import { formatIsoToDate } from "@/utils/format";
import { Mail, Phone } from "lucide-react";
import { PipelineCardRes, PipelineRes } from "@/zustand/types/pipelineT";

interface PipelineItemCardProps {
  item: PipelineRes;
  isDragging: boolean;
  stages: PipelineCardRes[];
  onStageChange: (itemId: string, stageId: string) => void;
}

export const PipelineItemCard: React.FC<PipelineItemCardProps> = ({
  item,
  isDragging,
  stages,
  onStageChange,
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  const previewSubtitle = useMemo(() => {
    if (item.lead?.email) return item.lead.email;
    if (item.lead?.phone) return item.lead.phone;
    return undefined;
  }, [item.lead?.email, item.lead?.phone]);

  return (
    <>
      <div
        className={`rounded-lg shadow border bg-white overflow-hidden hover:shadow-md cursor-pointer transition-all ${isDragging ? "shadow-lg scale-95 bg-accent/40" : ""}`}
        onClick={() => setModalOpen(true)}
      >
        <div className="p-3 space-y-3">
          <div className="flex flex-col gap-1">
            <span className="font-medium text-sm line-clamp-1">{item.moduleable?.name ?? "Onbekende lead"}</span>
            {previewSubtitle && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                {item.moduleable?.email ? <Mail className="h-3 w-3" /> : <Phone className="h-3 w-3" />}
                {previewSubtitle}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between text-xs">
            <Badge variant="secondary">Lead</Badge>
            <span className="text-muted-foreground">{formatIsoToDate(item.updated_at)}</span>
          </div>
        </div>
      </div>
      <PipelineItemModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        item={item}
        stages={stages}
        onStageChange={(stageId) => onStageChange(item.id, stageId)}
      />
    </>
  );
};
