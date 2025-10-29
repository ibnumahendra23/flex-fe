import React, { useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormProvider, useForm } from "react-hook-form";
import { AdminSupportMessageReq, AdminSupportPriority, AdminSupportStatus, AdminSupportTicketRes } from "@/zustand/types/adminSupportT";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export type SupportStatusFormValues = {
    status: AdminSupportStatus;
    priority: AdminSupportPriority;
    message?: string;
};

const statusOptions: { value: AdminSupportStatus; label: string }[] = [
    { value: "open", label: "Open" },
    { value: "in_progress", label: "In behandeling" },
    { value: "waiting_for_customer", label: "Wachten op klant" },
    { value: "waiting_for_staff", label: "Wachten op support" },
    { value: "resolved", label: "Opgelost" },
    { value: "closed", label: "Gesloten" },
];

const priorityOptions: { value: AdminSupportPriority; label: string }[] = [
    { value: "low", label: "Laag" },
    { value: "medium", label: "Normaal" },
    { value: "high", label: "Hoog" },
    { value: "urgent", label: "Urgent" },
];

interface SupportStatusDialogProps {
    ticket?: AdminSupportTicketRes;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (values: SupportStatusFormValues, note?: AdminSupportMessageReq) => Promise<void> | void;
    isSubmitting?: boolean;
}

export function SupportStatusDialog({ ticket, open, onOpenChange, onSubmit, isSubmitting }: SupportStatusDialogProps) {
    const methods = useForm<SupportStatusFormValues>({
        defaultValues: {
            status: "open",
            priority: "medium",
            message: "",
        },
    });

    useEffect(() => {
        if (ticket) {
            methods.reset({
                status: ticket.status,
                priority: ticket.priority ?? "medium",
                message: "",
            });
        }
    }, [ticket, methods, open]);

    const handleSubmit = methods.handleSubmit(async (values) => {
        const { message, ...rest } = values;
        await onSubmit(rest, message ? { message } : undefined);
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[450px]">
                <DialogHeader>
                    <DialogTitle>Ticket bijwerken</DialogTitle>
                    <DialogDescription>
                        Pas de status of prioriteit aan voor {ticket?.subject ?? "deze ticket"}.
                    </DialogDescription>
                </DialogHeader>
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Status</label>
                            <Select
                                value={methods.watch("status")}
                                onValueChange={(value) => methods.setValue("status", value as AdminSupportStatus)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecteer status" />
                                </SelectTrigger>
                                <SelectContent>
                                    {statusOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Prioriteit</label>
                            <Select
                                value={methods.watch("priority")}
                                onValueChange={(value) => methods.setValue("priority", value as AdminSupportPriority)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecteer prioriteit" />
                                </SelectTrigger>
                                <SelectContent>
                                    {priorityOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Textarea
                            label="Bericht naar klant"
                            placeholder="Optionele update voor de klant"
                            rows={3}
                            rules={{
                                register: methods.register,
                                name: "message",
                                options: {
                                    maxLength: 500,
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Annuleren
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                Opslaan
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}
