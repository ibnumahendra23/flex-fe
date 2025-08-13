import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess } from "@/zustand/types/apiT";
import { EmailSendRes, EmailSendType } from "../types/emailT";
import { sendEmailService } from "../services/emailService";

export const useSendEmail = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<EmailSendRes>, ApiError, { id: string; type: EmailSendType, data: FormData }>({
        mutationFn: ({ id, type, data }) => sendEmailService(id, type, data),
        onSuccess: (_res, { id, type }) => {
            queryClient.invalidateQueries({ queryKey: [type, id] });
        },
    });
};