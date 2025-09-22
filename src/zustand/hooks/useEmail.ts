import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, ApiSuccess } from "@/zustand/types/apiT";
import { EmailSendKey, EmailSendRes, EmailSendType } from "../types/emailT";
import { sendEmailService } from "../services/emailService";

export const useSendEmail = () => {
    const queryClient = useQueryClient();
    return useMutation<ApiSuccess<EmailSendRes>, ApiError, { id: string; type: EmailSendType, queryKey: EmailSendKey, data: FormData }>({
        mutationFn: ({ id, type, data }) => sendEmailService(id, type, data),
        onSuccess: (_res, { id, queryKey }) => {
            queryClient.invalidateQueries({ queryKey: [queryKey, id] });
        },
    });
};