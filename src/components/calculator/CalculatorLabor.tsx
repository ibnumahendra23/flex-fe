
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash, Calculator, PlusCircle } from "lucide-react";
import { formatEuro } from "@/utils/format";
import { CalculatorMaterialRate } from "@/zustand/types/calculatorT";

type LaborLike = CalculatorMaterialRate & {
  description?: string;
  hourlyRate?: number;
  hours?: number;
};

interface CalculatorLaborProps {
  labor: LaborLike[];
  onAddLabor: () => void;
  onUpdateLabor: (entry: CalculatorMaterialRate) => void;
  onDeleteLabor: (id: string) => void;
  onEstimateLabor: () => void;
}

export const CalculatorLabor: React.FC<CalculatorLaborProps> = ({
  labor,
  onAddLabor,
  onUpdateLabor,
  onDeleteLabor,
  onEstimateLabor,
}) => {
  const calculateTotal = (item: LaborLike): number => {
    const rate = item.price_per_day ?? item.hourlyRate ?? 0;
    const duration = item.days ?? item.hours ?? 0;
    return Number(rate) * Number(duration);
  };

  const handleChange = (
    id: string,
    field: keyof CalculatorMaterialRate,
    value: string | number
  ) => {
    const entry = labor.find((l) => l.id === id);
    if (!entry) return;

    const next: CalculatorMaterialRate = {
      id: entry.id,
      material: entry.material ?? entry.description ?? "",
      price_per_day: entry.price_per_day ?? entry.hourlyRate ?? 0,
      days: entry.days ?? entry.hours ?? 0,
      total_price: entry.total_price ?? calculateTotal(entry),
    };

    if (field === "material") {
      next.material = String(value);
    }

    if (field === "price_per_day") {
      next.price_per_day = Number(value) || 0;
    }

    if (field === "days") {
      next.days = Number(value) || 0;
    }

    next.total_price = next.price_per_day * next.days;

    onUpdateLabor(next);
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-lg font-semibold">Arbeid</h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onEstimateLabor}
          >
            <Calculator className="h-4 w-4 mr-1" />
            Arbeidsuren schatten
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={onAddLabor}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Arbeid toevoegen
          </Button>
        </div>
      </div>

      <div className="divide-y">
        {labor.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">Geen arbeidsuren toegevoegd.</p>
            <p className="text-sm text-gray-400 mt-1">
              Klik op 'Arbeid toevoegen' om te beginnen of gebruik 'Arbeidsuren schatten' op basis van dakgegevens.
            </p>
          </div>
        ) : (
          labor.map((item) => (
            <div key={item.id} className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5">
                  <Label htmlFor={`labor-desc-${item.id}`}>Omschrijving</Label>
                  <Input
                    id={`labor-desc-${item.id}`}
                    value={item.material ?? item.description ?? ""}
                    onChange={(event) =>
                      handleChange(item.id, "material", event.target.value)
                    }
                    placeholder="Functie of werkzaamheid"
                  />
                </div>

                <div className="md:col-span-3">
                  <Label htmlFor={`labor-rate-${item.id}`}>Tarief per dag</Label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500">€</span>
                    <Input
                      id={`labor-rate-${item.id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      className="pl-7"
                      value={item.price_per_day ?? item.hourlyRate ?? ""}
                      onChange={(event) =>
                        handleChange(
                          item.id,
                          "price_per_day",
                          Number(event.target.value) || 0
                        )
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor={`labor-days-${item.id}`}>Dagen</Label>
                  <Input
                    id={`labor-days-${item.id}`}
                    type="number"
                    min="0"
                    step="0.25"
                    value={item.days ?? item.hours ?? ""}
                    onChange={(event) =>
                      handleChange(item.id, "days", Number(event.target.value) || 0)
                    }
                    placeholder="0"
                  />
                </div>

                <div className="md:col-span-1 flex flex-col">
                  <Label>Totaal</Label>
                  <div className="flex-1 flex items-center font-medium">
                    {formatEuro(calculateTotal(item))}
                  </div>
                </div>

                <div className="md:col-span-1 flex flex-col">
                  <Label className="invisible">Acties</Label>
                  <div className="flex-1 flex items-center justify-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDeleteLabor(item.id)}
                      title="Verwijderen"
                    >
                      <Trash className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {labor.length > 0 && (
        <div className="p-4 bg-gray-50 rounded-b-lg border-t">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Totaal arbeid:</span>
            <span className="font-semibold text-lg">
              {formatEuro(
                labor.reduce((total, item) => total + calculateTotal(item), 0)
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
