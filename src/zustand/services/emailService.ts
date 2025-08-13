import { mainApi } from "@/utils/axios";
import { ApiSuccess } from "../types/apiT";
import { EmailSendRes, EmailSendType } from "../types/emailT";

export const sendEmailService = async (id: string, type: EmailSendType, data: FormData): Promise<ApiSuccess<EmailSendRes>> => {
    const { data: response } = await mainApi.post(`/${type}/${id}/send`, data);
    if (!response.success) throw response;
    return response;
};
