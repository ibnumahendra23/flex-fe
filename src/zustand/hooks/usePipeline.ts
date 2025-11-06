import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { ApiError, ApiSuccessPaginated, ParamGlobal } from "@/zustand/types/apiT";

const PIPELINE_CARDS_KEY = ["pipeline", "cards"] as const;
const PIPELINES_KEY = ["pipeline", "items"] as const;
const PIPELINE_CATEGORIES_KEY = ["pipeline", "categories"] as const;

export const useGetPipelineCards = (params?: ParamGlobal) =>
  useQuery<ApiSuccessPaginated<PipelineCardRes>, ApiError>({
    queryKey: [PIPELINE_CARDS_KEY, params] as const,
    queryFn: () => getPipelineCardsService(params),
  });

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

export const useGetPipelines = (pipelineCardIds: string[], params?: ParamGlobal) => {
  const sortedIds = useMemo(
    () => [...new Set(pipelineCardIds)].sort(),
    [pipelineCardIds]
  );

  return useQuery<Record<string, PipelineRes[]>, ApiError>({
    queryKey: [...PIPELINES_KEY, { ids: sortedIds }, params],
    queryFn: async () => {
      if (!sortedIds.length) return {} as Record<string, PipelineRes[]>;

      const responses = await Promise.all(
        sortedIds.map((pipeline_card_id) => getPipelinesService(pipeline_card_id, params))
      );

      return responses.reduce<Record<string, PipelineRes[]>>((acc, response, index) => {
        acc[sortedIds[index]] = response.result.data ?? [];
        return acc;
      }, {});
    },
    enabled: sortedIds.length > 0,
    // keepPreviousData: true,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });
};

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
  const cardsParams = useMemo<ParamGlobal>(
    () => (category ? { per_page: 100, filters: { category } } : { per_page: 100 }),
    [category]
  );

  const pipelineCardsQuery = useGetPipelineCards(cardsParams);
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

  const normalizedPipelineCardIds = useMemo(
    () => [...new Set(pipelineCardIds)].sort(),
    [pipelineCardIds]
  );

  const pipelineItemsQueryKey = useMemo(
    () => [...PIPELINES_KEY, { ids: normalizedPipelineCardIds }, pipelineItemsParams] as const,
    [normalizedPipelineCardIds, pipelineItemsParams]
  );

  const pipelineItemsQuery = useGetPipelines(pipelineCardIds, pipelineItemsParams);

  const queryClient = useQueryClient();
  const updatePipelineMutation = useUpdatePipeline();
  const createPipelineMutation = useCreatePipeline();

  const itemsByStage = useMemo<Record<string, PipelineRes[]>>(() => {
    const data = pipelineItemsQuery.data ?? {};
    return pipelineCardIds.reduce<Record<string, PipelineRes[]>>((acc, id) => {
      const stageItems = (data[id] ?? [])
        .slice()
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      acc[id] = stageItems;
      return acc;
    }, {});
  }, [pipelineItemsQuery.data, pipelineCardIds]);

  const aggregatedItems = useMemo(() => {
    return pipelineCardIds.flatMap((id) => itemsByStage[id] ?? []);
  }, [itemsByStage, pipelineCardIds]);

  const refreshPipelineStages = useCallback(
    async (stageIds: Array<string | undefined>) => {
      const unique = Array.from(
        new Set(stageIds.filter((id): id is string => Boolean(id)))
      );

      if (!unique.length) return;

      try {
        const responses = await Promise.all(
          unique.map((id) => getPipelinesService(id, pipelineItemsParams))
        );

        queryClient.setQueryData<Record<string, PipelineRes[]>>(
          pipelineItemsQueryKey,
          (prev) => {
            const next: Record<string, PipelineRes[]> = { ...(prev ?? {}) };
            unique.forEach((id, index) => {
              next[id] = responses[index].result.data ?? [];
            });
            return next;
          }
        );
      } catch (error) {
        queryClient.invalidateQueries({ queryKey: pipelineItemsQueryKey, exact: false });
      }
    },
    [pipelineItemsParams, queryClient, pipelineItemsQueryKey]
  );

  const handleItemMove = async (itemId: string, newStageId: string) => {
    const item = aggregatedItems.find((entry) => entry.id === itemId);
    if (!item) return;

    const currentStageId = item.pipeline_card_id;
    if (currentStageId === newStageId) return;

    const previousData = queryClient.getQueryData<Record<string, PipelineRes[]>>(
      pipelineItemsQueryKey
    );

    if (previousData) {
      const next: Record<string, PipelineRes[]> = {
        ...previousData,
      };

      if (currentStageId) {
        const sourceItems = (next[currentStageId] ?? []).filter((entry) => entry.id !== itemId);
        next[currentStageId] = sourceItems.map((entry, index) => ({
          ...entry,
          order: index,
        }));
      }

      const destinationItems = [
        ...(next[newStageId] ?? []),
        { ...item, pipeline_card_id: newStageId },
      ].map((entry, index) => ({
        ...entry,
        order: index,
      }));

      next[newStageId] = destinationItems;

      queryClient.setQueryData<Record<string, PipelineRes[]>>(pipelineItemsQueryKey, next);
    }

    try {
      await updatePipelineMutation.mutateAsync({
        id: itemId,
        payload: {
          lead_id: item.lead?.id ?? "",
          pipeline_card_id: newStageId,
          warranty: item.warranty ?? "",
        },
      });

      await refreshPipelineStages([currentStageId, newStageId]);
    } catch (error) {
      if (previousData) {
        queryClient.setQueryData<Record<string, PipelineRes[]>>(
          pipelineItemsQueryKey,
          previousData
        );
      }
      throw error;
    }
  };

  const handleItemReorder = async (stageId: string, fromIndex: number, toIndex: number) => {
    const stageItems = aggregatedItems
      .filter((entry) => entry.pipeline_card_id === stageId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const movedItem = stageItems[fromIndex];
    if (!movedItem) return;

    if (fromIndex === toIndex) return;

    const reordered = [...stageItems];
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);

    const updatedWithOrder = reordered.map((entry, index) => ({
      ...entry,
      order: index,
    }));

    const previousData = queryClient.getQueryData<Record<string, PipelineRes[]>>(
      pipelineItemsQueryKey
    );

    if (previousData) {
      const next: Record<string, PipelineRes[]> = { ...previousData };
      next[stageId] = updatedWithOrder;
      queryClient.setQueryData<Record<string, PipelineRes[]>>(pipelineItemsQueryKey, next);
    }

    try {
      await Promise.all(
        updatedWithOrder.map((entry) =>
          updatePipelineMutation.mutateAsync({
            id: entry.id,
            payload: {
              lead_id: entry.lead?.id ?? "",
              pipeline_card_id: stageId,
              warranty: entry.warranty ?? "",
              order: entry.order ?? 0,
            } as PipelineReq,
          })
        )
      );

      await refreshPipelineStages([stageId]);
    } catch (error) {
      if (previousData) {
        queryClient.setQueryData<Record<string, PipelineRes[]>>(pipelineItemsQueryKey, previousData);
      }
      throw error;
    }
  };

  const pipelinesLoading =
    pipelineItemsQuery.isLoading ||
    (pipelineCardIds.length > 0 && pipelineItemsQuery.isFetching && !pipelineItemsQuery.data);
  const pipelinesError = Boolean(pipelineItemsQuery.isError);

  return {
    cards,
    items: aggregatedItems,
    itemsByStage,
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
