import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { Controller, FieldArrayWithId, FormProvider, useFieldArray, useForm, useFormContext, useWatch } from "react-hook-form";
import CurrencyInputCore from "react-currency-input-field";
import { ArrowLeft, Calculator as CalculatorIcon, Plus, Save, Trash, Trash2 } from "lucide-react";

import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalculatorSummary } from "@/components/calculator/CalculatorSummary";
import { calculateSummary, estimateLaborHours, estimateMaterialNeeds, createNewCalculator } from "@/utils/calculatorUtils";
import { formatDateToPayload, formatNormalizeCurrency } from "@/utils/format";
import { appendIfExists } from "@/utils/dataTransform";
import { mapApiErrorsToForm } from "@/utils/mapApiErrorsToForm";
import { useCreateCalculator, useGetCalculator, useGetCalculatorTab, useUpdateCalculator } from "@/zustand/hooks/useCalculator";
import { CalculatorReq, CalculatorRes, CalculatorTab, CalculatorUnit, calculatorUnits } from "@/zustand/types/calculatorT";
import { ParamGlobal } from "@/zustand/types/apiT";

// ---- Local form types (aligned to calculatorT numerics) ---------------------

type RoofParamsForm = {
  roof_type: 'plat' | 'schuin' | 'anders';
  roof_area: number;
  roof_pitch?: string;
  complexity: 'eenvoudig' | 'gemiddeld' | 'complex';
};

type MaterialForm = {
  id: string;
  name: string;
  unit: CalculatorUnit;
  quantity: number;
  unit_price: number;
};

type LaborForm = {
  id: string;
  description: string;
  hourly_rate: number;
  hours: number;
};

type EquipmentForm = {
  id: string;
  name: string;
  rental_rate: number;
  days: number;
};

type MiscForm = {
  id: string;
  description: string;
  cost: number;
};

type CalculatorFormValues = {
  title: string;
  description: string;
  date: string;
  roof_params: RoofParamsForm;
  margin_percentage: number;
  tax_rate: number;
  materials: MaterialForm[];
  labor: LaborForm[];
  equipment: EquipmentForm[];
  miscellaneous: MiscForm[];
};

type TabKey = 'details' | 'materials' | 'material_rates' | 'others';

const tabToCalculatorTab: Record<TabKey, CalculatorTab> = {
  details: 'details',
  materials: 'materials',
  material_rates: 'material_rates',
  others: 'others',
  // equipment: 'material_rates',
};

// Internal calculator shapes used by summary and request mapping
type CalcMaterial = { id: string; name: string; unit: CalculatorUnit; unitPrice: number; quantity: number };
type CalcLabor = { id: string; description: string; hourlyRate: number; hours: number };
type CalcEquipment = { id: string; name: string; rentalRate: number; days: number };
type CalcMisc = { id: string; description: string; cost: number };

// Minimal calculator shape compatible with calculateSummary
type CalculatorLike = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  roofParams: { roofType: 'plat' | 'schuin' | 'anders'; roofArea: number; complexity: 'eenvoudig' | 'gemiddeld' | 'complex' };
  materials: CalcMaterial[];
  labor: CalcLabor[];
  equipment: CalcEquipment[];
  miscellaneous: CalcMisc[];
  marginPercentage: number;
  taxRate: number;
};

const createEmptyMaterial = (): MaterialForm => ({
  id: uuidv4(),
  name: "",
  unit: calculatorUnits[0].value,
  unit_price: 0,
  quantity: 0,
});

const createEmptyLabor = (): LaborForm => ({
  id: uuidv4(),
  description: "",
  hourly_rate: 0,
  hours: 0,
});

const createEmptyEquipment = (): EquipmentForm => ({
  id: uuidv4(),
  name: "",
  rental_rate: 0,
  days: 0,
});

const createEmptyMisc = (): MiscForm => ({
  id: uuidv4(),
  description: "",
  cost: 0,
});

const defaultCalculatorFormValues: CalculatorFormValues = {
  title: "",
  description: "",
  date: new Date().toISOString().slice(0, 10),
  roof_params: {
    roof_type: "plat",
    roof_area: 0,
    roof_pitch: undefined,
    complexity: "gemiddeld",
  },
  margin_percentage: 0,
  tax_rate: 0,
  materials: [],
  labor: [],
  equipment: [],
  miscellaneous: [],
};

// ---- Helpers ----------------------------------------------------------------

const parseNumberValue = (value: string | number | null | undefined): number => {
  if (typeof value === "number") return value;
  if (!value) return 0;
  return formatNormalizeCurrency(value as string);
};

const mapComplexityToApi = (value: RoofParamsForm["complexity"]): CalculatorReq["complexity"] => {
  switch (value) {
    case "eenvoudig":
      return "low";
    case "complex":
      return "high";
    default:
      return "average";
  }
};

