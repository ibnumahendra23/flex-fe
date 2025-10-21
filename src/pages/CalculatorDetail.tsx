import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CalculatorSummary } from "@/components/calculator/CalculatorSummary";
import {
  CalculatorMaterial,
  CalculatorMaterialRate,
  CalculatorOther,
  CalculatorSummaryMetrics,
  calculatorComplexities,
  calculatorTabsMap,
  calculatorTypes,
} from "@/zustand/types/calculatorT";
import { useGetCalculator, useGetCalculatorTab } from "@/zustand/hooks/useCalculator";
import { ArrowLeft, Calculator as CalculatorIcon } from "lucide-react";
import { defaultParams } from "@/zustand/types/apiT";
import { formatEuro, formatIsoToDate, formatNormalizeCurrency } from "@/utils/format";

const toNumber = (value: unknown): number => formatNormalizeCurrency(value);

const buildSummary = (
  materials: CalculatorMaterial[],
  materialRates: CalculatorMaterialRate[],
  others: CalculatorOther[],
  profitMargin: unknown,
  vatAmount: unknown,
  area: unknown,
): CalculatorSummaryMetrics => {

  const materialsCost = materials.reduce((total, item) => {
    const quantity = toNumber(item.quantity);
    const unitPrice = toNumber(item.price_per_unit);
    const totalPrice = toNumber(item.total_price);
    const base = totalPrice || quantity * unitPrice;
    return total + base;
  }, 0);

  const materialRatesCost = materialRates.reduce((total, item) => {
    const pricePerDay = toNumber(item.price_per_day);
    const days = toNumber(item.days);
    const totalPrice = toNumber(item.total_price);
    const base = totalPrice || pricePerDay * days;
    return total + base;
  }, 0);

  const othersCost = others.reduce((total, item) => total + toNumber(item.costs), 0);

  const subtotal = materialsCost + materialRatesCost + othersCost;
  const marginAmount = subtotal * (toNumber(profitMargin) / 100);
  const subtotalWithMargin = subtotal + marginAmount;
  const taxAmount = subtotalWithMargin * (toNumber(vatAmount) / 100);
  const areaValue = toNumber(area);
  const total = subtotalWithMargin + taxAmount;
  const pricePerSquareMeter = areaValue > 0 ? total / areaValue : 0;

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

const labelFromMap = (value: string, map: { value: string; label: string }[], fallback: string) =>
  map.find((item) => item.value === value)?.label ?? fallback;

const renderMaterials = (materials: CalculatorMaterial[]) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Materiaal</TableHead>
        <TableHead>Eenheid</TableHead>
        <TableHead className="text-right">Hoeveelheid</TableHead>
        <TableHead className="text-right">Prijs per eenheid</TableHead>
        <TableHead className="text-right">Totaal</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {materials.length === 0 ? (
        <TableRow>
          <TableCell colSpan={5} className="text-center text-sm text-muted-foreground">
            Geen materialen gevonden.
          </TableCell>
        </TableRow>
      ) : (
        materials.map((item) => {
          const total = item.total_price ?? item.quantity * item.price_per_unit;
          return (
            <TableRow key={item.id}>
              <TableCell>{item.material}</TableCell>
              <TableCell>{item.unit}</TableCell>
              <TableCell className="text-right">{item.quantity}</TableCell>
              <TableCell className="text-right">{formatEuro(item.price_per_unit)}</TableCell>
              <TableCell className="text-right">{formatEuro(total)}</TableCell>
            </TableRow>
          );
        })
      )}
    </TableBody>
  </Table>
);

const renderMaterialRates = (rates: CalculatorMaterialRate[]) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Omschrijving</TableHead>
        <TableHead className="text-right">Tarief per dag</TableHead>
        <TableHead className="text-right">Dagen</TableHead>
        <TableHead className="text-right">Totaal</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {rates.length === 0 ? (
        <TableRow>
          <TableCell colSpan={4} className="text-center text-sm text-muted-foreground">
            Geen materiaaluren gevonden.
          </TableCell>
        </TableRow>
      ) : (
        rates.map((item) => {
          const total = item.total_price ?? item.price_per_day * item.days;
          return (
            <TableRow key={item.id}>
              <TableCell>{item.material}</TableCell>
              <TableCell className="text-right">{formatEuro(item.price_per_day)}</TableCell>
              <TableCell className="text-right">{item.days}</TableCell>
              <TableCell className="text-right">{formatEuro(total)}</TableCell>
            </TableRow>
          );
        })
      )}
    </TableBody>
  </Table>
);

