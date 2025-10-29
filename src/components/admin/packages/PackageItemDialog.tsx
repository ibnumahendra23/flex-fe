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
import { Input } from "@/components/ui/input";
import { AdminPackageItemRes, AdminPackageRes } from "@/zustand/types/adminPackageT";

export type PackageItemFormValues = {
    unit_amount: number;
    trial_period?: number;
    discount_amount?: number;
    discount_valid_at?: number | null;
};

interface PackageItemDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (payload: PackageItemFormValues) => Promise<void> | void;
    item?: AdminPackageItemRes;
    pkg?: AdminPackageRes;
    isSubmitting?: boolean;
}

export function PackageItemDialog({ open, onOpenChange, onSubmit, item, isSubmitting }: PackageItemDialogProps) {
    const methods = useForm<PackageItemFormValues>({
        defaultValues: {
            unit_amount: item ? Number(item.unit_amount) : 0,
            trial_period: item?.trial_period ?? undefined,
            discount_amount: item?.discount_amount ? Number(item.discount_amount) : undefined,
            discount_valid_at: item?.discount_valid_at ? Number(item.discount_valid_at) : undefined,
        },
    });

    useEffect(() => {
        if (item) {
            methods.reset({
                unit_amount: Number(item.unit_amount),
                trial_period: item.trial_period ?? undefined,
                discount_amount: item.discount_amount ? Number(item.discount_amount) : undefined,
                discount_valid_at: item.discount_valid_at ? Number(item.discount_valid_at) : undefined,
            });
        }
    }, [item, methods, open]);

    const handleSubmit = methods.handleSubmit(async (values) => {
        await onSubmit(values);
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                    <DialogTitle>Pakket item aanpassen</DialogTitle>
                    <DialogDescription>Werk de prijs en proefperiode bij.</DialogDescription>
                </DialogHeader>
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            type="number"
                            label="Prijs"
                            rules={{
                                register: methods.register,
                                name: "unit_amount",
                                options: {
                                    required: "Prijs is verplicht",
                                    min: { value: 0, message: "Moet groter dan 0 zijn" },
                                    valueAsNumber: true,
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <Input
                            type="number"
                            label="Proefperiode (dagen)"
                            rules={{
                                register: methods.register,
                                name: "trial_period",
                                options: {
                                    min: { value: 0, message: "Niet negatief" },
                                    valueAsNumber: true,
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <Input
                            type="number"
                            label="Korting (%)"
                            rules={{
                                register: methods.register,
                                name: "discount_amount",
                                options: {
                                    min: { value: 0, message: "Minimaal 0" },
                                    valueAsNumber: true,
                                },
                                errors: methods.formState.errors,
                            }}
                        />
                        <Input
                            type="number"
                            label="Korting geldig (dagen)"
                            rules={{
                                register: methods.register,
                                name: "discount_valid_at",
                                options: {
                                    min: { value: 0, message: "Minimaal 0" },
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
                                Opslaan
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}