const mapComplexityFromApi = (value: CalculatorReq["complexity"]): RoofParamsForm["complexity"] => {
  switch (value) {
    case "low":
      return "eenvoudig";
    case "high":
      return "complex";
    default:
      return "gemiddeld";
  }
};

const mapRoofTypeToApi = (value: RoofParamsForm["roof_type"]): CalculatorReq["type"] => {
  if (value === "plat") return "plat";
  return "roof";
};

const mapRoofTypeFromApi = (value: CalculatorReq["type"]): RoofParamsForm["roof_type"] => {
  if (value === "plat") return "plat";
  return "schuin";
};

const ensureAtLeastOne = <T,>(items: T[], factory: () => T): T[] => {
  if (!items || items.length === 0) return [factory()];
  return items;
};

const mapFormToCalculator = (form: CalculatorFormValues) => {
  const base = createNewCalculator();
  return {
    ...base,
    name: form.title,
    description: form.description,
    roofParams: {
      roofType: form.roof_params.roof_type,
      roofArea: parseNumberValue(form.roof_params.roof_area),
      roofPitch: form.roof_params.roof_pitch ? parseNumberValue(form.roof_params.roof_pitch) : undefined,
      complexity: form.roof_params.complexity,
    },
    marginPercentage: parseNumberValue(form.margin_percentage),
    taxRate: parseNumberValue(form.tax_rate),
    materials: form.materials.map((item) => ({
      id: item.id,
      name: item.name,
      unit: item.unit,
      unitPrice: parseNumberValue(item.unit_price),
      quantity: parseNumberValue(item.quantity),
    })),
    labor: form.labor.map((item) => ({
      id: item.id,
      description: item.description,
      hourlyRate: parseNumberValue(item.hourly_rate),
      hours: parseNumberValue(item.hours),
    })),
    equipment: form.equipment.map((item) => ({
      id: item.id,
      name: item.name,
      rentalRate: parseNumberValue(item.rental_rate),
      days: parseNumberValue(item.days),
    })),
    miscellaneous: form.miscellaneous.map((item) => ({
      id: item.id,
      description: item.description,
      cost: parseNumberValue(item.cost),
    })),
  };
};

