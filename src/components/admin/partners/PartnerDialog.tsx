import { Dropzone } from "@/components/ui/drop-zone/Dropzone";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import PhoneNumber from "@/components/ui/phone-number";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useFieldArray, useFormContext } from "react-hook-form";
import { PartnerBenefit, PartnerReq } from "@/zustand/types/partnerT";
import { Button } from "@/components/ui/button";
import { Plus, PlusCircle, X } from "lucide-react";
import { be } from "date-fns/locale";

const PartnerDialog: React.FC<{
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (values: PartnerReq) => Promise<void>;
    isEdit: boolean;
    loading: boolean;
    existingLogo?: string;
}> = ({ open, onOpenChange, onSubmit, isEdit, loading, existingLogo }) => {
    const methods = useFormContext<PartnerReq>();
    const {
        control,
        handleSubmit,
        register,
        formState: { errors },
    } = methods;

    const benefitsFieldArray = useFieldArray({ control, name: "benefits" });

    const addBenefit = () => benefitsFieldArray.append({ name: "" });
    const removeBenefit = (index: number) => benefitsFieldArray.remove(index);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-[90vw] sm:w-[500px]">
                <DialogHeader>
                    <DialogTitle>{isEdit ? "Partner bijwerken" : "Nieuwe partner"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <input type="hidden" {...register("status")} />

                    <Input
                        label="Partner naam"
                        placeholder="Bijv. Marketing Bureau XYZ"
                        rules={{
                            register,
                            name: "name",
                            options: {
                                required: "Partner naam is verplicht",
                                minLength: { value: 3, message: "Minimaal 3 karakters" },
                            },
                            errors,
                        }}
                    />

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                            label="Website"
                            placeholder="https://"
                            rules={{
                                register,
                                name: "website",
                                options: {
                                    pattern: {
                                        value: /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[^\s]*)?$/i,
                                        message: "Voer een geldige url in",
                                    },
                                    required: "Website is verplicht",
                                },
                                errors,
                            }}
                        />

                        <PhoneNumber
                            label="Telefoon"
                            placeholder="+31 6 12345678"
                            rules={{
                                control,
                                name: "phone",
                                options: {
                                    required: "Telefoon is verplicht",
                                    pattern: {
                                        value: /^\+?[0-9\s-]{6,20}$/,
                                        message: "Voer een geldig telefoonnummer in",
                                    },
                                },
                                errors,
                            }}
                        />
                    </div>

                    <Textarea
                        label="Beschrijving"
                        placeholder="Beschrijf de services of voordelen van de partner"
                        rows={4}
                        rules={{
                            register,
                            name: "description",
                            options: {
                                maxLength: {
                                    value: 500,
                                    message: "Maximaal 500 karakters",
                                },
                            },
                            errors,
                        }}
                    />

                    <Dropzone
                        previewUrl={existingLogo}
                        rules={{
                            name: "logo",
                            control,
                            options: {
                                validate: (value: string | File | PartnerBenefit | PartnerBenefit[] | File[] | undefined) => {
                                    let files: File[] = [];
                                    if (Array.isArray(value) && value.length > 0 && value[0] instanceof File) {
                                        files = value as File[];
                                    } else if (value instanceof File) {
                                        files = [value];
                                    }
                                    if (!isEdit && !existingLogo && files.length === 0) {
                                        return "Logo is verplicht";
                                    }
                                    return true;
                                },
                            },
                            errors,
                        }}
                        label="Upload bedrijfslogo"
                        multiple={false}
                        text="Upload een afbeelding"
                        dropText="Sleep hierheen of klik om te uploaden."
                    />

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label>Voordelen</Label>
                            <Button type="button" variant="outline" size="sm" onClick={addBenefit}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Voordeel toevoegen
                            </Button>
                        </div>

                        {benefitsFieldArray.fields.length > 0 ? (
                            benefitsFieldArray.fields.map((field, index) => (
                                <div key={field.id} className="flex gap-2">
                                    <Input
                                        placeholder="Voer een voordeel in"
                                        defaultValue={field.name}
                                        outerClassName="w-full"
                                        rules={{
                                            register,
                                            name: `benefits.${index}.name` as const,
                                            options: {
                                                required: "Voordeel is verplicht",
                                            },
                                            errors,
                                        }}
                                    />
                                    {benefitsFieldArray.fields.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => removeBenefit(index)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Voeg optionele voordelen toe voor deze partner.
                            </p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Annuleren
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Bezig..." : isEdit ? "Partner bijwerken" : "Partner toevoegen"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default PartnerDialog;