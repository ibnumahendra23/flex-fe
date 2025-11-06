
import React, { memo, useMemo } from "react";
import { PipelineStage as PipelineStageComponent } from "./PipelineStage";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { ScrollArea } from "@/components/ui/scroll-area";

import { PipelineCardRes, PipelineRes } from "@/zustand/types/pipelineT";

interface PipelineBoardProps {
  stages: PipelineCardRes[];
  items?: PipelineRes[];
  itemsByStage?: Record<string, PipelineRes[]>;
  onItemMove: (itemId: string, newStageId: string) => void;
  onItemReorder: (stageId: string, fromIndex: number, toIndex: number) => void;
  onStageUpdate: (stage: PipelineCardRes, updates: Partial<PipelineCardRes>) => void;
  onStageEdit: (stage: PipelineCardRes) => void;
  onStageDelete: (card: PipelineCardRes) => void;
}

const PipelineBoardComponent: React.FC<PipelineBoardProps> = ({
  stages,
  items,
  itemsByStage,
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

  const sortedStages = useMemo(
    () => [...stages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [stages]
  );

  const normalizedItemsByStage = useMemo<Record<string, PipelineRes[]>>(() => {
    if (itemsByStage) return itemsByStage;
    if (!items) return {};
    const map: Record<string, PipelineRes[]> = {};
    items.forEach((item) => {
      if (!item.pipeline_card_id) return;
      if (!map[item.pipeline_card_id]) map[item.pipeline_card_id] = [];
      map[item.pipeline_card_id].push(item);
    });
    Object.keys(map).forEach((key) => {
      map[key] = map[key].slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    });
    return map;
  }, [items, itemsByStage]);

  if (!stages.length) {
    return (
      <div className="h-[calc(100vh-12rem)] w-full bg-card rounded-lg border shadow-sm flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Geen pijplijngegevens beschikbaar.</p>
      </div>
    );
  }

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
                  items={normalizedItemsByStage[stage.id] ?? []}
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

export const PipelineBoard = memo(PipelineBoardComponent);
