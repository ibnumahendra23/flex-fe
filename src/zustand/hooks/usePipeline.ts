import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueries, useQueryClient } from "@tanstack/react-query";
import {
  createPipelineCardService,
  createPipelineNoteService,
  createPipelineService,
  deletePipelineCardService,
  deletePipelineNoteService,
  deletePipelineService,
  getPipelineCardsService,
  getPipelineNotesService,
  getPipelinesService,
  updatePipelineCardService,
  updatePipelineNoteService,
  updatePipelineService,
} from "@/zustand/services/pipelineService";
import { PipelineCardReq, PipelineCardRes, PipelineNoteReq, PipelineNoteRes, PipelineReq, PipelineRes } from "@/zustand/types/pipelineT";
import { Pipeline, PipelineItem, PipelineStage } from "@/types/pipeline";
import { LeadRes } from "@/zustand/types/leadT";
import { ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";

const PIPELINE_CARDS_KEY = ["pipeline", "cards"] as const;
const PIPELINES_KEY = ["pipeline", "items"] as const;

export const useGetPipelineCards = (params?: ParamGlobal) =>
  useQuery({
    queryKey: PIPELINE_CARDS_KEY,
    queryFn: () => getPipelineCardsService(params),
  });

export const useCreatePipelineCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPipelineCardService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PIPELINE_CARDS_KEY, exact: false });
    },
  });
};

export const useUpdatePipelineCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<PipelineCardReq> }) =>
      updatePipelineCardService(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PIPELINE_CARDS_KEY, exact: false });
    },
  });
};

export const useDeletePipelineCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => deletePipelineCardService(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PIPELINE_CARDS_KEY, exact: false });
      queryClient.invalidateQueries({ queryKey: PIPELINES_KEY, exact: false });
    },
  });
};

export const useGetPipelines = (pipelineCardIds: string[], params?: ParamGlobal) =>
  useQueries({
    queries: pipelineCardIds.map((pipeline_card_id) => ({
      queryKey: [...PIPELINES_KEY, pipeline_card_id, params],
      queryFn: () => getPipelinesService(pipeline_card_id, params),
      enabled: !!pipeline_card_id,
    })),
  });

export const useCreatePipeline = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPipelineService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PIPELINES_KEY, exact: false });
    },
  });
};

export const useUpdatePipeline = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PipelineReq | Partial<PipelineReq> }) =>
      updatePipelineService(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PIPELINES_KEY, exact: false });
    },
  });
};

export const useDeletePipeline = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => deletePipelineService(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PIPELINES_KEY, exact: false });
    },
  });
};

export const useGetPipelineNotes = (pipelineId: string | undefined, params?: ParamGlobal) =>
  useQuery({
    queryKey: ["pipeline", "notes", pipelineId, params],
    queryFn: () => {
      if (!pipelineId) throw new Error("pipelineId is required");
      return getPipelineNotesService(pipelineId, params);
    },
    enabled: !!pipelineId,
  });

export const useCreatePipelineNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pipelineId, payload }: { pipelineId: string; payload: PipelineNoteReq }) =>
      createPipelineNoteService(pipelineId, payload),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["pipeline", "notes", variables.pipelineId], exact: false });
    },
  });
};

export const useUpdatePipelineNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      pipelineId,
      noteId,
      payload,
    }: {
      pipelineId: string;
      noteId: string;
      payload: PipelineNoteReq;
    }) => updatePipelineNoteService(pipelineId, noteId, payload),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["pipeline", "notes", variables.pipelineId], exact: false });
    },
  });
};

export const useDeletePipelineNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pipelineId, ids }: { pipelineId: string; ids: string[] }) =>
      deletePipelineNoteService(pipelineId, ids),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["pipeline", "notes", variables.pipelineId], exact: false });
    },
  });
};

const buildPipelineStages = (cards: PipelineCardRes[]): PipelineStage[] =>
  cards
    .map<PipelineStage>((card, index) => ({
      id: card.id,
      name: card.title,
      color: card.color,
      order: card.order ?? index,
    }))
    .sort((a, b) => a.order - b.order);

