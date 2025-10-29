import { useMemo } from "react";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPipelineCardService,
  createPipelineNoteService,
  createPipelineService,
  deletePipelineCardService,
  deletePipelineNoteService,
  deletePipelineService,
  getPipelineCardsService,
  getPipelineCategoriesService,
  getPipelineNotesService,
  getPipelinesService,
  updatePipelineCardService,
  updatePipelineNoteService,
  updatePipelineService,
} from "@/zustand/services/pipelineService";
import {
  PipelineCardReq,
  PipelineCardRes,
  PipelineCategoryValue,
  PipelineNoteReq,
  PipelineNoteRes,
  PipelineReq,
  PipelineRes,
} from "@/zustand/types/pipelineT";
import { ParamGlobal } from "@/zustand/types/apiT";

const PIPELINE_CARDS_KEY = ["pipeline", "cards"] as const;
const PIPELINES_KEY = ["pipeline", "items"] as const;
const PIPELINE_CATEGORIES_KEY = ["pipeline", "categories"] as const;

export const useGetPipelineCards = (params?: ParamGlobal) => {
  return useQuery({
    queryKey: PIPELINE_CARDS_KEY,
    queryFn: () => getPipelineCardsService(params),
  });
}

export const useGetPipelineCategories = () =>
  useQuery({
    queryKey: PIPELINE_CATEGORIES_KEY,
    queryFn: () => getPipelineCategoriesService(),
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
    onSuccess: (_res, ids) => {
      queryClient.invalidateQueries({ queryKey: PIPELINE_CARDS_KEY, exact: false });
      ids.forEach((id) => {
        queryClient.removeQueries({ queryKey: [...PIPELINES_KEY, id], exact: false });
      });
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

export const usePipelineBoard = (category?: PipelineCategoryValue) => {
  const pipelineCardsQuery = useGetPipelineCards({ per_page: 100 });
  const allCards = useMemo(
    () => pipelineCardsQuery.data?.result?.data ?? [],
    [pipelineCardsQuery.data?.result?.data]
  );

  const cards = useMemo(
    () => {
      if (!category) return allCards;
      return allCards.filter((card) => card.category === category);
    },
    [allCards, category]
  );

  const pipelineCardIds = useMemo(() => cards.map((card) => card.id), [cards]);
  const pipelineItemsParams = useMemo<ParamGlobal>(() => ({ per_page: 500 }), []);
  const pipelineItemsQueries = useGetPipelines(pipelineCardIds, pipelineItemsParams);

  const queryClient = useQueryClient();
  const updatePipelineMutation = useUpdatePipeline();
  const createPipelineMutation = useCreatePipeline();

  const aggregatedItems = useMemo(
    () =>
      pipelineItemsQueries
        .flatMap((query) => query.data?.result?.data ?? [])
        .filter((item) => pipelineCardIds.includes(item.pipeline_card_id)),
    [pipelineItemsQueries, pipelineCardIds]
  );

  const handleItemMove = async (itemId: string, newStageId: string) => {
    const item = aggregatedItems.find((entry) => entry.id === itemId);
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
    const stageItems = aggregatedItems
      .filter((entry) => entry.pipeline_card_id === stageId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const movedItem = stageItems[fromIndex];
    if (!movedItem) return;

    const ordered = [...stageItems];
    ordered.splice(fromIndex, 1);
    ordered.splice(toIndex, 0, movedItem);

    await Promise.all(
      ordered.map((entry, order) =>
        updatePipelineMutation.mutateAsync({
          id: entry.id,
          payload: {
            lead_id: entry.lead?.id ?? "",
            pipeline_card_id: stageId,
            warranty: entry.warranty ?? "",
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
    cards,
    items: aggregatedItems,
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
