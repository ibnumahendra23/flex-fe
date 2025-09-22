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
    id: string;
    material: string;
    unit: CalculatorUnit;
    quantity: number;
    price_per_unit: number;
    total_price: number;
}

export type CalculatorMaterialRate = {
    id: string;
    material: string;
    price_per_day: number;
    days: number;
    total_price: number;
}

export type CalculatorOther = {
    id: string;
    description: string;
    costs: number;
}

export type CalculatorTab = "materials" | "material_rates" | "others";

export type CalculatorTabRes = {
    id: string;
    title: string;
    description: string;
    date: string;
    type: string;
    complexity: string;
    area: number;
    vat_amount: number;
    profit_margin: number;
    total_amount: number;
    created_at: string;
    updated_at: string;
}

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


export interface RoofParamsForm {
    roofType: 'plat' | 'schuin' | 'anders';
    roofArea: string;
    roofPitch?: string;
    complexity: 'eenvoudig' | 'gemiddeld' | 'complex';
}

export interface MaterialForm {
    id: string;
    name: string;
    unit: CalculatorUnit;
    unitPrice: string;
    quantity: string;
}

export interface LaborForm {
    id: string;
    description: string;
    hourlyRate: string;
    hours: string;
}

export interface EquipmentForm {
    id: string;
    name: string;
    rentalRate: string;
    days: string;
}

export interface MiscForm {
    id: string;
    description: string;
    cost: string;
}

export interface CalculatorFormValues {
    title: string;
    description: string;
    date: string;
    roofParams: RoofParamsForm;
    marginPercentage: string;
    taxRate: string;
    materials: MaterialForm[];
    labor: LaborForm[];
    equipment: EquipmentForm[];
    miscellaneous: MiscForm[];
}

export interface CalculationMaterial {
    id: string;
    name: string;
    unit: CalculatorUnit;
    unitPrice: number;
    quantity: number;
}

export interface CalculationLabor {
    id: string;
    description: string;
    hourlyRate: number;
    hours: number;
}

export interface CalculationEquipment {
    id: string;
    name: string;
    rentalRate: number;
    days: number;
}

export interface CalculationMisc {
    id: string;
    description: string;
    cost: number;
}

export interface MaterialEstimateItem {
    name: string;
    unit: CalculatorUnit;
    quantity: number;
    unitPrice: number;
}

export interface MaterialEstimate {
    mainMaterial: MaterialEstimateItem;
    additionalMaterials: MaterialEstimateItem[];
}

export interface RoofParams {
    roofType: 'plat' | 'schuin' | 'anders';
    roofArea: number; // in square meters
    roofPitch?: number; // in degrees, for pitched roofs
    complexity: 'eenvoudig' | 'gemiddeld' | 'complex';
}

export interface Calculator {
    id: string;
    name: string;
    description: string;
    createdAt: string;
    updatedAt: string;
    leadId?: string;
    projectId?: string;
    roofParams: RoofParams;
    materials: CalculationMaterial[];
    labor: CalculationLabor[];
    equipment: CalculationEquipment[];
    miscellaneous: CalculationMisc[];
    marginPercentage: number;
    taxRate: number;
}

export interface CalculationSummary {
    materialsCost: number;
    laborCost: number;
    equipmentCost: number;
    miscCost: number;
    subtotal: number;
    margin: number;
    subtotalWithMargin: number;
    tax: number;
    total: number;
    pricePerSquareMeter: number;
}