const mapFormToRequest = (form: CalculatorFormValues): CalculatorReq => {
  const calculator = mapFormToCalculator(form) as {
    materials: CalcMaterial[];
    labor: CalcLabor[];
    equipment: CalcEquipment[];
    miscellaneous: CalcMisc[];
    marginPercentage: number;
    taxRate: number;
    roofParams: { roofArea: number };
  };
  const summary = calculateSummary({
    // Minimal shape needed by calculateSummary
    materials: calculator.materials,
    labor: calculator.labor,
    equipment: calculator.equipment,
    miscellaneous: calculator.miscellaneous,
    marginPercentage: form.margin_percentage,
    taxRate: form.tax_rate,
    roofParams: { roofArea: form.roof_params.roof_area, roofType: form.roof_params.roof_type, complexity: form.roof_params.complexity },
    // unused fields for summary
    id: "",
    name: "",
    description: "",
    createdAt: "",
    updatedAt: "",
  } as CalculatorLike);

  return {
    title: form.title,
    description: form.description,
    date: form.date,
    type: mapRoofTypeToApi(form.roof_params.roof_type),
    complexity: mapComplexityToApi(form.roof_params.complexity),
    area: parseNumberValue(form.roof_params.roof_area),
    vat_amount: parseNumberValue(form.tax_rate),
    profit_margin: parseNumberValue(form.margin_percentage),
    total_amount: summary.total,
    materials: calculator.materials.map((item: CalcMaterial) => ({
      id: item.id,
      material: item.name,
      unit: item.unit,
      quantity: item.quantity,
      price_per_unit: item.unitPrice,
      total_price: item.unitPrice * item.quantity,
    })),
    material_rates: [
      ...calculator.labor.map((item: CalcLabor) => ({
        id: item.id,
        material: `Arbeid - ${item.description}`,
        price_per_day: item.hourlyRate,
        days: item.hours,
        total_price: item.hourlyRate * item.hours,
      })),
      ...calculator.equipment.map((item: CalcEquipment) => ({
        id: item.id,
        material: `Materieel - ${item.name}`,
        price_per_day: item.rentalRate,
        days: item.days,
        total_price: item.rentalRate * item.days,
      })),
    ],
    others: calculator.miscellaneous.map((item: CalcMisc) => ({
      id: item.id,
      description: item.description,
      costs: item.cost,
    })),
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

const mapResponseToForm = (data: CalculatorRes): CalculatorFormValues => {
  const materials = ensureAtLeastOne(
    data.materials?.map<MaterialForm>((item) => ({
      id: item.id || uuidv4(),
      name: item.material || "",
      unit: (item.unit as MaterialForm["unit"]) || "stuk",
      unit_price: item.price_per_unit ?? 0,
      quantity: item.quantity ?? 0,
    })) ?? [],
    createEmptyMaterial,
  );

  const labor: LaborForm[] = [];
  const equipment: EquipmentForm[] = [];

  (data.material_rates ?? []).forEach((item) => {
    const label = item.material || "";
    if (label.startsWith("Arbeid - ")) {
      labor.push({
        id: item.id || uuidv4(),
        description: label.replace("Arbeid - ", ""),
        hourly_rate: item.price_per_day ?? 0,
        hours: item.days ?? 0,
      });
    } else {
      equipment.push({
        id: item.id || uuidv4(),
        name: label.replace("Materieel - ", ""),
        rental_rate: item.price_per_day ?? 0,
        days: item.days ?? 0,
      });
    }
  });

  const misc = ensureAtLeastOne(
    data.others?.map<MiscForm>((item) => ({
      id: item.id || uuidv4(),
      description: item.description || "",
      cost: item.costs ?? 0,
    })) ?? [],
    createEmptyMisc,
  );

  return {
    title: data.title || "",
    description: data.description || "",
    date: data.date ? new Date(data.date).toISOString().slice(0, 10) : "",
    roof_params: {
      roof_type: mapRoofTypeFromApi(data.type),
      roof_area: data.area ?? 0,
      roof_pitch: "",
      complexity: mapComplexityFromApi(data.complexity),
    },
    margin_percentage: data.profit_margin ?? 0,
    tax_rate: data.vat_amount ?? 0,
    materials,
    labor: ensureAtLeastOne(labor, createEmptyLabor),
    equipment: ensureAtLeastOne(equipment, createEmptyEquipment),
    miscellaneous: misc,
  };
};

// ---- Tab Components ---------------------------------------------------------

const DetailsTab = () => {
  const { register, control, formState: { errors } } = useFormContext<CalculatorFormValues>();
  const roofType = useWatch<CalculatorFormValues, "roof_params.roof_type">({
    control,
    name: "roof_params.roof_type",
  });

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Dakgegevens</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="roofType">
            Type dak
          </label>
          <Controller
            control={control}
            name="roof_params.roof_type"
            rules={{ required: "Type dak is verplicht" }}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="roofType">
                  <SelectValue placeholder="Selecteer daktype" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="plat">Plat dak</SelectItem>
                  <SelectItem value="schuin">Schuin dak</SelectItem>
                  <SelectItem value="anders">Anders</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.roof_params?.roof_type && (
            <span className="text-red-500 text-sm mt-1">{errors.roof_params.roof_type?.message}</span>
          )}
        </div>

        <Input
          id="roofArea"
          label="Dakoppervlak (m²)"
          type="number"
          min="0"
          step="0.1"
          rules={{
            register,
            name: "roof_params.roof_area",
            options: {
              required: "Dakoppervlak is verplicht",
              min: { value: 0, message: "Dakoppervlak moet minimaal 0 zijn" },
              valueAsNumber: true,
            },
            errors,
          }}
        />

        {roofType === 'schuin' && (
          <Input
            id="roofPitch"
            label="Dakhelling (graden)"
            type="number"
            min="0"
            max="90"
            rules={{
              register,
              name: "roof_params.roof_pitch",
              options: {
                min: { value: 0, message: "Dakhelling moet minimaal 0 zijn" },
                max: { value: 90, message: "Dakhelling mag maximaal 90 zijn" },
                valueAsNumber: true,
              },
              errors,
            }}
          />
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="complexity">
            Complexiteit
          </label>
          <Controller
            control={control}
            name="roof_params.complexity"
            rules={{ required: "Complexiteit is verplicht" }}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="complexity">
                  <SelectValue placeholder="Selecteer complexiteit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="eenvoudig">Eenvoudig</SelectItem>
                  <SelectItem value="gemiddeld">Gemiddeld</SelectItem>
                  <SelectItem value="complex">Complex</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.roof_params?.complexity && (
            <span className="text-red-500 text-sm mt-1">{errors.roof_params.complexity?.message}</span>
          )}
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-4">Prijsberekening</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="margin_percentage"
          rules={{
            required: "Winstmarge is verplicht",
            validate: (value) => {
              const num = parseNumberValue(value);
              return num >= 0 || "Marge moet groter of gelijk aan 0 zijn";
            },
          }}
          render={({ field }) => (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="margin_percentage">
                Winstmarge (%)
              </label>
              <CurrencyInputCore
                id="margin_percentage"
                value={field.value?.toString()}
                suffix=" %"
                decimalsLimit={2}
                decimalSeparator=","
                groupSeparator="."
                onValueChange={(value) => field.onChange(value ? formatNormalizeCurrency(value) : 0)}
                className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:border-primary"
              />
              {errors.margin_percentage && (
                <span className="text-red-500 text-sm mt-1">{errors.margin_percentage.message}</span>
              )}
            </div>
          )}
        />

        <Controller
          control={control}
          name="tax_rate"
          rules={{
            required: "BTW is verplicht",
            validate: (value) => {
              const num = parseNumberValue(value);
              return (num >= 0 && num <= 100) || "BTW moet tussen 0 en 100 liggen";
            },
          }}
          render={({ field }) => (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="tax_rate">
                BTW (%)
              </label>
              <CurrencyInputCore
                id="tax_rate"
                value={field.value?.toString()}
                suffix=" %"
                decimalsLimit={2}
                decimalSeparator=","
                groupSeparator="."
                onValueChange={(value) => field.onChange(value ? formatNormalizeCurrency(value) : 0)}
                className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:border-primary"
              />
              {errors.tax_rate && (
                <span className="text-red-500 text-sm mt-1">{errors.tax_rate.message}</span>
              )}
            </div>
          )}
        />
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Tips</h3>
        <ul className="text-sm text-blue-700 space-y-1 list-disc pl-4">
          <li>Meet het dakoppervlak nauwkeurig voor het beste resultaat.</li>
          <li>Voor schuine daken: een grotere hellingshoek betekent meer materiaal.</li>
          <li>De complexiteit beïnvloedt de benodigde arbeidsuren en materiaalverspilling.</li>
          <li>Bij platte daken: houd rekening met opstaande randen en doorvoeren.</li>
        </ul>
      </div>
    </div>
  );
};

interface MaterialsTabProps {
  fields: FieldArrayWithId<CalculatorFormValues, "materials">[];
  values: MaterialForm[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onEstimate?: () => void;
  addLabel: string;
  estimateLabel?: string;
}

const MaterialsTab: React.FC<MaterialsTabProps> = ({ fields, values, onAdd, onRemove, onEstimate, addLabel, estimateLabel }) => {
  const { register, control, formState: { errors } } = useFormContext<CalculatorFormValues>();

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-lg font-semibold">Materialen</h2>
        <div className="flex gap-2">
          {onEstimate && (
            <Button type="button" variant="outline" size="sm" onClick={onEstimate}>
              <CalculatorIcon className="h-4 w-4 mr-1" />
              {estimateLabel}
            </Button>
          )}
          <Button type="button" size="sm" onClick={onAdd}>
            <Plus className="h-4 w-4 mr-1" />
            {addLabel}
          </Button>
        </div>
      </div>

      <div className="divide-y">
        {fields.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Geen materialen toegevoegd.
          </div>
        ) : (
          fields.map((field, index) => {
            const current = values[index];
            const total = ((current?.quantity ?? 0) * (current?.unit_price ?? 0)) || 0;

            return (
              <div key={field.id} className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    id={`material-${field.id}-name`}
                    label="Materiaal"
                    placeholder="Naam materiaal"
                    rules={{
                      register,
                      name: `materials.${index}.name`,
                      options: {
                        required: "Materiaal is verplicht",
                      },
                      errors,
                    }}
                  />

                  <Controller
                    control={control}
                    name={`materials.${index}.unit`}
                    rules={{ required: "Eenheid is verplicht" }}
                    render={({ field: selectField }) => (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Eenheid</label>
                        <Select value={selectField.value} onValueChange={selectField.onChange}>
                          <SelectTrigger>
                            <SelectValue placeholder="Eenheid" />
                          </SelectTrigger>
                          <SelectContent>
                            {calculatorUnits.map((unit) => (
                              <SelectItem key={unit.value} value={unit.value}>{unit.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.materials?.[index]?.unit && (
                          <span className="text-red-500 text-sm mt-1">{errors.materials[index]?.unit?.message as string}</span>
                        )}
                      </div>
                    )}
                  />

                  <Input
                    id={`material-${field.id}-quantity`}
                    label="Hoeveelheid"
                    type="number"
                    min="0"
                    step="0.1"
                    rules={{
                      register,
                      name: `materials.${index}.quantity`,
                      options: {
                        required: "Hoeveelheid is verplicht",
                        valueAsNumber: true,
                      },
                      errors,
                    }}
                  />

                  <Controller
                    control={control}
                    name={`materials.${index}.unit_price`}
                    rules={{
                      required: "Prijs per eenheid is verplicht",
                      validate: (value) => (value ?? 0) >= 0 || "Prijs moet groter of gelijk aan 0 zijn",
                    }}
                    render={({ field: priceField }) => (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Prijs per eenheid</label>
                        <CurrencyInputCore
                          value={priceField.value?.toString()}
                          prefix="€ "
                          decimalsLimit={2}
                          decimalSeparator=","
                          groupSeparator="."
                          onValueChange={(value) => priceField.onChange(value ? formatNormalizeCurrency(value) : 0)}
                          className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:border-primary"
                        />
                        {errors.materials?.[index]?.unit_price && (
                          <span className="text-red-500 text-sm mt-1">{errors.materials[index]?.unit_price?.message as string}</span>
                        )}
                      </div>
                    )}
                  />
                </div>

                <div className="flex items-center justify-between mt-4">
                  <span className="text-sm text-muted-foreground">
                    Totaal: € {total.toFixed(2)}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemove(index)}
                    disabled={fields.length === 1}
                    title="Verwijderen"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

interface LaborTabProps {
  fields: FieldArrayWithId<CalculatorFormValues, "labor">[];
  values: LaborForm[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onEstimate?: () => void;
  addLabel: string;
  estimateLabel?: string;
}

const LaborTab: React.FC<LaborTabProps> = ({ fields, values, onAdd, onRemove, onEstimate, addLabel, estimateLabel }) => {
  const { register, control, formState: { errors } } = useFormContext<CalculatorFormValues>();

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-lg font-semibold">Arbeid</h2>
        <div className="flex gap-2">
          {onEstimate && (
            <Button type="button" variant="outline" size="sm" onClick={onEstimate}>
              <CalculatorIcon className="h-4 w-4 mr-1" />
              {estimateLabel}
            </Button>
          )}
          <Button type="button" size="sm" onClick={onAdd}>
            <Plus className="h-4 w-4 mr-1" />
            {addLabel}
          </Button>
        </div>
      </div>

      <div className="divide-y">
        {fields.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Geen arbeidsregels toegevoegd.</div>
        ) : (
          fields.map((field, index) => {
            const current = values[index];
            const total = parseNumberValue(current?.hourly_rate) * parseNumberValue(current?.hours);

            return (
              <div key={field.id} className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    id={`labor-${field.id}-description`}
                    label="Omschrijving"
                    placeholder="Bijv. Dakdekker"
                    rules={{
                      register,
                      name: `labor.${index}.description`,
                      options: {
                        required: "Omschrijving is verplicht",
                      },
                      errors,
                    }}
                  />

                  <Controller
                    control={control}
                    name={`labor.${index}.hourly_rate`}
                    rules={{
                      required: "Uurtarief is verplicht",
                      validate: (value) => {
                        const parsed = parseNumberValue(value);
                        return parsed >= 0 || "Tarief moet groter of gelijk aan 0 zijn";
                      },
                    }}
                    render={({ field: rateField }) => (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Uurtarief</label>
                        <CurrencyInputCore
                          value={rateField.value}
                          prefix="€ "
                          decimalsLimit={2}
                          decimalSeparator=","
                          groupSeparator="."
                          onValueChange={(value) => rateField.onChange(value ?? "0")}
                          className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:border-primary"
                        />
                        {errors.labor?.[index]?.hourly_rate && (
                          <span className="text-red-500 text-sm mt-1">{errors.labor[index]?.hourly_rate?.message as string}</span>
                        )}
                      </div>
                    )}
                  />

                  <Input
                    id={`labor-${field.id}-hours`}
                    label="Aantal uren"
                    type="number"
                    min="0"
                    step="0.5"
                    rules={{
                      register,
                      name: `labor.${index}.hours`,
                      options: {
                        required: "Aantal uren is verplicht",
                      },
                      errors,
                    }}
                  />

                  <div className="flex flex-col justify-between">
                    <span className="text-sm text-muted-foreground">Totaal: € {total.toFixed(2)}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemove(index)}
                      disabled={fields.length === 1}
                      title="Verwijderen"
                    >
                      <Trash className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

interface EquipmentTabProps {
  fields: FieldArrayWithId<CalculatorFormValues, "equipment">[];
  values: EquipmentForm[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  addLabel: string;
}

const EquipmentTab: React.FC<EquipmentTabProps> = ({ fields, values, onAdd, onRemove, addLabel }) => {
  const { register, control, formState: { errors } } = useFormContext<CalculatorFormValues>();

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-lg font-semibold">Materieel</h2>
        <Button type="button" size="sm" onClick={onAdd}>
          <Plus className="h-4 w-4 mr-1" />
          {addLabel}
        </Button>
      </div>

      <div className="divide-y">
        {fields.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Geen materieel toegevoegd.</div>
        ) : (
          fields.map((field, index) => {
            const current = values[index];
            const total = parseNumberValue(current?.rental_rate) * parseNumberValue(current?.days);

            return (
              <div key={field.id} className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    id={`equipment-${field.id}-name`}
                    label="Materieel"
                    placeholder="Bijv. Hoogwerker"
                    rules={{
                      register,
                      name: `equipment.${index}.name`,
                      options: {
                        required: "Naam materieel is verplicht",
                      },
                      errors,
                    }}
                  />

                  <Controller
                    control={control}
                    name={`equipment.${index}.rental_rate`}
                    rules={{
                      required: "Tarief is verplicht",
                      validate: (value) => {
                        const parsed = parseNumberValue(value);
                        return parsed >= 0 || "Tarief moet groter of gelijk aan 0 zijn";
                      },
                    }}
                    render={({ field: rateField }) => (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tarief per dag</label>
                        <CurrencyInputCore
                          value={rateField.value}
                          prefix="€ "
                          decimalsLimit={2}
                          decimalSeparator=","
                          groupSeparator="."
                          onValueChange={(value) => rateField.onChange(value ?? "0")}
                          className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:border-primary"
                        />
                        {errors.equipment?.[index]?.rental_rate && (
                          <span className="text-red-500 text-sm mt-1">{errors.equipment[index]?.rental_rate?.message as string}</span>
                        )}
                      </div>
                    )}
                  />

                  <Input
                    id={`equipment-${field.id}-days`}
                    label="Aantal dagen"
                    type="number"
                    min="0"
                    step="1"
                    rules={{
                      register,
                      name: `equipment.${index}.days`,
                      options: {
                        required: "Aantal dagen is verplicht",
                      },
                      errors,
                    }}
                  />

                  <div className="flex flex-col justify-between">
                    <span className="text-sm text-muted-foreground">Totaal: € {total.toFixed(2)}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemove(index)}
                      disabled={fields.length === 1}
                      title="Verwijderen"
                    >
                      <Trash className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

interface MiscTabProps {
  fields: FieldArrayWithId<CalculatorFormValues, "miscellaneous">[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  addLabel: string;
}

const MiscTab: React.FC<MiscTabProps> = ({ fields, onAdd, onRemove, addLabel }) => {
  const { register, control, formState: { errors } } = useFormContext<CalculatorFormValues>();

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-lg font-semibold">Overige kosten</h2>
        <Button type="button" size="sm" onClick={onAdd}>
          <Plus className="h-4 w-4 mr-1" />
          {addLabel}
        </Button>
      </div>

      <div className="divide-y">
        {fields.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Geen overige kosten toegevoegd.</div>
        ) : (
          fields.map((field, index) => (
            <div key={field.id} className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  id={`misc-${field.id}-description`}
                  label="Omschrijving"
                  placeholder="Bijv. Afvoer materiaal"
                  rules={{
                    register,
                    name: `miscellaneous.${index}.description`,
                    options: {
                      required: "Omschrijving is verplicht",
                    },
                    errors,
                  }}
                />

                <Controller
                  control={control}
                  name={`miscellaneous.${index}.cost`}
                  rules={{
                    required: "Kosten zijn verplicht",
                    validate: (value) => {
                      const parsed = parseNumberValue(value);
                      return parsed >= 0 || "Kosten moeten groter of gelijk aan 0 zijn";
                    },
                  }}
                  render={({ field: costField }) => (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Kosten</label>
                      <CurrencyInputCore
                        value={costField.value}
                        prefix="€ "
                        decimalsLimit={2}
                        decimalSeparator=","
                        groupSeparator="."
                        onValueChange={(value) => costField.onChange(value ?? "0")}
                        className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:border-primary"
                      />
                      {errors.miscellaneous?.[index]?.cost && (
                        <span className="text-red-500 text-sm mt-1">{errors.miscellaneous[index]?.cost?.message as string}</span>
                      )}
                    </div>
                  )}
                />

                <div className="flex items-center justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemove(index)}
                    disabled={fields.length === 1}
                    title="Verwijderen"
                  >
                    <Trash className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ---- Page -------------------------------------------------------------------

const CalculatorEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const isEditing = Boolean(id);

  const [activeTab, setActiveTab] = useState<TabKey>("details");
  const calculatorTabParams = useMemo<ParamGlobal>(() => ({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  }), []);

  const methods = useForm<CalculatorFormValues>({
    defaultValues: defaultCalculatorFormValues,
  });

  const watchedValues = useWatch({ control: methods.control });

  const mergedForm: CalculatorFormValues = {
    ...defaultCalculatorFormValues,
    ...watchedValues,
    roof_params: {
      ...defaultCalculatorFormValues.roof_params,
      ...(watchedValues?.roof_params ?? {}),
    },
    materials: (watchedValues?.materials ?? defaultCalculatorFormValues.materials).map((item): MaterialForm => ({
      id: item?.id ?? uuidv4(),
      name: item?.name ?? "",
      unit: item?.unit ?? calculatorUnits[0].value,
      unit_price: typeof item?.unit_price === 'number' ? item.unit_price : formatNormalizeCurrency(String(item?.unit_price ?? 0)),
      quantity: typeof item?.quantity === 'number' ? item.quantity : formatNormalizeCurrency(String(item?.quantity ?? 0)),
    })),
    labor: (watchedValues?.labor ?? defaultCalculatorFormValues.labor).map((item): LaborForm => ({
      id: item?.id ?? uuidv4(),
      description: item?.description ?? "",
      hourly_rate: typeof item?.hourly_rate === 'number' ? item.hourly_rate : formatNormalizeCurrency(String(item?.hourly_rate ?? 0)),
      hours: typeof item?.hours === 'number' ? item.hours : formatNormalizeCurrency(String(item?.hours ?? 0)),
    })),
    equipment: (watchedValues?.equipment ?? defaultCalculatorFormValues.equipment).map((item): EquipmentForm => ({
      id: item?.id ?? uuidv4(),
      name: item?.name ?? "",
      rental_rate: typeof item?.rental_rate === 'number' ? item.rental_rate : formatNormalizeCurrency(String(item?.rental_rate ?? 0)),
      days: typeof item?.days === 'number' ? item.days : formatNormalizeCurrency(String(item?.days ?? 0)),
    })),
    miscellaneous: (watchedValues?.miscellaneous ?? defaultCalculatorFormValues.miscellaneous).map((item): MiscForm => ({
      id: item?.id ?? uuidv4(),
      description: item?.description ?? "",
      cost: typeof item?.cost === 'number' ? item.cost : formatNormalizeCurrency(String(item?.cost ?? 0)),
    })),
  };

  const materialsValues = mergedForm.materials;
  const laborValues = mergedForm.labor;
  const equipmentValues = mergedForm.equipment;

  const calculatorForSummary = mapFormToCalculator(mergedForm);
  const summary = calculateSummary(calculatorForSummary);
  const roofAreaNumber = parseNumberValue(mergedForm.roof_params.roof_area);

  const createCalculatorZ = useCreateCalculator();
  const updateCalculatorZ = useUpdateCalculator();
  const getCalculatorZ = useGetCalculator(id || "");
  const currentCalculatorTab = tabToCalculatorTab[activeTab];
  const calculatorTabQuery = useGetCalculatorTab(id || "", currentCalculatorTab, calculatorTabParams);

  const handleStore = async (values: CalculatorFormValues) => {
    const payload = mapFormToRequest(values);
    const formData = appendCalculator(payload, false);
    await createCalculatorZ.mutateAsync(formData);
  };

  const handleUpdate = async (values: CalculatorFormValues) => {
    if (!id) return;
    const payload = mapFormToRequest(values);
    const formData = appendCalculator(payload, true);
    await updateCalculatorZ.mutateAsync({ id, formData });
  };

  useEffect(() => {
    if (createCalculatorZ.isError) {
      mapApiErrorsToForm(createCalculatorZ.error?.errors, methods.setError);
    }
  }, [createCalculatorZ.isError, createCalculatorZ.error, methods.setError]);

  useEffect(() => {
    if (updateCalculatorZ.isError) {
      mapApiErrorsToForm(updateCalculatorZ.error?.errors, methods.setError);
    }
  }, [updateCalculatorZ.isError, updateCalculatorZ.error, methods.setError]);

  useEffect(() => {
    if (!isEditing) return;
    if (getCalculatorZ.isSuccess && getCalculatorZ.data?.result) {
      methods.reset(mapResponseToForm(getCalculatorZ.data.result));
    }
  }, [getCalculatorZ.isSuccess, getCalculatorZ.data, isEditing, methods]);

  const { control } = methods;
  const materialsFieldArray = useFieldArray<CalculatorFormValues, "materials">({ control, name: "materials" });
  const laborFieldArray = useFieldArray<CalculatorFormValues, "labor">({ control, name: "labor" });
  const equipmentFieldArray = useFieldArray<CalculatorFormValues, "equipment">({ control, name: "equipment" });
  const miscFieldArray = useFieldArray<CalculatorFormValues, "miscellaneous">({ control, name: "miscellaneous" });

  const handleEstimateMaterials = () => {
    const values = methods.getValues();
    const area = parseNumberValue(values.roof_params.roof_area);
    if (!area || area <= 0) return;

    const estimates = estimateMaterialNeeds(
      area,
      values.roof_params.roof_type,
      values.roof_params.complexity
    );

    materialsFieldArray.append({
      id: uuidv4(),
      name: estimates.mainMaterial.name,
      unit: estimates.mainMaterial.unit,
      unit_price: estimates.mainMaterial.unitPrice,
      quantity: estimates.mainMaterial.quantity,
    });

    estimates.additionalMaterials.forEach((item: typeof estimates.additionalMaterials[number]) => {
      materialsFieldArray.append({
        id: uuidv4(),
        name: item.name,
        unit: item.unit,
        unit_price: item.unitPrice,
        quantity: item.quantity,
      });
    });
  };

  const handleEstimateLabor = () => {
    const values = methods.getValues();
    const area = parseNumberValue(values.roof_params.roof_area);
    if (!area || area <= 0) return;

    const totalHours = estimateLaborHours(area, values.roof_params.roof_type, values.roof_params.complexity);
    const dakdekkerHours = Math.ceil(totalHours * 0.6);
    const assistentHours = Math.ceil(totalHours * 0.4);

    laborFieldArray.append({
      id: uuidv4(),
      description: "Dakdekker",
      hourly_rate: 45,
      hours: dakdekkerHours,
    });

    laborFieldArray.append({
      id: uuidv4(),
      description: "Assistent dakdekker",
      hourly_rate: 35,
      hours: assistentHours,
    });
  };

  const isSubmitting = createCalculatorZ.isPending || updateCalculatorZ.isPending;

  if (isEditing && getCalculatorZ.isLoading) {
    return (
      <Layout>
        <div className="px-[24px] py-6">
          <p>Laden...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(isEditing ? handleUpdate : handleStore)}>
          <div className="container max-w-full p-2 sm:p-4 md:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="icon" onClick={() => navigate("/calculator")}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 p-2 rounded-full">
                    <CalculatorIcon className="h-6 w-6 text-blue-600" />
                  </div>
                  <h1 className="text-xl font-bold">{methods.watch("title") || "Nieuwe berekening"}</h1>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
                  <Save className="h-4 w-4 mr-2" />
                  Opslaan
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <Card className="bg-white rounded-lg shadow p-4 mb-4">
                  <CardContent className="p-0 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        id="title"
                        label="Naam"
                        placeholder="Naam van de berekening"
                        rules={{
                          register: methods.register,
                          name: "title",
                          options: {
                            required: "Naam is verplicht",
                          },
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
                          options: {},
                          errors: methods.formState.errors,
                        }}
                      />
                    </div>
                    <Textarea
                      id="description"
                      label="Beschrijving"
                      placeholder="Korte beschrijving"
                      rules={{
                        register: methods.register,
                        name: "description",
                        options: {
                          required: "Beschrijving is verplicht",
                        },
                        errors: methods.formState.errors,
                      }}
                    />
                  </CardContent>
                </Card>

                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabKey)}>
                  <TabsList className="w-full mb-4">
                    <TabsTrigger value="details" className="flex-1">Dak details</TabsTrigger>
                    <TabsTrigger value="materials" className="flex-1">Materialen</TabsTrigger>
                    <TabsTrigger value="material_rates" className="flex-1">Arbeid</TabsTrigger>
                    <TabsTrigger value="equipment" className="flex-1">Materieel</TabsTrigger>
                    <TabsTrigger value="others" className="flex-1">Overig</TabsTrigger>
                  </TabsList>

                  <TabsContent value="details" className="mt-0">
                    <DetailsTab />
                  </TabsContent>

                  <TabsContent value="materials" className="mt-0">
                    <MaterialsTab
                      fields={materialsFieldArray.fields}
                      values={materialsValues}
                      onAdd={() => materialsFieldArray.append(createEmptyMaterial())}
                      onRemove={(index) => materialsFieldArray.remove(index)}
                      onEstimate={handleEstimateMaterials}
                      addLabel="Materiaal toevoegen"
                      estimateLabel="Materialen schatten"
                    />
                  </TabsContent>

                  <TabsContent value="material_rates" className="mt-0">
                    <LaborTab
                      fields={laborFieldArray.fields}
                      values={laborValues}
                      onAdd={() => laborFieldArray.append(createEmptyLabor())}
                      onRemove={(index) => laborFieldArray.remove(index)}
                      onEstimate={handleEstimateLabor}
                      addLabel="Arbeidsregel toevoegen"
                      estimateLabel="Arbeid schatten"
                    />
                  </TabsContent>

                  <TabsContent value="equipment" className="mt-0">
                    <EquipmentTab
                      fields={equipmentFieldArray.fields}
                      values={equipmentValues}
                      onAdd={() => equipmentFieldArray.append(createEmptyEquipment())}
                      onRemove={(index) => equipmentFieldArray.remove(index)}
                      addLabel="Materieel toevoegen"
                    />
                  </TabsContent>

                  <TabsContent value="others" className="mt-0">
                    <MiscTab
                      fields={miscFieldArray.fields}
                      onAdd={() => miscFieldArray.append(createEmptyMisc())}
                      onRemove={(index) => miscFieldArray.remove(index)}
                      addLabel="Kostenpost toevoegen"
                    />
                  </TabsContent>
                </Tabs>
              </div>

              <div>
                <CalculatorSummary summary={summary} roofArea={roofAreaNumber} />
              </div>
            </div>
          </div>
        </form>
      </FormProvider>
    </Layout>
  );
};

export default CalculatorEdit;
