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
    unit: string;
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