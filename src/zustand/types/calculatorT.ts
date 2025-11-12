export type CalculatorReq = {
    title: string;
    description: string;
    date: string;
    type: CalculatorType;
    complexity: CalculatorComplexity;
    area: number;
    vat_amount: number;
    profit_margin: number;
    total_amount: number;
    materials: CalculatorMaterial[];
    material_rates: CalculatorMaterialRate[];
    others: CalculatorOther[];
}

export type CalculatorRes = {
    id: string;
    company_id: string;
    title: string;
    description: string;
    date: string;
    type: CalculatorType;
    complexity: CalculatorComplexity;
    area: number;
    vat_amount: number;
    profit_margin: number;
    total_amount: number;
    materials: CalculatorMaterial[];
    material_rates: CalculatorMaterialRate[];
    others: CalculatorOther[];
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export type CalculatorMaterial = {
    id?: string;
    material: string;
    unit: CalculatorUnit;
    quantity: number;
    price_per_unit: number;
    total_price: number;
}

export type CalculatorMaterialRate = {
    id?: string;
    material: string;
    price_per_day: number;
    days: number;
    total_price: number;
}

export type CalculatorOther = {
    id?: string;
    description: string;
    costs: number;
}

export type CalculatorTab = "details" | "materials" | "material_rates" | "others";

export type CalculatorTabResponseMap = {
    details: CalculatorRes;
    materials: CalculatorMaterial;
    material_rates: CalculatorMaterialRate;
    others: CalculatorOther;
};

export type CalculatorTabRes = CalculatorTabResponseMap[CalculatorTab];

export type CalculatorType = "all" | "roof" | "plat" | "wall" | "floor";

export type CalculatorComplexity = 'low' | 'average' | 'high';

export type CalculatorUnit = 'm2' | 'm' | 'pcs' | 'liter' | 'kg' | 'clock';

export const calculatorTypes: { value: CalculatorType; label: string }[] = [
    { value: 'all', label: 'Algemeen' },
    { value: 'roof', label: 'Dak' },
    { value: 'plat', label: 'Plat dak' },
    { value: 'wall', label: 'Gevel' },
    { value: 'floor', label: 'Vloer' },
];

export const calculatorComplexities: { value: CalculatorComplexity; label: string }[] = [
    { value: 'low', label: 'Laag' },
    { value: 'average', label: 'Gemiddeld' },
    { value: 'high', label: 'Hoog' },
];

export const calculatorUnits: { value: CalculatorUnit; label: string }[] = [
    { value: 'm2', label: 'm²' },
    { value: 'm', label: 'm' },
    { value: 'pcs', label: 'Stuks' },
    { value: 'liter', label: 'Liter' },
    { value: 'kg', label: 'Kg' },
    { value: 'clock', label: 'Uur' },
];


export const calculatorTabsMap: Record<CalculatorTab, { label: string; icon: string, value: CalculatorTab }> = {
    details: { label: 'Details', icon: 'info', value: 'details' },
    materials: { label: 'Materialen', icon: 'box', value: 'materials' },
    material_rates: { label: 'Materiaaluren', icon: 'clock', value: 'material_rates' },
    others: { label: 'Overigen', icon: 'more-horizontal', value: 'others' },
};

export type CalculatorSummaryMetrics = {
    materialsCost: number;
    materialRatesCost: number;
    othersCost: number;
    subtotal: number;
    marginAmount: number;
    subtotalWithMargin: number;
    taxAmount: number;
    total: number;
    pricePerSquareMeter: number;
};
