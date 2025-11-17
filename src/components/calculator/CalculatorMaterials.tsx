
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash, Calculator, PlusCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatEuro } from "@/utils/format";
import { CalculatorMaterial, CalculatorUnit } from "@/zustand/types/calculatorT";

type MaterialLike = CalculatorMaterial & {
  name?: string;
  unitPrice?: number;
};

interface CalculatorMaterialsProps {
  materials: MaterialLike[];
  onAddMaterial: () => void;
  onUpdateMaterial: (material: CalculatorMaterial) => void;
  onDeleteMaterial: (id: string) => void;
  onEstimateMaterials: () => void;
}

export const CalculatorMaterials: React.FC<CalculatorMaterialsProps> = ({
  materials,
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  onEstimateMaterials,
}) => {
  const calculateTotal = (material: MaterialLike): number => {
    const quantity = Number(material.quantity ?? 0);
    const price = Number(material.price_per_unit ?? material.unitPrice ?? 0);
    return quantity * price;
  };

  const handleChange = (
    id: string,
    field: keyof CalculatorMaterial,
    value: string | number
  ) => {
    const material = materials.find((item) => item.id === id);
    if (!material) return;

    const next: CalculatorMaterial = {
      id: material.id,
      material: material.material ?? material.name ?? "",
      unit: material.unit,
      quantity: material.quantity ?? 0,
      price_per_unit: material.price_per_unit ?? material.unitPrice ?? 0,
      total_price: material.total_price ?? calculateTotal(material),
    };

    if (field === "material") {
      next.material = String(value);
    }

    if (field === "unit") {
      next.unit = value as CalculatorUnit;
    }

    if (field === "quantity") {
      next.quantity = Number(value) || 0;
    }

    if (field === "price_per_unit") {
      next.price_per_unit = Number(value) || 0;
    }

    next.total_price = next.quantity * next.price_per_unit;

    onUpdateMaterial(next);
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-lg font-semibold">Materialen</h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onEstimateMaterials}
          >
            <Calculator className="h-4 w-4 mr-1" />
            Materialen schatten
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={onAddMaterial}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Materiaal toevoegen
          </Button>
        </div>
      </div>

      <div className="divide-y">
        {materials.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">Geen materialen toegevoegd.</p>
            <p className="text-sm text-gray-400 mt-1">
              Klik op 'Materiaal toevoegen' om te beginnen of gebruik 'Materialen schatten' op basis van dakgegevens.
            </p>
          </div>
        ) : (
          materials.map((material) => (
            <div key={material.id} className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4">
                  <Label htmlFor={`material-name-${material.id}`}>Materiaal</Label>
                  <Input
                    id={`material-name-${material.id}`}
                    value={material.material ?? material.name ?? ""}
                    onChange={(event) =>
                      handleChange(material.id, "material", event.target.value)
                    }
                    placeholder="Naam materiaal"
                  />
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor={`material-unit-${material.id}`}>Eenheid</Label>
                  <Select
                    value={material.unit}
                    onValueChange={(next) =>
                      handleChange(material.id, "unit", next as CalculatorUnit)
                    }
                  >
                    <SelectTrigger id={`material-unit-${material.id}`}>
                      <SelectValue placeholder="Eenheid" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="m²">m²</SelectItem>
                      <SelectItem value="m">m</SelectItem>
                      <SelectItem value="stuk">stuk</SelectItem>
                      <SelectItem value="liter">liter</SelectItem>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="uur">uur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor={`material-price-${material.id}`}>Prijs per eenheid</Label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500">€</span>
                    <Input
                      id={`material-price-${material.id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      className="pl-7"
                      value={material.price_per_unit ?? material.unitPrice ?? ""}
                      onChange={(event) =>
                        handleChange(
                          material.id,
                          "price_per_unit",
                          Number(event.target.value) || 0
                        )
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor={`material-quantity-${material.id}`}>Hoeveelheid</Label>
                  <Input
                    id={`material-quantity-${material.id}`}
                    type="number"
                    min="0"
                    step="0.1"
                    value={material.quantity ?? ""}
                    onChange={(event) =>
                      handleChange(
                        material.id,
                        "quantity",
                        Number(event.target.value) || 0
                      )
                    }
                    placeholder="0"
                  />
                </div>

                <div className="md:col-span-1 flex flex-col">
                  <Label>Totaal</Label>
                  <div className="flex-1 flex items-center font-medium">
                    {formatEuro(calculateTotal(material))}
                  </div>
                </div>

                <div className="md:col-span-1 flex flex-col">
                  <Label className="invisible">Acties</Label>
                  <div className="flex-1 flex items-center justify-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDeleteMaterial(material.id)}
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

      {materials.length > 0 && (
        <div className="p-4 bg-gray-50 rounded-b-lg border-t">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Totaal materialen:</span>
            <span className="font-semibold text-lg">
              {formatEuro(
                materials.reduce((total, material) => total + calculateTotal(material), 0)
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
