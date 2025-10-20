
import React from "react";
import { CalculatorSummaryMetrics } from "@/zustand/types/calculatorT";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { FileText, Calculator, PieChart } from "lucide-react";
import { formatEuro } from "@/utils/format";

interface CalculatorSummaryProps {
  summary: CalculatorSummaryMetrics;
  roofArea: number;
}

export const CalculatorSummary: React.FC<CalculatorSummaryProps> = ({
  summary,
  roofArea,
}) => {
  const totalCost = summary.materialsCost + summary.materialRatesCost + summary.othersCost;
  const materialsPercentage = totalCost > 0 ? (summary.materialsCost / totalCost) * 100 : 0;
  const materialRatesPercentage = totalCost > 0 ? (summary.materialRatesCost / totalCost) * 100 : 0;
  const othersPercentage = totalCost > 0 ? (summary.othersCost / totalCost) * 100 : 0;
  const formatPercentage = (value: number) =>
    new Intl.NumberFormat("nl-NL", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  const formatDecimal = (value: number) =>
    new Intl.NumberFormat("nl-NL", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="bg-blue-50 border-b">
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            <span>Samenvatting berekening</span>
          </CardTitle>
          <CardDescription>
            Overzicht van alle kosten en marges
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-gray-600">Materialen</span>
              <span className="font-medium">{formatEuro(summary.materialsCost)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-gray-600">Materiaaluren</span>
              <span className="font-medium">{formatEuro(summary.materialRatesCost)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-gray-600">Overige kosten</span>
              <span className="font-medium">{formatEuro(summary.othersCost)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between font-semibold">
              <span>Subtotaal</span>
              <span>{formatEuro(summary.subtotal)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between text-blue-600">
              <span>Winstmarge</span>
              <span>{formatEuro(summary.marginAmount)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between font-semibold">
              <span>Subtotaal incl. marge</span>
              <span>{formatEuro(summary.subtotalWithMargin)}</span>
            </div>
            <div className="px-4 py-3 flex justify-between">
              <span className="text-gray-600">BTW</span>
              <span className="font-medium">{formatEuro(summary.taxAmount)}</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="bg-blue-700 text-white p-4 rounded-b-lg flex justify-between items-center">
          <span className="font-bold">Totaalprijs</span>
          <span className="font-bold text-xl">{formatEuro(summary.total)}</span>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader className="bg-blue-50 border-b">
          <CardTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            <span>Kostenanalyse</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Materialen ({formatPercentage(materialsPercentage)}%)</span>
                <span>{formatEuro(summary.materialsCost)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${materialsPercentage}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Materiaaluren ({formatPercentage(materialRatesPercentage)}%)</span>
                <span>{formatEuro(summary.materialRatesCost)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${materialRatesPercentage}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Overige ({formatPercentage(othersPercentage)}%)</span>
                <span>{formatEuro(summary.othersCost)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-purple-500 h-2.5 rounded-full" style={{ width: `${othersPercentage}%` }}></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {roofArea > 0 && (
        <Card>
          <CardHeader className="bg-blue-50 border-b">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <span>Prijsanalyse per m²</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 gap-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Totale dakoppervlakte</span>
                <span className="font-semibold">{formatDecimal(roofArea)} m²</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Prijs per m² (excl. BTW)</span>
                <span className="font-semibold">{formatEuro(roofArea > 0 ? summary.subtotalWithMargin / roofArea : 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Prijs per m² (incl. BTW)</span>
                <span className="font-semibold">{formatEuro(summary.pricePerSquareMeter)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
