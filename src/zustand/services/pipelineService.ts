import { mainApi } from "@/utils/axios";
import { ApiSuccess, ApiSuccessPaginated, ParamGlobal } from "../types/apiT";
import {
  PipelineCardReq,
  PipelineCardRes,
  PipelineCategoryRes,
  PipelineNoteReq,
  PipelineNoteRes,
  PipelineReq,
  PipelineRes,
} from "../types/pipelineT";

export const getPipelineCardsService = async (params?: ParamGlobal): Promise<ApiSuccessPaginated<PipelineCardRes>> => {
  const { data } = await mainApi.get("/pipeline-cards", { params });
  if (!data.success) throw data;
  return data;
};

export const createPipelineCardService = async (payload: PipelineCardReq): Promise<ApiSuccess<PipelineCardRes>> => {
  const { data } = await mainApi.post("/pipeline-cards", payload);
  if (!data.success) throw data;
  return data;
};

export const updatePipelineCardService = async (
  id: string,
  payload: Partial<PipelineCardReq>
): Promise<ApiSuccess<PipelineCardRes>> => {
  const { data } = await mainApi.put(`/pipeline-cards/${id}`, payload);
  if (!data.success) throw data;
  return data;
};

export const deletePipelineCardService = async (ids: string[]): Promise<ApiSuccess<PipelineCardRes[]>> => {
  const { data } = await mainApi.delete("/pipeline-cards", {
    data: { ids },
  });
  if (!data.success) throw data;
  return data;
};

export const getPipelineCategoriesService = async (): Promise<ApiSuccess<PipelineCategoryRes[]>> => {
  const { data } = await mainApi.get("/pipelines/category");
  if (!data.success) throw data;
  return data;
};

export const getPipelinesService = async (pipeline_card_id: string, params?: ParamGlobal): Promise<ApiSuccessPaginated<PipelineRes>> => {
  const { data } = await mainApi.get(`/pipelines/card/${pipeline_card_id}`, { params });
  if (!data.success) throw data;
  return data;
};

export const createPipelineService = async (payload: PipelineReq): Promise<ApiSuccess<PipelineRes>> => {
  const { data } = await mainApi.post("/pipelines", payload);
  if (!data.success) throw data;
  return data;
};

export const updatePipelineService = async (
  id: string,
  payload: PipelineReq | Partial<PipelineReq>
): Promise<ApiSuccess<PipelineRes>> => {
  const { data } = await mainApi.put(`/pipelines/${id}`, payload);
  if (!data.success) throw data;
  return data;
};

export const deletePipelineService = async (ids: string[]): Promise<ApiSuccess<PipelineRes[]>> => {
  const { data } = await mainApi.delete("/pipelines", {
    data: { ids },
  });
  if (!data.success) throw data;
  return data;
};

export const getPipelineNotesService = async (
  pipelineId: string,
  params?: ParamGlobal
): Promise<ApiSuccessPaginated<PipelineNoteRes>> => {
  const { data } = await mainApi.get(`/pipelines/${pipelineId}/notes`, { params });
  if (!data.success) throw data;
  return data;
};

export const createPipelineNoteService = async (
  pipelineId: string,
  payload: PipelineNoteReq
): Promise<ApiSuccess<PipelineNoteRes>> => {
  const { data } = await mainApi.post(`/pipelines/${pipelineId}/notes`, payload);
  if (!data.success) throw data;
  return data;
};

export const updatePipelineNoteService = async (
  pipelineId: string,
  noteId: string,
  payload: PipelineNoteReq
): Promise<ApiSuccess<PipelineNoteRes>> => {
  const { data } = await mainApi.put(`/pipelines/${pipelineId}/notes/${noteId}`, payload);
  if (!data.success) throw data;
  return data;
};

export const deletePipelineNoteService = async (
  pipelineId: string,
  ids: string[]
): Promise<ApiSuccess<PipelineNoteRes[]>> => {
  const { data } = await mainApi.delete(`/pipelines/${pipelineId}/notes`, {
    data: { ids },
  });
  if (!data.success) throw data;
  return data;
};
