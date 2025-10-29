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
import { AdminSupportTicketReq, AdminSupportCategory, AdminSupportPriority } from "@/zustand/types/adminSupportT";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InputTags } from "@/components/ui/input-tags";

const categoryOptions: { label: string; value: AdminSupportCategory }[] = [
    { label: "Technisch", value: "technical" },
    { label: "Facturatie", value: "billing" },
    { label: "Feature verzoek", value: "feature_request" },
    { label: "Account", value: "account" },
    { label: "Algemeen", value: "general" },
];

const priorityOptions: { label: string; value: AdminSupportPriority }[] = [
    { label: "Laag", value: "low" },
    { label: "Normaal", value: "middle" },
    { label: "Hoog", value: "high" },
];

interface SupportTicketDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (values: AdminSupportTicketReq) => Promise<void> | void;
    isSubmitting?: boolean;
}

export function SupportTicketDialog({ open, onOpenChange, onSubmit, isSubmitting }: SupportTicketDialogProps) {
    const methods = useForm<AdminSupportTicketReq>({
        defaultValues: {
            subject: "",
            message: "",
            category: "technical",
            priority: "low",
            lead_id: null,
            tags: [],
        },
    });

    useEffect(() => {
        if (!open) {
            methods.reset({
                subject: "",
                message: "",
                category: "technical",
                priority: "low",
                lead_id: null,
                tags: [],
            });
        }
    }, [open, methods]);

    const handleSubmit = methods.handleSubmit(async (values) => {
        await onSubmit({
            ...values,
            tags: values.tags && values.tags.length > 0 ? values.tags : undefined,
        });
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Nieuwe support ticket</DialogTitle>
                    <DialogDescription>Verzamel alle informatie voor een nieuw support verzoek.</DialogDescription>
                </DialogHeader>
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            label="Onderwerp"
                            placeholder="Bijv. Factuur wordt niet verstuurd"
                            rules={{
                                register: methods.register,
                                name: "subject",
                                options: {
                                    required: "Onderwerp is verplicht",
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <Textarea
                            label="Bericht"
                            placeholder="Beschrijf de melding zo duidelijk mogelijk"
                            rows={4}
                            rules={{
                                register: methods.register,
                                name: "message",
                                options: {
                                    required: "Bericht is verplicht",
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-muted-foreground">Categorie</label>
                                <Select
                                    value={methods.watch("category")}
                                    onValueChange={(value) => methods.setValue("category", value as AdminSupportCategory)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecteer categorie" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categoryOptions.map((option) => (
                                            <SelectItem value={option.value} key={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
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
                                            <SelectItem value={option.value} key={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <InputTags
                            rules={{
                                control: methods.control,
                                name: "tags",
                                errors: methods.formState.errors,
                            }}
                            label="Tags"
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Annuleren
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                Ticket aanmaken
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}
