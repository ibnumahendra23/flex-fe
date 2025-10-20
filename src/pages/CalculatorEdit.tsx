import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { Controller, FormProvider, useFieldArray, useForm } from "react-hook-form";
import { ArrowLeft, Plus, Save, Trash } from "lucide-react";
import CurrencyInputCore from "react-currency-input-field";

import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalculatorSummary } from "@/components/calculator/CalculatorSummary";
import { mapApiErrorsToForm } from "@/utils/mapApiErrorsToForm";
import { appendIfExists } from "@/utils/dataTransform";
import { formatDateToPayload, formatEuro, formatNormalizeCurrency } from "@/utils/format";
import Paginate from "@/components/ui/paginate";
import {
  useCreateCalculator,
  useGetCalculator,
  useGetCalculatorTab,
  useUpdateCalculator,
} from "@/zustand/hooks/useCalculator";
import {
  CalculatorMaterial,
  CalculatorMaterialRate,
  CalculatorOther,
  CalculatorReq,
  CalculatorSummaryMetrics,
  CalculatorTab,
  CalculatorType,
  calculatorComplexities,
  calculatorTabsMap,
  calculatorTypes,
  calculatorUnits,
} from "@/zustand/types/calculatorT";
import { Meta, ParamGlobal, defaultParams } from "@/zustand/types/apiT";

type CalculatorFormValues = CalculatorReq;

const createEmptyMaterial = (): CalculatorMaterial => ({
  id: uuidv4(),
  material: "",
  unit: "pcs",
  quantity: 0,
  price_per_unit: 0,
  total_price: 0,
});

const createEmptyMaterialRate = (): CalculatorMaterialRate => ({
  id: uuidv4(),
  material: "",
  price_per_day: 0,
  days: 0,
  total_price: 0,
});

const createEmptyOther = (): CalculatorOther => ({
  id: uuidv4(),
  description: "",
  costs: 0,
});

const defaultCalculatorValues: CalculatorFormValues = {
  title: "",
  description: "",
  date: "",
  type: "roof",
  complexity: "average",
  area: 0,
  vat_amount: 0,
  profit_margin: 0,
  total_amount: 0,
  materials: [createEmptyMaterial()],
  material_rates: [createEmptyMaterialRate()],
  others: [createEmptyOther()],
};

