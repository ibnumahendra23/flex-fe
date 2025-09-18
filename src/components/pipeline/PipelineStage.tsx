
import React, { useEffect, useMemo, useState } from "react";
import { PipelineStage as PipelineStageType, PipelineItem } from "@/types/pipeline";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import { PipelineItemCard } from "./PipelineItemCard";
import { ColorPopover } from "./ColorPopover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical } from "lucide-react";

interface PipelineStageProps {
  stage: PipelineStageType;
  items: PipelineItem[];
  stages: PipelineStageType[];
  onStageUpdate: (stageId: string, updates: Partial<PipelineStageType>) => void;
  onItemStageChange: (itemId: string, newStageId: string) => void;
  onStageEdit: (stage: PipelineStageType) => void;
  onStageDelete: (stageId: string) => void;
}

export const PipelineStage: React.FC<PipelineStageProps> = ({
  stage,
  items,
  stages,
  onStageUpdate,
  onItemStageChange,
  onStageEdit,
  onStageDelete,
}) => {
  const stageItems = items
    .filter((item) => item.stageId === stage.id)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const [color, setColor] = useState(stage.color);
  const sortedStages = useMemo(() => [...stages].sort((a, b) => a.order - b.order), [stages]);

  const handleColorChange = (value: string) => {
    setColor(value);
    onStageUpdate(stage.id, { ...stage, color: value });
  };

  useEffect(() => {
    setColor(stage.color);
  }, [stage.color]);

  return (
    <div
      className="bg-white/95 rounded-xl shadow-[0_2px_6px_rgba(50,50,94,0.06)] border border-gray-200 min-w-[280px] max-w-xs w-full flex-shrink-0 h-fit max-h-full transition-shadow hover:shadow-lg flex flex-col"
      style={{ borderColor: color }}
    >
      <div className="px-4 pt-3 pb-2 border-b flex items-center justify-between rounded-t-xl bg-white/90">
        <div className="flex items-center gap-2">
          <ColorPopover value={color} onChange={handleColorChange} />
          <span className="text-base font-medium">{stage.name}</span>
          <span className="text-xs text-muted-foreground">({stageItems.length})</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onStageEdit(stage)}>Bewerken</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => onStageDelete(stage.id)}>
              Verwijderen
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Droppable droppableId={stage.id} type="pipelineItem">
        {(provided, snapshot) => (
          <div
            className={`p-2 min-h-[150px] max-h-[60vh] overflow-y-auto space-y-2 transition-colors flex-1 ${snapshot.isDraggingOver ? 'bg-accent/30' : ''}`}
            ref={provided.innerRef}
            {...provided.droppableProps}
            style={{ background: snapshot.isDraggingOver ? "#f1f0fb" : "transparent" }}
          >
            {stageItems.map((item, index) => (
              <Draggable key={item.id} draggableId={item.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className="draggable-item"
                  >
                    <PipelineItemCard
                      item={item}
                      isDragging={snapshot.isDragging}
                      stages={sortedStages}
                      onStageChange={(itemId, newStageId) => onItemStageChange(itemId, newStageId)}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
            {stageItems.length === 0 && (
              <div className="flex items-center justify-center h-24 text-sm text-muted-foreground border border-dashed rounded-lg bg-gray-50">
                Sleep items hier
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
};
