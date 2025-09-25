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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormProvider, useForm } from "react-hook-form";
import { AdminMemberRes, AdminMemberStatus } from "@/zustand/types/adminMemberT";
import { Input } from "@/components/ui/input";

export type MemberStatusFormValues = {
    status: AdminMemberStatus;
    note?: string;
};

interface MemberStatusDialogProps {
    member?: AdminMemberRes;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (values: MemberStatusFormValues) => Promise<void> | void;
    isSubmitting?: boolean;
}

const statusOptions: AdminMemberStatus[] = ["active", "inactive", "suspended"];

export function MemberStatusDialog({ member, open, onOpenChange, onSubmit, isSubmitting }: MemberStatusDialogProps) {
    const methods = useForm<MemberStatusFormValues>({
        defaultValues: {
            status: "active",
            note: "",
        },
    });

    useEffect(() => {
        if (member) {
            methods.reset({
                status: member.status,
                note: "",
            });
        }
    }, [member, methods, open]);

    const handleSubmit = methods.handleSubmit(async (values) => {
        await onSubmit(values);
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>Status bijwerken</DialogTitle>
                    <DialogDescription>
                        Kies de nieuwe status voor {member?.name ?? "deze gebruiker"}.
                    </DialogDescription>
                </DialogHeader>
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Select
                                value={methods.watch("status")}
                                onValueChange={(value) => methods.setValue("status", value as AdminMemberStatus)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecteer status" />
                                </SelectTrigger>
                                <SelectContent>
                                    {statusOptions.map((status) => (
                                        <SelectItem key={status} value={status}>
                                            {status}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Input
                            label="Notitie"
                            placeholder="Optionele notitie"
                            rules={{
                                register: methods.register,
                                name: "note",
                                options: {
                                    maxLength: 120,
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Annuleren
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                Wijzigen
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}