const toNumber = (value: unknown): number => {
  if (typeof value === "number") {
    return Number.isNaN(value) ? 0 : value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

const normalizeMaterial = (item: CalculatorMaterial): CalculatorMaterial => ({
  id: item.id || uuidv4(),
  material: item.material ?? "",
  unit: item.unit ?? "stuk",
  quantity: toNumber(item.quantity),
  price_per_unit: toNumber(item.price_per_unit),
  total_price: toNumber(item.total_price),
});

const normalizeMaterialRate = (item: CalculatorMaterialRate): CalculatorMaterialRate => ({
  id: item.id || uuidv4(),
  material: item.material ?? "",
  price_per_day: toNumber(item.price_per_day),
  days: toNumber(item.days),
  total_price: toNumber(item.total_price),
});

const normalizeOther = (item: CalculatorOther): CalculatorOther => ({
  id: item.id || uuidv4(),
  description: item.description ?? "",
  costs: toNumber(item.costs),
});

const computeSummary = (values: CalculatorFormValues): CalculatorSummaryMetrics => {
  const materialsCost = (values.materials ?? [])?.reduce(
    (total, item) => total + toNumber(item.quantity) * toNumber(item.price_per_unit),
    0
  );
  const materialRatesCost = (values.material_rates ?? [])?.reduce(
    (total, item) => total + toNumber(item.price_per_day) * toNumber(item.days),
    0
  );
  const othersCost = (values.others ?? [])?.reduce(
    (total, item) => total + toNumber(item.costs),
    0
  );

  const subtotal = materialsCost + materialRatesCost + othersCost;
  const marginAmount = subtotal * (toNumber(values.profit_margin) / 100);
  const subtotalWithMargin = subtotal + marginAmount;
  const taxAmount = subtotalWithMargin * (toNumber(values.vat_amount) / 100);
  const total = subtotalWithMargin + taxAmount;
  const pricePerSquareMeter =
    toNumber(values.area) > 0 ? total / toNumber(values.area) : 0;

  return {
    materialsCost,
    materialRatesCost,
    othersCost,
    subtotal,
    marginAmount,
    subtotalWithMargin,
    taxAmount,
    total,
    pricePerSquareMeter,
  };
};

const buildMeta = (count: number, params: ParamGlobal): Meta => {
  const perPage = params.per_page ?? 10;
  const totalItems = Math.max(count, 0);
  const totalPages = Math.max(1, Math.ceil(Math.max(totalItems, 1) / perPage));
  const requestedPage = params.page ?? 1;
  const current = Math.min(Math.max(requestedPage, 1), totalPages);
  const from = totalItems === 0 ? 0 : (current - 1) * perPage + 1;
  const to = totalItems === 0 ? 0 : Math.min(totalItems, from + perPage - 1);

  return {
    current_page: current,
    last_page: totalPages,
    total: totalItems,
    from,
    to,
    per_page: perPage,
    first_page_url: "",
    last_page_url: "",
    next_page_url: "",
    prev_page_url: "",
  };
};

const appendCalculator = (payload: CalculatorReq, isUpdate: boolean) => {
  const formData = new FormData();

  if (isUpdate) {
    appendIfExists(formData, "_method", "patch");
  }

  appendIfExists(formData, "title", payload.title);
  appendIfExists(formData, "description", payload.description);
  appendIfExists(formData, "date", payload.date ? formatDateToPayload(payload.date) : "");
  appendIfExists(formData, "type", payload.type);
  appendIfExists(formData, "complexity", payload.complexity);
  appendIfExists(formData, "area", payload.area);
  appendIfExists(formData, "vat_amount", payload.vat_amount);
  appendIfExists(formData, "profit_margin", payload.profit_margin);
  appendIfExists(formData, "total_amount", payload.total_amount);

  payload.materials.forEach((item, index) => {
    appendIfExists(formData, `materials[${index}][id]`, item.id);
    appendIfExists(formData, `materials[${index}][material]`, item.material);
    appendIfExists(formData, `materials[${index}][unit]`, item.unit);
    appendIfExists(formData, `materials[${index}][quantity]`, item.quantity);
    appendIfExists(formData, `materials[${index}][price_per_unit]`, item.price_per_unit);
    appendIfExists(formData, `materials[${index}][total_price]`, item.total_price);
  });

  payload.material_rates.forEach((item, index) => {
    appendIfExists(formData, `material_rates[${index}][id]`, item.id);
    appendIfExists(formData, `material_rates[${index}][material]`, item.material);
    appendIfExists(formData, `material_rates[${index}][price_per_day]`, item.price_per_day);
    appendIfExists(formData, `material_rates[${index}][days]`, item.days);
    appendIfExists(formData, `material_rates[${index}][total_price]`, item.total_price);
  });

  payload.others.forEach((item, index) => {
    appendIfExists(formData, `others[${index}][id]`, item.id);
    appendIfExists(formData, `others[${index}][description]`, item.description);
    appendIfExists(formData, `others[${index}][costs]`, item.costs);
  });

  return formData;
};

const CalculatorEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [activeTab, setActiveTab] = useState<CalculatorTab>("details");
  const [tabParams, setTabParams] = useState<Record<CalculatorTab, ParamGlobal>>({
    details: { ...defaultParams },
    materials: { ...defaultParams, per_page: 100 },
    material_rates: { ...defaultParams, per_page: 100 },
    others: { ...defaultParams, per_page: 100 },
  });

  const methods = useForm<CalculatorFormValues>({
    defaultValues: defaultCalculatorValues,
  });
  const { control } = methods;

  const materialsFieldArray = useFieldArray({
    control,
    name: "materials",
  });
  const materialRatesFieldArray = useFieldArray({
    control,
    name: "material_rates",
  });
  const othersFieldArray = useFieldArray({
    control,
    name: "others",
  });

  const getCalculatorZ = useGetCalculator(id ?? "");
  const materialsTabZ = useGetCalculatorTab(id, "materials", tabParams.materials, {
    enabled: isEditing,
  });
  const materialRatesTabZ = useGetCalculatorTab(id, "material_rates", tabParams.material_rates, {
    enabled: isEditing,
  });
  const othersTabZ = useGetCalculatorTab(id, "others", tabParams.others, {
    enabled: isEditing,
  });

  const createCalculatorZ = useCreateCalculator();
  const updateCalculatorZ = useUpdateCalculator();

  const initialisedRef = useRef(false);

  useEffect(() => {
    initialisedRef.current = false;
  }, [id]);

  useEffect(() => {
    if (!isEditing) return;
    if (initialisedRef.current) return;
    if (!getCalculatorZ.isSuccess || !getCalculatorZ.data?.result) return;
    if (materialsTabZ.isLoading || materialRatesTabZ.isLoading || othersTabZ.isLoading) return;

    const base = getCalculatorZ.data.result;
    const materialsSource = materialsTabZ.isSuccess ? materialsTabZ.data?.result.data ?? [] : base.materials ?? [];
    const materialRatesSource = materialRatesTabZ.isSuccess ? materialRatesTabZ.data?.result.data ?? [] : base.material_rates ?? [];
    const othersSource = othersTabZ.isSuccess ? othersTabZ.data?.result.data ?? [] : base.others ?? [];

    methods.reset({
      title: base.title ?? "",
      description: base.description ?? "",
      date: base.date ?? "",
      type: base.type ?? "roof",
      complexity: base.complexity ?? "average",
      area: toNumber(base.area),
      vat_amount: toNumber(base.vat_amount),
      profit_margin: toNumber(base.profit_margin),
      total_amount: toNumber(base.total_amount),
      materials:
        materialsSource.length > 0
          ? materialsSource.map(normalizeMaterial)
          : [createEmptyMaterial()],
      material_rates:
        materialRatesSource.length > 0
          ? materialRatesSource.map(normalizeMaterialRate)
          : [createEmptyMaterialRate()],
      others:
        othersSource.length > 0
          ? othersSource.map(normalizeOther)
          : [createEmptyOther()],
    });

    initialisedRef.current = true;
  }, [
    isEditing,
    getCalculatorZ.isSuccess,
    getCalculatorZ.data,
    materialsTabZ.isLoading,
    materialsTabZ.isSuccess,
    materialsTabZ.data,
    materialRatesTabZ.isLoading,
    materialRatesTabZ.isSuccess,
    materialRatesTabZ.data,
    othersTabZ.isLoading,
    othersTabZ.isSuccess,
    othersTabZ.data,
    methods,
  ]);

  const watchedValues = methods.watch();
  const summary = useMemo(
    () => computeSummary(watchedValues),
    [watchedValues]
  );

  const materialsPageParam = tabParams.materials.page ?? 1;
  const materialsPerPageParam = tabParams.materials.per_page ?? 10;
  const materialRatesPageParam = tabParams.material_rates.page ?? 1;
  const materialRatesPerPageParam = tabParams.material_rates.per_page ?? 10;
  const othersPageParam = tabParams.others.page ?? 1;
  const othersPerPageParam = tabParams.others.per_page ?? 10;

  const materialsMeta = useMemo(() => {
    if (isEditing && materialsTabZ.data?.result.meta) {
      return materialsTabZ.data.result.meta;
    }
    return buildMeta(materialsFieldArray.fields.length, {
      page: materialsPageParam,
      per_page: materialsPerPageParam,
    });
  }, [
    isEditing,
    materialsTabZ.data?.result.meta,
    materialsFieldArray.fields.length,
    materialsPageParam,
    materialsPerPageParam,
  ]);

  const materialRatesMeta = useMemo(() => {
    if (isEditing && materialRatesTabZ.data?.result.meta) {
      return materialRatesTabZ.data.result.meta;
    }
    return buildMeta(materialRatesFieldArray.fields.length, {
      page: materialRatesPageParam,
      per_page: materialRatesPerPageParam,
    });
  }, [
    isEditing,
    materialRatesTabZ.data?.result.meta,
    materialRatesFieldArray.fields.length,
    materialRatesPageParam,
    materialRatesPerPageParam,
  ]);

  const othersMeta = useMemo(() => {
    if (isEditing && othersTabZ.data?.result.meta) {
      return othersTabZ.data.result.meta;
    }
    return buildMeta(othersFieldArray.fields.length, {
      page: othersPageParam,
      per_page: othersPerPageParam,
    });
  }, [
    isEditing,
    othersTabZ.data?.result.meta,
    othersFieldArray.fields.length,
    othersPageParam,
    othersPerPageParam,
  ]);
  const materialStart = (materialsMeta.current_page - 1) * materialsMeta.per_page;
  const materialRateStart = (materialRatesMeta.current_page - 1) * materialRatesMeta.per_page;
  const otherStart = (othersMeta.current_page - 1) * othersMeta.per_page;

  useEffect(() => {
    const desired = tabParams.materials.page ?? 1;
    if (desired !== materialsMeta.current_page) {
      setTabParams((prev) => ({
        ...prev,
        materials: { ...prev.materials, page: materialsMeta.current_page },
      }));
    }
  }, [materialsMeta.current_page, tabParams.materials.page]);

  useEffect(() => {
    const desired = tabParams.material_rates.page ?? 1;
    if (desired !== materialRatesMeta.current_page) {
      setTabParams((prev) => ({
        ...prev,
        material_rates: { ...prev.material_rates, page: materialRatesMeta.current_page },
      }));
    }
  }, [materialRatesMeta.current_page, tabParams.material_rates.page]);

  useEffect(() => {
    const desired = tabParams.others.page ?? 1;
    if (desired !== othersMeta.current_page) {
      setTabParams((prev) => ({
        ...prev,
        others: { ...prev.others, page: othersMeta.current_page },
      }));
    }
  }, [othersMeta.current_page, tabParams.others.page]);

  useEffect(() => {
    const currentTotal = methods.getValues("total_amount");
    if (Math.abs(currentTotal - summary.total) > 0.01) {
      methods.setValue("total_amount", summary.total, { shouldDirty: false });
    }
  }, [summary.total, methods]);

  useEffect(() => {
    if (!isEditing && materialsFieldArray.fields.length === 0) {
      materialsFieldArray.append(createEmptyMaterial());
    }
  }, [isEditing, materialsFieldArray]);

  useEffect(() => {
    if (!isEditing && materialRatesFieldArray.fields.length === 0) {
      materialRatesFieldArray.append(createEmptyMaterialRate());
    }
  }, [isEditing, materialRatesFieldArray]);

  useEffect(() => {
    if (!isEditing && othersFieldArray.fields.length === 0) {
      othersFieldArray.append(createEmptyOther());
    }
  }, [isEditing, othersFieldArray]);

  const handleParamsChange = (tab: CalculatorTab, changes: Partial<ParamGlobal>) => {
    setTabParams((prev) => ({
      ...prev,
      [tab]: { ...prev[tab], ...changes },
    }));
  };

  const handleSubmit = methods.handleSubmit(async (values) => {
    const payload: CalculatorReq = {
      ...values,
      area: toNumber(values.area),
      vat_amount: toNumber(values.vat_amount),
      profit_margin: toNumber(values.profit_margin),
      total_amount: summary.total,
      materials: (values.materials ?? []).map((item) => {
        const quantity = toNumber(item.quantity);
        const unitPrice = toNumber(item.price_per_unit);
        return {
          ...item,
          id: item.id || uuidv4(),
          quantity,
          price_per_unit: unitPrice,
          total_price: quantity * unitPrice,
        };
      }),
      material_rates: (values.material_rates ?? []).map((item) => {
        const pricePerDay = toNumber(item.price_per_day);
        const days = toNumber(item.days);
        return {
          ...item,
          id: item.id || uuidv4(),
          price_per_day: pricePerDay,
          days,
          total_price: pricePerDay * days,
        };
      }),
      others: (values.others ?? []).map((item) => ({
        ...item,
        id: item.id || uuidv4(),
        costs: toNumber(item.costs),
      })),
    };

    const formData = appendCalculator(payload, isEditing);

    try {
      if (isEditing && id) {
        await updateCalculatorZ.mutateAsync({ id, formData });
      } else {
        await createCalculatorZ.mutateAsync(formData);
      }
      navigate("/calculator");
    } catch (error) {
      if (createCalculatorZ.isError && createCalculatorZ.error?.errors) {
        mapApiErrorsToForm(createCalculatorZ.error.errors, methods.setError);
      }
      if (updateCalculatorZ.isError && updateCalculatorZ.error?.errors) {
        mapApiErrorsToForm(updateCalculatorZ.error.errors, methods.setError);
      }
    }
  });

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit}>
        <Layout>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => navigate("/calculator")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold">
                  {isEditing ? "Bewerk berekening" : "Nieuwe berekening"}
                </h1>
                {isEditing && getCalculatorZ.data?.result?.created_at && (
                  <p className="text-sm text-muted-foreground">
                    Aangemaakt op {new Date(getCalculatorZ.data.result.created_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
            <Button
              type="submit"
              className="w-full sm:w-auto"
              disabled={createCalculatorZ.isPending || updateCalculatorZ.isPending}
            >
              <Save className="h-4 w-4 mr-2" />
              Opslaan
            </Button>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="space-y-6">
              <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as CalculatorTab)}>
                <TabsList className="w-full mb-4">
                  {Object.values(calculatorTabsMap).map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className="flex-1">
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value="details" className="mt-0 space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Algemene gegevens</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          id="title"
                          label="Naam berekening"
                          placeholder="Naam berekening"
                          rules={{
                            register: methods.register,
                            name: "title",
                            options: { required: "Naam is verplicht" },
                            errors: methods.formState.errors,
                          }}
                        />
                        <Input
                          id="date"
                          label="Datum"
                          type="date"
                          rules={{
                            register: methods.register,
                            name: "date",
                            options: { required: "Datum is verplicht" },
                            errors: methods.formState.errors,
                          }}
                        />
                      </div>

                      <Textarea
                        id="description"
                        label="Beschrijving"
                        placeholder="Beschrijf de berekening"
                        rows={4}
                        rules={{
                          register: methods.register,
                          name: "description",
                          options: { required: "Beschrijving is verplicht" },
                          errors: methods.formState.errors,
                        }}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Controller
                          control={control}
                          name="type"
                          rules={{ required: "Type is verplicht" }}
                          render={({ field }) => (
                            <div className="space-y-1">
                              <label className="text-sm font-medium text-muted-foreground">Type</label>
                              <Select
                                value={field.value}
                                onValueChange={(val) => field.onChange(val as CalculatorType)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Kies type" />
                                </SelectTrigger>
                                <SelectContent>
                                  {calculatorTypes
                                    .filter((opt) => opt.value !== "all")
                                    .map((opt) => (
                                      <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                              {methods.formState.errors.type && (
                                <span className="text-red-500 text-sm">
                                  {methods.formState.errors.type.message}
                                </span>
                              )}
                            </div>
                          )}
                        />

                        <Controller
                          control={control}
                          name="complexity"
                          rules={{ required: "Complexiteit is verplicht" }}
                          render={({ field }) => (
                            <div className="space-y-1">
                              <label className="text-sm font-medium text-muted-foreground">Complexiteit</label>
                              <Select
                                value={field.value}
                                onValueChange={(val) => field.onChange(val as typeof field.value)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Kies complexiteit" />
                                </SelectTrigger>
                                <SelectContent>
                                  {calculatorComplexities.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {methods.formState.errors.complexity && (
                                <span className="text-red-500 text-sm">
                                  {methods.formState.errors.complexity.message}
                                </span>
                              )}
                            </div>
                          )}
                        />

                        <div className="space-y-1">
                          <label htmlFor="area" className="text-sm font-medium text-muted-foreground">
                            Oppervlakte (m²)
                          </label>
                          {/* <Controller
                        control={control}
                        name="area"
                        rules={{
                          required: "Oppervlakte is verplicht",
                          validate: (value) => {
                            const numeric = formatNormalizeCurrency(value);
                            if (numeric < 0) return "Oppervlakte moet groter of gelijk aan 0 zijn";
                            return true;
                          },
                        }}
                        render={({ field }) => (
                          <CurrencyInputCore
                            id="area"
                            value={field.value ?? ""}
                            onValueChange={(val) => field.onChange(val ?? "")}
                            decimalsLimit={2}
                            decimalSeparator=","
                            groupSeparator="."
                            suffix=" m²"
                            allowNegativeValue={false}
                            className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                          />
                        )}
                      />
                      {methods.formState.errors.area && (
                        <span className="text-red-500 text-sm">
                          {methods.formState.errors.area.message as string}
                        </span>
                      )} */}

                          <Input
                            id="area"
                            type="number"
                            placeholder="Voer oppervlakte in"
                            rules={{
                              register: methods.register,
                              name: "area",
                              options: {
                                required: "Oppervlakte is verplicht",
                                // validate: (value: string) => {
                                //   const numeric = formatNormalizeCurrency(value);
                                //   if (numeric < 0) return "Oppervlakte moet groter of gelijk aan 0 zijn";
                                //   return true;
                                // },
                              },
                              errors: methods.formState.errors,
                            }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label htmlFor="profit_margin" className="text-sm font-medium text-muted-foreground">
                            Winstmarge (%)
                          </label>
                          <Controller
                            control={control}
                            name="profit_margin"
                            rules={{
                              required: "Marge is verplicht",
                              validate: (value) => {
                                const numeric = formatNormalizeCurrency(value);
                                if (numeric < 0) return "Marge moet minimaal 0 zijn";
                                return true;
                              },
                            }}
                            render={({ field }) => (
                              <CurrencyInputCore
                                id="profit_margin"
                                value={field.value ?? ""}
                                onValueChange={(val) => field.onChange(val ?? "")}
                                suffix=" %"
                                decimalsLimit={2}
                                decimalSeparator=","
                                groupSeparator="."
                                allowNegativeValue={false}
                                className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                              />
                            )}
                          />
                          {methods.formState.errors.profit_margin && (
                            <span className="text-red-500 text-sm">
                              {methods.formState.errors.profit_margin.message as string}
                            </span>
                          )}
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="vat_amount" className="text-sm font-medium text-muted-foreground">
                            BTW (%)
                          </label>
                          <Controller
                            control={control}
                            name="vat_amount"
                            rules={{
                              required: "BTW is verplicht",
                              validate: (value) => {
                                const numeric = formatNormalizeCurrency(value);
                                if (numeric < 0) return "BTW moet minimaal 0 zijn";
                                return true;
                              },
                            }}
                            render={({ field }) => (
                              <CurrencyInputCore
                                id="vat_amount"
                                value={field.value ?? ""}
                                onValueChange={(val) => field.onChange(val ?? "")}
                                suffix=" %"
                                decimalsLimit={2}
                                decimalSeparator=","
                                groupSeparator="."
                                allowNegativeValue={false}
                                className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                              />
                            )}
                          />
                          {methods.formState.errors.vat_amount && (
                            <span className="text-red-500 text-sm">
                              {methods.formState.errors.vat_amount.message as string}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="materials" className="mt-0 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Materialen</h2>
                    <Button type="button" size="sm" onClick={() => materialsFieldArray.append(createEmptyMaterial())}>
                      <Plus className="h-4 w-4 mr-1" />
                      Materiaal toevoegen
                    </Button>
                  </div>
                  {isEditing && materialsTabZ.isFetching && (
                    <p className="text-sm text-muted-foreground">Materialen aan het ophalen…</p>
                  )}

                  <div className="space-y-4">
                    {materialsFieldArray.fields
                      .slice(materialStart, materialStart + materialsMeta.per_page)
                      .map((field, offset) => {
                        const index = materialStart + offset;
                        const quantity = toNumber(methods.watch(`materials.${index}.quantity`));
                        const pricePerUnit = toNumber(methods.watch(`materials.${index}.price_per_unit`));
                        const total = quantity * pricePerUnit;

                        return (
                          <Card key={field.id}>
                            <CardContent className="p-4 space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input
                                  id={`materials-${field.id}-material`}
                                  label="Materiaal"
                                  placeholder="Naam materiaal"
                                  rules={{
                                    register: methods.register,
                                    name: `materials.${index}.material`,
                                    options: { required: "Materiaal is verplicht" },
                                    errors: methods.formState.errors,
                                  }}
                                />

                                <Controller
                                  control={control}
                                  name={`materials.${index}.unit`}
                                  render={({ field }) => (
                                    <div className="space-y-1">
                                      <label className="text-sm font-medium text-muted-foreground">Eenheid</label>
                                      <Select
                                        value={field.value}
                                        onValueChange={(val) => field.onChange(val)}
                                      >
                                        <SelectTrigger>
                                          <SelectValue placeholder="Kies eenheid" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {calculatorUnits.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                              {opt.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  )}
                                />
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Input
                                  id={`materials-${field.id}-quantity`}
                                  label="Hoeveelheid"
                                  type="number"
                                  step="0.01"
                                  rules={{
                                    register: methods.register,
                                    name: `materials.${index}.quantity`,
                                    options: {
                                      required: "Hoeveelheid is verplicht",
                                      valueAsNumber: true,
                                      min: { value: 0, message: "Hoeveelheid moet minimaal 0 zijn" },
                                    },
                                    errors: methods.formState.errors,
                                  }}
                                />
                                {(() => {
                                  const priceInputId = `materials-${field.id}-price`;
                                  return (
                                    <div className="space-y-1">
                                      <label className="text-sm font-medium text-muted-foreground" htmlFor={priceInputId}>
                                        Prijs per eenheid
                                      </label>
                                      <Controller
                                        control={control}
                                        name={`materials.${index}.price_per_unit`}
                                        rules={{
                                          required: "Prijs per eenheid is verplicht",
                                          validate: (value) => {
                                            const numeric = formatNormalizeCurrency(value);
                                            if (numeric < 0) return "Prijs moet minimaal 0 zijn";
                                            return true;
                                          },
                                        }}
                                        render={({ field }) => (
                                          <CurrencyInputCore
                                            id={priceInputId}
                                            value={field.value ?? ""}
                                            onValueChange={(val) => field.onChange(val ?? "")}
                                            prefix="€ "
                                            decimalsLimit={2}
                                            decimalSeparator=","
                                            groupSeparator="."
                                            allowNegativeValue={false}
                                            className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                          />
                                        )}
                                      />
                                      {methods.formState.errors.materials?.[index]?.price_per_unit && (
                                        <span className="text-red-500 text-sm">
                                          {methods.formState.errors.materials?.[index]?.price_per_unit?.message as string}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })()}
                                <div className="flex items-end justify-between">
                                  <div>
                                    <p className="text-sm text-muted-foreground">Totaal</p>
                                    <p className="font-semibold">{formatEuro(total)}</p>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => materialsFieldArray.remove(index)}
                                    disabled={materialsFieldArray.fields.length === 1}
                                    title="Verwijderen"
                                  >
                                    <Trash className="h-4 w-4 text-red-500" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                  </div>

                  {isEditing && (
                    <Paginate
                      {...materialsMeta}
                      onParamsChange={(changed) => handleParamsChange("materials", changed)}
                    />
                  )}
                </TabsContent>

                <TabsContent value="material_rates" className="mt-0 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Materiaaluren</h2>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => materialRatesFieldArray.append(createEmptyMaterialRate())}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Regel toevoegen
                    </Button>
                  </div>
                  {isEditing && materialRatesTabZ.isFetching && (
                    <p className="text-sm text-muted-foreground">Materiaaluren aan het ophalen…</p>
                  )}

                  <div className="space-y-4">
                    {materialRatesFieldArray.fields
                      .slice(materialRateStart, materialRateStart + materialRatesMeta.per_page)
                      .map((field, offset) => {
                        const index = materialRateStart + offset;
                        const pricePerDay = toNumber(methods.watch(`material_rates.${index}.price_per_day`));
                        const days = toNumber(methods.watch(`material_rates.${index}.days`));
                        const total = pricePerDay * days;

                        return (
                          <Card key={field.id}>
                            <CardContent className="p-4 space-y-4">
                              <Input
                                id={`material_rates-${field.id}-material`}
                                label="Omschrijving"
                                placeholder="Bijv. Dakdekker"
                                rules={{
                                  register: methods.register,
                                  name: `material_rates.${index}.material`,
                                  options: { required: "Omschrijving is verplicht" },
                                  errors: methods.formState.errors,
                                }}
                              />

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {(() => {
                                  const priceId = `material_rates-${field.id}-price`;
                                  return (
                                    <div className="space-y-1">
                                      <label className="text-sm font-medium text-muted-foreground" htmlFor={priceId}>
                                        Tarief per dag
                                      </label>
                                      <Controller
                                        control={control}
                                        name={`material_rates.${index}.price_per_day`}
                                        rules={{
                                          required: "Tarief is verplicht",
                                          validate: (value) => {
                                            const numeric = formatNormalizeCurrency(value);
                                            if (numeric < 0) return "Tarief moet minimaal 0 zijn";
                                            return true;
                                          },
                                        }}
                                        render={({ field }) => (
                                          <CurrencyInputCore
                                            id={priceId}
                                            value={field.value ?? ""}
                                            onValueChange={(val) => field.onChange(val ?? "")}
                                            prefix="€ "
                                            decimalsLimit={2}
                                            decimalSeparator=","
                                            groupSeparator="."
                                            allowNegativeValue={false}
                                            className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                          />
                                        )}
                                      />
                                      {methods.formState.errors.material_rates?.[index]?.price_per_day && (
                                        <span className="text-red-500 text-sm">
                                          {methods.formState.errors.material_rates?.[index]?.price_per_day?.message as string}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })()}
                                <Input
                                  id={`material_rates-${field.id}-days`}
                                  label="Aantal dagen"
                                  type="number"
                                  step="0.5"
                                  rules={{
                                    register: methods.register,
                                    name: `material_rates.${index}.days`,
                                    options: {
                                      required: "Aantal dagen is verplicht",
                                      valueAsNumber: true,
                                      min: { value: 0, message: "Aantal dagen moet minimaal 0 zijn" },
                                    },
                                    errors: methods.formState.errors,
                                  }}
                                />
                                <div className="flex items-end justify-between">
                                  <div>
                                    <p className="text-sm text-muted-foreground">Totaal</p>
                                    <p className="font-semibold">{formatEuro(total)}</p>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => materialRatesFieldArray.remove(index)}
                                    disabled={materialRatesFieldArray.fields.length === 1}
                                    title="Verwijderen"
                                  >
                                    <Trash className="h-4 w-4 text-red-500" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                  </div>

                  {isEditing && (
                    <Paginate
                      {...materialRatesMeta}
                      onParamsChange={(changed) => handleParamsChange("material_rates", changed)}
                    />
                  )}
                </TabsContent>

                <TabsContent value="others" className="mt-0 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Overige kosten</h2>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => othersFieldArray.append(createEmptyOther())}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Kostenpost toevoegen
                    </Button>
                  </div>
                  {isEditing && othersTabZ.isFetching && (
                    <p className="text-sm text-muted-foreground">Overige kosten aan het ophalen…</p>
                  )}

                  <div className="space-y-4">
                    {othersFieldArray.fields
                      .slice(otherStart, otherStart + othersMeta.per_page)
                      .map((field, offset) => {
                        const index = otherStart + offset;
                        return (
                          <Card key={field.id}>
                            <CardContent className="p-4 space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input
                                  id={`others-${field.id}-description`}
                                  label="Omschrijving"
                                  placeholder="Bijv. Transportkosten"
                                  rules={{
                                    register: methods.register,
                                    name: `others.${index}.description`,
                                    options: { required: "Omschrijving is verplicht" },
                                    errors: methods.formState.errors,
                                  }}
                                />
                                {(() => {
                                  const costId = `others-${field.id}-costs`;
                                  return (
                                    <div className="space-y-1">
                                      <label className="text-sm font-medium text-muted-foreground" htmlFor={costId}>
                                        Kosten
                                      </label>
                                      <Controller
                                        control={control}
                                        name={`others.${index}.costs`}
                                        rules={{
                                          required: "Kosten zijn verplicht",
                                          validate: (value) => {
                                            const numeric = formatNormalizeCurrency(value);
                                            if (numeric < 0) return "Kosten moeten minimaal 0 zijn";
                                            return true;
                                          },
                                        }}
                                        render={({ field }) => (
                                          <CurrencyInputCore
                                            id={costId}
                                            value={field.value ?? ""}
                                            onValueChange={(val) => field.onChange(val ?? "")}
                                            prefix="€ "
                                            decimalsLimit={2}
                                            decimalSeparator=","
                                            groupSeparator="."
                                            allowNegativeValue={false}
                                            className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                          />
                                        )}
                                      />
                                      {methods.formState.errors.others?.[index]?.costs && (
                                        <span className="text-red-500 text-sm">
                                          {methods.formState.errors.others?.[index]?.costs?.message as string}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })()}
                              </div>
                              <div className="flex justify-end">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => othersFieldArray.remove(index)}
                                  disabled={othersFieldArray.fields.length === 1}
                                  title="Verwijderen"
                                >
                                  <Trash className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                  </div>

                  {isEditing && (
                    <Paginate
                      {...othersMeta}
                      onParamsChange={(changed) => handleParamsChange("others", changed)}
                    />
                  )}
                </TabsContent>
              </Tabs>
            </div>

            <div className="space-y-4 lg:sticky lg:top-24 h-fit">
              <CalculatorSummary summary={summary} roofArea={toNumber(watchedValues.area)} />
            </div>
          </div>
        </Layout>
      </form>
    </FormProvider>
  );
};

export default CalculatorEdit;
