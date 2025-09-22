import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { Controller, FieldArrayWithId, FormProvider, useFieldArray, useForm, useFormContext, useWatch } from "react-hook-form";
import CurrencyInputCore from "react-currency-input-field";
import { ArrowLeft, Calculator as CalculatorIcon, Plus, Save, Trash, Trash2 } from "lucide-react";

import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalculatorSummary } from "@/components/calculator/CalculatorSummary";
import { calculateSummary, estimateLaborHours, estimateMaterialNeeds, createNewCalculator } from "@/utils/calculatorUtils";
import { formatDateToPayload, formatNormalizeCurrency } from "@/utils/format";
import { appendIfExists } from "@/utils/dataTransform";
import { mapApiErrorsToForm } from "@/utils/mapApiErrorsToForm";
import { useCreateCalculator, useGetCalculator, useUpdateCalculator } from "@/zustand/hooks/useCalculator";
import { CalculatorFormValues, CalculatorReq, CalculatorRes, CalculatorUnit, calculatorUnits, EquipmentForm, LaborForm, MaterialForm, MiscForm, RoofParamsForm, CalculationEquipment, CalculationLabor, CalculationMaterial, CalculationMisc, Calculator } from "@/zustand/types/calculatorT";

const createEmptyMaterial = (): MaterialForm => ({
  id: uuidv4(),
  name: "",
  unit: calculatorUnits[0].value,
  unitPrice: "0",
  quantity: "0",
});

const createEmptyLabor = (): LaborForm => ({
  id: uuidv4(),
  description: "",
  hourlyRate: "0",
  hours: "0",
});

const createEmptyEquipment = (): EquipmentForm => ({
  id: uuidv4(),
  name: "",
  rentalRate: "0",
  days: "0",
});

const createEmptyMisc = (): MiscForm => ({
  id: uuidv4(),
  description: "",
  cost: "0",
});

