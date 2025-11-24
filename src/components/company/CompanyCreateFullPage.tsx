import { useEffect, useMemo, useState } from 'react';
import { useForm, Path } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatePresence, motion, Variants } from "framer-motion";
import { Building2, Compass, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import PostalCode from "@/components/ui/postal-code";
import { CompanyReq } from '@/zustand/types/companyT';
import { useCreateMyCompany } from '@/zustand/hooks/useSetting';
import { useLogout } from '@/zustand/hooks/useAuth';
import { appendIfExists } from '@/utils/dataTransform';
import { get } from 'lodash';
import PhoneNumber from "@/components/ui/phone-number";
import { Separator } from '@radix-ui/react-select';

const defaultCompanyValues: CompanyReq = {
    name: '',
    description: '',
    vat_number: '',
    kvk_number: '',
    website: '',
    email: '',
    phone: '',
    logo_url: '',
    logo_public_id: '',
    address: {
        street: '',
        postal_code: { label: '', value: '' },
        house_number: '',
        house_number_addition: '',
        city: '',
        province: '',
    },
    image: "",
};
const copy = {
    labels: {
        name: "Bedrijfsnaam",
        tax: "BTW-nummer",
        kvk: "KvK-nummer",
        website: "Website",
        description: "Beschrijving",
        email: "E-mailadres",
        phone: "Telefoonnummer",
    },
    placeholders: {
        name: "Voer de bedrijfsnaam in",
        tax: "Bijv. NL123456789B01",
        kvk: "KvK-nummer",
        website: "https://jouwdakbedrijf.nl",
        description: "Beschrijf kort je diensten",
        email: "info@jouwdakbedrijf.nl",
    },
    errors: {
        name: "Bedrijfsnaam is verplicht",
        tax: "BTW-nummer is verplicht",
        kvk: "KvK-nummer is verplicht",
        website: "Website is verplicht",
        emailRequired: "E-mailadres is verplicht",
        emailInvalid: "Voer een geldig e-mailadres in",
        phoneRequired: "Telefoonnummer is verplicht",
    },
    buttons: {
        logout: "Uitloggen",
        submit: "Opslaan",
    },
};
export default function CompanyCreateFullPage() {
    const methods = useForm<CompanyReq>({
        defaultValues: defaultCompanyValues,
    });
    const [logoPreview, setLogoPreview] = useState<string | null>(null);

    const createMyCompanyZ = useCreateMyCompany(methods);
    const logoutZ = useLogout();
    const [activeStep, setActiveStep] = useState(0);

    /**
     * Function to handle form submission
     * 
     * @param data 
     * @returns {Promise<void>}
     */
    const onSubmit = async (data: CompanyReq): Promise<void> => {
        const formData = new FormData();
        appendIfExists(formData, "name", data.name);
        appendIfExists(formData, "description", data.description || "");
        appendIfExists(formData, "vat_number", data.vat_number || "");
        appendIfExists(formData, "kvk_number", data.kvk_number || "");
        appendIfExists(formData, "website", data.website || "");
        appendIfExists(formData, "email", data.email || "");
        appendIfExists(formData, "phone", data.phone || "");

        if (data.address) {
            appendIfExists(formData, "address[street]", data.address.street || "");
            appendIfExists(formData, "address[postal_code]", typeof data.address.postal_code === "object"
                ? data.address.postal_code.value
                : data.address.postal_code || "");
            appendIfExists(formData, "address[house_number]", data.address.house_number || "");
            appendIfExists(formData, "address[house_number_addition]", data.address.house_number_addition || "");
            appendIfExists(formData, "address[city]", data.address.city || "");
            appendIfExists(formData, "address[province]", data.address.province || "");
        }

        if (data.image && data.image instanceof File) {
            appendIfExists(formData, "image", data.image);
        }

        createMyCompanyZ.mutateAsync(formData);
    };

    /**
     * Function to handle user logout
     * 
     * This function triggers the logout mutation and redirects the user to the login page.
     */
    const handleLogout = () => {
        logoutZ.mutate();
    }

    const steps = useMemo(() => [
        {
            id: "company",
            title: "Bedrijfsprofiel",
            description: "Leg je dakidentiteit vast",
            icon: Sparkles,
            fields: ["image", "name", "vat_number", "kvk_number", "website", "description"],
        },
        {
            id: "contact",
            title: "Contact & Locatie",
            description: "Bereikbaarheid van je dakteam",
            icon: Compass,
            fields: [
                "email",
                "phone",
                "address.postal_code",
                "address.house_number",
                "address.street",
                "address.city",
                "address.province"
            ],
        }
    ], []);

    const getError = (field: string) => get(methods.formState.errors, field)?.message as string | undefined;

    const inputClasses = (field: string) =>
        `w-full rounded-md min-h-[40px] bg-background border border-input px-3 py-2 text-sm transition focus:border-primary outline-none ${getError(field) ? "border-red-400" : "border-slate-200"}`;

    const renderTextField = (
        name: Path<CompanyReq>,
        label: string,
        placeholder?: string,
        type = "text",
        options?: Parameters<typeof methods.register>[1]
    ) => {
        const registerField = methods.register(name, options);
        const { ref, onChange, ...rest } = registerField;

        return (
            <div className="space-y-1">
                <label htmlFor={name} className="text-sm font-medium text-slate-700">{label}</label>
                <input
                    id={name}
                    type={type}
                    placeholder={placeholder}
                    className={inputClasses(name)}
                    {...rest}
                    ref={ref}
                    onChange={(event) => {
                        onChange(event);
                        methods.clearErrors(name);
                    }}
                />
                {getError(name) && <p className="text-sm text-red-500">{getError(name)}</p>}
            </div>
        );
    };

    const renderTextareaField = (
        name: Path<CompanyReq>,
        label: string,
        placeholder?: string,
        options?: Parameters<typeof methods.register>[1]
    ) => {
        const registerField = methods.register(name, options);
        const { ref, onChange, ...rest } = registerField;

        return (
            <div className="space-y-1">
                <label htmlFor={name} className="text-sm font-medium text-slate-700">{label}</label>
                <textarea
                    id={name}
                    placeholder={placeholder}
                    className={`${inputClasses(name)} min-h-[120px]`}
                    {...rest}
                    ref={ref}
                    onChange={(event) => {
                        onChange(event);
                        methods.clearErrors(name);
                    }}
                />
                {getError(name) && <p className="text-sm text-red-500">{getError(name)}</p>}
            </div>
        );
    };

    useEffect(() => {
        methods.register("image");
        return () => methods.unregister("image");
    }, [methods]);

    const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        // Extract first file
        const file = event.target.files?.[0];
        // Sync with RHF
        methods.setValue("image", file as File, { shouldDirty: true });
        // Create preview URL
        setLogoPreview(file ? URL.createObjectURL(file) : null);
        // Clear validation error for image
        methods.clearErrors("image");
    };

    const renderCompanyStep = () => (
        <>
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Bedrijfslogo</label>
                <label
                    htmlFor="logoUpload"
                    className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-6 text-center text-sm text-slate-500 transition hover:border-primary hover:bg-primary/10 hover:shadow-sm focus-within:ring-2 focus-within:ring-primary/40 focus-within:ring-offset-2"
                >
                    {logoPreview ? (
                        <img
                            src={logoPreview}
                            alt="Logo preview"
                            className="mb-3 w-full h-24 object-contain"
                        />
                    ) : (
                        <div className="mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-inner">
                            <Building2 className="h-8 w-8 text-primary" />
                        </div>
                    )}

                    <p className="text-xs text-slate-500">
                        Ondersteunt PNG, JPG, SVG tot 2&nbsp;MB
                    </p>
                </label>

                <input
                    id="logoUpload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleLogoChange}
                />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {renderTextField("name", copy.labels.name, copy.placeholders.name, "text", { required: copy.errors.name })}
                {renderTextField("vat_number", copy.labels.tax, copy.placeholders.tax, "text", { required: copy.errors.tax })}
                {renderTextField("kvk_number", copy.labels.kvk, copy.placeholders.kvk, "text", { required: copy.errors.kvk })}
                {renderTextField("website", copy.labels.website, copy.placeholders.website, "text", { required: copy.errors.website })}
            </div>

            {renderTextareaField("description", copy.labels.description, copy.placeholders.description, { maxLength: 250 })}
        </>
    );

    const renderContactStep = () => (
        <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {renderTextField("email", copy.labels.email, copy.placeholders.email, "text", {
                    required: copy.errors.emailRequired,
                    pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: copy.errors.emailInvalid,
                    },
                })}
                <PhoneNumber
                    label={copy.labels.phone}
                    rules={{
                        control: methods.control,
                        name: "phone",
                        options: {
                            required: copy.errors.phoneRequired,
                        },
                        errors: methods.formState.errors,
                    }}
                />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <PostalCode
                    register={methods.register}
                    fieldPrefix="address"
                    errors={methods.formState.errors}
                    control={methods.control}
                    watch={methods.watch}
                    setValue={methods.setValue}
                />
            </div>

            <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-slate-600">
                <p className="font-semibold text-primary">Dakdekker tip</p>
                <p>Gebruik een exact adres, zo vinden klanten je sneller terug in het portaal.</p>
            </div>
        </>
    );

    const renderStepContent = () => (steps[activeStep].id === "company" ? renderCompanyStep() : renderContactStep());
    const stepMotion = {
        initial: { opacity: 0, x: 30, rotateX: -5 },
        animate: { opacity: 1, x: 0, rotateX: 0, transition: { duration: 0.4, ease: "easeOut" } },
        exit: { opacity: 0, x: -30, rotateX: 5, transition: { duration: 0.3, ease: "easeIn" } },
    };

    const handleNext = async () => {
        const isLastStep = activeStep === steps.length - 1;
        const fields = steps[activeStep].fields;
        const isValid = await methods.trigger(isLastStep ? undefined : fields, { shouldFocus: true });

        if (!isValid) return;

        if (isLastStep) {
            await methods.handleSubmit(onSubmit)();
            return;
        }

        methods.clearErrors();
        setActiveStep((prev) => prev + 1);
    };

    const handlePrev = () => {
        methods.clearErrors();
        setActiveStep((prev) => Math.max(prev - 1, 0));
    };

    return (
        <section className="relative min-h-screen overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900">
            <div className="absolute inset-x-0 top-0 h-48 bg-[url('/textures/roof-pattern.svg')] opacity-[0.05]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(92,104,226,0.08),_transparent_60%)]" />
            <div className="relative z-10 mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-16">
                <header className="mb-10 text-center">
                    <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-primary/40 bg-primary/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-primary">
                        <Shield className="h-4 w-4" /> Flexavi Roofer Suite
                    </div>
                    <h1 className="mt-6 text-3xl font-bold text-slate-900 sm:text-4xl">
                        Bouw je digitale dakprofiel
                    </h1>
                    <p className="mt-3 text-sm text-slate-600">
                        Vul stap voor stap je bedrijfsgegevens in zodat klanten je eenvoudig kunnen vinden op het portaal.
                    </p>
                </header>

                <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-200/60 backdrop-blur">
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center">
                            {steps.map((step, index) => {
                                const StepIcon = step.icon;
                                const isCompleted = index < activeStep;
                                const isActive = index === activeStep;
                                return (
                                    <div key={step.id} className="flex items-center gap-3">
                                        <div className="relative">
                                            <motion.div
                                                animate={{
                                                    backgroundColor: isCompleted || isActive ? "hsl(var(--primary))" : "",
                                                    color: isCompleted || isActive ? "#fff" : "#0f172a",
                                                    scale: isActive ? 1.05 : 1,
                                                }}
                                                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 shadow-lg"
                                            >
                                                <StepIcon className="h-5 w-5" />
                                            </motion.div>
                                            {index < activeStep && (
                                                <motion.span
                                                    layoutId="progress-dot"
                                                    className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary"
                                                />
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold">{step.title}</p>
                                            <p className="text-xs text-muted-foreground">{step.description}</p>
                                        </div>
                                        {index < steps.length - 1 && (
                                            <div className="hidden flex-1 h-[1px] bg-gradient-to-r from-white/10 to-transparent md:block" />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            handleNext();
                        }}
                        className="space-y-8"
                    >
                        <Card className="border-slate-200 bg-white text-slate-900 shadow-sm shadow-slate-200/70">
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <Building2 className="h-5 w-5 text-primary" />
                                    <div>
                                        <CardTitle>{steps[activeStep].title}</CardTitle>
                                        <CardDescription>
                                            {activeStep === 0 ? "Voeg je bedrijfsidentiteit toe inclusief omschrijving en logo." : "Contact- en adresgegevens waarmee klanten je bereiken."}
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-6">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={steps[activeStep].id}
                                        variants={stepMotion as Variants}
                                        initial="initial"
                                        animate="animate"
                                        exit="exit"
                                        className="space-y-6"
                                    >
                                        {renderStepContent()}
                                    </motion.div>
                                </AnimatePresence>

                                <Separator className="bg-slate-100" />

                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <Button type="button" variant='destructive' onClick={handleLogout}>
                                        {copy.buttons.logout}
                                    </Button>


                                    <div className="flex items-center gap-3 justify-end">
                                        <Button
                                            type="button"
                                            variant='ghost'
                                            onClick={handlePrev}
                                            disabled={activeStep === 0}
                                        >
                                            Vorige stap
                                        </Button>
                                        <Button type="button" onClick={handleNext} loading={activeStep === steps.length - 1 && createMyCompanyZ.isPending}>
                                            {activeStep < steps.length - 1 ? "Volgende stap" : copy.buttons.submit}
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </div>
            </div>
        </section>
    )
}
