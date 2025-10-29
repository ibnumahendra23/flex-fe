import { useEffect } from "react";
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
import { AdminMemberRes } from "@/zustand/types/adminMemberT";
import { Input } from "@/components/ui/input";

export type MemberPeriodFormValues = {
    month: number;
};

interface MemberPeriodDialogProps {
    member?: AdminMemberRes;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (values: MemberPeriodFormValues) => Promise<void> | void;
    isSubmitting?: boolean;
}

export function MemberPeriodDialog({ member, open, onOpenChange, onSubmit, isSubmitting }: MemberPeriodDialogProps) {
    const methods = useForm<MemberPeriodFormValues>({
        defaultValues: {
            month: 1,
        },
    });

    useEffect(() => {
        if (open) {
            methods.reset({ month: member?.month ?? 1 });
        }
    }, [methods, open]);

    const handleSubmit = methods.handleSubmit(async (values) => {
        await onSubmit(values);
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>Gratis periode toevoegen</DialogTitle>
                    <DialogDescription>
                        Voeg gratis maanden toe voor {member?.name ?? "deze gebruiker"}.
                    </DialogDescription>
                </DialogHeader>
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            type="number"
                            min={1}
                            label="Aantal maanden"
                            rules={{
                                register: methods.register,
                                name: "month",
                                options: {
                                    required: "Verplicht",
                                    min: { value: 1, message: "Minimaal 1" },
                                    valueAsNumber: true,
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Annuleren
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                Toevoegen
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}
