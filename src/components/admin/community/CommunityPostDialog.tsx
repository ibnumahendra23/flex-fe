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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CommunityGroupRes } from "@/zustand/types/communityT";
import { appendIfExists } from "@/utils/dataTransform";

export type CommunityPostFormValues = {
    title: string;
    content: string;
    type: string;
    group_id: string;
};

interface CommunityPostDialogProps {
    groups: CommunityGroupRes[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (formData: FormData) => Promise<void> | void;
    isSubmitting?: boolean;
}

const postTypes = [
    { value: "general", label: "Algemeen" },
    { value: "job_listing", label: "Vacature" },
    { value: "project_showcase", label: "Project" },
    { value: "outsource_work", label: "Uitbesteden" },
    { value: "technical_advice", label: "Technisch advies" },
    { value: "legal_advice", label: "Juridisch advies" },
    { value: "article", label: "Artikel" },
];

export function CommunityPostDialog({ groups, open, onOpenChange, onSubmit, isSubmitting }: CommunityPostDialogProps) {
    const methods = useForm<CommunityPostFormValues>({
        defaultValues: {
            title: "",
            content: "",
            type: "general",
            group_id: groups[0]?.id ?? "",
        },
    });

    useEffect(() => {
        if (!open) {
            methods.reset({
                title: "",
                content: "",
                type: "general",
                group_id: groups[0]?.id ?? "",
            });
        }
    }, [open, methods, groups]);

    const handleSubmit = methods.handleSubmit(async (values) => {
        const formData = new FormData();
        appendIfExists(formData, "title", values.title);
        appendIfExists(formData, "content", values.content);
        appendIfExists(formData, "type", values.type);
        appendIfExists(formData, "group_id", values.group_id);
        await onSubmit(formData);
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Nieuw community bericht</DialogTitle>
                    <DialogDescription>
                        Deel een update voor de community.
                    </DialogDescription>
                </DialogHeader>
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            label="Titel"
                            placeholder="Waar gaat het bericht over?"
                            rules={{
                                register: methods.register,
                                name: "title",
                                options: {
                                    required: "Titel is verplicht",
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <Textarea
                            label="Omschrijving"
                            placeholder="Beschrijf het bericht"
                            rows={4}
                            rules={{
                                register: methods.register,
                                name: "content",
                                options: {
                                    required: "Omschrijving is verplicht",
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Type</label>
                                <Select
                                    value={methods.watch("type")}
                                    onValueChange={(value) => methods.setValue("type", value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecteer type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {postTypes.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Groep</label>
                                <Select
                                    value={methods.watch("group_id")}
                                    onValueChange={(value) => methods.setValue("group_id", value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecteer groep" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {groups.map((group) => (
                                            <SelectItem key={group.id} value={group.id}>
                                                {group.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Annuleren
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                Plaatsen
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}
