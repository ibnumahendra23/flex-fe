import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { WebhookLogRes, WebhookPayload, WebhookRes } from "../types/webhookT";
import {
  createWebhookService,
  deleteWebhookService,
  getWebhookLogsService,
  listWebhooksService,
  regenerateSecretService,
  updateWebhookService,
} from "../services/webhookService";

export const useGetWebhooks = () => {
  return useQuery<WebhookRes[], ApiError>({
    queryKey: ["webhooks"],
    queryFn: async () => {
      const { result } = await listWebhooksService();
      return result;
    },
  });
};

export const useSaveWebhook = () => {
  const queryClient = useQueryClient();
  return useMutation<WebhookRes, ApiError, WebhookPayload>({
    mutationFn: async (payload) => {
      const { result } = await createWebhookService(payload);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhooks"] });
    },
  });
};

export const useUpdateWebhook = () => {
  const queryClient = useQueryClient();
  return useMutation<WebhookRes, ApiError, { id: string; payload: Partial<WebhookPayload> }>({
    mutationFn: async ({ id, payload }) => {
      const { result } = await updateWebhookService(id, payload);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhooks"] });
    },
  });
};

export const useDeleteWebhook = () => {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, string>({
    mutationFn: async (id) => {
      await deleteWebhookService(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhooks"] });
    },
  });
};

export const useRegenerateSecret = () => {
  const queryClient = useQueryClient();
  return useMutation<WebhookRes, ApiError, string>({
    mutationFn: async (id) => {
      const { result } = await regenerateSecretService(id);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhooks"] });
    },
  });
};

export const useGetWebhookLogs = (params: ParamGlobal & { webhook_id?: string }, enabled = true) => {
  return useQuery<ApiSuccessPaginated<WebhookLogRes>, ApiError>({
    queryKey: [
      "webhook-logs",
      params.webhook_id,
      params.page,
      params.per_page,
      params.search ?? "",
      JSON.stringify(params.filters ?? {}),
      JSON.stringify(params.sorts ?? {}),
    ],
    queryFn: () => getWebhookLogsService(params),
    enabled,
  });
};