const defaultCalculatorFormValues: CalculatorFormValues = {
  title: "",
  description: "",
  date: new Date().toISOString().slice(0, 10),
  roofParams: {
    roofType: "plat",
    roofArea: "0",
    roofPitch: "",
    complexity: "gemiddeld",
  },
  marginPercentage: "0",
  taxRate: "0",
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

const mapRoofTypeToApi = (value: RoofParamsForm["roofType"]): CalculatorReq["type"] => {
  if (value === "plat") return "plat";
  return "roof";
};

const mapRoofTypeFromApi = (value: CalculatorReq["type"]): RoofParamsForm["roofType"] => {
  if (value === "plat") return "plat";
  return "schuin";
};

const ensureAtLeastOne = <T,>(items: T[], factory: () => T): T[] => {
  if (!items || items.length === 0) return [factory()];
  return items;
};

const mapFormToCalculator = (form: CalculatorFormValues): Calculator => {
  const base = createNewCalculator();
  return {
    ...base,
    name: form.title,
    description: form.description,
    roofParams: {
      roofType: form.roofParams.roofType,
      roofArea: parseNumberValue(form.roofParams.roofArea),
      roofPitch: form.roofParams.roofPitch ? parseNumberValue(form.roofParams.roofPitch) : undefined,
      complexity: form.roofParams.complexity,
    },
    marginPercentage: parseNumberValue(form.marginPercentage),
    taxRate: parseNumberValue(form.taxRate),
    materials: form.materials.map<CalculationMaterial>((item) => ({
      id: item.id,
      name: item.name,
      unit: item.unit as CalculatorUnit,
      unitPrice: parseNumberValue(item.unitPrice),
      quantity: parseNumberValue(item.quantity),
    })),
    labor: form.labor.map<CalculationLabor>((item) => ({
      id: item.id,
      description: item.description,
      hourlyRate: parseNumberValue(item.hourlyRate),
      hours: parseNumberValue(item.hours),
    })),
    equipment: form.equipment.map<CalculationEquipment>((item) => ({
      id: item.id,
      name: item.name,
      rentalRate: parseNumberValue(item.rentalRate),
      days: parseNumberValue(item.days),
    })),
    miscellaneous: form.miscellaneous.map<CalculationMisc>((item) => ({
      id: item.id,
      description: item.description,
      cost: parseNumberValue(item.cost),
    })),
  };
};

const mapFormToRequest = (form: CalculatorFormValues): CalculatorReq => {
  const calculator = mapFormToCalculator(form);
  const summary = calculateSummary(calculator);

  return {
    title: form.title,
    description: form.description,
    date: form.date,
    type: mapRoofTypeToApi(form.roofParams.roofType),
    complexity: mapComplexityToApi(form.roofParams.complexity),
    area: parseNumberValue(form.roofParams.roofArea),
    vat_amount: parseNumberValue(form.taxRate),
    profit_margin: parseNumberValue(form.marginPercentage),
    total_amount: summary.total,
    materials: calculator.materials.map((item) => ({
      id: item.id,
      material: item.name,
      unit: item.unit as CalculatorReq["materials"][number]["unit"],
      quantity: item.quantity,
      price_per_unit: item.unitPrice,
      total_price: item.unitPrice * item.quantity,
    })),
    material_rates: [
      ...calculator.labor.map((item) => ({
        id: item.id,
        material: `Arbeid - ${item.description}`,
        price_per_day: item.hourlyRate,
        days: item.hours,
        total_price: item.hourlyRate * item.hours,
      })),
      ...calculator.equipment.map((item) => ({
        id: item.id,
        material: `Materieel - ${item.name}`,
        price_per_day: item.rentalRate,
        days: item.days,
        total_price: item.rentalRate * item.days,
      })),
    ],
    others: calculator.miscellaneous.map((item) => ({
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
      unitPrice: String(item.price_per_unit ?? 0),
      quantity: String(item.quantity ?? 0),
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
        hourlyRate: String(item.price_per_day ?? 0),
        hours: String(item.days ?? 0),
      });
    } else {
      equipment.push({
        id: item.id || uuidv4(),
        name: label.replace("Materieel - ", ""),
        rentalRate: String(item.price_per_day ?? 0),
        days: String(item.days ?? 0),
      });
    }
  });

  const misc = ensureAtLeastOne(
    data.others?.map<MiscForm>((item) => ({
      id: item.id || uuidv4(),
      description: item.description || "",
      cost: String(item.costs ?? 0),
    })) ?? [],
    createEmptyMisc,
  );

  return {
    title: data.title || "",
    description: data.description || "",
    date: data.date ? new Date(data.date).toISOString().slice(0, 10) : "",
    roofParams: {
      roofType: mapRoofTypeFromApi(data.type),
      roofArea: String(data.area ?? 0),
      roofPitch: "",
      complexity: mapComplexityFromApi(data.complexity),
    },
    marginPercentage: String(data.profit_margin ?? 0),
    taxRate: String(data.vat_amount ?? 0),
    materials,
    labor: ensureAtLeastOne(labor, createEmptyLabor),
    equipment: ensureAtLeastOne(equipment, createEmptyEquipment),
    miscellaneous: misc,
  };
};

// ---- Tab Components ---------------------------------------------------------

