import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CalculatorComplexity,
  CalculatorType,
  calculatorComplexities,
  calculatorTypes,
} from "@/zustand/types/calculatorT";

export type CalculatorRoofParams = {
  roofType: CalculatorType | "anders";
  roofArea: number;
  roofPitch?: number;
  complexity: CalculatorComplexity;
};

interface CalculatorDetailsProps {
  roofParams: CalculatorRoofParams;
  onRoofParamsChange: (params: Partial<CalculatorRoofParams>) => void;
  marginPercentage: number;
  onMarginChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  taxRate: number;
  onTaxRateChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const CalculatorDetails: React.FC<CalculatorDetailsProps> = ({
  roofParams,
  onRoofParamsChange,
  marginPercentage,
  onMarginChange,
  taxRate,
  onTaxRateChange,
}) => {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Dakgegevens</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <Label htmlFor="roofType">Type dak</Label>
          <Select
            value={roofParams.roofType}
            onValueChange={(value: CalculatorType | "anders") =>
              onRoofParamsChange({ roofType: value })
            }
          >
            <SelectTrigger id="roofType">
              <SelectValue placeholder="Selecteer daktype" />
            </SelectTrigger>
            <SelectContent>
              {calculatorTypes
                .filter(({ value }) => value !== "all")
                .map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              <SelectItem value="anders">Anders</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Input
          label="Dakoppervlak (m²)"
          id="roofArea"
          type="number"
          min="0"
          step="0.1"
          value={roofParams.roofArea || ""}
          onChange={(e) =>
            onRoofParamsChange({ roofArea: parseFloat(e.target.value) || 0 })
          }
        />

        {roofParams.roofType === "roof" && (
          <Input
            label="Dakhelling (graden)"
            id="roofPitch"
            type="number"
            min="0"
            max="90"
            value={roofParams.roofPitch || ""}
            onChange={(e) =>
              onRoofParamsChange({ roofPitch: parseFloat(e.target.value) || 0 })
            }
          />
        )}

        <div>
          <Label htmlFor="complexity">Complexiteit</Label>
          <Select
            value={roofParams.complexity}
            onValueChange={(value) =>
              onRoofParamsChange({ complexity: value as CalculatorComplexity })
            }
          >
            <SelectTrigger id="complexity">
              <SelectValue placeholder="Selecteer complexiteit" />
            </SelectTrigger>
            <SelectContent>
              {calculatorComplexities.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-4">Prijsberekening</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Winstmarge (%)"
          id="marginPercentage"
          type="number"
          min="0"
          max="100"
          value={marginPercentage || ""}
          onChange={onMarginChange}
        />

        <div>
          <Label htmlFor="taxRate">BTW-tarief (%)</Label>
          <Input
            id="taxRate"
            type="number"
            min="0"
            max="100"
            value={taxRate || ""}
            onChange={onTaxRateChange}
          />
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Dakgegevens tips</h3>
        <ul className="text-sm text-blue-700 space-y-1 list-disc pl-4">
          <li>Meet het dakoppervlak nauwkeurig voor het beste resultaat</li>
          <li>Voor schuine daken: een grotere hellingshoek betekent meer materiaal</li>
          <li>De complexiteit beïnvloedt de benodigde arbeidsuren en materiaalverspilling</li>
          <li>Bij platte daken: houd rekening met opstaande randen en doorvoeren</li>
        </ul>
      </div>
    </div>
  );
};