const mapPipelineItems = (items: PipelineRes[], pipelineId: string): PipelineItem[] =>
  items.map((item, index) => ({
    id: item.id,
    name: item.lead?.name ?? "Onbekende lead",
    stageId: item.pipeline_card_id,
    pipelineId,
    objectId: item.lead?.id ?? item.id,
    objectType: "lead",
    createdAt: item.created_at,
    updatedAt: item.updated_at,
    order: item.order ?? index,
    warranty: item.warranty ?? undefined,
    lead: item.lead as LeadRes,
  }));

export const usePipelineBoard = () => {
  const [selectedPipelineId, setSelectedPipelineId] = useState<string>("default-pipeline");

  const pipelineCardsQuery = useGetPipelineCards({ per_page: 100 });

  const pipelineCardIds = useMemo(
    () => pipelineCardsQuery?.data?.result?.data?.map((card) => card.id) ?? [],
    [pipelineCardsQuery.data?.result]
  );

  const pipelineItemsParams = useMemo<ParamGlobal>(() => ({ per_page: 500 }), []);
  const pipelineItemsQueries = useGetPipelines(pipelineCardIds, pipelineItemsParams);

  const queryClient = useQueryClient();
  const updatePipelineMutation = useUpdatePipeline();
  const createPipelineMutation = useCreatePipeline();

  const pipelines = useMemo(() => {
    const cards = pipelineCardsQuery.data?.result?.data ?? [];
    const stages = buildPipelineStages(cards);

    const pipeline: Pipeline = {
      id: "default-pipeline",
      name: "Pipeline",
      description: "This is the default pipeline",
      stages: stages,
      isDefault: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return [pipeline];
  }, [pipelineCardsQuery.data?.result]);

  const selectedPipeline = useMemo(() => {
    return pipelines.find((p) => p.id === selectedPipelineId) ?? pipelines[0];
  }, [pipelines, selectedPipelineId]);

  const aggregatedRawItems = useMemo(
    () => pipelineItemsQueries.flatMap((query) => query.data?.result?.data ?? []),
    [pipelineItemsQueries]
  );

  const items = useMemo(() => {
    const pipelineId = selectedPipeline?.id ?? "default-pipeline";
    return mapPipelineItems(aggregatedRawItems, pipelineId);
  }, [aggregatedRawItems, selectedPipeline?.id]);

  const handleItemMove = async (itemId: string, newStageId: string) => {
    const item = aggregatedRawItems.find((p) => p.id === itemId);
    if (!item) return;
    await updatePipelineMutation.mutateAsync({
      id: itemId,
      payload: {
        lead_id: item.lead?.id ?? "",
        pipeline_card_id: newStageId,
        warranty: item.warranty ?? "",
      },
    });
    queryClient.invalidateQueries({ queryKey: PIPELINES_KEY, exact: false });
  };

  const handleItemReorder = async (stageId: string, fromIndex: number, toIndex: number) => {
    const stageItems = aggregatedRawItems
      .filter((i) => i.pipeline_card_id === stageId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const movedItem = stageItems[fromIndex];
    if (!movedItem) return;

    const ordered = [...stageItems];
    ordered.splice(fromIndex, 1);
    ordered.splice(toIndex, 0, movedItem);

    await Promise.all(
      ordered.map((item, order) =>
        updatePipelineMutation.mutateAsync({
          id: item.id,
          payload: {
            lead_id: item.lead?.id ?? "",
            pipeline_card_id: stageId,
            warranty: item.warranty ?? "",
            order,
          } as PipelineReq,
        })
      )
    );
    queryClient.invalidateQueries({ queryKey: PIPELINES_KEY, exact: false });
  };

  const pipelinesLoading = pipelineItemsQueries.length > 0
    ? pipelineItemsQueries.some((query) => query.isLoading)
    : pipelineCardIds.length > 0;
  const pipelinesError = pipelineItemsQueries.some((query) => query.isError);

  return {
    pipelines,
    cards: pipelineCardsQuery.data?.result?.data ?? [],
    selectedPipeline,
    selectedPipelineId,
    setSelectedPipelineId,
    items,
    handleItemMove,
    handleItemReorder,
    async handleAddItem(stageId: string, leadId: string, warranty = "") {
      await createPipelineMutation.mutateAsync({
        lead_id: leadId,
        pipeline_card_id: stageId,
        warranty,
      });
      queryClient.invalidateQueries({ queryKey: PIPELINES_KEY, exact: false });
    },
    isLoading: pipelineCardsQuery.isLoading || pipelinesLoading,
    isError: pipelineCardsQuery.isError || pipelinesError,
  };
};
