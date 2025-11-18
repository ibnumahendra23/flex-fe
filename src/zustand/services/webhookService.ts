import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import { WebhookLogRes, WebhookPayload, WebhookRes } from "../types/webhookT";

export const listWebhooksService = async (): Promise<ApiSuccess<WebhookRes[]>> => {
  const { data } = await mainApi.get("/setting/integrations/webhooks");
  if (!data.success) throw data;
  return data;
};

export const createWebhookService = async (payload: WebhookPayload): Promise<ApiSuccess<WebhookRes>> => {
  const { data } = await mainApi.post("/setting/integrations/webhooks", payload);
  if (!data.success) throw data;
  return data;
};

export const updateWebhookService = async (id: string, payload: Partial<WebhookPayload>): Promise<ApiSuccess<WebhookRes>> => {
  const { data } = await mainApi.put(`/setting/integrations/webhooks/${id}`, payload);
  if (!data.success) throw data;
  return data;
};

export const deleteWebhookService = async (id: string): Promise<ApiSuccess<null>> => {
  const { data } = await mainApi.delete(`/setting/integrations/webhooks/${id}`);
  if (!data.success) throw data;
  return data;
};

export const regenerateSecretService = async (id: string): Promise<ApiSuccess<WebhookRes>> => {
  const { data } = await mainApi.post(`/setting/integrations/webhooks/${id}/regenerate-secret`);
  if (!data.success) throw data;
  return data;
};

export const getWebhookLogsService = async (params: ParamGlobal & { webhook_id?: string }): Promise<ApiSuccessPaginated<WebhookLogRes>> => {
  const { data } = await mainApi.get("/setting/integrations/webhooks/logs", { params });
  if (!data.success) throw data;
  return data;
};