const renderOthers = (others: CalculatorOther[]) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Omschrijving</TableHead>
        <TableHead className="text-right">Kosten</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {others.length === 0 ? (
        <TableRow>
          <TableCell colSpan={2} className="text-center text-sm text-muted-foreground">
            Geen overige kosten gevonden.
          </TableCell>
        </TableRow>
      ) : (
        others.map((item) => (
          <TableRow key={item.id}>
            <TableCell>{item.description}</TableCell>
            <TableCell className="text-right">{formatEuro(item.costs)}</TableCell>
          </TableRow>
        ))
      )}
    </TableBody>
  </Table>
);

const CalculatorDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const getCalculatorZ = useGetCalculator(id ?? "");
  const materialsTabZ = useGetCalculatorTab(id, "materials", defaultParams, { enabled: Boolean(id) });
  const materialRatesTabZ = useGetCalculatorTab(id, "material_rates", defaultParams, { enabled: Boolean(id) });
  const othersTabZ = useGetCalculatorTab(id, "others", defaultParams, { enabled: Boolean(id) });

  const calculator = getCalculatorZ.data?.result ?? null;
  const materials = useMemo(
    () => materialsTabZ.data?.result.data ?? calculator?.materials ?? [],
    [materialsTabZ.data?.result.data, calculator?.materials]
  );


  const materialRates = useMemo(
    () => materialRatesTabZ.data?.result.data ?? calculator?.material_rates ?? [],
    [materialRatesTabZ.data?.result.data, calculator?.material_rates]
  );
  const others = useMemo(
    () => othersTabZ.data?.result.data ?? calculator?.others ?? [],
    [othersTabZ.data?.result.data, calculator?.others]
  );

  const summary = useMemo(
    () =>
      buildSummary(
        materials,
        materialRates,
        others,
        calculator?.profit_margin ?? 0,
        calculator?.vat_amount ?? 0,
        calculator?.area ?? 0,
      ),
    [materials, materialRates, others, calculator?.profit_margin, calculator?.vat_amount, calculator?.area]
  );


  if (getCalculatorZ.isLoading) {
    return (
      <Layout>
        <p>Laden...</p>
      </Layout>
    );
  }

  if (!calculator) {
    return (
      <Layout>
        <Card>
          <CardContent className="py-6 text-center space-y-4">
            <h2 className="text-lg font-semibold">Berekening niet gevonden</h2>
            <Button onClick={() => navigate("/calculator")}>Terug naar overzicht</Button>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  const typeLabel = labelFromMap(calculator.type, calculatorTypes, calculator.type);
  const complexityLabel = labelFromMap(calculator.complexity, calculatorComplexities, calculator.complexity);

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => navigate("/calculator")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <CalculatorIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">{calculator.title}</h1>
              <p className="text-sm text-muted-foreground">
                Aangemaakt op {formatIsoToDate(calculator.created_at)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Algemene informatie</CardTitle>
              <CardDescription>{calculator.description || "Geen beschrijving opgegeven."}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Type</p>
                <p className="font-medium">{typeLabel}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Complexiteit</p>
                <p className="font-medium capitalize">{complexityLabel}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Oppervlakte</p>
                <p className="font-medium">{calculator.area} m²</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Winstmarge</p>
                <p className="font-medium">{calculator.profit_margin}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">BTW</p>
                <p className="font-medium">{calculator.vat_amount}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Totaalbedrag</p>
                <p className="font-medium">{formatEuro(calculator.total_amount)}</p>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="materials" className="space-y-4">
            <TabsList className="w-full">
              <TabsTrigger value="materials" className="flex-1">Materialen</TabsTrigger>
              <TabsTrigger value="material_rates" className="flex-1">Materiaaluren</TabsTrigger>
              <TabsTrigger value="others" className="flex-1">Overig</TabsTrigger>
            </TabsList>

            <TabsContent value="materials">
              <Card>
                <CardHeader>
                  <CardTitle>Materialen</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderMaterials(materials)}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="material_rates">
              <Card>
                <CardHeader>
                  <CardTitle>Materiaaluren</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderMaterialRates(materialRates)}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="others">
              <Card>
                <CardHeader>
                  <CardTitle>Overige kosten</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderOthers(others)}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-1">
          <CalculatorSummary summary={summary} roofArea={calculator.area} />
        </div>
      </div>
    </Layout>
  );
};

export default CalculatorDetail;