const DetailsTab = () => {
  const { register, control, formState: { errors } } = useFormContext<CalculatorFormValues>();
  const roofType = useWatch({ control, name: "roofParams.roofType" });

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
            name="roofParams.roofType"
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
          {errors.roofParams?.roofType && (
            <span className="text-red-500 text-sm mt-1">{errors.roofParams.roofType.message}</span>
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
            name: "roofParams.roofArea",
            options: {
              required: "Dakoppervlak is verplicht",
              min: { value: 0, message: "Dakoppervlak moet minimaal 0 zijn" },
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
              name: "roofParams.roofPitch",
              options: {
                min: { value: 0, message: "Dakhelling moet minimaal 0 zijn" },
                max: { value: 90, message: "Dakhelling mag maximaal 90 zijn" },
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
            name="roofParams.complexity"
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
          {errors.roofParams?.complexity && (
            <span className="text-red-500 text-sm mt-1">{errors.roofParams.complexity.message}</span>
          )}
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-4">Prijsberekening</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="marginPercentage"
          rules={{
            required: "Winstmarge is verplicht",
            validate: (value) => {
              const num = parseNumberValue(value);
              return num >= 0 || "Marge moet groter of gelijk aan 0 zijn";
            },
          }}
          render={({ field }) => (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="marginPercentage">
                Winstmarge (%)
              </label>
              <CurrencyInputCore
                id="marginPercentage"
                value={field.value}
                suffix=" %"
                decimalsLimit={2}
                decimalSeparator=","
                groupSeparator="."
                onValueChange={(value) => field.onChange(value ?? "0")}
                className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:border-primary"
              />
              {errors.marginPercentage && (
                <span className="text-red-500 text-sm mt-1">{errors.marginPercentage.message}</span>
              )}
            </div>
          )}
        />

        <Controller
          control={control}
          name="taxRate"
          rules={{
            required: "BTW is verplicht",
            validate: (value) => {
              const num = parseNumberValue(value);
              return (num >= 0 && num <= 100) || "BTW moet tussen 0 en 100 liggen";
            },
          }}
          render={({ field }) => (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="taxRate">
                BTW (%)
              </label>
              <CurrencyInputCore
                id="taxRate"
                value={field.value}
                suffix=" %"
                decimalsLimit={2}
                decimalSeparator=","
                groupSeparator="."
                onValueChange={(value) => field.onChange(value ?? "0")}
                className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:border-primary"
              />
              {errors.taxRate && (
                <span className="text-red-500 text-sm mt-1">{errors.taxRate.message}</span>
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
  fields: FieldArrayWithId<CalculatorFormValues, "materials", "fieldId">[];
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
            const total = (parseNumberValue(current?.quantity) * parseNumberValue(current?.unitPrice)) || 0;

            return (
              <div key={field.fieldId} className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    id={`material-${field.fieldId}-name`}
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
                    id={`material-${field.fieldId}-quantity`}
                    label="Hoeveelheid"
                    type="number"
                    min="0"
                    step="0.1"
                    rules={{
                      register,
                      name: `materials.${index}.quantity`,
                      options: {
                        required: "Hoeveelheid is verplicht",
                      },
                      errors,
                    }}
                  />

                  <Controller
                    control={control}
                    name={`materials.${index}.unitPrice`}
                    rules={{
                      required: "Prijs per eenheid is verplicht",
                      validate: (value) => {
                        const parsed = parseNumberValue(value);
                        return parsed >= 0 || "Prijs moet groter of gelijk aan 0 zijn";
                      },
                    }}
                    render={({ field: priceField }) => (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Prijs per eenheid</label>
                        <CurrencyInputCore
                          value={priceField.value}
                          prefix="€ "
                          decimalsLimit={2}
                          decimalSeparator=","
                          groupSeparator="."
                          onValueChange={(value) => priceField.onChange(value ?? "0")}
                          className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:border-primary"
                        />
                        {errors.materials?.[index]?.unitPrice && (
                          <span className="text-red-500 text-sm mt-1">{errors.materials[index]?.unitPrice?.message as string}</span>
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
  fields: FieldArrayWithId<CalculatorFormValues, "labor", "fieldId">[];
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
            const total = parseNumberValue(current?.hourlyRate) * parseNumberValue(current?.hours);

            return (
              <div key={field.fieldId} className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    id={`labor-${field.fieldId}-description`}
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
                    name={`labor.${index}.hourlyRate`}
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
                        {errors.labor?.[index]?.hourlyRate && (
                          <span className="text-red-500 text-sm mt-1">{errors.labor[index]?.hourlyRate?.message as string}</span>
                        )}
                      </div>
                    )}
                  />

                  <Input
                    id={`labor-${field.fieldId}-hours`}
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
  fields: FieldArrayWithId<CalculatorFormValues, "equipment", "fieldId">[];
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
            const total = parseNumberValue(current?.rentalRate) * parseNumberValue(current?.days);

            return (
              <div key={field.fieldId} className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    id={`equipment-${field.fieldId}-name`}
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
                    name={`equipment.${index}.rentalRate`}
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
                        {errors.equipment?.[index]?.rentalRate && (
                          <span className="text-red-500 text-sm mt-1">{errors.equipment[index]?.rentalRate?.message as string}</span>
                        )}
                      </div>
                    )}
                  />

                  <Input
                    id={`equipment-${field.fieldId}-days`}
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
  fields: FieldArrayWithId<CalculatorFormValues, "miscellaneous", "fieldId">[];
  values: MiscForm[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  addLabel: string;
}

const MiscTab: React.FC<MiscTabProps> = ({ fields, values, onAdd, onRemove, addLabel }) => {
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
            <div key={field.fieldId} className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  id={`misc-${field.fieldId}-description`}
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

  const methods = useForm<CalculatorFormValues>({
    defaultValues: defaultCalculatorFormValues,
  });

  const watchedValues = useWatch({ control: methods.control });

  const mergedForm: CalculatorFormValues = {
    ...defaultCalculatorFormValues,
    ...watchedValues,
    roofParams: {
      ...defaultCalculatorFormValues.roofParams,
      ...(watchedValues?.roofParams ?? {}),
    },
    materials: (watchedValues?.materials ?? defaultCalculatorFormValues.materials).map((item) => ({
      id: item?.id ?? uuidv4(),
      name: item?.name ?? "",
      unit: item?.unit ?? "stuk",
      unitPrice: item?.unitPrice ?? "0",
      quantity: item?.quantity ?? "0",
    })),
    labor: (watchedValues?.labor ?? defaultCalculatorFormValues.labor).map((item) => ({
      id: item?.id ?? uuidv4(),
      description: item?.description ?? "",
      hourlyRate: item?.hourlyRate ?? "0",
      hours: item?.hours ?? "0",
    })),
    equipment: (watchedValues?.equipment ?? defaultCalculatorFormValues.equipment).map((item) => ({
      id: item?.id ?? uuidv4(),
      name: item?.name ?? "",
      rentalRate: item?.rentalRate ?? "0",
      days: item?.days ?? "0",
    })),
    miscellaneous: (watchedValues?.miscellaneous ?? defaultCalculatorFormValues.miscellaneous).map((item) => ({
      id: item?.id ?? uuidv4(),
      description: item?.description ?? "",
      cost: item?.cost ?? "0",
    })),
  };

  const materialsValues = mergedForm.materials;
  const laborValues = mergedForm.labor;
  const equipmentValues = mergedForm.equipment;
  const miscValues = mergedForm.miscellaneous;

  const calculatorForSummary = mapFormToCalculator(mergedForm);
  const summary = calculateSummary(calculatorForSummary);
  const roofAreaNumber = parseNumberValue(mergedForm.roofParams.roofArea);

  const createCalculatorZ = useCreateCalculator();
  const updateCalculatorZ = useUpdateCalculator();
  const getCalculatorZ = useGetCalculator(id || "");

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
  const materialsFieldArray = useFieldArray({ control, name: "materials", keyName: "fieldId" });
  const laborFieldArray = useFieldArray({ control, name: "labor", keyName: "fieldId" });
  const equipmentFieldArray = useFieldArray({ control, name: "equipment", keyName: "fieldId" });
  const miscFieldArray = useFieldArray({ control, name: "miscellaneous", keyName: "fieldId" });

  const handleEstimateMaterials = () => {
    const values = methods.getValues();
    const area = parseNumberValue(values.roofParams.roofArea);
    if (!area || area <= 0) return;

    const estimates = estimateMaterialNeeds(
      area,
      values.roofParams.roofType,
      values.roofParams.complexity
    );

    materialsFieldArray.append({
      id: uuidv4(),
      name: estimates.mainMaterial.name,
      unit: estimates.mainMaterial.unit,
      unitPrice: String(estimates.mainMaterial.unitPrice),
      quantity: String(estimates.mainMaterial.quantity),
    });

    estimates.additionalMaterials.forEach((item) => {
      materialsFieldArray.append({
        id: uuidv4(),
        name: item.name,
        unit: item.unit,
        unitPrice: String(item.unitPrice),
        quantity: String(item.quantity),
      });
    });
  };

  const handleEstimateLabor = () => {
    const values = methods.getValues();
    const area = parseNumberValue(values.roofParams.roofArea);
    if (!area || area <= 0) return;

    const totalHours = estimateLaborHours(area, values.roofParams.roofType, values.roofParams.complexity);
    const dakdekkerHours = Math.ceil(totalHours * 0.6);
    const assistentHours = Math.ceil(totalHours * 0.4);

    laborFieldArray.append({
      id: uuidv4(),
      description: "Dakdekker",
      hourlyRate: "45",
      hours: String(dakdekkerHours),
    });

    laborFieldArray.append({
      id: uuidv4(),
      description: "Assistent dakdekker",
      hourlyRate: "35",
      hours: String(assistentHours),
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

                <Tabs defaultValue="details">
                  <TabsList className="w-full mb-4">
                    <TabsTrigger value="details" className="flex-1">Dak details</TabsTrigger>
                    <TabsTrigger value="materials" className="flex-1">Materialen</TabsTrigger>
                    <TabsTrigger value="labor" className="flex-1">Arbeid</TabsTrigger>
                    <TabsTrigger value="equipment" className="flex-1">Materieel</TabsTrigger>
                    <TabsTrigger value="misc" className="flex-1">Overig</TabsTrigger>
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

                  <TabsContent value="labor" className="mt-0">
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

                  <TabsContent value="misc" className="mt-0">
                    <MiscTab
                      fields={miscFieldArray.fields}
                      values={miscValues}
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
