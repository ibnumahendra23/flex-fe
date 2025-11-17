
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, PlusCircle, Trash } from "lucide-react";
import { formatEuro } from "@/utils/format";
import { CalculatorMaterialRate } from "@/zustand/types/calculatorT";

type EquipmentLike = CalculatorMaterialRate & {
  name?: string;
  rentalRate?: number;
};

interface CalculatorEquipmentProps {
  equipment: EquipmentLike[];
  onAddEquipment: () => void;
  onUpdateEquipment: (item: CalculatorMaterialRate) => void;
  onDeleteEquipment: (id: string) => void;
}

export const CalculatorEquipment: React.FC<CalculatorEquipmentProps> = ({
  equipment,
  onAddEquipment,
  onUpdateEquipment,
  onDeleteEquipment,
}) => {
  const calculateTotal = (item: EquipmentLike): number => {
    const rate = item.price_per_day ?? item.rentalRate ?? 0;
    const days = item.days ?? 0;
    return Number(rate) * Number(days);
  };

  const handleChange = (
    id: string,
    field: keyof CalculatorMaterialRate,
    value: string | number
  ) => {
    const current = equipment.find((entry) => entry.id === id);
    if (!current) return;

    const next: CalculatorMaterialRate = {
      id: current.id,
      material: current.material ?? current.name ?? "",
      price_per_day: current.price_per_day ?? current.rentalRate ?? 0,
      days: current.days ?? 0,
      total_price: current.total_price ?? calculateTotal(current),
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

    onUpdateEquipment(next);
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-lg font-semibold">Materieel</h2>
        <Button
          variant="default"
          size="sm"
          onClick={onAddEquipment}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Materieel toevoegen
        </Button>
      </div>

      <div className="divide-y">
        {equipment.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">Geen materieel toegevoegd.</p>
            <p className="text-sm text-gray-400 mt-1">
              Klik op 'Materieel toevoegen' om een hoogwerker, steiger of andere benodigdheden toe te voegen.
            </p>
          </div>
        ) : (
          equipment.map((item) => (
            <div key={item.id} className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5">
                  <Label htmlFor={`equipment-name-${item.id}`}>Materieel</Label>
                  <Input
                    id={`equipment-name-${item.id}`}
                    value={item.material ?? item.name ?? ""}
                    onChange={(event) =>
                      handleChange(item.id, "material", event.target.value)
                    }
                    placeholder="Naam of omschrijving"
                  />
                </div>

                <div className="md:col-span-3">
                  <Label htmlFor={`equipment-rate-${item.id}`}>Prijs per dag</Label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500">€</span>
                    <Input
                      id={`equipment-rate-${item.id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      className="pl-7"
                      value={item.price_per_day ?? item.rentalRate ?? ""}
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
                  <Label htmlFor={`equipment-days-${item.id}`}>Dagen</Label>
                  <Input
                    id={`equipment-days-${item.id}`}
                    type="number"
                    min="0"
                    step="0.5"
                    value={item.days ?? ""}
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
                      onClick={() => onDeleteEquipment(item.id)}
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

      {equipment.length > 0 && (
        <div className="p-4 bg-gray-50 rounded-b-lg border-t">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Totaal materieel:</span>
            <span className="font-semibold text-lg">
              {formatEuro(
                equipment.reduce((total, item) => total + calculateTotal(item), 0)
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
