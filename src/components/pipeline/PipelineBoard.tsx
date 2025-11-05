
import React from "react";
import { PipelineStage as PipelineStageComponent } from "./PipelineStage";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { ScrollArea } from "@/components/ui/scroll-area";

import { PipelineCardRes, PipelineRes } from "@/zustand/types/pipelineT";

interface PipelineBoardProps {
  stages: PipelineCardRes[];
  items: PipelineRes[];
  onItemMove: (itemId: string, newStageId: string) => void;
  onItemReorder: (stageId: string, fromIndex: number, toIndex: number) => void;
  onStageUpdate: (stage: PipelineCardRes, updates: Partial<PipelineCardRes>) => void;
  onStageEdit: (stage: PipelineCardRes) => void;
  onStageDelete: (card: PipelineCardRes) => void;
}

export const PipelineBoard: React.FC<PipelineBoardProps> = ({
  stages,
  items,
  onItemMove,
  onItemReorder,
  onStageUpdate,
  onStageEdit,
  onStageDelete,
}) => {
  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    // Zelfde kolom = reorder:
    if (
      destination.droppableId === source.droppableId &&
      destination.index !== source.index
    ) {
      onItemReorder(destination.droppableId, source.index, destination.index);
      return;
    }
    // Anderes kolom = move:
    if (destination.droppableId !== source.droppableId) {
      onItemMove(draggableId, destination.droppableId);
    }
  };

  if (!stages.length) {
    return (
      <div className="h-[calc(100vh-12rem)] w-full bg-card rounded-lg border shadow-sm flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Geen pijplijngegevens beschikbaar.</p>
      </div>
    );
  }
  const sortedStages = [...stages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="h-full w-full p-4 bg-card rounded-lg border shadow-sm overflow-hidden xl:max-w-[77vw] 2xl:max-w-[79vw]">
      <DragDropContext onDragEnd={handleDragEnd}>
        <ScrollArea className="h-full" orientation="horizontal">
          <div className="pb-4">
            <div className="flex gap-4 flex-nowrap">
              {sortedStages.map((stage) => (
                <PipelineStageComponent
                  key={stage.id}
                  stage={stage}
                  stages={sortedStages}
                  items={items}
                  onStageUpdate={onStageUpdate}
                  onItemStageChange={onItemMove}
                  onStageEdit={onStageEdit}
                  onStageDelete={onStageDelete}
                />
              ))}
            </div>
          </div>
        </ScrollArea>
      </DragDropContext>
    </div>
  );
};
